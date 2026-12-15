-- ============================================================================
-- SIRAJ (سِراج) — seed data
-- Run AFTER schema.sql. Idempotent: every insert ends with
-- ON CONFLICT DO NOTHING, so re-running never duplicates or overwrites
-- edits made later in the CMS/admin.
-- Contains: 11 categories, starter badges, platform settings defaults.
-- No users, no content, no testimonials — those are created for real.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Categories: the seerah arc, in teaching order, ending with wider history.
-- ----------------------------------------------------------------------------
insert into public.categories (slug, name_ar, name_en, description, icon, color, sort_order) values
  ('before-prophethood', 'ما قبل البعثة', 'Before the Prophethood',
   'جزيرة العرب قبل الإسلام، وأحوال مكة وقريش، وعام الفيل.', 'landmark', '#124C3D', 10),
  ('birth-and-childhood', 'الميلاد والنشأة', 'Birth & Childhood',
   'مولد النبي ﷺ ورضاعته ونشأته يتيمًا، ورحلته مع عمه إلى الشام.', 'sunrise', '#1E6654', 20),
  ('prophethood', 'البعثة وبدء الوحي', 'The Prophethood & First Revelation',
   'التحنث في غار حراء، ونزول الوحي، وأوائل المؤمنين.', 'book-open', '#0B3028', 30),
  ('meccan-period', 'العهد المكي', 'The Meccan Period',
   'الدعوة السرية والجهرية، والأذى والثبات، والهجرة إلى الحبشة، وعام الحزن، والإسراء والمعراج.', 'moon-star', '#3F7F6D', 40),
  ('migration', 'الهجرة النبوية', 'The Migration (Hijrah)',
   'بيعتا العقبة، والهجرة إلى المدينة، وبناء المسجد النبوي والمؤاخاة.', 'route', '#78AFA0', 50),
  ('medinan-period', 'العهد المدني', 'The Medinan Period',
   'بناء المجتمع والدولة، وصحيفة المدينة، والتشريعات والعلاقات.', 'building', '#124C3D', 60),
  ('battles', 'الغزوات والسرايا', 'Expeditions & Battles',
   'بدر وأحد والخندق وخيبر وحنين وغيرها، بدروسها وعبرها.', 'shield', '#8A6A2E', 70),
  ('character-and-akhlaq', 'الشمائل والأخلاق', 'Character & Manners',
   'أخلاق النبي ﷺ وشمائله وهديه في العبادة والمعاملة والرحمة.', 'heart', '#C5A15B', 80),
  ('family-and-companions', 'أهل البيت والصحابة', 'Family & Companions',
   'أمهات المؤمنين وآل البيت، وسير الصحابة رضي الله عنهم ومواقفهم.', 'users', '#1E6654', 90),
  ('final-days', 'الأيام الأخيرة والوفاة', 'The Final Days',
   'حجة الوداع وخطبتها، ومرض النبي ﷺ ووفاته، وأثره الخالد.', 'sunset', '#0B3028', 100),
  ('islamic-history', 'التاريخ الإسلامي', 'Islamic History',
   'الخلافة الراشدة وما بعدها، وحضارة الإسلام وإسهاماتها عبر العصور.', 'scroll', '#3F7F6D', 110)
on conflict (slug) do nothing;

-- ----------------------------------------------------------------------------
-- Badges: starter set. criteria is evaluated server-side when activity or
-- points are recorded; points_reward is credited to points_ledger on award.
-- ----------------------------------------------------------------------------
insert into public.badges (slug, name_ar, name_en, description, criteria, points_reward, sort_order) values
  ('first-step', 'الخطوة الأولى', 'First Step',
   'أكملت أول درس لك في سِراج.',
   '{"kind":"lessons_completed","count":1}'::jsonb, 10, 10),
  ('seerah-explorer', 'مستكشف السيرة', 'Seerah Explorer',
   'أكملت ١٠ دروس من السيرة النبوية.',
   '{"kind":"lessons_completed","count":10}'::jsonb, 50, 20),
  ('seerah-scholar', 'عالِم السيرة الصغير', 'Young Seerah Scholar',
   'أكملت ٥٠ درسًا من دروس المنصة.',
   '{"kind":"lessons_completed","count":50}'::jsonb, 200, 30),
  ('path-finisher', 'خاتم المسار', 'Path Finisher',
   'أنهيت مسارًا تعليميًا كاملًا وحصلت على شهادته.',
   '{"kind":"paths_completed","count":1}'::jsonb, 100, 40),
  ('quiz-star', 'نجم الاختبارات', 'Quiz Star',
   'اجتزت ٥ اختبارات بنجاح.',
   '{"kind":"quizzes_passed","count":5}'::jsonb, 50, 50),
  ('perfect-score', 'العلامة الكاملة', 'Perfect Score',
   'حققت الدرجة الكاملة في أحد الاختبارات.',
   '{"kind":"quiz_perfect","count":1}'::jsonb, 30, 60),
  ('weekly-goal', 'هدف الأسبوع', 'Weekly Goal',
   'حققت هدفك الأسبوعي لأول مرة.',
   '{"kind":"weekly_goals_met","count":1}'::jsonb, 40, 70),
  ('streak-7', 'أسبوع من النور', 'Week of Light',
   'تعلمت ٧ أيام متتالية دون انقطاع.',
   '{"kind":"streak_days","count":7}'::jsonb, 70, 80),
  ('streak-30', 'شهر من النور', 'Month of Light',
   'تعلمت ٣٠ يومًا متتاليًا دون انقطاع.',
   '{"kind":"streak_days","count":30}'::jsonb, 300, 90),
  ('challenge-champion', 'بطل التحديات', 'Challenge Champion',
   'أكملت أول تحدٍّ لك في المنصة.',
   '{"kind":"challenges_completed","count":1}'::jsonb, 60, 100),
  ('points-500', 'جامع النقاط', 'Points Collector',
   'جمعت ٥٠٠ نقطة من التعلم.',
   '{"kind":"points","count":500}'::jsonb, 0, 110),
  ('points-2000', 'سراج مضيء', 'Shining Lamp',
   'جمعت ٢٠٠٠ نقطة من التعلم.',
   '{"kind":"points","count":2000}'::jsonb, 0, 120)
