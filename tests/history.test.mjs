// v27 التاريخ الإسلامي: الردة، فارس، الروم، مصر، خالد بن الوليد.
import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs';
const root = new URL('../', import.meta.url).pathname;
const read = p => fs.readFileSync(root + p, 'utf8');
const ctx = id => ({ query: new URLSearchParams(''), params: id ? { id } : {}, user: null });

test('v27 routes/nav/footer/homepage/search/admin wiring', () => {
  const main = read('src/main.js');
  assert.ok(main.includes("'history':[hist,'History','التاريخ الإسلامي']"));
  assert.match(main, /history\\\/event\\\/\(\.\+\)\$/);
  assert.match(main, /history\\\/khalid\$/);
  assert.ok(main.includes("['history','التاريخ الإسلامي']"), 'nav pill');
  assert.ok(main.includes('<a href="#/history">التاريخ الإسلامي</a>'), 'footer');
  assert.ok(main.includes("kind:'حدث تاريخي'"), 'global search badge');
  assert.ok(read('src/pages/public.js').includes("'#/history']"), 'homepage card');
  assert.ok(read('src/pages/admin.js').includes("tab==='history'"), 'admin read-only tab');
  assert.match(read('sw.js'), /siraj-v33/); assert.match(read('index.html'), /\?v=33/);
});

test('v27+v31 registry: 5 arcs from the birth, 56 events, Khalid battles, sources valid', async () => {
  const { HISTORY_ARCS, HISTORY_EVENTS, arcEvents, khalidEvents, historyCompleteness } = await import('../src/data/history.js');
  const { SOURCES } = await import('../src/data/encyclopedia.js');
  assert.equal(HISTORY_ARCS.length, 5);
  assert.equal(HISTORY_ARCS[0].id, 'seerah', 'history begins with the Seerah arc');
  assert.equal(HISTORY_EVENTS.length, 56);
  assert.deepEqual(HISTORY_ARCS.map(a => arcEvents(a.id).length), [18, 10, 13, 9, 6]);
  assert.equal(HISTORY_EVENTS[0].id, 'birth', 'first event is the birth');
  assert.ok(khalidEvents().length >= 12, 'Khalid battles across arcs');
  const ids = new Set(SOURCES.map(s => s.id));
  assert.ok(ids.has('ibn-athir-kamil') && ids.has('baladhuri-futuh'), 'new references added');
  for (const e of HISTORY_EVENTS) {
    assert.ok(e.background && e.narrative.length >= 1 && e.outcome && e.lessons.length, e.id);
    assert.ok(e.sources.length >= 2 && e.sources.every(s => ids.has(s)), e.id + ' sources');
    assert.ok(Number.isFinite(e.place.lat) && Number.isFinite(e.place.lng), e.id + ' coords');
    assert.ok(historyCompleteness(e).words >= 350, e.id + ' depth >=350');
    assert.equal(historyCompleteness(e).level, 'مفصّل', e.id + ' detailed');
  }
  for (const id of ['yamama','qadissiya','yarmouk','jerusalem','nahawand','madain','babylon-fortress','buzakhah','damascus','alexandria','dhat-salasil','walaja'])
    assert.ok(historyCompleteness(HISTORY_EVENTS.find(e => e.id === id)).words >= 700, id + ' major >=700');
  for (const e of HISTORY_EVENTS) {
  }
  // disputed dates / differing sources stated, no fake precision claims
  const all = JSON.stringify(HISTORY_EVENTS);
  assert.ok(all.includes('تختلف المصادر'));
  assert.ok(HISTORY_EVENTS.find(e => e.id === 'jerusalem').dateAH.includes('15 أو 16'));
});

test('v27 pages render: index, arc timeline+map, event detail, Khalid', async () => {
  const { History, HistoryArc, HistoryEvent, KhalidPage } = await import('../src/pages/history.js');
  const h = History();
  for (const s of ['التاريخ الإسلامي', 'من مولد النبي ﷺ', 'السيرة النبوية — من المولد إلى الوفاة', 'حروب الردة', 'سقوط الإمبراطورية الساسانية', 'فتح بيت المقدس', 'فتح مصر', 'موسوعة متنامية', 'لا ندّعي اكتمال'])
    assert.ok(h.includes(s), s);
  const arc = HistoryArc(ctx('ridda'));
  assert.ok(arc.includes('اليمامة') && arc.includes('arc-timeline') && arc.includes('خريطة توضيحية'));
  const ev = HistoryEvent(ctx('yarmouk'));
  for (const s of ['الخلفية والأسباب', 'سرد الحدث', 'النتيجة والأثر', 'دروس مستفادة', 'المصادر المعتمدة', '#/references/tabari', 'تختلف المصادر'])
    assert.ok(ev.includes(s), s);
  const kh = KhalidPage();
  assert.ok(kh.includes('سيف الله المسلول') && kh.includes('#/companion/khalid-ibn-al-walid') && kh.includes('اليرموك'));
  assert.ok(HistoryEvent(ctx('nope')).includes('الحدث غير موجود'));
  // references related includes history events
  const { relatedFor } = await import('../src/pages/references.js');
  assert.ok(relatedFor('tabari').history.length >= 20, 'tabari history related');
  assert.ok(relatedFor('baladhuri-futuh').history.length >= 10, 'baladhuri history related');
});
