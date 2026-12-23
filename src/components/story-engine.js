// SIRAJ Immersive Storytelling Engine (v28) — reusable cinematic story
// shell + typed chapter renderer. Data in src/data/journeys.js, schema in
// docs/STORY-ENGINE.md. Emerald/gold/parchment identity only; deep-emerald
// inside the journey, parchment reading surfaces. No scroll-jacking:
// natural scroll, IntersectionObserver reveals, complete static reading
// under prefers-reduced-motion. Never depict people; every image is
// labelled «صورة توضيحية» with credit; quotes render only when sourced.
import { esc } from './ui.js';
import { icon } from './icons.js';
import { imgTag, imgAlt } from './images.js';
import { placeMap } from './map.js';
import { companionByIdSeed } from '../data/companions.js';
import { historyEventById, HISTORY_EVENTS } from '../data/history.js';
import { GHAZAWAT } from '../data/encyclopedia.js';
import { sourcesLib } from '../services/repository-ency.js';

export const SECTION_TYPES = ['text', 'image', 'quote', 'entity', 'map', 'timeline', 'lessons', 'sources'];

// Schema guard: a story that fails validation is reported, never rendered
// half-broken. Sources must reference existing reference-registry ids.
export function validateJourney(story, sourceIds = null) {
  const errors = [];
  if (!story || typeof story !== 'object') return ['story missing'];
  for (const f of ['id', 'slug', 'title', 'summary', 'period'])
    if (!story[f]) errors.push(`missing ${f}`);
  if (!story.hero?.src || !story.hero?.alt || !story.hero?.type) errors.push('hero needs src/alt/type');
  if (!Array.isArray(story.chapters) || !story.chapters.length) errors.push('chapters empty');
  const seen = new Set();
  for (const ch of story.chapters || []) {
    if (!ch.id || !ch.title) errors.push('chapter needs id/title');
    if (seen.has(ch.id)) errors.push(`duplicate chapter ${ch.id}`);
    seen.add(ch.id);
    if (!Array.isArray(ch.sections) || !ch.sections.length) errors.push(`chapter ${ch.id} sections empty`);
    for (const s of ch.sections || []) {
      if (!SECTION_TYPES.includes(s.type)) errors.push(`unknown section type ${s.type}`);
      if (s.type === 'quote' && !s.source) errors.push('quote without source');
      if (s.type === 'image' && (!s.src || !s.visualType)) errors.push('image needs src/visualType');
      if (s.type === 'entity' && !resolveEntity(s)) errors.push(`unresolved entity ${s.entityType}/${s.entityId}`);
    }
  }
  if (!Array.isArray(story.sources) || !story.sources.length) errors.push('sources empty');
  if (sourceIds) for (const id of story.sources || [])
    if (!sourceIds.has(id)) errors.push(`unknown source id ${id}`);
  return errors;
}

export function resolveEntity({ entityType, entityId }) {
  if (entityType === 'person') {
    const c = companionByIdSeed(entityId);
    return c ? { kind: 'صحابي', title: c.name + ' رضي الله عنه', text: (c.titles || []).join('، ') || c.kunya || '', href: '#/companion/' + c.id } : null;
  }
  if (entityType === 'event') {
    const e = historyEventById(entityId);
    return e ? { kind: 'حدث تاريخي', title: e.title, text: `${e.dateAH} — ${e.place.name}`, href: '#/history/event/' + e.id } : null;
  }
  if (entityType === 'ghazwa') {
    const g = GHAZAWAT.find(x => x.id === entityId);
    return g ? { kind: 'غزوة', title: g.name, text: g.dateAH || '', href: '#/ghazwa/' + g.id } : null;
  }
  if (entityType === 'reference') {
    const s = sourcesLib().find(x => x.id === entityId);
    return s ? { kind: 'مرجع', title: s.title, text: s.author, href: '#/references/' + s.id } : null;
  }
  return null;
}

const entityCard = s => {
  const e = resolveEntity(s);
  if (!e) return '';
  return `<a class="journey-entity journey-reveal" href="${e.href}">
    <span class="badge badge-gold">${esc(e.kind)}</span>
    <strong>${esc(e.title)}</strong>
    ${s.role ? `<span class="journey-entity-role">${esc(s.role)}</span>` : ''}
    ${e.text ? `<span class="text-muted">${esc(e.text)}</span>` : ''}
    <span class="journey-entity-go">افتح الصفحة ${icon('chevron', 15)}</span></a>`;
};

