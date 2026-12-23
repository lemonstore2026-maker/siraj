// SIRAJ cinematic illustrative images (v19 homepage + v20 all pages,
// Mahmoud 2026-12-22: «عايز صور حية لكامل الصفحات داخل الموقع»).
// Original generated artwork only: architecture, nature, objects and
// animals without riders — never people/figures/silhouettes, never the
// Prophet ﷺ or companions, no fake readable text, never archival.
// Every alt is labelled «صورة توضيحية»; decorative thumbs are aria-hidden.
const escAttr = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const IMG_ALT = {
  'hero': 'مسجد بقبة خضراء ومآذن مضيئة وقت الغسق وطريق ذهبي في الصحراء',
  'cat-quran': 'مصحف مفتوح على كرسي خشبي بنور ذهبي',
  'cat-seerah': 'ساحة مسجد بقبة خضراء ومآذن ونخيل وقت الغروب',
  'cat-history': 'قافلة جمال بلا ركاب في الصحراء قرب حصن قديم',
  'cat-sunnah': 'مخطوطات جلدية قديمة ومصباح نحاسي',
  'cat-stories': 'قوس إسلامي مزخرف وفوانيس ومخطوط وريشة',
  'cat-kaaba': 'الكعبة المشرفة وساحتها فارغة وقت الغسق',
  'map-parchment': 'خريطة برشمانية قديمة لجزيرة العرب بلا أسماء',
  'quiz': 'علامة استفهام مضيئة فوق كتاب مفتوح',
  'library': 'مكتبة تاريخية بأرفف مخطوطات ونوافذ مقوسة',
  'media': 'مدينة حصينة بقباب ومآذن وقت الغروب',
  'story-halima': 'وادٍ صحراوي وبئر ماء ونخيل وقت الفجر',
  'story-black-stone': 'ركن الكعبة والحجر الأسود في إطاره الفضي وقت الغسق',
  'story-khadija': 'ساحة تجارية قديمة ببضائع وموازين وجمال مستريحة بلا ركاب',
  'story-bilal': 'مئذنة مسجد في المدينة مع أول ضوء الفجر ونخيل',
  'story-najashi': 'ساحل البحر الأحمر وسفن شراعية وجبال الحبشة الخضراء',
  'story-asma': 'مدخل غار جبلي وقربة ماء وحبل على صخرة وقت الغسق',
  'story-musab': 'بستان نخيل في المدينة وقناة ماء وبوابة مقوسة',
  'story-salman': 'حديقة فارسية بقنوات ماء وسرو ونخيل وقت الغسق',
  'story-zayd': 'طريق صحراوي إلى بيت في واحة نخيل وقت الغروب',
  'cat-cave': 'فتحة غار جبلي يدخلها نور ذهبي فوق وادٍ صحراوي',
  'comp-courtyard': 'صحن مسجد تاريخي بأقواس ونافورة وقبة خضراء',
  'comp-garden': 'حديقة إسلامية بورود ونافورة وفوانيس وقت الغسق',
  'comp-sea': 'ساحل بحر هادئ وسفن شراعية ونخيل وقت الفجر',
  'comp-fortress': 'حصن صحراوي قديم على تل صخري وواحة نخيل',
  'event-valley': 'وادٍ صحراوي بآبار ونخيل بين جبال وقت الفجر',
  'event-trench': 'خندق دفاعي محفور في الأرض أمام بساتين نخيل وجبل',
  'event-oasis': 'واحة ماء صافية تعكس النخيل بين صخور',
  'event-pass': 'ممر جبلي ضيق بين منحدرات صخرية وقت الغسق',
  'prayer-dawn': 'مآذن وقبة خضراء في سماء الفجر وهلال',
  'kids-header': 'حديقة قصصية مبهجة بمسجد صغير وطائرات ورقية ونخيل وجمل بلا راكب'
};
export const imgAlt = name => (IMG_ALT[name] || 'مشهد من العمارة والطبيعة') + ' — صورة توضيحية';
export const imgSrc = name => `assets/images/${name}.webp`;

