import { getDb, checkAuth, setCors, COLLECTIONS } from '../lib/mongo.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (!checkAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized — check your passphrase' });
  }

  const db = await getDb();

  if (req.method === 'GET') {
    const result = {};
    for (const name of COLLECTIONS) {
      result[name] = await db.collection(name).find({}, { projection: { _id: 0 } }).toArray();
    }
    return res.status(200).json(result);
  }

  if (req.method === 'POST') {
    const body = req.body || {};
    for (const name of COLLECTIONS) {
      const items = Array.isArray(body[name]) ? body[name] : [];
      const coll = db.collection(name);
      // Last-write-wins: this device's local data replaces what's stored in the cloud.
      await coll.deleteMany({});
      if (items.length) await coll.insertMany(items);
    }
    return res.status(200).json({ ok: true, savedAt: new Date().toISOString() });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
