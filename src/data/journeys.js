// SIRAJ Immersive Storytelling Engine — story data (v28).
// A new cinematic story = one object here (data only, no new page code).
// Schema documented in docs/STORY-ENGINE.md. Pilot: اليرموك, restructured
// editorially from the EXISTING verified history article — every paragraph
// below is referenced from that article, never rewritten or invented;
// disputed numbers/dates stay flagged exactly as the article flags them.
import { historyEventById } from './history.js';

const y = historyEventById('yarmouk');
const P = i => y.narrative[i];

export const JOURNEYS = [{
  id: 'yarmouk',
  slug: 'yarmouk',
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
}];

export const journeyBySlug = slug => JOURNEYS.find(j => j.slug === slug);
export const journeyByEvent = eventId => JOURNEYS.find(j => j.id === eventId);
