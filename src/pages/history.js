// التاريخ الإسلامي (v27+v31): يبدأ من مولد النبي ﷺ — السيرة، الردة، العراق وفارس، الشام والروم، فتح مصر،
// وخالد بن الوليد. موسوعة متنامية موثقة — لا ندّعي اكتمالها.
import { esc, breadcrumb, empty } from '../components/ui.js';
import { icon } from '../components/icons.js';
import { imgTag, photoCover } from '../components/images.js';
import { placeMap, placeMapCard } from '../components/map.js';
import { HISTORY_ARCS, HISTORY_EVENTS, arcEvents, historyArcById, historyEventById, khalidEvents, historyCompleteness } from '../data/history.js';
import { sourcesLib } from '../services/repository-ency.js';
import { journeyByEvent, journeyBySlug } from '../data/journeys.js';

const srcName = id => sourcesLib().find(s => s.id === id);
const levelBadge = e => { const c = historyCompleteness(e); return `<span class="badge ${c.level === 'مفصّل' ? 'badge-gold' : ''}">${c.level} — ${c.words} كلمة</span>`; };
const eventCard = e => `<a class="card content-card" href="#/history/event/${e.id}">${photoCover(e.img, e.title)}<div class="card-body"><span class="badge">${esc(e.dateAH)}</span>${levelBadge(e)}${e.khalid ? '<span class="badge badge-gold">خالد بن الوليد</span>' : ''}<h3>${esc(e.title)}</h3><p class="text-muted">${esc(e.background.slice(0, 110))}…</p><p class="meta">${icon('landmark', 14)} ${esc(e.place.name)}</p></div></a>`;

export function History() {
  const detailed = HISTORY_EVENTS.filter(e => historyCompleteness(e).level === 'مفصّل').length;
  return `<section class="section container">
  <p class="eyebrow">موسوعة متنامية موثقة بالمصادر المعتمدة</p>
  <h1>التاريخ الإسلامي</h1>
  <p class="hero-lead">من مولد النبي ﷺ في عام الفيل وسيرته إلى وفاته، ثم حروب الردة وسقوط إمبراطوريتي فارس والروم وفتح بيت المقدس ومصر: ${HISTORY_EVENTS.length} حدثًا في ${HISTORY_ARCS.length} أقواس، منها ${detailed} مادة مفصلة والباقي جزئي قيد الاستكمال — لا ندّعي اكتمال التغطية، ولا نختلق أعدادًا للجيوش والقتلى؛ حيث تختلف المصادر نقول: تختلف المصادر.</p>
  <p class="card-actions"><a class="btn btn-gold btn-lg" href="#/history/khalid">${icon('shield', 18)} خالد بن الوليد — سيف الله المسلول</a>
  <a class="btn btn-outline btn-lg" href="#/references">${icon('scroll', 18)} مصادر هذا القسم في باب المراجع</a></p>
  ${(() => { const j = journeyBySlug('yarmouk'); return `<article class="card benefit mt-6 journey-featured">${imgTag(j.hero.src, 'card-thumb', { w: 800, h: 533 })}<div><p class="eyebrow">الرحلات السينمائية — محرك السرد</p><h2>${esc(j.title)}</h2><p class="text-muted">${esc(j.summary)}</p><p class="meta">${esc(j.period)} — ${j.chapters.length} فصول، بمصادرها وخرائطها. ولكل حدث في هذا القسم رحلته السينمائية من مادته الموثقة.</p><p class="card-actions"><a class="btn btn-gold btn-lg" href="#/journey/${j.slug}">${icon('route', 18)} ابدأ الرحلة السينمائية</a><a class="btn btn-outline btn-lg" href="#/journeys">كل الرحلات السينمائية</a></p></div></article>`; })()}
  ${HISTORY_ARCS.map(a => `<section class="mt-8"><div class="arc-head">${imgTag(a.img, 'card-thumb arc-thumb')}<div><h2><a href="#/history/${a.id}">${esc(a.title)}</a></h2><p class="meta">${esc(a.period)} — ${arcEvents(a.id).length} حدثًا في السجل</p><p>${esc(a.desc)}</p></div></div>
  <div class="grid grid-3 mt-6">${arcEvents(a.id).slice(0, 3).map(eventCard).join('')}</div>
  <p class="mt-6"><a class="btn btn-primary" href="#/history/${a.id}">كل أحداث ${esc(a.title)} بالترتيب ${icon('route', 16)}</a></p></section>`).join('')}
  </section>`;
}

