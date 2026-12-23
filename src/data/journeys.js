// SIRAJ Immersive Storytelling Engine — story data (v28 pilot, v29 generalized
// at Mahmoud's approval «اعتمدت التجربة، عمّم المحرك يا ديب»).
// A new cinematic story = one object here (data only, no new page code).
// Schema documented in docs/STORY-ENGINE.md. Pilot اليرموك stays handcrafted
// exactly as approved; every other journey is GENERATED below from the
// existing verified articles (56 history events incl. Seerah arc from the birth + 10 detailed ghazawat) —
// paragraphs are referenced verbatim, never rewritten or invented; disputed
// numbers/dates stay flagged exactly as the articles flag them.
import { historyEventById, HISTORY_ARCS, HISTORY_EVENTS, arcEvents } from './history.js';
import { GHAZAWAT, LOCATIONS } from './encyclopedia.js';
import { companionByIdSeed } from './companions.js';
import { eventImg, imgAlt } from '../components/images.js';

const y = historyEventById('yarmouk');
const P = i => y.narrative[i];

const YARMOUK = {
  id: 'yarmouk',
  slug: 'yarmouk',
  kind: 'history', eventId: 'yarmouk',
  group: 'sham-rome', groupTitle: 'الشام والروم — كسر الإمبراطورية البيزنطية',
  title: 'اليرموك — كسر الروم في الشام',
  summary: 'حين حشد هرقل جيشه لاسترداد الشام، انسحب المسلمون من المدن المفتوحة وتجمّعوا عند وادي اليرموك، فكانت المعركة التي حسمت مصير الشام كله.',
  period: '15هـ — الشام والروم',
  dateLabel: y.dateAH,
  place: y.place,
  backHref: '#/history/event/yarmouk',
  backLabel: 'المقال الكامل في التاريخ الإسلامي',
  hero: {
    src: 'event-pass',
    alt: 'ممر جبلي ضيق بين منحدرات صخرية وقت الغسق — صورة توضيحية',
    credit: 'عمل فني توضيحي من مكتبة صور سِراج — ليست صورة أرشيفية ولا تصوّر أشخاصًا',
    type: 'illustration'
  },
  chapters: [
    {
      id: 'context', title: 'مدخل السياق: هرقل يسترد الشام',
      sections: [
        { type: 'text', paragraphs: [y.background] },
        { type: 'timeline', items: [
          { date: 'قبل اليرموك', title: 'فتح دمشق وحمص', text: 'تقدّم المسلمون في الشام وسقطت مدنه الكبرى تباعًا.' },
          { date: '15هـ', title: 'حشد هرقل', text: 'جمع هرقل جيشًا عظيمًا من الروم والأرمن وعرب الشام الموالين له لمعركة فاصلة.' },
          { date: '15هـ', title: 'الانسحاب والتجمّع', text: 'انسحب المسلمون من المدن المفتوحة وتجمّعوا عند وادي اليرموك.' },
          { date: '15هـ', title: 'المعركة والحسم', text: 'انكسر جيش الروم الميداني في الشام كسرًا لا جبر له.' }
        ] },
        { type: 'map', place: y.place, caption: 'موضع وادي اليرموك في جنوب الشام — إحداثيات تقريبية للتوضيح، ليست مسحًا أثريًا.' }
      ]
    },
    {
      id: 'withdrawal', title: 'الانسحاب والتجمّع وردّ الجزية',
      sections: [
        { type: 'text', paragraphs: [P(0)] },
        { type: 'entity', entityType: 'person', entityId: 'abu-ubayda', role: 'القائد العام لجيوش الشام' }
      ]
    },
    {
      id: 'ground', title: 'أرض المعركة وتنظيم الكراديس',
      sections: [
        { type: 'text', paragraphs: [P(1)] },
        { type: 'image', src: 'event-pass', caption: 'وادٍ عميق تحفّ به الأخاديد والمنحدرات — أجواء توضيحية لأرض اليرموك، لا تصوير للمشهد التاريخي نفسه.', credit: 'مكتبة صور سِراج', visualType: 'illustration' },
        { type: 'entity', entityType: 'person', entityId: 'khalid-ibn-al-walid', role: 'قائد الميدان والفرسان على المشهور' }
      ]
    },
    {
      id: 'battle-days', title: 'جيشان وجهًا لوجه وأيام القتال',
      sections: [
        { type: 'text', paragraphs: [P(2), P(3)] }
      ]
    },
    {
      id: 'decisive', title: 'الضربة الحاسمة',
      sections: [
        { type: 'text', paragraphs: [P(4)] },
        { type: 'image', src: 'cat-history', caption: 'صحراء وحصن قديم وقت الغسق — صورة توضيحية لأجواء الشام، ليست أرشيفية.', credit: 'مكتبة صور سِراج', visualType: 'illustration' }
      ]
    },
    {
      id: 'aftermath', title: 'ما بعد اليرموك: سقوط الشام الرومي',
      sections: [
        { type: 'text', paragraphs: [P(5), P(6)] },
        { type: 'entity', entityType: 'event', entityId: 'damascus', role: 'استعادها المسلمون بعد اليرموك' },
        { type: 'entity', entityType: 'event', entityId: 'jerusalem', role: 'فتح بيت المقدس بعد كسر الروم في الشام' },
        { type: 'entity', entityType: 'event', entityId: 'ajnadayn', role: 'أول نصر على الروم قبل اليرموك' }
      ]
    },
    {
      id: 'conclusion', title: 'الخاتمة والتوثيق',
      sections: [
        { type: 'text', paragraphs: [P(7), y.outcome] },
        { type: 'lessons', items: y.lessons },
        { type: 'sources' }
      ]
    }
  ],
  relatedEntities: [
    { entityType: 'person', entityId: 'khalid-ibn-al-walid' },
    { entityType: 'person', entityId: 'abu-ubayda' },
    { entityType: 'event', entityId: 'damascus' },
    { entityType: 'event', entityId: 'jerusalem' },
    { entityType: 'event', entityId: 'ajnadayn' }
  ],
  sources: [...y.sources]
};


