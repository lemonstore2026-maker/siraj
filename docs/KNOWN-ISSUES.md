# Known Issues (honest)

1. Local mode data lives in one browser: parent/teacher/admin views only see accounts created in that browser. Production Supabase removes this.
2. Verification/recovery codes are displayed in UI in local mode (no email transport). Production uses Supabase Auth emails.
3. Story audio is produced (9/9 MP3 narration); lesson audio/video still pending — players/schema/CMS ready, no fake media shipped.
10. Encyclopedias are NOT complete: ghazawat 10 deep / 18 partial of 28; saraya 5 deep / 19 partial of 24; companions 37 profiles (phase 1). Classical counts differ by source (ghazawat ~27, saraya ~47–70) and are documented as disputed in-app.
11. Audio narration is TTS-generated from the published story text; a human-voice re-recording is a future quality upgrade.
4. English toggle translates UI chrome; lesson content remains Arabic (noted in UI).
5. Testimonials section is an honest invitation state until real beta feedback exists.
6. Hash routing: SEO is title/meta/OG/JSON-LD/sitemap level; full SSR/SSG would be a future phase if organic search becomes a priority.
7. Schema SQL executed twice (idempotency) on embedded Postgres with Supabase auth simulation, smoke tests passed; not yet run on a live Supabase project.
8. No headless browser was available in the build environment; responsive/RTL verified by CSS audit (logical properties, breakpoints 640/900/1200, overflow-x clip) + route/function tests, not screenshots.
9. Certificate is printable/downloadable text+print view; a designed PDF template is a future enhancement.
