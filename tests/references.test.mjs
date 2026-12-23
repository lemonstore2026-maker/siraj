// v23 باب المراجع + مكتبة الكتب (Mahmoud 2026-12-22).
import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs';
const root = new URL('../', import.meta.url).pathname;
const read = p => fs.readFileSync(root + p, 'utf8');
const ctx = (qs = '', id) => ({ query: new URLSearchParams(qs), params: id ? { id } : {}, user: null });

test('v23 routes: #/references + detail + #/sources alias, nav/drawer/footer/search', () => {
  const main = read('src/main.js');
  assert.ok(main.includes("'references':[refs,'References','المراجع']"));
  assert.ok(main.includes("'sources':[refs,'References','المراجع']"), 'sources alias kept');
  assert.match(main, /references\\\/\(\.\+\)\$/);
  assert.ok(main.includes("['references','المراجع']"), 'nav pill (drawer inherits)');
  assert.ok(main.includes('<a href="#/references">المراجع</a>'), 'footer');
  assert.ok(main.includes("kind:'مرجع'") && main.includes("'#/references/'+x.id"), 'global search');
  assert.match(read('sw.js'), /siraj-v33/); assert.match(read('index.html'), /\?v=33/);
});

test('v23 index: منهج الاعتماد, shelves with counts, search/filter, bibliography tools', async () => {
  const { References } = await import('../src/pages/references.js');
  const h = References(ctx());
  for (const s of ['باب المراجع', 'منهج الاعتماد', 'القرآن الكريم', 'صحيحا البخاري ومسلم',
    'صحيح السيرة النبوية لإبراهيم العلي', 'الواقدي', 'النقد العلمي لرواياته',
    'أساسية جدًا', 'أساسية للتوسع', 'فضائل ومناقب', 'التحقق الحديثي',
    'مكتبة الكتب', 'متاح للتحميل', 'قراءة خارجية', 'نسخ قائمة المراجع كاملة',
    'تنزيل القائمة .txt', 'تنزيل القائمة .md', 'طباعة', 'لا ندّعي اكتمال التغطية'])
    assert.ok(h.includes(s), s);
  assert.ok((h.match(/ref-card/g) || []).length  >= 34, 'cards on shelves');
  assert.ok(h.includes('النتائج (34)'));
  // filters actually filter
  assert.ok(References(ctx('cat=virtues')).includes('النتائج (4)'));
  assert.ok(References(ctx('priority=essential')).includes('النتائج (4)'));
  assert.ok(References(ctx('avail=download')).includes('تحميل من أرشيف الإنترنت'));
  assert.ok(!References(ctx('avail=download')).includes('النتائج (34)'));
  // Arabic-tolerant search (ة/ه, diacritics)
  assert.ok(References(ctx('q=' + encodeURIComponent('الاصابه'))).includes('الإصابة في تمييز الصحابة'));
  assert.ok(References(ctx('q=' + encodeURIComponent('ابن هشام'))).includes('السيرة النبوية'));
  // alias #/sources?s=id renders the detail
  assert.ok(References(ctx('s=ibn-hisham')).includes('كيف نستخدمه في سِراج'));
});

test('v23 detail: fields, كيف نستخدمه, related content, citation, honesty', async () => {
  const { ReferencePage, relatedFor, citationOf } = await import('../src/pages/references.js');
  const d = ReferencePage(ctx('', 'ibn-hisham'));
  for (const s of ['كيف نستخدمه في سِراج', 'مواد في المنصة تستند إليه', 'نسخ الإحالة',
    'قراءة على الشاملة', 'shamela.ws/book/23833', 'مراجع من الرف نفسه',
    'صورة توضيحية', 'ليست غلاف الكتاب', 'التقييم النقدي'])
    assert.ok(d.includes(s), s);
  const rel = relatedFor('ibn-hisham');
  assert.ok(rel.events.length >= 40 && rel.companions.length >= 1 && rel.content.length >= 1);
  assert.equal(citationOf({ title: 'السيرة النبوية', author: 'ابن هشام', deathAH: 213 }),
    'السيرة النبوية — ابن هشام (ت 213هـ)');
  // partial verification is stated, never hidden
  assert.ok(ReferencePage(ctx('', 'ibn-hajar-isaba')).includes('تحقق جزئي'));
  // honest empty related state exists in code path
  assert.ok(read('src/pages/references.js').includes('لا مواد مرتبطة بهذا المرجع'));
  assert.ok(ReferencePage(ctx('', 'nope')).includes('المرجع غير موجود'));
});