export function sourceList(story) {
  return `<ul class="journey-sources">${story.sources.map(id => {
    const s = sourcesLib().find(x => x.id === id);
    return s ? `<li><a href="#/references/${id}">${esc(s.title)} — ${esc(s.author)}</a>${s.importance ? `<span class="meta"> ${esc(s.importance)}</span>` : ''}</li>` : '';
  }).join('')}</ul>
  <p class="meta">حيث تختلف المصادر في الأعداد أو التواريخ نصرّح بذلك في متن الرحلة ولا نجزم برقم. الصور كلها توضيحية، لا أرشيفية، ولا تصوّر أشخاصًا.</p>`;
}

function renderSection(s, story) {
  switch (s.type) {
    case 'text':
      return (s.paragraphs || [s.content]).filter(Boolean)
        .map(p => `<p class="journey-p journey-reveal">${esc(p)}</p>`).join('');
    case 'image':
      return `<figure class="journey-figure journey-reveal">${imgTag(s.src, 'journey-img', { w: 1200, h: 800 })}
        <figcaption><span class="badge">صورة توضيحية</span> ${esc(s.caption || imgAlt(s.src))}
        ${s.credit ? `<span class="meta"> — ${esc(s.credit)}</span>` : ''}</figcaption></figure>`;
    case 'quote':
      return s.source ? `<blockquote class="journey-quote journey-reveal"><p>«${esc(s.text)}»</p>
        <cite>${esc(s.source)}</cite></blockquote>` : '';
    case 'entity':
      return entityCard(s);
    case 'map': {
      // History journeys plot history places; ghazwa journeys pass their own
      // location registry (s.places) so the highlighted point exists.
      const pts = s.places?.length ? s.places
        : [...HISTORY_EVENTS.map(e => e.place),
           ...(HISTORY_EVENTS.some(e => e.place.id === s.place.id) ? [] : [s.place])];
      return `<div class="journey-map journey-reveal">${placeMap(pts,
        { highlightId: s.place.id, zoom: true, title: 'خريطة توضيحية — ' + s.place.name })}
        <p class="meta">${esc(s.caption || 'خريطة توضيحية تقريبية، ليست مسحًا أثريًا.')}</p></div>`; }
    case 'timeline':
      return `<ol class="journey-timeline journey-reveal">${s.items.map(i =>
        `<li><span class="badge badge-gold">${esc(i.date)}</span><div><strong>${esc(i.title)}</strong><p>${esc(i.text)}</p></div></li>`).join('')}</ol>`;
    case 'lessons':
      return `<section class="journey-lessons journey-reveal"><h3>${icon('target', 18)} دروس مستفادة</h3>
        <ul>${s.items.map(l => `<li>${esc(l)}</li>`).join('')}</ul></section>`;
    case 'sources':
      return `<section class="journey-sources-box journey-reveal"><h3>${icon('scroll', 18)} مصادر هذه الرحلة</h3>${sourceList(story)}</section>`;
    default:
      return '';
  }
}

