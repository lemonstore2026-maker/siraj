// v28 filter/choice pills per Mahmoud reference image (2026-12-23).
import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs';
const root = new URL('../', import.meta.url).pathname;
const css = fs.readFileSync(root + 'src/design-system/app.css', 'utf8');

test('filter pills: white, thin light border, 42px, icon slot', () => {
  assert.match(css, /--filter-bg:#fff;--filter-border:#E3E1DC;--filter-text:#202522/);
  assert.match(css, /\.chip,\.tab,\.journey-chip\{[^}]*min-block-size:42px[^}]*border-radius:999px[^}]*background:var\(--filter-bg\)[^}]*border:1px solid var\(--filter-border\)/);
  assert.match(css, /\.chip svg,\.tab svg,\.journey-chip svg\{inline-size:16px/);
  assert.match(css, /\.chip:hover,\.tab:hover,\.journey-chip:hover\{border-color:var\(--emerald,#124C3D\)/);
});

test('active distinct emerald, dark mode gold, focus ring', () => {
  assert.match(css, /\.chip\.active,\.tab\.active[^{]*\{[^}]*background:var\(--emerald,#124C3D\)[^}]*color:#fff/);
  assert.match(css, /\[data-theme="dark"\]\{--filter-bg:#10362B/);
  assert.match(css, /\[data-theme="dark"\] \.chip\.active[^{]*\{[^}]*background:var\(--gold,#C6A15B\)[^}]*color:#0B2F26/);
  assert.match(css, /\.chip:focus-visible[^{]*\{[^}]*outline:3px solid var\(--gold,#C6A15B\)/);
});

test('dropdowns: chevron only on real selects, RTL position', () => {
  assert.match(css, /\.select,\.journey-select\{appearance:none[^}]*background-position:left 16px center/);
  assert.match(css, /padding-inline-end:2\.4rem/);
  assert.match(css, /prefers-reduced-motion:reduce\)\{[^}]*\.chip,\.tab,\.journey-chip,\.select/);
  assert.match(fs.readFileSync(root + 'sw.js', 'utf8'), /siraj-v28/);
});
