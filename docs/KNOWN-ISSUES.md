# Known Issues (honest)

1. Local mode data lives in one browser: reader/admin views only see accounts created in that browser. Production Supabase removes this.
2. Verification/recovery codes are displayed in UI in local mode (no email transport). Production uses Supabase Auth emails.
3. Story audio is produced (9/9 MP3 narration); article audio/video still pending — players/schema/CMS ready, no fake media shipped.
10. Encyclopedias are NOT complete: ghazawat 10 deep / 18 partial of 28; saraya 5 deep / 19 partial of 24; companions 41 profiles. Classical counts differ by source (ghazawat ~27, saraya ~47–70) and are documented as disputed in-app.
11. Audio narration is TTS-generated from the published story text; a human-voice re-recording is a future quality upgrade.
4. English toggle translates UI chrome; content remains Arabic (noted in UI).
5. Testimonials section is an honest invitation state until real beta feedback exists.
6. Hash routing: SEO is title/meta/OG/JSON-LD/sitemap level; full SSR/SSG would be a future phase if organic search becomes a priority.
7. Schema SQL executed twice (idempotency) on embedded Postgres with Supabase auth simulation, smoke tests passed; not yet run on a live Supabase project.
8. No headless browser was available in the build environment; responsive/RTL verified by CSS audit (logical properties, breakpoints 640/900/1200, overflow-x clip) + route/function tests, not screenshots.
9. LMS-era tables/helpers (classes, assignments, parent links, points, badges, certificates) remain in schema/code as deprecated, unused by UI after the 2026-12-15 informational repositioning; drop them in a future migration once production data is confirmed empty.
## قاعدة عدّ الغزوات والسرايا (معتمدة 2026-12-15)
- العنوان المعروض: «27 غزوة و47 سرية عند ابن سعد، مع اختلاف المصادر بين 19 و27 غزوة وبين 36 وأكثر من 56 سرية وبعثًا».
- المقام = سجل الاتحاد: كل حدث في مصدر معتمد يدخله بحالة عدّ (متفق عليه / مختلف في تصنيفه / مختلف في عدّه مستقلًا / قيد البحث).
- البذرة = قائمة ابن سعد المفصلة في الطبقات الكبرى (27 غزوة + 47 سرية)، وكل سجل موسوم inIbnSadSeed.
- سجل الغزوات 28 = بذرة 27 + مؤتة (مختلف في تصنيفه، في بذرة السرايا إحالة لا تُحسب مرتين). الدمج والفصل: الخندق وقريظة، حنين والطائف، خيبر ووادي القرى.
- سجل السرايا 50 = بذرة 47 + 3 بعوث اتحاد (علي ومعاذ إلى اليمن، أسامة) بحالة مختلف في تصنيفه. فروق الواقدي (48) وابن الجوزي (56) والمسعودي (60) والحاكم (>100) موثقة في جدول اختلاف العدّ، ولم تُختلق لها سجلات بأسماء غير محققة.
- لا اكتمال برقم واحد أبدًا؛ متتبع التغطية يعرض مقام الاتحاد وحضور البذرة وتفصيل حالات العدّ.