// StoryShell: fullscreen gate hero + progress + chapter nav + chapters +
// source drawer. Pure HTML string; behaviour attached by mountJourney().
export function renderJourney(story) {
  const words = story.chapters.flatMap(c => c.sections)
    .filter(s => s.type === 'text').flatMap(s => s.paragraphs || [])
    .join(' ').split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 150));
  return `<article class="journey" data-journey="${esc(story.slug)}">
  <a class="journey-skip" href="#journey-chapters">تخطي إلى فصول القصة</a>
  <div class="journey-progress" role="progressbar" aria-label="تقدم القراءة في الرحلة"
    aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="journey-progress-bar"></span></div>
  <header class="journey-hero">
    <div class="journey-hero-media" aria-hidden="true">${imgTag(story.hero.src, 'journey-hero-img', { w: 1600, h: 1000, eager: true })}</div>
    <div class="journey-hero-shade" aria-hidden="true"></div>
    <div class="journey-hero-top">
      <a class="btn btn-ghost btn-sm journey-exit" href="${esc(story.backHref || '#/history')}">${icon('chevron', 15)} ${esc(story.backLabel || 'عودة')}</a>
      <button type="button" class="btn btn-ghost btn-sm" data-journey-sources aria-haspopup="true" aria-expanded="false">${icon('scroll', 15)} المصادر</button>
    </div>
    <div class="journey-hero-body">
      <p class="eyebrow">رحلة سينمائية — بوابة القصة</p>
      <h1>${esc(story.title)}</h1>
      <p class="journey-hero-summary">${esc(story.summary)}</p>
      <p class="meta journey-hero-meta"><span class="badge badge-gold">${esc(story.period)}</span>
      <span>${story.chapters.length} فصول</span><span>قراءة ~${minutes} دقائق</span>
      <span>صورة توضيحية، لا أرشيفية</span></p>
      <p class="journey-hero-actions">
        <button type="button" class="btn btn-gold btn-lg" data-journey-start>ابدأ الرحلة</button>
        <button type="button" class="btn btn-ghost btn-lg" data-journey-resume hidden>أكمل من حيث وقفت</button>
        <button type="button" class="btn btn-ghost btn-lg" data-journey-restart hidden>ابدأ من جديد</button>
      </p>
    </div>
  </header>
  <nav class="journey-nav" aria-label="فصول الرحلة">
    <div class="journey-chips" role="list">${story.chapters.map((c, i) =>
      `<button type="button" role="listitem" class="journey-chip" data-chapter="${esc(c.id)}"
        aria-current="${i === 0 ? 'true' : 'false'}"><span>${i + 1}</span>${esc(c.title)}</button>`).join('')}
    </div>
    <label class="journey-select-wrap">الفصل
      <select class="journey-select" aria-label="الانتقال إلى فصل">${story.chapters.map((c, i) =>
        `<option value="${esc(c.id)}">${i + 1}. ${esc(c.title)}</option>`).join('')}</select>
    </label>
  </nav>
  <div id="journey-chapters" class="journey-chapters" tabindex="-1">
  ${story.chapters.map((c, i) => `<section class="journey-chapter" id="ch-${esc(c.id)}"
      data-chapter-id="${esc(c.id)}" aria-labelledby="ch-${esc(c.id)}-title">
    <p class="eyebrow journey-reveal">الفصل ${i + 1} من ${story.chapters.length}</p>
    <h2 id="ch-${esc(c.id)}-title" class="journey-reveal">${esc(c.title)}</h2>
    ${c.sections.map(s => renderSection(s, story)).join('')}
    <nav class="journey-chapter-nav" aria-label="تنقل بين الفصول">
      ${i > 0 ? `<button type="button" class="btn btn-outline" data-goto="${esc(story.chapters[i - 1].id)}">الفصل السابق</button>` : '<span></span>'}
      ${i < story.chapters.length - 1
        ? `<button type="button" class="btn btn-primary" data-goto="${esc(story.chapters[i + 1].id)}">الفصل التالي: ${esc(story.chapters[i + 1].title)}</button>`
        : `<a class="btn btn-gold" href="${esc(story.backHref || '#/history')}">عودة إلى المقال الكامل</a>`}
    </nav>
  </section>`).join('')}
  </div>
  <aside class="journey-drawer" data-journey-drawer hidden role="dialog" aria-modal="false"
    aria-label="مصادر الرحلة ومراجعها">
    <div class="journey-drawer-head"><h2>${icon('scroll', 18)} المصادر والمراجع</h2>
    <button type="button" class="icon-btn" data-journey-drawer-close aria-label="إغلاق المصادر">${icon('x')}</button></div>
    ${sourceList(story)}
    <p><a class="btn btn-outline btn-sm" href="#/references">باب المراجع كاملًا</a></p>
  </aside>
  </article>`;
}