// ---------------------------------------------------------------------------
// v29 generalization builder — data-driven journeys from existing articles.
// Chapter titles are neutral editorial labels only; every narrative paragraph,
// lesson and timeline fact comes verbatim from the source article/registry.
// ---------------------------------------------------------------------------
const CREDIT = 'عمل فني توضيحي من مكتبة صور سِراج — ليست صورة أرشيفية ولا تصوّر أشخاصًا';
const heroOf = img => ({ src: img, alt: imgAlt(img), credit: CREDIT, type: 'illustration' });
const excerpt = (text, n = 175) => {
  const t = String(text || '').trim();
  return t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, '') + '…';
};
// Split narrative paragraphs into 3 sequential phases, order preserved.
const phases = paras => {
  const n = paras.length, a = Math.ceil(n / 3), b = Math.ceil((n - a) / 2);
  return [paras.slice(0, a), paras.slice(a, a + b), paras.slice(a + b)].filter(x => x.length);
};
const PHASE_TITLES = ['سرد الحدث — البداية', 'سرد الحدث — التطورات', 'سرد الحدث — الحسم والتبعات'];
const timelineOf = (prev, cur, next) => ({
  type: 'timeline',
  items: [prev, cur, next].filter(Boolean).map(x => ({
    date: x.dateAH, title: x.title, text: x.placeName
  }))
});

// Leaders named in a history article -> companion profile, only where the
// profile verifiably exists (checked against the companions registry).
const LEADER_ALIASES = {
  'أبو بكر الصديق': 'abu-bakr', 'عمر بن الخطاب': 'umar',
  'أبو عبيدة بن الجراح': 'abu-ubayda', 'أسامة بن زيد': 'usama',
  'طلحة بن عبيد الله': 'talha', 'الزبير بن العوام': 'zubayr',
  'خالد بن الوليد': 'khalid-ibn-al-walid', 'معاذ بن جبل': 'muadh',
  'زيد بن ثابت': 'zayd-ibn-thabit', 'سعد بن أبي وقاص': 'saad-ibn-abi-waqqas',
  'عمرو بن العاص': 'amr-ibn-al-as', 'خديجة بنت خويلد': 'khadija',
  'علي بن أبي طالب': 'ali', 'حمزة بن عبد المطلب': 'hamza',
  'جعفر بن أبي طالب': 'jafar', 'بلال بن رباح': 'bilal',
  'مصعب بن عمير': 'musab', 'سعد بن معاذ': 'saad-ibn-muadh',
  'أسيد بن حضير': 'usayd-ibn-hudayr', 'زيد بن حارثة': 'zayd-ibn-haritha',
  'عثمان بن عفان': 'uthman', 'أسماء بنت أبي بكر': 'asma'
};
const leaderEntities = leaders => String(leaders || '').split('،')
  .map(x => LEADER_ALIASES[x.trim()])
  .filter(id => id && companionByIdSeed(id))
  .slice(0, 3)
  .map(id => ({ type: 'entity', entityType: 'person', entityId: id, role: 'من قادة هذا الحدث' }));

