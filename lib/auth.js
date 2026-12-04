const crypto = require("crypto");

// If APP_PASSWORD is set in Vercel, every API call must carry it in the
// "x-app-key" header. If it is not set, the site is open to anyone with the link.
function checkAuth(req, res) {
  const expected = process.env.APP_PASSWORD;
  if (!expected) return true; // no password set: the site is open to anyone with the link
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
