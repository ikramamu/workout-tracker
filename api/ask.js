import { checkAuth, setCors } from '../lib/auth.js';

export default async function handler(req, res) {
  try {
    setCors(res);
    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    if (!checkAuth(req)) return res.status(401).json({ error: 'Unauthorized — check your passphrase' });

    const question = (req.body?.question || '').trim();
    if (!question) return res.status(400).json({ error: 'No question provided' });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(500).json({ error: 'GEMINI_API_KEY not set in Vercel env vars' });

    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: 'You are a concise fitness and nutrition assistant helping with workout, diet, and recovery questions. Keep answers short and practical. You are not a doctor — for medical concerns, say so and suggest a professional.' }]
          },
          contents: [{ parts: [{ text: question }] }]
        })
      }
    );

    const raw = await r.text();
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      // Gemini returned something that isn't JSON (rare, but possible on outages)
      return res.status(502).json({ error: 'Gemini returned an unreadable response: ' + raw.slice(0, 200) });
    }

    if (!r.ok) return res.status(r.status).json({ error: data.error?.message || 'Gemini API error' });

    const answer = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No answer returned.';
    return res.status(200).json({ answer });

  } catch (err) {
    // Last-resort guard: always send JSON, never let a crash produce
    // Vercel's generic HTML error page.
    try { setCors(res); } catch (_) {}
    return res.status(500).json({ error: 'Unexpected server error: ' + (err?.message || String(err)) });
  }
}
