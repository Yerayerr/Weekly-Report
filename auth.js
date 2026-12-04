const crypto = require("crypto");

// Every API call must carry the site password (APP_PASSWORD env var) in the
// "x-app-key" header. If APP_PASSWORD is not set, the API stays locked.
function checkAuth(req, res) {
  const expected = process.env.APP_PASSWORD;
  if (!expected) {
    res.status(503).json({ error: "setup", message: "APP_PASSWORD is not set in Vercel yet." });
    return false;
  }
  const given = String(req.headers["x-app-key"] || "");
  const a = crypto.createHash("sha256").update(given).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  if (!crypto.timingSafeEqual(a, b)) {
    res.status(401).json({ error: "auth", message: "Wrong password." });
    return false;
  }
  return true;
}

module.exports = { checkAuth };
