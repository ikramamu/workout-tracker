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

// Re-exported for backwards compatibility — sync.js and purge.js import
// these from here. The actual implementation lives in lib/auth.js, which
// has no MongoDB dependency.
export { checkAuth, setCors } from './auth.js';

export const COLLECTIONS = ['weights', 'workouts', 'calories', 'sessions', 'measurements'];
