# Cloud Backup Setup (MongoDB Atlas + Vercel)

This adds Push / Pull / Purge buttons to the app so you can back up your data
to a free MongoDB database and clear anything older than 3 months.

Your MongoDB password is **never** put in the website's code — it lives only
in Vercel's environment variables, which stay private even though your GitHub
repo is public.

## 1. Create a free MongoDB Atlas cluster

1. Go to https://www.mongodb.com/cloud/atlas/register and create a free account.
2. Create a new project, then build a database using the **M0 Free** tier.
3. Under **Database Access**, create a database user with a username and password.
4. Under **Network Access**, add `0.0.0.0/0` (allow access from anywhere) —
   fine for a personal single-user project like this.
5. Click **Connect → Drivers**, copy the connection string. It looks like:
   `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
   Replace `<username>` and `<password>` with the ones from step 3.

## 2. Push this code to GitHub

If you haven't already, commit everything (index.html, api/, lib/,
package.json, .gitignore, .env.example) to your `workout-tracker` repo.
`.env` itself is git-ignored, so your real secrets never get committed.

## 3. Deploy the API on Vercel (free)

1. Go to https://vercel.com and sign in with your GitHub account.
2. Click **Add New → Project**, select your `workout-tracker` repo, click Import.
3. Before deploying, open **Environment Variables** and add:
   - `MONGODB_URI` → the connection string from step 1
   - `MONGODB_DB` → `workout_tracker`
   - `API_SECRET` → make up a long random passphrase (this is your app's password —
     without it, anyone with your URL could read or delete your data)
4. Click **Deploy**. When it finishes you'll get a URL like
   `https://workout-tracker-yourname.vercel.app`.

This same Vercel deployment also serves your `index.html`, so you can use
that URL directly instead of GitHub Pages — or keep both; the API allows
requests from any origin.

## 4. Point the app at your API

1. Open the app, go to **Progress → Cloud Backup**.
2. Paste your Vercel URL (e.g. `https://workout-tracker-yourname.vercel.app`)
   into **API URL**.
3. Paste the same passphrase you set as `API_SECRET` into **Passphrase**.
4. Click **Save Settings**.

## 5. Using it

- **Push to Cloud** — uploads everything currently on this device, replacing
  what's stored in MongoDB (last write wins — push from whichever device has
  your latest entries).
- **Pull from Cloud** — replaces this device's local data with whatever is in
  MongoDB. Use this on a second device (e.g. your phone) after pushing from
  your laptop, or vice versa.
- **Purge Data Older Than 3 Months** — permanently deletes any record (across
  all categories) dated more than 3 months ago, directly in MongoDB. This
  cannot be undone, so push a backup first if you want to keep it.

## Notes

- MongoDB Atlas M0 (free tier) gives you 512 MB storage — far more than this
  app will ever need.
- There's no per-device sync happening automatically; you press the buttons
  when you want to sync. That matches how you described wanting to use it.
- If you ever want automatic sync instead of manual buttons, that's a
  reasonable next step — just ask.
