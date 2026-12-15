# Deployment

## Option A — Vercel (recommended)
1. Push `~/workspace/siraj` to a GitHub repo (e.g. `siraj`).
2. Vercel → Add New Project → import repo → Framework: Other, no build command, output = root.
3. `vercel.json` already sets CSP/security/cache headers.
4. Add env vars from `.env.example` (SUPABASE_URL, SUPABASE_ANON_KEY, SIRAJ_MODE).

## Option B — GitHub Pages
Repo → Settings → Pages → Deploy from branch (root). Hash routing works as-is.

## Supabase production backend
1. Create project (Frankfurt recommended for Egypt latency).
2. SQL Editor → run `supabase/schema.sql`, then `supabase/seed.sql`.
3. Auth → enable Email; set Site URL to the deployed domain; customize verification/recovery emails.
4. Storage → create buckets per commented section at end of schema.sql (siraj-public, siraj-private, siraj-avatars) with mirroring policies.
5. Admin setup: register normally, then in SQL: `update public.profiles set role='admin' where email='YOUR_EMAIL';`
6. Wire front-end: set `window.SIRAJ_CONFIG` in index.html (supabaseUrl/anonKey, mode:'supabase') and swap repository/auth implementations to Supabase client calls — interfaces already match.

## Env vars
See `.env.example`. Never expose the service-role key in the browser; RLS is the protection layer, anon key is public by design.
