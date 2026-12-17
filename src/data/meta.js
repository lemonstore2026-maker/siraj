// SIRAJ taxonomy metadata (categories/types/ages/levels) — split from
// content.js (v16 perf) so the shell/UI layer does not pull the full
// 121KB content seed on first load. content.js re-exports these.
export const CATEGORIES = [
  { id: 'before-prophethood', ar: 'قبل البعثة', en: 'Before Prophethood', description: 'المولد والنشأة والشباب حتى نزول الوحي.', icon: 'moon' },
  { id: 'revelation', ar: 'الوحي والبعثة', en: 'Revelation', description: 'بدء الوحي ومراحل الدعوة الأولى.', icon: 'sun' },
  { id: 'meccan', ar: 'العهد المكي', en: 'Meccan Period', description: 'الدعوة في مكة والصبر على الأذى وبناء الجيل الأول.', icon: 'book' },
  { id: 'migration', ar: 'الهجرة', en: 'Migration', description: 'بيعتا العقبة والهجرة إلى المدينة المنورة.', icon: 'route' },
  { id: 'medinan', ar: 'العهد المدني', en: 'Medinan Period', description: 'بناء المجتمع والدولة في المدينة المنورة.', icon: 'home' },
  { id: 'major-events', ar: 'الأحداث الكبرى', en: 'Major Events', description: 'الغزوات والعهود والفتح الأعظم.', icon: 'shield' },
  { id: 'farewell', ar: 'حجة الوداع والوفاة', en: 'Farewell', description: 'خطبة الوداع وتمام الرسالة ووفاة النبي ﷺ.', icon: 'flag' },
  { id: 'character', ar: 'الشمائل والأخلاق', en: 'Character', description: 'صفات النبي ﷺ الخَلقية والخُلقية وهديه في الحياة.', icon: 'heart' },
  { id: 'companions', ar: 'الصحابة', en: 'Companions', description: 'سير أصحاب النبي ﷺ ومواقفهم الخالدة.', icon: 'users' },
  { id: 'civilization', ar: 'الحضارة والعلم', en: 'Civilization and Knowledge', description: 'أثر الرسالة في العلم والعمران والقيم الإنسانية.', icon: 'landmark' },
  { id: 'history', ar: 'التاريخ الإسلامي', en: 'Islamic History', description: 'محطات من التاريخ الإسلامي بعد عصر النبوة.', icon: 'scroll' },
];

export const CONTENT_TYPES = [
  { id: 'seerah', ar: 'سيرة', en: 'Seerah' },
  { id: 'event', ar: 'حدث', en: 'Event' },
  { id: 'story', ar: 'قصة', en: 'Story' },
  { id: 'interactive', ar: 'تفاعلي', en: 'Interactive' },
  { id: 'video', ar: 'فيديو', en: 'Video' },
  { id: 'audio', ar: 'صوتي', en: 'Audio' },
  { id: 'reading', ar: 'قراءة', en: 'Reading' },
  { id: 'quiz', ar: 'اختبار', en: 'Quiz' },
  { id: 'activity', ar: 'نشاط', en: 'Activity' },
  { id: 'resource', ar: 'مصدر', en: 'Resource' },
];

export const AGE_GROUPS = [
  { id: 'children', ar: 'للأطفال', en: 'Children' },
  { id: 'teens', ar: 'للناشئة', en: 'Teens' },
  { id: 'adults', ar: 'للكبار', en: 'Adults' },
  { id: 'family', ar: 'للأسرة', en: 'Family' },
  { id: 'all', ar: 'للجميع', en: 'All Ages' },
];

export const LEVELS = [
  { id: 'beginner', ar: 'مختصر', en: 'Concise' },
  { id: 'intermediate', ar: 'مفصّل', en: 'Detailed' },
  { id: 'advanced', ar: 'بحثي', en: 'Research' },
];
