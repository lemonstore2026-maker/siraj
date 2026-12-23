// v33 Falcon pill style + animation: Mahmoud «استخدم نفس الستايل المستخدم
// في فالكون مع الانيمشن أيضاً» (2026-12-23). Falcon nav.cats a pattern,
// SIRAJ gold identity.
import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs';
const root = new URL('../', import.meta.url).pathname;
const css = fs.readFileSync(root + 'src/design-system/app.css', 'utf8');
const v33 = css.slice(css.indexOf('v33: Falcon pill style'));

test('Falcon pills: light panel, soft border, 999, 9px 16px, 700 14.5px', () => {
  assert.ok(v33.length > 0, 'v33 block present');
  assert.match(v33, /--filter-bg:#FFFDF8;--filter-bg-deep:#FFFDF8;/);
  assert.match(v33, /--filter-border:rgba\(198,161,91,\.38\);--filter-text:#202522;/);
  assert.match(v33, /\.chip,\.tab,\.journey-chip,\.main-nav \.nav-link\{[^}]*padding:9px 16px;border-radius:999px;background:var\(--filter-bg\);[^}]*border:1px solid var\(--filter-border\);color:var\(--filter-text\);[^}]*font-size:14\.5px;font-weight:700/);
  assert.match(v33, /\.main-nav \.nav-link\{padding:8px 16px\}/);
  assert.doesNotMatch(v33, /#2B2B28|#1F1F1C|#3A3A36/);
});

test('Falcon animation: transition timing, hover lift, press scale, gold active', () => {
  assert.match(v33, /transition:transform \.15s ease,background-color \.25s,color \.25s,border-color \.25s,box-shadow \.25s/);
  assert.match(v33, /\.chip:hover[^{]*\{[^}]*color:var\(--filter-gold-text\);[^}]*border-color:var\(--gold,#C6A15B\);transform:translateY\(-1px\)/);
  assert.match(v33, /\.chip:active[^{]*\{transform:scale\(\.96\)\}/);
  assert.match(v33, /\.chip\.active[^{]*\{[^}]*background:linear-gradient\(135deg,#D4B76A,#C6A15B\);color:#202522;[^}]*box-shadow:0 4px 14px rgba\(198,161,91,\.28\)/);
  assert.match(v33, /@media\(prefers-reduced-motion:reduce\)\{[^}]*\.chip,\.tab,\.journey-chip,\.main-nav \.nav-link,\.select,\.journey-select\{transition:none\}/);
  assert.match(css, /\.chip:focus-visible[^{]*\{[^}]*outline:3px solid var\(--gold,#C6A15B\)/);
});

test('dropdowns charcoal chevron; dark mode deep surface; name; v33 cache', () => {
  assert.match(v33, /\.select,\.journey-select\{padding:9px 16px[^}]*stroke='%23202522'/);
  assert.match(v33, /\.select option,\.journey-select option\{background:#FFFDF8;color:#202522\}/);
  assert.match(v33, /\[data-theme="dark"\]\{--filter-bg:#10362B;--filter-bg-deep:#10362B;[^}]*--filter-text:#F7F3E9;/);
  assert.match(v33, /\[data-theme="dark"\] \.chip\.active[^{]*\{[^}]*linear-gradient\(135deg,#D4B76A,#C6A15B\)/);
  const main = fs.readFileSync(root + 'src/main.js', 'utf8');
  assert.ok(main.includes("['journeys','الرحلات التاريخية']"), 'nav name');
  assert.doesNotMatch(main, /الرحلات السينمائية|رحلة سينمائية/);
  assert.match(fs.readFileSync(root + 'sw.js', 'utf8'), /siraj-v33/);
  assert.match(fs.readFileSync(root + 'index.html', 'utf8'), /\?v=33/);
});
