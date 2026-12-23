// v29 generalization: engine for ALL 56 history events (incl. Seerah from the birth) + 10 detailed
// ghazawat, generated from existing articles verbatim (Mahmoud approved pilot).
import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs';
const root = new URL('../', import.meta.url).pathname;
const read = p => fs.readFileSync(root + p, 'utf8');
const ctx = (id, qs = '') => ({ query: new URLSearchParams(qs), params: id ? { id } : {}, user: null });
const textParas = j => j.chapters.flatMap(c => c.sections)
  .filter(s => s.type === 'text').flatMap(s => s.paragraphs || []);
const sceneTypes = j => new Set(j.chapters.flatMap(c => c.sections).map(s => s.type));

test('v29+v31 journey registry: 66 journeys, grouped, unique, all valid', async () => {
  const { JOURNEYS, JOURNEY_GROUPS, journeysByGroup, journeyBySlug, GHAZWA_JOURNEY_IDS } =
    await import('../src/data/journeys.js');
  const { validateJourney } = await import('../src/components/story-engine.js');
  const { SOURCES } = await import('../src/data/encyclopedia.js');
  const { HISTORY_EVENTS } = await import('../src/data/history.js');
  assert.equal(HISTORY_EVENTS.length, 56);
  assert.equal(GHAZWA_JOURNEY_IDS.length, 10);
  assert.equal(JOURNEYS.length, 66, '56 history + 10 ghazawat');
  assert.equal(JOURNEYS[0].slug, 'birth', 'journeys begin with the birth');
  assert.equal(new Set(JOURNEYS.map(j => j.slug)).size, 66, 'unique slugs');
  assert.deepEqual(JOURNEY_GROUPS.map(g => [g.id, journeysByGroup(g.id).length]),
    [['seerah', 18], ['seerah-ghazawat', 10], ['ridda', 10], ['iraq-persia', 13], ['sham-rome', 9], ['egypt', 6]]);
  const sourceIds = new Set(SOURCES.map(s => s.id));
  for (const j of JOURNEYS) {
    assert.deepEqual(validateJourney(j, sourceIds), [], j.slug + ' valid');
    assert.equal(j.hero.type, 'illustration', j.slug + ' hero labelled');
    assert.ok(j.hero.alt.includes('صورة توضيحية'), j.slug + ' hero alt');
    assert.ok(j.chapters.length >= 5, j.slug + ' chapters');
    for (const t of ['text', 'map', 'timeline', 'lessons', 'sources'])
      assert.ok(sceneTypes(j).has(t), j.slug + ' scene ' + t);
  }
  // Handcrafted pilot preserved exactly (7 chapters, approved form).
  const y = journeyBySlug('yarmouk');
  assert.equal(y.chapters.length, 7);
  assert.equal(y.title, 'اليرموك — كسر الروم في الشام');
});

test('v29 verbatim: every generated paragraph is from its existing article', async () => {
  const { JOURNEYS } = await import('../src/data/journeys.js');
  const { HISTORY_EVENTS } = await import('../src/data/history.js');
  const { GHAZAWAT } = await import('../src/data/encyclopedia.js');
  for (const j of JOURNEYS.filter(x => x.kind === 'history' && x.slug !== 'yarmouk')) {
    const e = HISTORY_EVENTS.find(x => x.id === j.eventId);
    const allowed = new Set([e.background, e.outcome, ...e.narrative]);
    for (const p of textParas(j)) assert.ok(allowed.has(p), j.slug + ' verbatim');
    // All narrative paragraphs carried over, in order, none dropped/invented.
    const carried = textParas(j).filter(p => e.narrative.includes(p));
    assert.deepEqual(carried, e.narrative, j.slug + ' full narrative in order');
    assert.deepEqual(j.sources, e.sources, j.slug + ' sources');
    const lessons = j.chapters.flatMap(c => c.sections).find(s => s.type === 'lessons');
    assert.deepEqual(lessons.items, e.lessons, j.slug + ' lessons');
  }
  for (const j of JOURNEYS.filter(x => x.kind === 'ghazwa')) {
    const g = GHAZAWAT.find(x => x.id === j.eventId), d = g.detailed;
    const allowed = new Set([g.overview, d.background, d.context, d.leadUp,
      d.outcome, d.consequences, d.tierNotes,
      ...(d.causes || []), ...d.narrative, ...(d.incidents || []), ...(d.decisions || [])]);
    for (const p of textParas(j)) assert.ok(allowed.has(p), j.slug + ' verbatim');
    assert.deepEqual(j.sources, g.sources, j.slug + ' sources');
    assert.equal(j.backHref, '#/ghazwa/' + g.id);
  }
});