export function HistoryArc(ctx) {
  const a = historyArcById(ctx.params.id);
  if (!a) return `<section class="section container">${empty('القوس غير موجود', 'ربما تغير الرابط.', '#/history', 'عودة إلى التاريخ الإسلامي')}</section>`;
  const evs = arcEvents(a.id);
  return `<section class="section container">${breadcrumb([{ label: 'الرئيسية', href: '#/' }, { label: 'التاريخ الإسلامي', href: '#/history' }, { label: a.title }])}
  <p class="eyebrow">${esc(a.period)}</p><h1>${esc(a.title)}</h1><p class="hero-lead">${esc(a.desc)}</p>
  <div class="history-map">${placeMap(evs.map(e => e.place), { title: 'خريطة توضيحية لأحداث ' + a.title })}</div>
  <ol class="arc-timeline mt-8">${evs.map((e, i) => `<li class="arc-step"><span class="arc-dot" aria-hidden="true">${i + 1}</span><div>${eventCard(e)}</div></li>`).join('')}</ol>
  <nav class="mt-8 card-actions">${HISTORY_ARCS.filter(x => x.id !== a.id).map(x => `<a class="btn btn-outline btn-sm" href="#/history/${x.id}">${esc(x.title)}</a>`).join('')}</nav>
  </section>`;
}

export function HistoryEvent(ctx) {
  const e = historyEventById(ctx.params.id);
  if (!e) return `<section class="section container">${empty('الحدث غير موجود', 'ربما تغير الرابط أو لم يضف بعد إلى سجل التاريخ الإسلامي.', '#/history', 'عودة إلى التاريخ الإسلامي')}</section>`;
  const a = historyArcById(e.arc), sibs = arcEvents(e.arc), i = sibs.findIndex(x => x.id === e.id);
  const prev = sibs[i - 1], next = sibs[i + 1];
  return `<article class="section container narrow">${breadcrumb([{ label: 'الرئيسية', href: '#/' }, { label: 'التاريخ الإسلامي', href: '#/history' }, { label: a.title, href: '#/history/' + a.id }, { label: e.title }])}
  <div class="ref-cover">${imgTag(e.img, 'card-thumb', { eager: true })}<p class="meta">صورة توضيحية لأجواء الحدث — ليست صورة أرشيفية ولا تصور أشخاصًا.</p></div>
  <p class="eyebrow mt-6">${esc(a.title)} — ${esc(e.dateAH)}</p><h1>${esc(e.title)}</h1>
  <div class="meta"><span class="badge">${icon('landmark', 14)} ${esc(e.place.name)}</span>${levelBadge(e)}${e.khalid ? '<a class="badge badge-gold" href="#/history/khalid">من معارك خالد بن الوليد</a>' : ''}</div>
  ${journeyByEvent(e.id) ? `<p class="mt-6"><a class="btn btn-gold btn-lg" href="#/journey/${journeyByEvent(e.id).slug}">${icon('route', 18)} ابدأ الرحلة السينمائية</a></p>` : ''}
  <section class="card benefit mt-6"><h2>${icon('users')} الأطراف والقادة</h2><p>${esc(e.leaders)}</p></section>
  <section class="mt-6"><h2>الخلفية والأسباب</h2><p>${esc(e.background)}</p></section>
  <section class="mt-6"><h2>سرد الحدث</h2>${e.narrative.map(p => `<p>${esc(p)}</p>`).join('')}</section>
  <section class="mt-6"><h2>النتيجة والأثر</h2><p>${esc(e.outcome)}</p></section>
  <section class="card benefit mt-6"><h2>${icon('target')} دروس مستفادة</h2><ul>${e.lessons.map(l => `<li>${esc(l)}</li>`).join('')}</ul></section>
  ${placeMapCard(e.place, HISTORY_EVENTS.map(x => x.place))}
  <section class="card benefit mt-6"><h2>${icon('scroll')} المصادر المعتمدة</h2>
  <p>${e.sources.map(id => { const s = srcName(id); return s ? `<a class="chip" href="#/references/${id}">${esc(s.title)} — ${esc(s.author)}</a>` : ''; }).join(' ')}</p>
  <p class="meta">حيث تختلف المصادر في الأعداد أو التواريخ نصرّح بذلك في متن المادة ولا نجزم برقم. لاحظت معلومة تحتاج مراجعة؟ <a href="#/contact?topic=${encodeURIComponent('تصحيح تاريخي: ' + e.title)}">أرسل ملاحظتك</a>.</p></section>
  <nav class="mt-8 card-actions">${prev ? `<a class="btn btn-outline" href="#/history/event/${prev.id}">السابق: ${esc(prev.title)}</a>` : ''}${next ? `<a class="btn btn-primary" href="#/history/event/${next.id}">التالي: ${esc(next.title)}</a>` : `<a class="btn btn-primary" href="#/history">عودة إلى أقواس التاريخ الإسلامي</a>`}</nav>
  </article>`;
}