function historyJourney(e) {
  const arc = HISTORY_ARCS.find(a => a.id === e.arc);
  const sibs = arcEvents(e.arc), i = sibs.findIndex(x => x.id === e.id);
  const prev = sibs[i - 1], next = sibs[i + 1];
  const asTl = x => x && ({ dateAH: x.dateAH, title: x.title, placeName: x.place.name });
  const parts = phases(e.narrative);
  const sceneImg = arc && arc.img !== e.img ? arc.img : e.img;
  return {
    id: e.id, slug: e.id, kind: 'history', eventId: e.id,
    group: e.arc, groupTitle: arc ? arc.title : 'التاريخ الإسلامي',
    title: e.title, summary: excerpt(e.background),
    period: `${arc ? arc.title : 'التاريخ الإسلامي'} — ${e.dateAH}`,
    dateLabel: e.dateAH, place: e.place,
    backHref: '#/history/event/' + e.id,
    backLabel: 'المقال الكامل في التاريخ الإسلامي',
    hero: heroOf(e.img),
    chapters: [
      { id: 'context', title: 'مدخل السياق', sections: [
        { type: 'text', paragraphs: [e.background] },
        timelineOf(asTl(prev), asTl(e), asTl(next)),
        { type: 'map', place: e.place, caption: `موضع ${e.place.name} — إحداثيات تقريبية للتوضيح، ليست مسحًا أثريًا.` }
      ] },
      ...parts.map((paras, k) => ({ id: 'narrative-' + (k + 1), title: PHASE_TITLES[k], sections: [
        { type: 'text', paragraphs: paras },
        ...(k === 0 ? leaderEntities(e.leaders) : []),
        ...(k === 1 ? [{ type: 'image', src: sceneImg,
          caption: `أجواء توضيحية مرتبطة بـ${e.place.name} — ليست صورة أرشيفية ولا تصوّر أشخاصًا.`,
          credit: 'مكتبة صور سِراج', visualType: 'illustration' }] : [])
      ] })),
      { id: 'conclusion', title: 'النتيجة والدروس والتوثيق', sections: [
        { type: 'text', paragraphs: [e.outcome] },
        { type: 'lessons', items: e.lessons },
        ...(prev ? [{ type: 'entity', entityType: 'event', entityId: prev.id, role: 'الحدث السابق في هذا القوس' }] : []),
        ...(next ? [{ type: 'entity', entityType: 'event', entityId: next.id, role: 'الحدث التالي في هذا القوس' }] : []),
        { type: 'sources' }
      ] }
    ],
    relatedEntities: [
      ...leaderEntities(e.leaders).map(s => ({ entityType: 'person', entityId: s.entityId })),
      ...(prev ? [{ entityType: 'event', entityId: prev.id }] : []),
      ...(next ? [{ entityType: 'event', entityId: next.id }] : [])
    ],
    sources: [...e.sources]
  };
}

// Detailed ghazawat with full encyclopedia articles (detailed.*), in order.
export const GHAZWA_JOURNEY_IDS = ['badr', 'uhud', 'khandaq', 'hudaybiyyah',
  'khaybar', 'mutah', 'fath-makkah', 'hunayn', 'taif', 'tabuk'];

