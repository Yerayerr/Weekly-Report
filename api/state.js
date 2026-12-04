// GET  /api/state?path=prefs | week-YYYY-MM-DD  -> saved JSON (or {})
// PUT  /api/state?path=...  body: JSON           -> saves it
// Edits live in Vercel Blob (BLOB_READ_WRITE_TOKEN). Notion is never written.
// Each save is a new blob with an unguessable name; older copies are deleted,
// so a read never sees a stale cached copy.
const { put, list, del } = require("@vercel/blob");
const { checkAuth } = require("../lib/auth");

const OK_PATH = /^(prefs|week-\d{4}-\d{2}-\d{2})$/;

async function versions(path) {
  const { blobs } = await list({ prefix: `state/${path}/`, limit: 1000 });
  return blobs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!checkAuth(req, res)) return;
  if (!process.env.BLOB_READ_WRITE_TOKEN) return res.status(503).json({ error: "setup", message: "Blob storage is not connected." });
  const path = String(req.query.path || "");
  if (!OK_PATH.test(path)) return res.status(400).json({ error: "path" });

  try {
    if (req.method === "GET") {
      const [latest] = await versions(path);
      if (!latest) return res.status(200).json({ exists: false, data: {} });
      const r = await fetch(latest.url, { cache: "no-store" });
      return res.status(200).json({ exists: true, data: await r.json() });
    }
    if (req.method === "PUT") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      if (!body || typeof body !== "object" || Array.isArray(body)) return res.status(400).json({ error: "body" });
      const json = JSON.stringify(body);
      if (json.length > 200000) return res.status(413).json({ error: "too_large" });
      const saved = await put(`state/${path}/v.json`, json, {
        access: "public", addRandomSuffix: true, contentType: "application/json",
      });
      const old = (await versions(path)).filter((b) => b.url !== saved.url).map((b) => b.url);
      if (old.length) await del(old);
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: "method" });
  } catch (e) {
    res.status(500).json({ error: "storage", message: "Couldn't reach storage." });
  }
};
