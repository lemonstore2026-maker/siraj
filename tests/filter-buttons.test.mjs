// v28/v29 filter pills: Mahmoud «الازرار عايز الزر بنفس اللون الغامق» (2026-12-23).
import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs';
const root = new URL('../', import.meta.url).pathname;
const css = fs.readFileSync(root + 'src/design-system/app.css', 'utf8');

test('filter pills: DARK emerald gradient, ivory text, gold border, 42px', () => {
  assert.match(css, /--filter-bg:#124C3D;--filter-bg-deep:#0B2F26;--filter-border:rgba\(198,161,91,\.55\);/);
  assert.match(css, /--filter-text:#F7F3E9/);
  assert.match(css, /\.chip,\.tab,\.journey-chip\{[^}]*min-block-size:42px[^}]*border-radius:999px[^}]*background:linear-gradient\(180deg,var\(--filter-bg\),var\(--filter-bg-deep\)\)[^}]*border:1px solid var\(--filter-border\)/);
  assert.match(css, /\.chip svg,\.tab svg,\.journey-chip svg\{inline-size:16px[^}]*color:inherit/);
  assert.match(css, /\.chip:hover,\.tab:hover,\.journey-chip:hover\{border-color:var\(--gold,#C6A15B\);[^}]*#176B50/);
  assert.doesNotMatch(css, /--filter-bg:#fff/);
});

test('selected GOLD fill dark text, dark mode same, focus ring', () => {
  assert.match(css, /\.chip\.active,\.tab\.active[^{]*\{[^}]*background:var\(--gold,#C6A15B\)[^}]*color:#0B2F26/);
  assert.match(css, /\[data-theme="dark"\]\{--filter-bg:#124C3D;--filter-bg-deep:#0B2F26;/);
  assert.match(css, /\[data-theme="dark"\] \.chip\.active[^{]*\{[^}]*background:var\(--gold,#C6A15B\)[^}]*color:#0B2F26/);
  assert.match(css, /\.chip:focus-visible[^{]*\{[^}]*outline:3px solid var\(--gold,#C6A15B\)/);
});

test('dropdowns: ivory chevron only on real selects, RTL position', () => {
  assert.match(css, /\.select,\.journey-select\{appearance:none[^}]*stroke='%23F7F3E9'[^}]*background-position:left 16px center,center/);
  assert.match(css, /padding-inline-end:2\.4rem/);
  assert.match(css, /prefers-reduced-motion:reduce\)\{[^}]*\.chip,\.tab,\.journey-chip,\.select/);
  assert.match(fs.readFileSync(root + 'sw.js', 'utf8'), /siraj-v29/);
});
