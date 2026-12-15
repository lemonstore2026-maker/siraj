# Known Issues (honest)

1. Local mode data lives in one browser: parent/teacher/admin views only see accounts created in that browser. Production Supabase removes this.
2. Verification/recovery codes are displayed in UI in local mode (no email transport). Production uses Supabase Auth emails.
3. No audio/video seed lessons: players, schema and CMS fields exist; real media must be produced/uploaded (no fake media shipped).
4. English toggle translates UI chrome; lesson content remains Arabic (noted in UI).
5. Testimonials section is an honest invitation state until real beta feedback exists.
6. Hash routing: SEO is title/meta/OG/JSON-LD/sitemap level; full SSR/SSG would be a future phase if organic search becomes a priority.
7. Schema SQL executed twice (idempotency) on embedded Postgres with Supabase auth simulation, smoke tests passed; not yet run on a live Supabase project.
8. No headless browser was available in the build environment; responsive/RTL verified by CSS audit (logical properties, breakpoints 640/900/1200, overflow-x clip) + route/function tests, not screenshots.
9. Certificate is printable/downloadable text+print view; a designed PDF template is a future enhancement.
