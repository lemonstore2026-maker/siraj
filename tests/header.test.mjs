// v24 unified header + button system (Mahmoud 2026-12-22).
import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs';
const root = new URL('../', import.meta.url).pathname;
const read = p => fs.readFileSync(root + p, 'utf8');
const css = read('src/design-system/app.css');
const main = read('src/main.js');

test('v24 header: slim rows, all 11 nav items, actions preserved', () => {
  for (const s of ["['',t",'prayer','library','companions','ghazawat','timeline','stories','kids','references','about','contact'])
    assert.ok(main.includes(s), s);
  for (const id of ['drawer-btn','search-btn','theme-btn','drawer-theme-btn','user-btn','quran-nav-btn'])
    assert.ok(main.includes(id), id);
  assert.match(css, /\.header-inner\{padding-block:5px;row-gap:5px/);
  assert.match(css, /\.brand img\{width:36px;height:36px\}/);
  assert.match(css, /\.header-actions \.icon-btn\{inline-size:38px;block-size:38px\}/);
  assert.match(css, /\.main-nav \.nav-link\{[^}]*min-block-size:32px/);
  assert.match(css, /\.main-nav \.nav-link\.active\{background:linear-gradient\(135deg,var\(--gold-light\),var\(--gold\)\)/);
  assert.match(css, /\.icon-btn\[data-count\]::after\{inset-block-start:-5px/);
  assert.match(css, /@media\(max-width:560px\)\{[\s\S]*?#theme-btn/);
  assert.match(read('sw.js'), /siraj-v25/); assert.match(read('index.html'), /\?v=25/);
});

test('v24 buttons: one pill shape, sm/md/lg scale, emerald/gold tokens', () => {
  assert.match(css, /--btn-h-sm:36px;--btn-h-md:44px;--btn-h-lg:52px;--icon-h:40px/);
  assert.match(css, /\.btn\{min-block-size:var\(--btn-h-md\)[^}]*border-radius:999px/);
  assert.match(css, /\.btn-sm\{min-block-size:var\(--btn-h-sm\)/);
  assert.match(css, /\.btn-lg\{min-block-size:var\(--btn-h-lg\)/);
  assert.match(css, /\.btn-primary\{--btn-bg:var\(--emerald\);--btn-fg:#fff/);
  assert.match(css, /\.btn-gold\{--btn-bg:linear-gradient\(135deg,var\(--gold-light\),var\(--gold\)/);
  assert.match(css, /--emerald:#124C3D;--emerald-deep:#0B2F26/);
  assert.match(css, /\.chip,\.tab\{[^}]*min-block-size:34px[^}]*border-radius:999px/);
  assert.match(css, /\.btn:focus-visible[^{]*\{[^}]*outline:3px solid var\(--gold\)/);
  assert.ok(!css.includes('185, 120, 141') && !read('src/design-system/styles.css').includes('185, 120, 141'), 'no stray rose');
});

test('v24 footer: balanced columns + BY MAZ studio credit, FAB clearance', () => {
  assert.ok(main.includes('assets/brand/maz-studio-logo.svg'), 'official MAZ logo referenced');
  assert.ok(fs.existsSync(root + 'assets/brand/maz-studio-logo.svg'), 'logo file installed');
  assert.ok(main.includes('<span>BY</span>') && main.includes('<b>MAZ</b><span>studio</span>'));
  assert.ok(main.includes('href="https://maz-studio-nine.vercel.app/" target="_blank" rel="noopener"'));
  for (const s of ['الأقسام','روابط سريعة','المنهجية والتواصل','المراجع','شاهد الانترو'])
    assert.ok(main.includes(s), s);
  assert.match(css, /\.footer-bottom\{[^}]*padding-block:16px 92px/);
  assert.match(css, /\.footer-bottom a\.maz-credit\{[^}]*background:#fff;color:#000/);
  assert.match(css, /\.site-footer nav\{display:grid;gap:7px/);
});