// Behaviour: progress, active chapter, deep links, resume, drawer, reveals.
// All listeners cleaned up on route change via window.__sirajCleanup.
export function mountJourney(story, ctx = {}) {
  const root = document.querySelector(`[data-journey="${story.slug}"]`);
  if (!root) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior = reduced ? 'auto' : 'smooth';
  const chapters = [...root.querySelectorAll('.journey-chapter')];
  const bar = root.querySelector('.journey-progress-bar');
  const progress = root.querySelector('.journey-progress');
  const chips = [...root.querySelectorAll('.journey-chip')];
  const select = root.querySelector('.journey-select');
  const storeKey = 'siraj.journey.' + story.slug;
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(storeKey) || 'null'); } catch { /* private mode */ }

  const goTo = id => document.getElementById('ch-' + id)
    ?.scrollIntoView({ behavior, block: 'start' });
  const setActive = id => {
    chips.forEach(c => c.setAttribute('aria-current', String(c.dataset.chapter === id)));
    if (select.value !== id) select.value = id;
    try { history.replaceState(null, '', `#/journey/${story.slug}?ch=${id}`); } catch { /* file:// */ }
    try { localStorage.setItem(storeKey, JSON.stringify({ chapter: id, at: Date.now() })); } catch { /* ignore */ }
  };

  chips.forEach(c => c.addEventListener('click', () => goTo(c.dataset.chapter)));
  select.addEventListener('change', () => goTo(select.value));
  root.querySelectorAll('[data-goto]').forEach(b =>
    b.addEventListener('click', () => goTo(b.dataset.goto)));
  root.querySelector('[data-journey-start]')
    .addEventListener('click', () => goTo(story.chapters[0].id));

  const resumeBtn = root.querySelector('[data-journey-resume]');
  const restartBtn = root.querySelector('[data-journey-restart]');
  if (saved?.chapter && saved.chapter !== story.chapters[0].id
      && story.chapters.some(c => c.id === saved.chapter)) {
    resumeBtn.hidden = false; restartBtn.hidden = false;
    resumeBtn.addEventListener('click', () => goTo(saved.chapter));
    restartBtn.addEventListener('click', () => {
      try { localStorage.removeItem(storeKey); } catch { /* ignore */ }
      resumeBtn.hidden = true; restartBtn.hidden = true;
      goTo(story.chapters[0].id);
    });
  }

  // Source drawer
  const drawer = root.querySelector('[data-journey-drawer]');
  const sourcesBtn = root.querySelector('[data-journey-sources]');
  const closeDrawer = () => {
    drawer.hidden = true;
    sourcesBtn.setAttribute('aria-expanded', 'false');
    sourcesBtn.focus();
  };
  sourcesBtn.addEventListener('click', () => {
    drawer.hidden = !drawer.hidden;
    sourcesBtn.setAttribute('aria-expanded', String(!drawer.hidden));
    if (!drawer.hidden) drawer.querySelector('[data-journey-drawer-close]').focus();
  });
  drawer.querySelector('[data-journey-drawer-close]').addEventListener('click', closeDrawer);
  const onKey = e => { if (e.key === 'Escape' && !drawer.hidden) closeDrawer(); };
  document.addEventListener('keydown', onKey);

  // Reveal + active chapter via IntersectionObserver (no scroll-jacking).
  const revealEls = [...root.querySelectorAll('.journey-reveal')];
  let io = null, chapterIo = null;
  if (reduced || typeof IntersectionObserver === 'undefined') {
    revealEls.forEach(el => el.classList.add('in'));
  } else {
    io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    revealEls.forEach(el => io.observe(el));
  }
  if (typeof IntersectionObserver !== 'undefined') {
    chapterIo = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) setActive(e.target.dataset.chapterId);
    }), { rootMargin: '-35% 0px -55% 0px' });
    chapters.forEach(c => chapterIo.observe(c));
  }

  // Accurate reading progress across the chapters container.
  const box = root.querySelector('.journey-chapters');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const top = box.offsetTop, height = Math.max(1, box.offsetHeight - innerHeight * 0.5);
      const pct = Math.min(100, Math.max(0, Math.round(((scrollY - top + innerHeight * 0.5) / height) * 100)));
      bar.style.transform = `scaleX(${pct / 100})`;
      progress.setAttribute('aria-valuenow', String(pct));
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Chapter deep link ?ch=<id> (instant, so shared links land correctly).
  const deep = ctx.query?.get('ch');
  if (deep && story.chapters.some(c => c.id === deep))
    requestAnimationFrame(() => document.getElementById('ch-' + deep)
      ?.scrollIntoView({ behavior: 'auto', block: 'start' }));

  window.__sirajCleanup = () => {
    removeEventListener('scroll', onScroll);
    document.removeEventListener('keydown', onKey);
    io?.disconnect(); chapterIo?.disconnect();
  };
}