// <img> with declared size (anti-CLS), lazy by default, Arabic alt.
export function imgTag(name, cls = '', { w = 800, h = 533, eager = false, decorative = false } = {}) {
  return `<img class="${cls}" src="${imgSrc(name)}" alt="${decorative ? '' : escAttr(imgAlt(name))}"${decorative ? ' aria-hidden="true"' : ''} width="${w}" height="${h}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}
// Card/detail cover: photo + emerald gradient + optional calligraphy title
// (name covers keep the person's/event's name, never a portrait).
export function photoCover(name, title = '', extraCls = '') {
  return `<div class="cover photo-cover ${extraCls}">${imgTag(name, 'cover-photo')}${title ? `<span class="calligraphy cover-title">${escAttr(title)}</span>` : ''}</div>`;
}
// Wide header band image (page heroes): decorative, title text sits above.
export const bandImg = name => imgTag(name, 'page-hero-img', { w: 1600, h: 700, decorative: true });

const hash = s => { let x = 0; for (const ch of String(s)) x = (x * 31 + ch.codePointAt(0)) >>> 0; return x; };
const pick = (pool, id) => pool[hash(id) % pool.length];

// ---- Stories: one thematic cover per story setting (9) ----
export const STORY_IMG = {
  halima: 'story-halima', 'black-stone': 'story-black-stone', khadija: 'story-khadija',
  bilal: 'story-bilal', najashi: 'story-najashi', asma: 'story-asma',
  musab: 'story-musab', salman: 'story-salman', 'zayd-umm-ayman': 'story-zayd'
};
// ---- Lessons/articles: per-lesson override, else by category ----
const LESSON_IMG = {
  birth: 'cat-kaaba', 'bani-sad': 'story-halima', 'youth-trust': 'story-khadija',
  'revelation-start': 'cat-cave', 'secret-dawah': 'media',
  'public-dawah-abyssinia': 'story-najashi', 'sorrow-taif': 'comp-garden',
  'isra-miraj': 'cat-seerah', aqaba: 'event-pass', hijra: 'cat-history',
  'madina-building': 'cat-seerah', badr: 'event-valley', hudaybiyyah: 'event-oasis',
  'conquest-makkah': 'cat-kaaba', farewell: 'cat-kaaba', shamail: 'cat-stories',
  'abu-bakr': 'comp-courtyard', 'civilization-science': 'library'
};
export const CATEGORY_IMG = {
  'before-prophethood': 'cat-kaaba', revelation: 'cat-cave', meccan: 'media',
  migration: 'cat-history', medinan: 'cat-seerah', 'major-events': 'event-valley',
  farewell: 'cat-kaaba', character: 'cat-stories', companions: 'comp-courtyard',
  civilization: 'library', history: 'cat-history'
};
export const contentImg = item => item.type === 'story'
  ? (STORY_IMG[item.id] || 'cat-stories')
  : (LESSON_IMG[item.id] || CATEGORY_IMG[item.category] || 'cat-stories');

export const PATH_IMG = {
  'path-children': 'kids-header', 'path-seerah-journey': 'hero',
  'path-family': 'comp-garden', 'path-advanced': 'library',
  'path-companions': 'comp-courtyard'
};
export const pathImg = p => PATH_IMG[p.id] || 'cat-history';
export const QUIZ_IMG = {
  'quiz-foundations': 'quiz', 'quiz-hijra-madina': 'cat-history',
  'quiz-major-events': 'event-valley'
};
export const quizImg = q => QUIZ_IMG[q.id] || 'quiz';

// ---- Companions: theme by category, abstract/architectural only ----
const COMP_PRIORITY = [
  ['women', 'comp-garden'], ['scribes', 'cat-sunnah'], ['scholars', 'library'],
  ['narrators', 'cat-sunnah'], ['leaders', 'comp-fortress'], ['badr', 'event-valley'],
  ['ridwan', 'event-oasis'], ['ansar', 'story-musab'], ['muhajirun', 'cat-history'],
  ['rashidun', 'cat-seerah'], ['ten', 'comp-courtyard'], ['early', 'media']
];
const COMP_POOL = ['comp-courtyard', 'comp-garden', 'comp-sea', 'comp-fortress', 'cat-sunnah', 'library', 'story-musab', 'cat-seerah'];
export function companionImg(c) {
  for (const [cat, img] of COMP_PRIORITY) if ((c.categories || []).includes(cat)) return img;
  return pick(COMP_POOL, c.id);
}

// ---- Ghazawat/saraya: cover by setting ----
const EVENT_IMG = {
  'al-abwa': 'event-oasis', buwat: 'event-pass', 'al-ushayra': 'cat-history',
  'badr-first': 'event-valley', badr: 'event-valley', 'banu-qaynuqa': 'media',
  'al-sawiq': 'cat-history', 'dhu-amar': 'event-pass', buhran: 'event-oasis',
  uhud: 'event-pass', 'banu-nadir': 'comp-garden', 'dhat-al-riqa': 'event-pass',
  'badr-al-mawid': 'event-valley', 'dumat-al-jandal-1': 'comp-fortress',
  'banu-mustaliq': 'event-oasis', khandaq: 'event-trench',
  'banu-qurayza': 'comp-fortress', 'dhu-qarad': 'event-oasis',
  'banu-lihyan': 'event-pass', hudaybiyyah: 'event-oasis', khaybar: 'comp-fortress',
  'wadi-al-qura': 'event-oasis', 'umrat-al-qada': 'cat-kaaba', mutah: 'comp-fortress',
  'fath-makkah': 'cat-kaaba', hunayn: 'event-pass', taif: 'comp-garden',
  tabuk: 'event-pass', 'mutah-cross-ref': 'comp-fortress'
};
const EVENT_POOL = ['cat-history', 'event-pass', 'event-oasis', 'event-valley', 'comp-sea', 'comp-fortress'];
export function eventImg(e) {
  if (EVENT_IMG[e.id]) return EVENT_IMG[e.id];
  const id = String(e.id || '');
  if (/sif-al-bahr|sea|bahr/.test(id)) return 'comp-sea';
  if (/yemen/.test(id)) return 'comp-garden';
  if (/khaybar|fadak|dumat/.test(id)) return 'comp-fortress';
  if (/makkah/.test(id)) return 'cat-kaaba';
  if (e.type === 'bath' || e.type === 'delegation') return 'story-musab';
  return pick(EVENT_POOL, id);
}

// ---- Timeline stations: thumbnail per station theme (all 19) ----
export const TIMELINE_IMG = {
  'tl-birth': 'cat-kaaba', 'tl-bani-sad': 'story-halima', 'tl-mother-death': 'event-oasis',
  'tl-marriage': 'story-khadija', 'tl-black-stone': 'story-black-stone',
  'tl-revelation': 'cat-cave', 'tl-secret': 'media', 'tl-abyssinia': 'story-najashi',
  'tl-boycott': 'event-pass', 'tl-sorrow': 'comp-garden', 'tl-isra': 'cat-seerah',
  'tl-aqaba': 'event-pass', 'tl-hijra': 'cat-history', 'tl-madina': 'cat-seerah',
  'tl-badr': 'event-valley', 'tl-hudaybiyyah': 'event-oasis',
  'tl-conquest': 'cat-kaaba', 'tl-farewell': 'cat-kaaba', 'tl-death': 'cat-seerah'
};
export const timelineImg = e => TIMELINE_IMG[e.id] || 'cat-history';

// ---- Sources & locations ----
const SOURCE_IMG = {
  'seerah-core': 'cat-sunnah', 'companions-backbone': 'library',
  'expanded-biographies': 'comp-courtyard', virtues: 'comp-garden',
  'hadith-verification': 'cat-quran', auxiliary: 'media'
};
export const sourceImg = x => SOURCE_IMG[(x.categories || [])[0]] || pick(['cat-sunnah', 'library', 'media'], x.id);
const LOCATION_IMG = {
  makkah: 'cat-kaaba', madinah: 'cat-seerah', abyssinia: 'story-najashi',
  yemen: 'comp-garden', badr: 'event-valley', khaybar: 'comp-fortress',
  taif: 'comp-garden', tabuk: 'event-pass', hudaybiyyah: 'event-oasis',
  uhud: 'event-pass', khandaq: 'event-trench', hunayn: 'event-pass',
  mutah: 'comp-fortress', 'dumat-al-jandal': 'comp-fortress'
};
export const locationImg = l => LOCATION_IMG[l.id] || pick(EVENT_POOL, l.id);

// ---- Page header bands (route -> image); detail pages use their cover ----
export const PAGE_IMG = {
  library: 'library', stories: 'cat-stories', timeline: 'hero',
  companions: 'comp-courtyard', ghazawat: 'event-valley', saraya: 'cat-history',
  sources: 'library', references: 'library', history: 'cat-history', locations: 'map-parchment', contact: 'cat-stories',
  privacy: 'cat-stories', terms: 'cat-stories', disclaimer: 'cat-stories',
  'design-system': 'media', about: 'hero'
};