function ghazwaJourney(g, list) {
  const d = g.detailed, i = list.findIndex(x => x.id === g.id);
  const prev = list[i - 1], next = list[i + 1];
  const loc = LOCATIONS.find(l => l.id === g.locationId);
  const asTl = x => {
    if (!x) return null;
    const l = LOCATIONS.find(v => v.id === x.locationId);
    return { dateAH: x.dateAH, title: x.name, placeName: l ? l.name : '' };
  };
  const companions = (g.companionIds || []).filter(id => companionByIdSeed(id)).slice(0, 3)
    .map(id => ({ type: 'entity', entityType: 'person', entityId: id, role: 'من الصحابة المرتبطين بالحدث' }));
  return {
    id: g.id, slug: g.id, kind: 'ghazwa', eventId: g.id,
    group: 'seerah-ghazawat', groupTitle: 'غزوات السيرة النبوية',
    title: g.name, summary: excerpt(g.overview),
    period: `غزوات السيرة النبوية — ${g.dateAH}`,
    dateLabel: g.dateAH, place: loc || null,
    backHref: '#/ghazwa/' + g.id,
    backLabel: 'المقال الكامل في موسوعة الغزوات',
    hero: heroOf(eventImg(g)),
    chapters: [
      { id: 'context', title: 'مدخل السياق', sections: [
        { type: 'text', paragraphs: [g.overview, d.background, d.context].filter(Boolean) },
        timelineOf(asTl(prev), asTl(g), asTl(next)),
        ...(loc ? [{ type: 'map', place: loc, places: LOCATIONS,
          caption: `موضع ${loc.name} — إحداثيات تقريبية للتوضيح، ليست مسحًا أثريًا.` }] : [])
      ] },
      { id: 'leadup', title: 'الأسباب والمقدمات', sections: [
        { type: 'text', paragraphs: [...(d.causes || []), d.leadUp].filter(Boolean) },
        ...companions
      ] },
      { id: 'narrative', title: 'سرد الأحداث', sections: [
        { type: 'text', paragraphs: d.narrative },
        { type: 'image', src: eventImg(g),
          caption: `أجواء توضيحية مرتبطة بـ${loc ? loc.name : g.name} — ليست صورة أرشيفية ولا تصوّر أشخاصًا.`,
          credit: 'مكتبة صور سِراج', visualType: 'illustration' }
      ] },
      { id: 'incidents', title: 'وقائع وقرارات', sections: [
        { type: 'text', paragraphs: [...(d.incidents || []), ...(d.decisions || [])] }
      ] },
      { id: 'conclusion', title: 'النتيجة والآثار والتوثيق', sections: [
        { type: 'text', paragraphs: [d.outcome, d.consequences, d.tierNotes].filter(Boolean) },
        { type: 'lessons', items: d.lessons || g.lessons },
        ...(prev ? [{ type: 'entity', entityType: 'ghazwa', entityId: prev.id, role: 'الغزوة السابقة في هذه الرحلات' }] : []),
        ...(next ? [{ type: 'entity', entityType: 'ghazwa', entityId: next.id, role: 'الغزوة التالية في هذه الرحلات' }] : []),
        { type: 'sources' }
      ] }
    ],
    relatedEntities: [
      ...companions.map(s => ({ entityType: 'person', entityId: s.entityId })),
      ...(prev ? [{ entityType: 'ghazwa', entityId: prev.id }] : []),
      ...(next ? [{ entityType: 'ghazwa', entityId: next.id }] : [])
    ],
    sources: [...g.sources]
  };
}

const ghazwaList = GHAZWA_JOURNEY_IDS
  .map(id => GHAZAWAT.find(g => g.id === id)).filter(g => g && g.detailed);

export const JOURNEY_GROUPS = [
  ...HISTORY_ARCS.slice(0, 1).map(a => ({ id: a.id, title: a.title, period: a.period })),
  { id: 'seerah-ghazawat', title: 'غزوات السيرة النبوية', period: '2–9هـ' },
  ...HISTORY_ARCS.slice(1).map(a => ({ id: a.id, title: a.title, period: a.period }))
];

// Handcrafted Yarmouk keeps its approved form; all other history events are
// generated. Order (v31): Seerah arc from the Prophet's birth first, then
// ghazawat, then Ridda/Persia/Rome/Egypt arcs.
const histJourney = e => (e.id === 'yarmouk' ? YARMOUK : historyJourney(e));
export const JOURNEYS = [
  ...HISTORY_EVENTS.filter(e => e.arc === 'seerah').map(histJourney),
  ...ghazwaList.map(g => ghazwaJourney(g, ghazwaList)),
  ...HISTORY_EVENTS.filter(e => e.arc !== 'seerah').map(histJourney)
];

export const journeyBySlug = slug => JOURNEYS.find(j => j.slug === slug);
export const journeyByEvent = eventId =>
  JOURNEYS.find(j => j.eventId === eventId || j.id === eventId);
export const journeysByGroup = group => JOURNEYS.filter(j => j.group === group);
