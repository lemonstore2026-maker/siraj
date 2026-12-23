// v30 Mahmoud edits (2026-12-23): no header Quran button, worldwide prayer,
// library includes all + slim top bar, companions two-door structure.
import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs';
import { methodForCountry, resolveMethod, prayerTimes, nextPrayer, zonedParts, tzOffsetHours } from '../src/services/prayer.js';
const root = new URL('../', import.meta.url).pathname;
const read = p => fs.readFileSync(root + p, 'utf8');
const main = read('src/main.js');

test('v30 header: quran button removed, FAB + drawer/footer kept', () => {
  assert.ok(!main.includes('quran-nav-btn'));
  assert.ok(main.includes('id="quran-fab"') && main.includes('initQuranFab'), 'floating draggable kept');
  assert.match(main, /drawerNav=\[\['',t\('home'\)\],\['quran','القرآن الكريم'\]/);
  assert.ok(main.includes('<a href="#/quran">القرآن الكريم</a>'), 'footer link kept');
});

test('v30 slim top bar; content highlights library; drawer keeps all', () => {
  const navLine = main.match(/const nav=\[.*?\];/s)[0];
  assert.equal((navLine.match(/\['/g) || []).length, 6, 'six top-bar items');
  for (const s of ['library', 'journeys', 'prayer', 'references', 'about']) assert.ok(navLine.includes(`'${s}'`), s);
  for (const s of ['companions', 'ghazawat', 'history', 'timeline', 'stories', 'kids', 'quran', 'contact'])
    assert.ok(!navLine.includes(`'${s}'`), 'off top bar: ' + s);
  for (const s of ['companions', 'ghazawat', 'saraya', 'history', 'timeline', 'stories', 'kids', 'locations', 'contact'])
    assert.ok(main.includes(`['${s}'`), 'drawer keeps: ' + s);
  for (const s of ['companion', 'ghazwa', 'history', 'kids', 'timeline', 'stories'])
    assert.ok(main.includes(`${s}:'library'`), s + ' highlights library');
  assert.match(read('sw.js'), /siraj-v31/); assert.match(read('index.html'), /\?v=31/);
});

test('v30 library hub includes all sections with counts + pill filters', () => {
  const pub = read('src/pages/public.js');
  assert.ok(pub.includes('المكتبة تشمل الكل') && pub.includes('libraryHub'));
  for (const href of ['#/companions', '#/ghazawat', '#/saraya', '#/history', '#/timeline', '#/stories',
    '#/kids', '#/journeys', '#/references', '#/locations', '#/quran'])
    assert.ok(pub.includes(`'${href}'`), 'hub link ' + href);
  for (const g of ['موسوعات', 'قصص وحكايات', 'تاريخ ورحلات', 'أطفال', 'مراجع وأماكن', 'اختبارات'])
    assert.ok(pub.includes(g), 'hub filter ' + g);
  assert.ok(pub.includes('class="chip ${hub===g[0]'), 'dark pill filters');
  assert.ok(pub.includes('HISTORY_EVENTS.length') && pub.includes('JOURNEYS.length'), 'honest counts');
});

test('v30 prayer worldwide: method by country, timezone of chosen place', () => {
  assert.equal(methodForCountry('EG'), 'egyptian');
  assert.equal(methodForCountry('SA'), 'makkah');
  assert.equal(methodForCountry('TR'), 'diyanet');
  assert.equal(methodForCountry('US'), 'isna');
  assert.equal(methodForCountry('CA'), 'isna');
  assert.equal(methodForCountry('FR'), 'mwl');
  assert.equal(resolveMethod('auto', 'SA'), 'makkah');
  assert.equal(resolveMethod('egyptian', 'SA'), 'egyptian', 'manual override wins');
  const now = new Date('2026-12-23T10:00:00Z');
  assert.equal(zonedParts(now, 'America/New_York').hour, 5);
  assert.equal(tzOffsetHours(now, 'America/New_York'), -5);
  const ny = { lat: 40.7128, lng: -74.006, method: 'auto', countryCode: 'US', timezone: 'America/New_York' };
  const t = prayerTimes(now, ny);
  assert.ok(t.fajr > 5.5 && t.fajr < 6.4 && t.maghrib > 16.2 && t.maghrib < 16.9, 'NY winter times in NY zone');
  const n = nextPrayer(now, ny);
  assert.equal(n.key, 'fajr'); assert.ok(n.at > now && n.at - now < 2 * 36e5, 'countdown instant correct');
  const londonSummer = prayerTimes(new Date('2026-06-21T12:00:00Z'),
    { lat: 51.5074, lng: -0.1278, method: 'mwl', timezone: 'Europe/London' });
  for (const k of ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'])
    assert.ok(Number.isFinite(londonSummer[k]), 'high latitude finite: ' + k);
});

test('v30 prayer page: search any village, map picker, CSP, offline note', () => {
  const page = read('src/pages/prayer.js');
  for (const x of ['geocoding-api.open-meteo.com/v1/search', 'language=ar', 'p-search', 'p-results',
    'world-picker', 'p-world', 'estTimezone', 'مدن مصرية سريعة', 'تلقائي حسب الدولة',
    'البحث بالاسم يحتاج اتصالًا', 'admin1', 'country_code'])
    assert.ok(page.includes(x), x);
  assert.ok(read('vercel.json').includes('geocoding-api.open-meteo.com'), 'CSP connect-src');
  assert.ok(!/fetch\(/.test(read('src/services/prayer.js')), 'calculation stays offline/local');
});

test('v30 companions: two doors basis, categories per gender, mothers, Umar', async () => {
  const enc = read('src/pages/encyclopedia.js');
  for (const x of ['comp-doors', 'الصحابيات وأمهات المؤمنين', 'تصنيفات الصحابة',
    'تصنيفات الصحابيات وأمهات المؤمنين', 'أسماء الصحابة', 'أسماء الصحابيات',
    "MOTHERS=['khadija','aisha','hafsa','umm-salama']", 'ملف مكتمل نموذجي', '#/companion/${umar.id}'])
    assert.ok(enc.includes(x), x);
  const { publishedCompanions } = await import('../src/services/repository-ency.js');
  const all = publishedCompanions();
  assert.equal(all.length, 41);
  assert.equal(all.filter(c => c.gender !== 'female').length, 29);
  assert.equal(all.filter(c => c.gender === 'female').length, 12);
  for (const id of ['khadija', 'aisha', 'hafsa', 'umm-salama'])
    assert.ok(all.some(c => c.id === id && c.gender === 'female'), 'mother: ' + id);
  assert.ok(all.some(c => c.id === 'umar'), 'Umar profile route preserved');
});
