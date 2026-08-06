import { getDb, checkAuth, setCors, COLLECTIONS } from '../lib/mongo.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  if (!checkAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized — check your passphrase' });
  }

  const months = Number(req.body?.months) || 3;
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - months);
  const cutoffStr = cutoff.toISOString().slice(0, 10); // YYYY-MM-DD, matches how dates are stored

  const db = await getDb();
  const deleted = {};
  for (const name of COLLECTIONS) {
    const r = await db.collection(name).deleteMany({ date: { $lt: cutoffStr } });
    deleted[name] = r.deletedCount;
  }

  return res.status(200).json({ ok: true, cutoff: cutoffStr, deleted });
}
