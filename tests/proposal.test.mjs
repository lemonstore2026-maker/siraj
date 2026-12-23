// Proposal quick wins (2026-12-21) — non-conflicting items only.
// Emerald identity and informational (non-LMS) positioning are preserved.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const root = new URL('../', import.meta.url).pathname;
const read = p => readFileSync(root + p, 'utf8');
const pub = read('src/pages/public.js');
const learn = read('src/pages/learn.js');
const main = read('src/main.js');

test('homepage trust/methodology section links sources and about', () => {
  assert.ok(pub.includes('مصادر موثوقة'));
  assert.ok(pub.includes('منهجيتنا في التوثيق'));
  assert.ok(pub.includes('المعرفة أمانة'));
  assert.ok(pub.includes('href="#/references"'));
  assert.ok(pub.includes('href="#/about"'));
});

test('من ذاكرة التاريخ rotates a real registry item deterministically by day', () => {
  assert.ok(pub.includes('من ذاكرة التاريخ'));
  assert.ok(pub.includes('memoryPool'));
  assert.match(pub, /Math\.floor\(Date\.now\(\)\/864e5\)%memoryPool\.length/);
  for (const kind of ['صحابي', 'غزوة', 'سرية وبعث', 'محطة من السيرة'])
    assert.ok(pub.includes(kind), kind);
  assert.ok(pub.includes('اقرأ المادة الكاملة'));
});

test('article template: correction link prefilled + قد يهمك أيضاً', () => {
  assert.ok(learn.includes('لاحظت معلومة تحتاج مراجعة؟ أرسل ملاحظتك'));
  assert.ok(learn.includes('#/contact?topic='));
  assert.ok(learn.includes('قد يهمك أيضاً'));
  // contact form actually consumes the prefill
  assert.ok(pub.includes("ctx?.query?.get('topic')"));
  assert.ok(pub.includes("ctx?.query?.get('msg')"));
});

test('search results carry visible type labels incl. locations', () => {
  for (const kind of ["?'قصة':'حكاية'", "'صحابية'", "'صحابي'",
    "kind:'غزوة'", "kind:'سرية'", "kind:'مكان'", "kind:'سورة'", "kind:'مرجع'"])
    assert.ok(main.includes(kind), kind);
  assert.ok(main.includes('class="badge">${esc(i.kind)}'));
  assert.ok(main.includes('#/locations?l='));
});

test('search empty state uses proposal wording', () => {
  assert.ok(main.includes('لم نعثر على نتائج مطابقة. جرّب كلمات أخرى أو تصفح التصنيفات القريبة.'));
});

test('about page: methodology + trust message, no invented review team', () => {
  assert.ok(pub.includes('منهجية المحتوى'));
  assert.ok(pub.includes('رسالة الثقة'));
  assert.ok(!pub.includes('فريق المراجعة'));
});

test('footer tagline present; emerald adopted 2026-12-21, burgundy gone', () => {
  assert.ok(main.includes('معرفة موثوقة، وسرد يقرّب المعنى'));
  const tokens = read('src/design-system/tokens.css');
  assert.ok(tokens.includes('#124C3D'));
  assert.ok(tokens.includes('#0B2F26') && tokens.includes('#176B50'));
  assert.ok(!/#(701F3D|481329|913B5C)/i.test(tokens));
});

test('SW cache bumped to v19 everywhere', () => {
  assert.match(read('sw.js'), /siraj-v31/);
  assert.match(read('index.html'), /\?v=31/);
  assert.match(main, /sw\.js\?v=31/);
});

test('visual refs: flat mosque motif in emerald/gold, no figures, no burgundy', () => {
  assert.ok(pub.includes('mosqueMotif'));
  assert.ok(pub.includes('trust-motif'));
  assert.ok(pub.includes('#124C3D') && pub.includes('#C6A15B'));
  const css = read('src/design-system/app.css');
  assert.ok(css.includes('.trust-card'));
  assert.ok(css.includes('#0B2F26') || css.includes('var(--emerald-deep)'));
  assert.ok(!/#(701F3D|481329|913B5C)/i.test(css));
});
