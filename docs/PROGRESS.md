# SIRAJ Development Progress

Standing rule: work on existing ~/workspace/siraj, inspect first, preserve
working features, never duplicate components/DB, fix phase errors, test,
update docs. Completed = implemented + tested only.

| Module | Status | Evidence |
|---|---|---|
| Foundation + RTL shell | Completed | routes test, server smoke |
| Design system | Completed (enhanced) | expanded primary/secondary/neutral/accent/semantic tokens (legacy names preserved), refined dark theme, contrast report 0 failures, typography roles (Qur'an/hadith/reference/article), heritage utilities, 66 icons, 8 logo concepts in identity/concepts/ for review (live logo unchanged), docs/BRAND.md + docs/brand/ copies, #/design-system showcase |
| Public website | Completed | all pages functional, no href="#" test |
| Content engine/CMS | Completed | workflow functional test (admin-only publish) |
| Informational repositioning (2026-12-15) | Completed | Mahmoud correction: NOT educational/LMS — شرح السنة بأسلوب قصصي للجميع؛ removed student/parent/teacher account types, parent/teacher dashboards, classes/assignments, points/badges/levels/certificates UI; optional reader account + مكتبتي (محفوظاتي/أكمل القراءة/ختمتي/مجموعاتي/إشعارات الجديد/حسابي); hero/about/meta/JSON-LD WebSite rewritten; LMS tables deprecated in schema header; repositioning assertions in tests |
| Reader account + مكتبتي | Completed | reader/admin auth functional tests; legacy dashboard tabs redirect gracefully |
| اختبر معلوماتك | Completed | quiz types test; results saved quietly, no points/badges |
| Admin dashboard | Completed | bulk/export/audit in code, stats from records |
| Database/RLS schema | Completed (SQL) | 36 tables, RLS loop, 128 policies; not yet run on live Supabase |
| Production review | Completed | docs/PRODUCTION-REVIEW.md |
| Deployment | Completed | live https://lemonstore2026-maker.github.io/siraj/ (GitHub Pages, verified 200) |
| Supabase live wiring | Pending | needs project creation |
| Audio stories | Completed | 9/9 stories narrated MP3 (67–114s each, assets/audio/), premium player, resume, offline runtime cache; tests 26/26 |
| Companions encyclopedia | Completed (phase 2) | 41 profiles (12 women incl. Hafsa, Shifa, Umm Sulaym, Safiyya; Nusayba=Umm Amara single profile), 13 categories, 20-section profile files with TOC + completeness % (Umar exemplar 20/20, average 65%), network graph, per-companion quiz, CMS sections editing+revisions |
| Ghazawat registry | Partial (honest) | 28 registered: 10 deep articles, 18 partial, 0 pending-research (computed) |
| Saraya registry | Partial (honest) | 24 registered: 5 deep, 19 partial (computed); counts disputed by source, documented |
| Sources library | Completed (phase 2) | 32 sources grouped/filtered by category+priority: seerah core, 6-book companions backbone (Isaba promoted), expanded biographies, virtues, hadith verification/genealogy, auxiliary; critical notes + tiers |
| اعتماد sources policy | Completed | Quran primary + 9 core books (incl. صحيح السيرة النبوية – إبراهيم العلي), auxiliary refs; #/sources «مصادرنا المعتمدة» + About list + docs/SOURCES-POLICY.md; core-count test |
| Coverage tracker | Completed | admin tab, computed completeness criteria, companion 20-section completeness by section/file, sources coverage by category/priority, CSV/JSON export |
| Lesson audio/video | Pending | story audio done; lesson media still to produce |
| Testimonials | Pending | honest empty state |
| Qur'an module | Completed | زر القرآن الكريم في الترويسة والتنقل وزر عائم للجوال وبطاقة رئيسية؛ #/quran فهرس 114 سورة (مجموع آيات 6236) وبحث؛ قارئ عثماني من api.alquran.cloud مع تخزين محلي وبسملة صحيحة (لا تكرار، التوبة بلا بسملة)؛ 6 قراء متحقق من بثهم بـHEAD audio/mpeg في 2026-12-15: المنشاوي/الحصري/محمد أيوب آيةً آية (cdn.islamic.network/quran/audio/128/{edition}/{globalAyah}.mp3) ومحمود علي البنا/عبد الباسط ملف سورة (audio-surah/128) وعلي جابر ملف سورة (cdn.mp3quran.net/audio/ali-jaber/r1/NNN.mp3)؛ تمييز الآية الجارية، سرعة، استئناف، ختمة من سجلات فعلية؛ CSP محدّث؛ اختبارات 37/37 |
| Illustrative place maps | Completed | خريطة توضيحية SVG بلا بلاطات خارجية (تعمل دون اتصال): إحداثيات تقريبية لكل الأماكن الـ36 مع تنبيه الصدق لكل موضع، علامة ذهبية نابضة للمكان الحالي، خط طريق مكة↔المدينة، بوصلة ومقياس تقريبي، رابط OpenStreetMap؛ مدمجة في تفاصيل الغزوة/السرية وصفحة الأماكن (نظرة عامة + تكبير) وملف الصحابي عند ربط مكان الوفاة والخط الزمني؛ اختبارات 40/40 |
## قاعدة عدّ الغزوات والسرايا (معتمدة 2026-12-15)
- العنوان المعروض: «27 غزوة و47 سرية عند ابن سعد، مع اختلاف المصادر بين 19 و27 غزوة وبين 36 وأكثر من 56 سرية وبعثًا».
- المقام = سجل الاتحاد: كل حدث في مصدر معتمد يدخله بحالة عدّ (متفق عليه / مختلف في تصنيفه / مختلف في عدّه مستقلًا / قيد البحث).
- البذرة = قائمة ابن سعد المفصلة في الطبقات الكبرى (27 غزوة + 47 سرية)، وكل سجل موسوم inIbnSadSeed.
- سجل الغزوات 28 = بذرة 27 + مؤتة (مختلف في تصنيفه، في بذرة السرايا إحالة لا تُحسب مرتين). الدمج والفصل: الخندق وقريظة، حنين والطائف، خيبر ووادي القرى.
- سجل السرايا 50 = بذرة 47 + 3 بعوث اتحاد (علي ومعاذ إلى اليمن، أسامة) بحالة مختلف في تصنيفه. فروق الواقدي (48) وابن الجوزي (56) والمسعودي (60) والحاكم (>100) موثقة في جدول اختلاف العدّ، ولم تُختلق لها سجلات بأسماء غير محققة.
- لا اكتمال برقم واحد أبدًا؛ متتبع التغطية يعرض مقام الاتحاد وحضور البذرة وتفصيل حالات العدّ.
| Kids illustrated stories | Completed | #/kids «حكايات للأطفال» additive only (existing platform untouched): 9 stories × 4 illustrated SVG scenes (landscapes/objects/animals/architecture, never depict Prophet ﷺ, no faces), age bands ٤-٦/٧-٩/١٠-١٢ filter, carousel reader (swipe/keyboard/dots) with big simple Arabic text + «ماذا تعلمنا؟», existing narration MP3 with prominent play/pause, auto-advance scenes toggle, replay, speed, parent corner with sources + illustration honesty note; nav «للأطفال» + home kids card; tests 44/44 |

| Header nav pills | Completed | 2026-12-16 per Mahmoud screenshot: nav moved to its own full-width row under brand/actions, emerald #124C3D pill buttons, white nowrap single-line text, gold active/hover accent, horizontal scroll if narrow, drawer under 900px; logo/search/theme/EN/Qur'an gold/login-register unchanged; sw siraj-v9; tests 44/44 |
| Flat backgrounds + motion polish | Completed | 2026-12-17 per Mahmoud (MADAR-style animation/flat backgrounds, SIRAJ identity kept): homepage sections alternate flat ivory/sand/turquoise/emerald full-bleed panels with subtle Islamic geometric pattern; flat deep-emerald hero with layered SVG dunes/arches/crescent/stars, white text, floating daily card, animated stat counters; scroll-reveal (IntersectionObserver, staggered cards) + hover lift + page transition via src/components/motion.js, re-init on hash route change, prefers-reduced-motion disables all; flat emerald arched page-hero bands (white text) on companions/ghazawat/saraya/sources/locations/stories/library/timeline, Qur'an hero flat emerald, kids hero flat turquoise; header pills + floating Qur'an button unchanged; sw siraj-v10 |
| Burgundy gradient | Completed | 2026-12-17 per Mahmoud «عايز اغير اللون للعنابي مع جريديانت»: primary emerald surfaces (hero, page-hero bands, header nav pills, primary buttons, floating Qur'an button, flat-emerald section, covers) → burgundy gradient #4A0C18→#7A1428→#9B1B30, white text (contrast 15.5/10.7/8.1:1); gold #C5A15B + ivory/sand kept, turquoise→soft rose; token-override block at end of app.css (legacy names remapped), hero SVG scene + kids palettes recolored, dark theme warm burgundy-charcoal, theme-color/manifest #7A1428, identity/ logo untouched; sw siraj-v11; tests 46/46 |
| Burgundy reference + cache kill | Completed | 2026-12-17 Mahmoud screenshots (عنابي فاتح reference; phone still green from stale cache): gradient adjusted #4A1420→#7A1E38→#93314B (white contrast 14.9/10.1/7.6:1), remaining visible greens swept in app.css/hero/kids/map dots (legacy tokens.css/styles.css kept for tests, overridden by app.css cascade; identity/ logo untouched, header logo is <img> so stays supplied green — note for Mahmoud), cache root-cause fix: sw siraj-v12 skipWaiting+clients.claim+delete old caches, network-first with cache:'no-cache' for html/css/js/manifest, index.html ?v=12 on all CSS + main.js, SW registered sw.js?v=12 updateViaCache:'none' + update() + one-time controllerchange reload |
