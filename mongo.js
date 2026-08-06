import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'workout_tracker';

if (!uri) {
  throw new Error('Missing MONGODB_URI environment variable. Set it in your Vercel project settings.');
}

// Reuse the connection across invocations (serverless functions get recycled)
let cachedPromise = globalThis._wtMongoClientPromise;
if (!cachedPromise) {
  const client = new MongoClient(uri);
  cachedPromise = client.connect();
  globalThis._wtMongoClientPromise = cachedPromise;
}

export async function getDb() {
  const client = await cachedPromise;
  return client.db(dbName);
}

// Simple shared-passphrase check. Set API_SECRET in Vercel env vars.
// Without it, anyone with your URL could read/write/delete your data.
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

export const COLLECTIONS = ['weights', 'workouts', 'calories', 'sessions', 'measurements'];
