// Proposal quick wins (2026-12-21) — non-conflicting items only.
// Burgundy identity and informational (non-LMS) positioning are preserved.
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
  assert.ok(pub.includes('href="#/sources"'));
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
    "kind:'غزوة'", "kind:'سرية'", "kind:'مكان'", "kind:'سورة'", "kind:'مصدر'"])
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

test('footer tagline present; burgundy kept, proposal green rejected', () => {
  assert.ok(main.includes('معرفة موثوقة، وسرد يقرّب المعنى'));
  const tokens = read('src/design-system/tokens.css');
  assert.ok(tokens.includes('#701F3D'));
  assert.ok(!tokens.includes('#0B2F26'));
  assert.ok(!tokens.includes('#176B50'));
});

test('SW cache bumped to v17 everywhere', () => {
  assert.match(read('sw.js'), /siraj-v17/);
  assert.match(read('index.html'), /\?v=17/);
  assert.match(main, /sw\.js\?v=17/);
});

test('visual refs: flat mosque motif in burgundy/gold, no figures, no green', () => {
  assert.ok(pub.includes('mosqueMotif'));
  assert.ok(pub.includes('trust-motif'));
  assert.ok(pub.includes('#701F3D') && pub.includes('#C5A46D'));
  const css = read('src/design-system/app.css');
  assert.ok(css.includes('.trust-card'));
  assert.ok(!css.includes('#0B2F26') && !css.includes('#176B50'));
});
