// v28 محرك السرد السينمائي + Pilot اليرموك (v29 generalized, see journeys-generalized).
import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs';
const root = new URL('../', import.meta.url).pathname;
const read = p => fs.readFileSync(root + p, 'utf8');
const ctx = (id, qs = '') => ({ query: new URLSearchParams(qs), params: id ? { id } : {}, user: null });

test('v28 route/entry wiring + version', () => {
  const main = read('src/main.js');
  assert.ok(main.includes("journey,'JourneyPage','رحلة سينمائية'"));
  assert.ok(main.includes("journey:'journeys'"), 'section mapping');
  assert.ok(main.includes("kind:'رحلة سينمائية'"), 'global search badge');
  assert.ok(read('src/pages/history.js').includes('ابدأ الرحلة السينمائية'), 'history entry');
  assert.ok(read('src/pages/public.js').includes('#/journeys'), 'homepage journeys index (v29 rotate)');
  assert.match(read('sw.js'), /siraj-v29/); assert.match(read('index.html'), /\?v=29/);
  assert.ok(fs.existsSync(root + 'docs/STORY-ENGINE.md'));
  assert.ok(fs.existsSync(root + 'docs/UI-PROPOSAL-GAP.md'));
});

test('v28 pilot data: schema valid, existing text only, sources real', async () => {
  const { JOURNEYS, journeyBySlug, journeyByEvent } = await import('../src/data/journeys.js');
  const { validateJourney, SECTION_TYPES } = await import('../src/components/story-engine.js');
  const { SOURCES } = await import('../src/data/encyclopedia.js');
  const { historyEventById } = await import('../src/data/history.js');
  const story = journeyBySlug('yarmouk');
  assert.ok(story && journeyByEvent('yarmouk') === story);
  assert.deepEqual(validateJourney(story, new Set(SOURCES.map(s => s.id))), []);
  assert.ok(story.chapters.length >= 5 && story.chapters.length <= 7, '5-7 chapters');
  assert.deepEqual(story.sources, ['tabari', 'ibn-kathir', 'baladhuri-futuh']);
  assert.equal(story.hero.type, 'illustration');
  // Every narrative paragraph is verbatim from the existing verified article.
  const ev = historyEventById('yarmouk');
  const allowed = new Set([ev.background, ev.outcome, ...ev.narrative]);
  const types = new Set();
  for (const ch of story.chapters) for (const s of ch.sections) {
    types.add(s.type);
    assert.ok(SECTION_TYPES.includes(s.type), s.type);
    if (s.type === 'text') for (const p of s.paragraphs) assert.ok(allowed.has(p), 'verbatim paragraph');
    if (s.type === 'quote') assert.ok(s.source, 'quote sourced');
    if (s.type === 'image') assert.equal(s.visualType, 'illustration');
  }
  for (const t of ['text', 'image', 'entity', 'map', 'timeline', 'lessons', 'sources'])
    assert.ok(types.has(t), 'scene type ' + t);
  const text = JSON.stringify(story);
  assert.ok(text.includes('تختلف المصادر'), 'disputed numbers flagged');
  assert.ok(!text.includes('#111916'), 'no dark identity flip');
});

test('v28 engine renders shell, chapters, entities, drawer; rejects bad data', async () => {
  const { JourneyPage } = await import('../src/pages/journey.js');
  const { validateJourney, resolveEntity } = await import('../src/components/story-engine.js');
  const html = JourneyPage(ctx('yarmouk', 'ch=decisive'));
  for (const s of ['بوابة القصة', 'ابدأ الرحلة', 'journey-progress', 'aria-valuenow',
    'الفصل 1 من 7', 'الضربة الحاسمة', 'صورة توضيحية', 'خريطة توضيحية',
    '#/companion/khalid-ibn-al-walid', '#/companion/abu-ubayda',
    '#/history/event/jerusalem', '#/references/tabari', '#/references/baladhuri-futuh',
    'data-journey-drawer', 'journey-select', 'تخطي إلى فصول القصة',
    'أكمل من حيث وقفت', 'ابدأ من جديد', 'دروس مستفادة'])
    assert.ok(html.includes(s), s);
  assert.ok(!html.includes('src=""'), 'no empty img src');
  assert.ok(JourneyPage(ctx('nope')).includes('الرحلة غير موجودة'));
  assert.equal(resolveEntity({ entityType: 'person', entityId: 'khalid-ibn-al-walid' }).href,
    '#/companion/khalid-ibn-al-walid');
  assert.equal(resolveEntity({ entityType: 'person', entityId: 'ghost' }), null);
  const bad = { id: 'x', slug: 'x', title: 'x', summary: 'x', period: 'x',
    hero: { src: 'a', alt: 'a', type: 'illustration' },
    chapters: [{ id: 'c', title: 'c', sections: [{ type: 'quote', text: 'بلا مصدر' }] }],
    sources: ['no-such-source'] };
  const errs = validateJourney(bad, new Set(['tabari']));
  assert.ok(errs.some(e => e.includes('quote without source')));
  assert.ok(errs.some(e => e.includes('unknown source id')));
  // CSS: mobile select, reduced motion, no scroll-jacking hooks
  const css = read('src/design-system/app.css');
  assert.ok(css.includes('.journey-select-wrap{display:grid'), 'mobile chapter select');
  assert.match(css, /prefers-reduced-motion:reduce\)\{\s*\.journey-reveal\{opacity:1/);
  const engine = read('src/components/story-engine.js');
  assert.ok(engine.includes('IntersectionObserver') && engine.includes('replaceState'));
  assert.ok(engine.includes('siraj.journey.'), 'resume storage');
});
