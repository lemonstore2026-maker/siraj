import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LOCATIONS } from '../src/data/encyclopedia.js';
import { placeMap, placeMapCard, osmUrl } from '../src/components/map.js';
const root = new URL('../', import.meta.url).pathname;

test('map: all 36 locations have numeric coords within Arabia bounds', () => {
  assert.equal(LOCATIONS.length, 36);
  for (const l of LOCATIONS) {
    assert.ok(Number.isFinite(l.lat) && Number.isFinite(l.lng), l.id + ' coords');
    assert.ok(l.lat >= 12 && l.lat <= 33, l.id + ' lat ' + l.lat);
    assert.ok(l.lng >= 34 && l.lng <= 56, l.id + ' lng ' + l.lng);
    assert.ok(l.coordsNote, l.id + ' honesty note');
  }
});

test('map: component renders highlight marker, caption honesty, OSM link', () => {
  const badr = LOCATIONS.find(l => l.id === 'badr');
  const svg = placeMap(LOCATIONS, { highlightId: 'badr', zoom: true });
  assert.match(svg, /map-point is-highlight/);
  assert.match(svg, /map-pulse/);
  assert.match(svg, /البحر الأحمر/);
  assert.match(svg, /شمال/);
  assert.match(svg, /href="#\/locations\?l=badr"/);
  const card = placeMapCard(badr, LOCATIONS);
  assert.match(card, /خريطة توضيحية للمكان/);
  assert.match(card, /ليست مسحًا أثريًا/);
  assert.match(card, /openstreetmap\.org/);
  assert.equal(osmUrl(badr), `https://www.openstreetmap.org/?mlat=${badr.lat}&mlon=${badr.lng}#map=9/${badr.lat}/${badr.lng}`);
  const overview = placeMap(LOCATIONS, {});
  assert.ok((overview.match(/map-point/g) || []).length >= 30, 'overview plots locations');
});

test('map: embedded in event, locations, companion, timeline pages', () => {
  const enc = readFileSync(root + 'src/pages/encyclopedia.js', 'utf8');
  const pub = readFileSync(root + 'src/pages/public.js', 'utf8');
  assert.match(enc, /placeMapCard\(loc,R\.locations\(\)\)/);
  assert.match(enc, /placeMap\(items/);
  assert.match(enc, /deathLoc/);
  assert.match(pub, /placeMapCard\(locationById\(TL_LOC\[sel\.id\]\)/);
});
