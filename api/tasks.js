// GET /api/tasks — reads the Notion "Weekly Tracker" database (read-only).
// Needs NOTION_TOKEN (an internal integration secret that has access to the
// database). NOTION_DATABASE_ID is optional.
// Each task's report category is its Notion "Scope"; the Scope options (in
// Notion's order) are returned as "scopes" so the report always matches them.
const { checkAuth } = require("../lib/auth");

const DEFAULT_DB = "3caf76aa-a052-802e-b535-d1d07a3b22aa";

const text = (p) => (p && (p.title || p.rich_text) || []).map((t) => t.plain_text).join("");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).json({ error: "method" });
  if (!checkAuth(req, res)) return;
  const token = process.env.NOTION_TOKEN;
  if (!token) return res.status(503).json({ error: "setup", message: "NOTION_TOKEN is not set in Vercel yet." });
  const db = process.env.NOTION_DATABASE_ID || DEFAULT_DB;

  const headers = {
    Authorization: `Bearer ${token}`,
    "Notion-Version": "2022-06-28",
    "Content-Type": "application/json",
  };
  // The Scope options, in Notion's order. Fetched alongside the first page of tasks.
  const scopesP = fetch(`https://api.notion.com/v1/databases/${db}`, { headers })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      const sc = d && d.properties && d.properties.Scope;
      const opts = sc && sc[sc.type] && sc[sc.type].options;
      return Array.isArray(opts) ? opts.map((o) => o.name) : null;
    })
    .catch(() => null);

  const rows = [];
  let cursor;
  try {
    for (let i = 0; i < 20; i++) {
      const r = await fetch(`https://api.notion.com/v1/databases/${db}/query`, {
        method: "POST",
        headers,
        body: JSON.stringify({ page_size: 100, ...(cursor ? { start_cursor: cursor } : {}) }),
      });
      const j = await r.json();
      if (!r.ok) {
        const msg = r.status === 404
          ? "Notion can't see the Weekly Tracker. Open it in Notion → ••• → Connections and add your integration."
          : r.status === 401 ? "NOTION_TOKEN is invalid." : j.message || "Notion error";
        return res.status(502).json({ error: "notion", message: msg });
      }
      for (const pg of j.results || []) {
        const p = pg.properties || {};
        const due = p["Due date"] && p["Due date"].date;
        const name = text(p["Task name"]);
        if (!name) continue;
        rows.push({
          url: pg.url,
          "Task name": name,
          Status: (p.Status && p.Status.status && p.Status.status.name) || "Not started",
          Scope: (p.Scope && ((p.Scope.select && p.Scope.select.name) || (p.Scope.multi_select && p.Scope.multi_select[0] && p.Scope.multi_select[0].name))) || "",
          "Task type": (p["Task type"] && p["Task type"].select && p["Task type"].select.name) || "",
          "date:Due date:start": due ? due.start : null,
          "date:Due date:is_datetime": due && due.start && due.start.length > 10 ? 1 : 0,
        });
      }
      if (!j.has_more) break;
      cursor = j.next_cursor;
    }
    res.status(200).json({ results: rows, scopes: await scopesP, at: Date.now() });
  } catch (e) {
    res.status(502).json({ error: "notion", message: "Couldn't reach Notion." });
  }
};
