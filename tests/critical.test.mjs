// v16 critical audit fixes (2026-12-17)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
const root = new URL('../', import.meta.url).pathname;
const read = p => readFileSync(root + p, 'utf8');
const srcFiles = [];
(function walk(d){ for (const e of readdirSync(root + d, {withFileTypes:true}))
  e.isDirectory() ? walk(d + e.name + '/') : srcFiles.push(d + e.name); })('src/');
const allSrc = srcFiles.filter(f => f.endsWith('.js')).map(read).join('\n');
const css = read('src/design-system/app.css') + read('src/design-system/styles.css');
const tokens = read('src/design-system/tokens.css');
const main = read('src/main.js');

function lum(h){ h=h.replace('#',''); const rgb=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255)
  .map(c=>c<=0.03928?c/12.92:((c+0.055)/1.055)**2.4);
  return 0.2126*rgb[0]+0.7152*rgb[1]+0.0722*rgb[2]; }
const cr=(a,b)=>{const[l1,l2]=[lum(a),lum(b)];return (Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05)};

test('1 dark contrast: AA pairs, dark text on gold, light logo filter', () => {
  for (const [fg,bg] of [['#202522','#C6A15B'],['#202522','#E6D3A8'],['#F7F3E9','#202522'],
    ['#DDE9DC','#202522'],['#DDE9DC','#10362B'],['#C6A15B','#202522'],['#FFFFFF','#176B50'],
    ['#0B2F26','#E6D3A8'],['#F0A49C','#202522']])
    assert.ok(cr(fg,bg) >= 4.5, `${fg} on ${bg} = ${cr(fg,bg).toFixed(2)}`);
  assert.ok(cr('#FFFFFF','#C6A15B') < 4.5, 'white-on-gold was the bug');
  assert.match(css, /\[data-theme="dark"\] \.btn-gold\{[^}]*color:#202522/);
  assert.match(css, /\[data-theme="dark"\] \.brand img[^{]*\{filter:brightness\(0\) invert\(1\)\}/);
  assert.match(tokens, /--color-on-gold: #202522/);
  assert.match(tokens, /--color-brand-text: #DDE9DC/);
});

test('2 no empty-src images anywhere; fallback handler present', () => {
  assert.ok(!allSrc.includes('src=""') && !read('index.html').includes('src=""'));
  assert.ok(!/src='\s*'/.test(allSrc));
  assert.match(main, /addEventListener\('error'/);
  assert.match(main, /dataset\.fallback/);
  assert.match(main, /siraj-symbol\.svg/);
});

test('3 modal Escape + backdrop close + focus return', () => {
  const ui = read('src/components/ui.js');
  assert.match(ui, /e\.key==='Escape'/);
  assert.match(ui, /modal-backdrop/);
  assert.match(ui, /opener\.focus\(\)/);
  assert.match(ui, /removeEventListener\('keydown',onKey,true\)/);
  assert.match(ui, /closeModal/);
});

test('4 perf: route code-splitting, lazy search, meta split, preload', () => {
  assert.ok(!/^import\{[^}]*\}from'\.\/pages\//m.test(main), 'no static page imports');
  assert.match(main, /import\('\.\/pages\/public\.js'\)/);
  assert.match(main, /import\('\.\/services\/repository\.js'\)/);
  assert.match(read('src/components/ui.js'), /data\/meta\.js/);
  assert.match(read('src/data/content.js'), /export\{CATEGORIES,CONTENT_TYPES,AGE_GROUPS,LEVELS\}from'\.\/meta\.js'/);
  const idx = read('index.html');
  assert.match(idx, /rel="modulepreload" href="src\/main\.js\?v=32"/);
  assert.match(idx, /rel="preload" href="assets\/identity\/siraj-symbol\.svg" as="image"/);
  assert.match(allSrc, /loading="lazy"/);
});

test('5 reveal 280ms opacity-only, in-viewport immediate', () => {
  assert.match(tokens, /--motion-med: 280ms/);
  assert.match(css, /\.js-motion \.reveal\{transition:opacity 280ms/);
  assert.ok(!/\.reveal\{[^}]*visibility/.test(css), 'no visibility hiding');
  const mo = read('src/components/motion.js');
  assert.match(mo, /rect\.top < vh/);
  assert.match(mo, /classList\.add\('in'\)/);
});

test('6 v30 no header Quran button; FAB + drawer kept', () => {
  const navLine = main.match(/const nav=\[.*?\];/s)[0];
  assert.ok(!navLine.includes("'quran'"), 'desktop nav has no quran entry');
  assert.ok(!main.includes('quran-nav-btn'), 'header quran button removed (Mahmoud: يكفي الزر العائم)');
  assert.match(main, /quran-fab/);
  assert.match(main, /drawerNav=\[\['',t\('home'\)\],\['quran'/);
});

test('7 mobile prayer table compact, login visible, no hidden prayer controls', () => {
  assert.match(css, /@media\(max-width:640px\)\{\s*\.prayer-month \.table-wrap\{overflow-x:visible\}/);
  assert.match(css, /\.prayer-table\{width:100%;table-layout:fixed/);
  assert.match(css, /\.header-actions \.login-btn\{display:inline-flex/);
  const prayer = read('src/pages/prayer.js');
  assert.ok(!/display:\s*none|type="hidden"/.test(prayer), 'no hidden controls');
  for (const id of ['p-city','p-geo','p-lat','p-lng','p-method','p-asr','p-notify','p-remind','p-compass'])
    assert.ok(prayer.includes(`id="${id}"`), id);
});

test('8 EN toggle hidden, i18n preserved, forced Arabic', () => {
  assert.ok(!main.includes('lang-btn'));
  assert.match(main, /setLang\('ar'\)/);
  assert.match(read('src/services/i18n.js'), /en:\{/);
});

test('9 alt on every img, decorative aria-hidden, type=search', () => {
  for (const f of srcFiles.filter(f => f.endsWith('.js'))) {
    for (const m of read(f).matchAll(/<img\s[^>]*>/g))
      assert.ok(/alt=/.test(m[0]), `${f}: ${m[0].slice(0,80)}`);
  }
  assert.match(allSrc, /alt="" aria-hidden="true"/);
  for (const p of ['src/pages/public.js','src/pages/quran.js','src/pages/encyclopedia.js','src/pages/admin.js','src/main.js'])
    assert.match(read(p), /type="search"/, p);
});

test('cache v16 everywhere', () => {
  assert.match(read('sw.js'), /siraj-v32/);
  assert.match(read('index.html'), /\?v=32/);
  assert.match(main, /sw\.js\?v=32/);
});