test('v29 routes, index, entry buttons, search, version', async () => {
  const main = read('src/main.js');
  assert.ok(main.includes("'journeys':[journey,'JourneysIndex','الرحلات السينمائية']"), 'index route');
  assert.ok(main.includes("journey:'journeys'"), 'section mapping');
  assert.ok(main.includes("['journeys','الرحلات السينمائية']"), 'drawer entry');
  assert.ok(main.includes('<a href="#/journeys">الرحلات السينمائية</a>'), 'footer entry');
  assert.ok(main.includes("kind:'رحلة سينمائية'"), 'search badge');
  assert.ok(read('src/pages/history.js').includes('ابدأ الرحلة السينمائية'), 'history entry');
  assert.ok(read('src/pages/history.js').includes('#/journeys'), 'history index link');
  assert.ok(read('src/pages/encyclopedia.js').includes('ابدأ الرحلة السينمائية'), 'ghazwa entry');
  const pub = read('src/pages/public.js');
  assert.ok(pub.includes('#/journeys') && pub.includes('JOURNEYS['), 'homepage rotates + index');
  assert.match(read('sw.js'), /siraj-v31/); assert.match(read('index.html'), /\?v=31/);

  const { JourneysIndex, JourneyPage } = await import('../src/pages/journey.js');
  const index = JourneysIndex(ctx(null));
  for (const s of ['الرحلات السينمائية', 'النتائج (66)', 'غزوات السيرة النبوية',
    'حروب الردة', 'فتح مصر', 'class="chip active"', '#/journey/badr',
    '#/journey/yarmouk', '#/journey/alexandria', 'ابدأ الرحلة السينمائية'])
    assert.ok(index.includes(s), 'index: ' + s);
  const filtered = JourneysIndex(ctx(null, 'group=egypt'));
  assert.ok(filtered.includes('النتائج (6)') && filtered.includes('#/journey/babylon-fortress'));
  assert.ok(!filtered.includes('#/journey/badr'), 'filter excludes other eras');
  const searched = JourneysIndex(ctx(null, 'q=القادسية'));
  assert.ok(searched.includes('#/journey/qadissiya'), 'index search');

  // Sample renders: history, ghazwa, Egypt — shell inherited from engine.
  for (const [slug, needle] of [['yamama', 'اليمامة'], ['badr', 'غزوة بدر الكبرى'],
      ['alexandria', 'الإسكندرية']]) {
    const html = JourneyPage(ctx(slug));
    for (const s of [needle, 'ابدأ الرحلة', 'journey-progress', 'data-journey-drawer',
      'خريطة توضيحية', 'صورة توضيحية', 'دروس مستفادة', 'أكمل من حيث وقفت'])
      assert.ok(html.includes(s), slug + ': ' + s);
    assert.ok(!html.includes('src=""'), slug + ' no empty img');
  }
  assert.ok(JourneyPage(ctx('badr')).includes('#/companion/abu-bakr'), 'entity cards');
  assert.ok(JourneyPage(ctx('badr')).includes('#/ghazwa/uhud'), 'related ghazwa');
  assert.ok(JourneyPage(ctx('yamama')).includes('#/companion/khalid-ibn-al-walid'),
    'leader entity matched');
  // Engine behaviours inherited: resume storage, deep links, reduced motion.
  const engine = read('src/components/story-engine.js');
  assert.ok(engine.includes('siraj.journey.') && engine.includes('replaceState'));
  assert.match(read('src/design-system/app.css'),
    /prefers-reduced-motion:reduce\)\{\s*\.journey-reveal\{opacity:1/);
});
