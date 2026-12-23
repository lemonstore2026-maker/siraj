// v31 Mahmoud edits (2026-12-23): history begins from the Prophet's birth,
// timeline scrolls alone with fixed opposite frame, kids out of stories.
import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs';
const root = new URL('../', import.meta.url).pathname;
const read = p => fs.readFileSync(root + p, 'utf8');
globalThis.localStorage ??= { getItem: () => null, setItem: () => {} };
globalThis.document ??= { documentElement: {} };
const ctx = (id, qs = '') => ({ query: new URLSearchParams(qs), params: id ? { id } : {}, user: null });

test('v31 seerah arc first: 18 detailed events from birth to death', async () => {
  const { HISTORY_ARCS, HISTORY_EVENTS, arcEvents, historyCompleteness } =
    await import('../src/data/history.js');
  const { SOURCES } = await import('../src/data/encyclopedia.js');
  assert.equal(HISTORY_ARCS[0].id, 'seerah');
  assert.ok(HISTORY_ARCS[0].title.includes('من المولد إلى الوفاة'));
  const evs = arcEvents('seerah');
  assert.equal(evs.length, 18);
  assert.equal(evs[0].id, 'birth'); assert.equal(evs.at(-1).id, 'prophet-death');
  const ids = new Set(SOURCES.map(s => s.id));
  for (const e of evs) {
    assert.ok(historyCompleteness(e).words >= 350, e.id + ' >=350w');
    assert.ok(e.sources.length >= 3 && e.sources.every(s => ids.has(s)), e.id + ' sources');
  }
  for (const id of ['birth', 'revelation', 'isra-miraj', 'hijra', 'madina-founding',
      'hudaybiyyah-fath', 'farewell'])
    assert.ok(historyCompleteness(evs.find(e => e.id === id)).words >= 600, id + ' major >=600');
  const all = JSON.stringify(evs);
  assert.ok(all.includes('تختلف المصادر') || all.includes('المشهور'), 'disputes flagged');
  assert.ok(read('src/pages/history.js').includes('من مولد النبي ﷺ'), 'intro updated');
  // journeys generated for seerah too
  const { JOURNEYS, journeyBySlug } = await import('../src/data/journeys.js');
  assert.equal(JOURNEYS.length, 66);
  assert.ok(journeyBySlug('birth') && journeyBySlug('hijra') && journeyBySlug('farewell'));
});

test('v31 timeline: scrolling column + fixed opposite frame', async () => {
  const pub = read('src/pages/public.js');
  for (const s of ['tl-stage', 'tl-scroll', 'tl-frame-wrap', 'data-station', 'data-frame',
      'IntersectionObserver', 'replaceState', 'ArrowDown', 'prefers-reduced-motion'])
    assert.ok(pub.includes(s), s);
  const css = read('src/design-system/app.css');
  assert.match(css, /\.tl-scroll\{[^}]*overflow-y:auto/s, 'timeline column scrolls alone');
  assert.match(css, /\.tl-frame-wrap\{position:sticky/, 'frame fixed opposite');
  assert.ok(css.includes('.tl-frame-wrap{order:-1;top:74px'), 'mobile sticky top frame');
  const { TimelinePage } = await import('../src/pages/public.js');
  const html = TimelinePage(ctx(null, 'e=tl-hijra'));
  for (const s of ['tl-stage', 'data-station="tl-birth"', 'data-frame="tl-hijra"',
      '#/history/event/hijra', '#/journey/hijra', 'المقال المفصل', 'حكايات مرتبطة'])
    assert.ok(html.includes(s), 'timeline: ' + s);
  assert.ok((html.match(/data-frame=/g) || []).length >= 19, 'frame per station');
});

test('v31 stories: kids category removed, kids section untouched', async () => {
  const pub = read('src/pages/public.js');
  assert.ok(!pub.includes('قصص أطفال'), 'no kids filter in stories');
  assert.ok(pub.includes("i.audience!=='children'"), 'kids-only stories excluded from listing');
  const { Stories } = await import('../src/pages/public.js');
  const html = Stories(ctx(null));
  for (const s of ['الكل', 'قصص للبالغين', 'للأسرة', 'قصص صوتية', '#/kids'])
    assert.ok(html.includes(s), 'stories: ' + s);
  assert.ok(!html.includes('قصص أطفال'));
  // kids content/route preserved
  const { KIDS_STORIES } = await import('../src/data/kids.js');
  assert.ok(KIDS_STORIES.length >= 9, 'kids stories preserved');
  assert.ok(read('src/main.js').includes("'kids'"), 'kids route kept');
  assert.match(read('sw.js'), /siraj-v32/); assert.match(read('index.html'), /\?v=32/);
});
