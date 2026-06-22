# Vanilla 🍦

A calm study workspace with **15 productivity tools**, built with React + Vite,
backed by **Supabase** (auth + database), and ready to deploy on **Netlify**.

## The 15 tools

**Focus** — Pomodoro Timer · Break Reminder · Study Log
**Plan** — Tasks · Deadlines · Goals · Habits · Priority Matrix
**Learn** — Flashcards · Notes · Scratchpad
**Utilities** — Grade Calculator · Word Counter · Citation Maker · Random Picker

Each user signs up with email + password and gets their own private data,
isolated by Supabase Row Level Security.

---

## 1. Set up Supabase

1. Create a free project at [supabase.com](https://supabase.com).
2. In the dashboard, open **SQL Editor → New query**, paste the contents of
   [`supabase-schema.sql`](./supabase-schema.sql), and click **Run**. This creates
   all tables and security policies.
3. Open **Project Settings → API** and copy your **Project URL** and the
   **anon public** key.
4. (Optional) Under **Authentication → Providers → Email**, turn off
   "Confirm email" if you want instant sign-in during testing.

## 2. Run it locally

```bash
npm install
cp .env.example .env      # then paste your Supabase URL + anon key into .env
npm run dev
```

Open the local URL Vite prints (usually http://localhost:5173).

## 3. Deploy to Netlify

You can deploy straight from a Git repo or by drag-and-drop.

**From Git (recommended):**
1. Push this folder to a GitHub/GitLab repo.
2. In Netlify: **Add new site → Import an existing project**, pick the repo.
3. Netlify reads `netlify.toml` automatically:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Add your environment variables under **Site settings → Environment variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy. The included redirect rule keeps client-side routing working on refresh.

**Drag-and-drop:** run `npm run build` locally, then drag the `dist` folder onto
Netlify. (You'll still need to set the two env vars and rebuild, so Git is easier.)

> Note: After adding or changing environment variables on Netlify, trigger a new
> deploy so they're baked into the build.

---

## Tech notes

- **Stack:** React 18, React Router 6, Vite 5, @supabase/supabase-js 2.
- **Auth:** email/password via Supabase Auth; session handled in `AuthContext`.
- **Security:** every table has RLS so users can only read/write their own rows.
- **No secrets in code:** the anon key is meant to be public; real protection
  comes from RLS. Never put your `service_role` key in this frontend.

## Project structure

```
src/
  context/AuthContext.jsx   auth state + helpers
  lib/                      supabase client, tool registry, toast
  components/               Layout, icons, PageHead
  pages/                    Auth (login/signup), Dashboard
  tools/                    the 15 tool screens
supabase-schema.sql         run this in Supabase
netlify.toml                build + SPA redirect config
```
