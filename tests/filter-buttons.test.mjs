// v32 gray pills: Mahmoud «الوان الازرار غيرها من الاخضر الى الرمادي بدرجة
// اغمق من الصفحة الرئيسية» + rename الرحلات التاريخية (2026-12-23).
import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs';
const root = new URL('../', import.meta.url).pathname;
const css = fs.readFileSync(root + 'src/design-system/app.css', 'utf8');
const v32 = css.slice(css.indexOf('v32: gray buttons'));

test('filter pills: DARK GRAY gradient, ivory text, gold border, 42px', () => {
  assert.ok(v32.length > 0, 'v32 block present');
  assert.match(v32, /--filter-bg:#2B2B28;--filter-bg-deep:#1F1F1C;/);
  assert.match(v32, /--filter-text:#F7F3E9/);
  assert.match(css, /\.chip,\.tab,\.journey-chip\{[^}]*min-block-size:42px[^}]*border-radius:999px[^}]*background:linear-gradient\(180deg,var\(--filter-bg\),var\(--filter-bg-deep\)\)/);
  assert.match(v32, /\.chip:hover,\.tab:hover,\.journey-chip:hover\{[^}]*#3A3A36/);
  assert.doesNotMatch(v32, /#124C3D|#0B2F26|#176B50/);
});

test('nav pills gray, selected/active GOLD fill dark text, dark mode same', () => {
  assert.match(v32, /\.main-nav \.nav-link\{background:linear-gradient\(180deg,#2B2B28,#1F1F1C\)/);
  assert.match(v32, /\.main-nav \.nav-link\.active\{background:linear-gradient\(135deg,#E6D3A8,#C6A15B\);[^}]*color:#1F1F1C/);
  assert.match(v32, /\.chip\.active,\.tab\.active[^{]*\{[^}]*background:var\(--gold,#C6A15B\)[^}]*color:#1F1F1C/);
  assert.match(v32, /\[data-theme="dark"\]\{--filter-bg:#2B2B28;--filter-bg-deep:#1F1F1C;/);
  assert.match(v32, /\[data-theme="dark"\] \.main-nav \.nav-link\{background:linear-gradient\(180deg,#2B2B28,#1F1F1C\)/);
  assert.match(css, /\.chip:focus-visible[^{]*\{[^}]*outline:3px solid var\(--gold,#C6A15B\)/);
});

test('dropdowns ivory chevron; rename الرحلات التاريخية; v32 cache', () => {
  assert.match(css, /\.select,\.journey-select\{appearance:none[^}]*stroke='%23F7F3E9'[^}]*background-position:left 16px center,center/);
  assert.match(v32, /\.select option,\.journey-select option\{background:#1F1F1C;color:#F7F3E9\}/);
  const main = fs.readFileSync(root + 'src/main.js', 'utf8');
  assert.ok(main.includes("['journeys','الرحلات التاريخية']"), 'nav name');
  assert.ok(main.includes("kind:'رحلة تاريخية'"), 'search badge');
  assert.doesNotMatch(main, /الرحلات السينمائية|رحلة سينمائية/);
  assert.match(fs.readFileSync(root + 'sw.js', 'utf8'), /siraj-v32/);
  assert.match(fs.readFileSync(root + 'index.html', 'utf8'), /\?v=32/);
});
