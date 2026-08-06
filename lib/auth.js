// Lightweight auth + CORS helper, deliberately independent of lib/mongo.js
// so endpoints that don't need MongoDB (like /api/ask) can't be brought down
// by a database connection issue.

export function checkAuth(req) {
  const secret = process.env.API_SECRET;
  if (!secret) return true; // no secret configured — open access, not recommended
  return req.headers['x-api-secret'] === secret;
}

export function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Api-Secret');
}