test('v23 book links: all 34 verified, contemporary never downloadable/hosted', async () => {
  const { BOOK_LINKS } = await import('../src/data/book-links.js');
  const { SOURCES } = await import('../src/data/encyclopedia.js');
  const { availabilityOf } = await import('../src/pages/references.js');
  assert.equal(SOURCES.length, 34);
  for (const x of SOURCES) {
    const b = BOOK_LINKS[x.id];
    assert.ok(b, x.id + ' has book links');
    assert.notEqual(availabilityOf(x.id), 'none', x.id + ' availability');
    for (const u of [b.shamela, b.archive, b.publisher].filter(Boolean))
      assert.match(u, /^https:\/\/(shamela\.ws|archive\.org|cir\.nii\.ac\.jp|dar-us-salam\.com)\//, x.id + ' ' + u);
  }
  for (const id of ['ibrahim-ali', 'mubarakpuri']) {
    const b = BOOK_LINKS[id];
    assert.equal(b.contemporary, true, id);
    assert.ok(!b.archive && !b.hosted && !b.shamela, id + ' no download/read rehost');
    assert.ok(b.publisher, id + ' publisher/library link');
  }
  const dl = SOURCES.filter(x => availabilityOf(x.id) === 'download').length;
  const rd = SOURCES.filter(x => availabilityOf(x.id) === 'read').length;
  assert.equal(dl + rd, 34); assert.ok(dl >= 20, 'downloadable ' + dl);
});

test('v23 hosted book: only documented public-domain copy, ≤15MB, provenance noted', async () => {
  const { BOOK_LINKS } = await import('../src/data/book-links.js');
  const hosted = Object.entries(BOOK_LINKS).filter(([, b]) => b.hosted);
  assert.equal(hosted.length, 1, 'exactly one hosted copy');
  const [id, b] = hosted[0];
  assert.equal(id, 'ibn-hazm-jamhara');
  assert.ok(b.hosted.provenance.includes('الملك العام'), 'license basis documented');
  const f = fs.readFileSync(root + b.hosted.file);
  assert.ok(f.length <= 15 * 1024 * 1024, 'size ' + f.length);
  assert.equal(f.toString('ascii', 0, 4), '%PDF');
  const { ReferencePage } = await import('../src/pages/references.js');
  const d = ReferencePage(ctx('', id));
  assert.ok(d.includes('تحميل الكتاب') && d.includes('مصدرها وحق نشرها'));
});

test('v23 bibliography: grouped txt/md with links, print CSS', async () => {
  const { bibliographyText, bibliographyMd } = await import('../src/pages/references.js');
  const { SOURCES } = await import('../src/data/encyclopedia.js');
  const txt = bibliographyText(SOURCES), md = bibliographyMd(SOURCES);
  assert.ok(txt.includes('مراجع سِراج') && txt.includes('shamela.ws/book/23833'));
  assert.ok(md.startsWith('# مراجع سِراج'));
  for (const x of SOURCES) assert.ok(txt.includes(x.title), x.id);
  assert.match(read('src/design-system/app.css'), /@media print\{[^}]*\.refs-page/);
  // homepage trust section + encyclopedia point at المراجع
  assert.ok(read('src/pages/public.js').includes('href="#/references"'));
  assert.ok(read('src/pages/encyclopedia.js').includes('#/references/'));
});