on conflict (slug) do nothing;

-- ----------------------------------------------------------------------------
-- Platform settings defaults. is_public rows are readable by everyone
-- (site chrome, feature flags); private rows are admin-only.
-- ----------------------------------------------------------------------------
insert into public.platform_settings (key, value, description, is_public) values
  ('site_name', '"سِراج"'::jsonb, 'اسم المنصة المعروض', true),
  ('site_name_en', '"SIRAJ"'::jsonb, 'Platform name (English)', true),
  ('site_tagline', '"سيرةٌ تُروى… ونورٌ يُهتدى به"'::jsonb, 'الشعار النصي للمنصة', true),
  ('default_locale', '"ar"'::jsonb, 'اللغة الافتراضية (عربي RTL)', true),
  ('default_timezone', '"Africa/Cairo"'::jsonb, 'المنطقة الزمنية الافتراضية للأهداف الأسبوعية', true),
  ('registration_open', 'true'::jsonb, 'هل التسجيل مفتوح للمستخدمين الجدد؟', true),
  ('maintenance_mode', 'false'::jsonb, 'وضع الصيانة: يوقف الموقع العام مؤقتًا', true),
  ('contact_email', 'null'::jsonb, 'بريد التواصل الرسمي — يُضبط من لوحة الإدارة', true),
  ('points_per_lesson', '10'::jsonb, 'نقاط إكمال الدرس الواحد', true),
  ('points_per_quiz_pass', '20'::jsonb, 'نقاط اجتياز الاختبار', true),
  ('points_quiz_perfect_bonus', '10'::jsonb, 'نقاط إضافية للدرجة الكاملة في الاختبار', true),
  ('default_weekly_goal_lessons', '3'::jsonb, 'الهدف الأسبوعي الافتراضي (عدد الدروس)', true),
  ('features', '{"quizzes":true,"challenges":true,"certificates":true,"classes":true,"parent_reports":true}'::jsonb,
   'مفاتيح تشغيل المزايا', true),
  ('content_review_required', 'true'::jsonb,
   'مراجعة المحتوى قبل النشر إلزامية (النشر للإدارة فقط دائمًا)', false),
  ('max_upload_mb', '50'::jsonb, 'الحد الأقصى لحجم الملف المرفوع بالميجابايت', false)
on conflict (key) do nothing;

-- Encyclopedia seed: classical sources (registry content itself is seeded
-- from src/data/companions.js + src/data/encyclopedia.js via admin import).
insert into public.sources (slug, title, author, death_ah, field, tier, verification, reliability) values
  ('quran','القرآن الكريم','كلام الله تعالى',null,'قرآن','established','verified','المصدر الأول؛ يُستشهد بآياته في أحداث السيرة بنصها من المصحف.'),
  ('bukhari','صحيح البخاري','محمد بن إسماعيل البخاري',256,'حديث','authentic-hadith','verified','أصح كتب الحديث عند جمهور المحدثين.'),
  ('muslim','صحيح مسلم','مسلم بن الحجاج النيسابوري',261,'حديث','authentic-hadith','verified','ثاني الصحيحين عند جمهور المحدثين.'),
  ('ibn-hisham','السيرة النبوية','ابن هشام',218,'سيرة','established','verified','تهذيب سيرة ابن إسحاق؛ أصل أساسي مع نقد رواياته.'),
  ('ibn-sad','الطبقات الكبرى','ابن سعد',230,'تراجم ومغازي','established','verified','مصدر واسع للتراجم والمغازي مع اختلاف الأسانيد.'),
  ('waqidi','المغازي','الواقدي',207,'مغازي','differing-chains','partial','مفيد في التفاصيل لكنه متكلم فيه عند المحدثين؛ لا يُعتمد منفردًا.'),
  ('tabari','تاريخ الرسل والملوك','الطبري',310,'تاريخ','differing-chains','partial','يجمع الروايات بأسانيدها ويترك النقد للقارئ.'),
  ('ibn-qayyim','زاد المعاد','ابن قيم الجوزية',751,'سيرة وفقه','established','verified','تحقيق وترجيح في وقائع السيرة وهدي النبي ﷺ.'),
  ('ibn-kathir','البداية والنهاية','ابن كثير',774,'تاريخ وسيرة','established','verified','نقد للروايات وتمييز للصحيح من الضعيف غالبًا.')
on conflict (slug) do nothing;