export function KhalidPage() {
  const evs = khalidEvents();
  return `<section class="section container">${breadcrumb([{ label: 'الرئيسية', href: '#/' }, { label: 'التاريخ الإسلامي', href: '#/history' }, { label: 'خالد بن الوليد' }])}
  <p class="eyebrow">سيف الله المسلول</p><h1>خالد بن الوليد رضي الله عنه</h1>
  <p class="hero-lead">قائد لم يُهزم في معركة قط على المشهور من سيرته: كسر طليحة ومسيلمة في الردة، وفتح العراق من كاظمة إلى الفراض في سنة، وعبر بادية الشام، وقاد المسلمين في أجنادين واليرموك، ثم أطاع عزله وقاتل جنديًا تحت أبي عبيدة. هنا معاركه في سجل التاريخ الإسلامي مرتبة، وسيرته الكاملة في موسوعة الصحابة.</p>
  <p class="card-actions"><a class="btn btn-gold btn-lg" href="#/companion/khalid-ibn-al-walid">${icon('users', 18)} سيرته في موسوعة الصحابة</a>
  <a class="btn btn-outline btn-lg" href="#/history">${icon('route', 18)} كل أقواس التاريخ الإسلامي</a></p>
  <div class="history-map">${placeMap(evs.map(e => e.place), { title: 'خريطة توضيحية لمعارك خالد بن الوليد' })}</div>
  <h2 class="mt-8">معاركه في السجل (${evs.length})</h2>
  <ol class="arc-timeline mt-6">${evs.map((e, i) => `<li class="arc-step"><span class="arc-dot" aria-hidden="true">${i + 1}</span><div>${eventCard(e)}</div></li>`).join('')}</ol>
  <section class="card benefit mt-8"><h2>${icon('shield')} دروس من سيرته</h2><ul>
  <li>العبقرية التكتيكية: الكمين في الولجة، والكراديس في اليرموك، ومسيرة بادية الشام.</li>
  <li>التجرد والإخلاص: عزله عمر عن القيادة فقاتل جنديًا ولم يتغير قلبه.</li>
  <li>السرعة والحسم مع حفظ العهود في صلح الحيرة ودمشق.</li></ul></section>
  </section>`;
}
