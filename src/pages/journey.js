// Cinematic journeys (v28 engine + pilot, v29 generalized): thin pages over
// the reusable engine. Stories are data in src/data/journeys.js only —
// handcrafted Yarmouk plus generated journeys for every history event and
// the ten detailed ghazawat, all from the existing verified articles.
import { esc, breadcrumb, empty } from '../components/ui.js';
import { icon } from '../components/icons.js';
import { photoCover } from '../components/images.js';
import { JOURNEYS, JOURNEY_GROUPS, journeyBySlug, journeysByGroup } from '../data/journeys.js';
import { renderJourney, mountJourney, validateJourney } from '../components/story-engine.js';
import { sourcesLib } from '../services/repository-ency.js';

export function JourneyPage(ctx) {
  const story = journeyBySlug(ctx.params.id);
  if (!story) return `<section class="section container">${empty(
    'الرحلة غير موجودة', 'ربما تغير الرابط أو لم تضف هذه القصة بعد إلى محرك السرد.',
    '#/journeys', 'عودة إلى الرحلات السينمائية')}</section>`;
  const errors = validateJourney(story, new Set(sourcesLib().map(s => s.id)));
  if (errors.length) return `<section class="section container">${empty(
    'الرحلة قيد المراجعة التحريرية', 'بيانات هذه القصة لم تجتز فحص المحرك بعد: ' + errors.join('؛ '),
    '#/journeys', 'عودة إلى الرحلات السينمائية')}</section>`;
  return renderJourney(story);
}
JourneyPage.mount = ctx => {
  const story = journeyBySlug(ctx.params.id);
  if (story) mountJourney(story, ctx);
};

const journeyCard = j => `<article class="card content-card">${photoCover(j.hero.src, j.title)}
<div class="card-body"><div class="meta"><span class="badge badge-gold">${esc(j.dateLabel || j.period)}</span>
<span>${j.chapters.length} فصول</span>${j.place ? `<span>${icon('landmark', 14)} ${esc(j.place.name)}</span>` : ''}</div>
<h3><a href="#/journey/${j.slug}">${esc(j.title)}</a></h3>
<p class="text-muted">${esc(j.summary)}</p>
<p class="card-actions"><a class="btn btn-gold btn-sm" href="#/journey/${j.slug}">${icon('route', 15)} ابدأ الرحلة السينمائية</a>
<a class="btn btn-outline btn-sm" href="${esc(j.backHref)}">المقال الكامل</a></p></div></article>`;

// Index «الرحلات السينمائية» (v29): grouped by era/arc, white-pill filters
// (Mahmoud's button style) + search; every card is a real journey.
export function JourneysIndex(ctx) {
  const group = ctx.query.get('group') || '';
  const q = (ctx.query.get('q') || '').trim();
  const match = j => !q || (j.title + j.summary + (j.place?.name || '')).includes(q);
  const groups = JOURNEY_GROUPS
    .filter(g => !group || g.id === group)
    .map(g => ({ ...g, items: journeysByGroup(g.id).filter(match) }))
    .filter(g => g.items.length);
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const chip = (id, label) => `<a class="chip ${group === id ? 'active' : ''}"
    ${group === id ? 'aria-current="true"' : ''} href="#/journeys${id ? '?group=' + id : ''}">${icon('route', 15)} ${esc(label)}</a>`;
  return `<section class="section container">${breadcrumb([
    { label: 'الرئيسية', href: '#/' }, { label: 'الرحلات السينمائية' }])}
  <p class="eyebrow">محرك السرد السينمائي — فصول وخرائط وشخصيات ومصادر</p>
  <h1>الرحلات السينمائية</h1>
  <p class="hero-lead">${JOURNEYS.length} رحلة من المادة الموثقة نفسها: غزوات السيرة الكبرى، وحروب الردة، وسقوط فارس والروم، وفتح بيت المقدس ومصر. كل رحلة فصول مرتبة بخريطتها وشخصياتها ومراجعها، وكل صورة توضيحية لا أرشيفية، ولا أعداد مختلقة — حيث تختلف المصادر نقول: تختلف المصادر.</p>
  <nav class="chips" aria-label="تصفية الرحلات بحسب العصر">${chip('', 'كل الرحلات')}
  ${JOURNEY_GROUPS.map(g => chip(g.id, g.title)).join('')}</nav>
  <form id="journeys-search" class="card filters mt-6" role="search">
    <div class="field grow"><label class="label" for="journeys-q">بحث في الرحلات</label>
    <input type="search" class="input" name="q" id="journeys-q" value="${esc(q)}" placeholder="مثال: اليرموك، بدر، القادسية…"></div>
    <button class="btn btn-primary">${icon('search', 18)} بحث</button></form>
  <h2 class="mt-8">النتائج (${total})</h2>
  ${groups.length ? groups.map(g => `<section class="mt-8">
    <div class="arc-head"><div><h2>${esc(g.title)}</h2>
    <p class="meta">${esc(g.period)} — ${g.items.length} رحلة</p></div></div>
    <div class="grid grid-3 mt-6">${g.items.map(journeyCard).join('')}</div></section>`).join('')
    : empty('لا نتائج', 'جرّب كلمة أخرى أو عصرًا آخر.', '#/journeys', 'عرض كل الرحلات')}
  </section>`;
}
JourneysIndex.mount = ctx => {
  document.getElementById('journeys-search')?.addEventListener('submit', e => {
    e.preventDefault();
    const p = new URLSearchParams();
    const group = ctx.query.get('group'); if (group) p.set('group', group);
    const q = new FormData(e.target).get('q'); if (q) p.set('q', q);
    location.hash = '#/journeys' + (p.toString() ? '?' + p : '');
  });
};
