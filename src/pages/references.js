// باب المراجع (v23, Mahmoud: «هنضيف باب او قسم كامل هيكون المراجع» +
// «وننزل ونرفع فيه كتب المراجع والسيرة المستخدمة في الموقع»).
// Built on the existing 32-source registry (src/data/encyclopedia.js) —
// no duplicated data. #/sources remains as alias. Book links are verified
// external URLs (src/data/book-links.js); contemporary/copyrighted works
// are linked to publisher/library only, never rehosted.
import { esc, breadcrumb, empty, toast } from '../components/ui.js';
import { icon } from '../components/icons.js';
import * as RContent from '../services/repository.js';
import * as REncy from '../services/repository-ency.js';
import { download } from '../services/store.js';
import { SOURCE_TIERS, SOURCE_CATEGORIES, SOURCE_PRIORITIES } from '../data/encyclopedia.js';
import { BOOK_LINKS, bookLinksOf } from '../data/book-links.js';
import { HISTORY_EVENTS } from '../data/history.js';
import { imgTag, sourceImg } from '../components/images.js';

const catAr = id => SOURCE_CATEGORIES.find(x => x.id === id)?.ar || id;
const prioAr = id => SOURCE_PRIORITIES.find(x => x.id === id)?.ar || id || '';
const tierAr = id => SOURCE_TIERS.find(x => x.id === id)?.ar || id || '';

// Arabic-tolerant search: strip diacritics/tatweel, unify ة/ه ي/ى إ/ا ؤ/و ئ/ي.
export const normalizeArabic = s => String(s || '')
  .replace(/[ً-ٰٟۖ-ۭـ]/g, '')
  .replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
  .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').trim().toLowerCase();

// Availability: hosted/archive = downloadable, shamela/publisher/internal = read.
export function availabilityOf(id) {
  const b = bookLinksOf(id);
  if (b.hosted || b.archive) return 'download';
  if (b.shamela || b.publisher || b.internal) return 'read';
  return 'none';
}
export const citationOf = x => `${x.title} — ${x.author}${x.deathAH ? ` (ت ${x.deathAH}هـ)` : ''}`;

const roleBadge = x => x.primary ? '<span class="badge badge-gold">المصدر الأول</span>'
  : x.backbone ? '<span class="badge badge-gold">العمود الفقري للتراجم</span>'
  : x.core ? '<span class="badge badge-gold">مصدر معتمد</span>' : '<span class="badge">مرجع مساعد</span>';
const verifBadge = x => x.verification === 'verified'
  ? '<span class="badge badge-success">موثق في سجلنا</span>'
  : '<span class="badge">تحقق جزئي — قيد الاستكمال</span>';
const availBadge = id => {
  const a = availabilityOf(id), b = bookLinksOf(id);
  if (b.hosted) return '<span class="badge badge-gold">متاح للتحميل من سِراج</span>';
  if (a === 'download') return '<span class="badge badge-gold">متاح للتحميل</span>';
  if (b.contemporary) return '<span class="badge">كتاب معاصر — يُقتنى من ناشره</span>';
  if (a === 'read') return '<span class="badge">قراءة خارجية</span>';
  return '<span class="badge">لا رابط موثق بعد</span>';
};

// Prominent read/download buttons (detail + card).
export function bookButtons(x, big = false) {
  const b = bookLinksOf(x.id), cls = `btn ${big ? 'btn-lg ' : 'btn-sm '}`;
  const out = [];
  if (b.hosted) out.push(`<a class="${cls}btn-gold" href="${esc(b.hosted.file)}" download>${icon('download', 18)} تحميل الكتاب (${esc(b.hosted.format)}${b.hosted.size ? ' — ' + esc(b.hosted.size) : ''})</a>`);
  if (b.archive) out.push(`<a class="${cls}btn-gold" href="${esc(b.archive)}" target="_blank" rel="noopener noreferrer">${icon('download', 18)} تحميل من أرشيف الإنترنت</a>`);
  if (b.shamela) out.push(`<a class="${cls}btn-primary" href="${esc(b.shamela)}" target="_blank" rel="noopener noreferrer">${icon('book-open', 18)} قراءة على الشاملة</a>`);
  if (b.internal) out.push(`<a class="${cls}btn-primary" href="${esc(b.internal)}">${icon('book-open', 18)} اقرأ داخل سِراج</a>`);
  if (b.publisher) out.push(`<a class="${cls}btn-outline" href="${esc(b.publisher)}" target="_blank" rel="noopener noreferrer">${icon('globe', 18)} صفحة الناشر/المكتبة</a>`);
  return out.join(' ');
}

function refCard(x) {
  return `<article class="card benefit source-card ref-card">${imgTag(sourceImg(x), 'card-thumb')}
  <div class="meta">${roleBadge(x)}<span class="badge">${esc(prioAr(x.priority))}</span>${availBadge(x.id)}</div>
  <h3><a href="#/references/${x.id}">${esc(x.title)}</a></h3>
  <p class="text-muted">${esc(x.author)}${x.deathAH ? ' (ت ' + x.deathAH + 'هـ)' : ''}</p>
  <p>${esc(x.importance || String(x.reliability || '').slice(0, 160))}</p>
  <p class="meta">${(x.categories || []).map(c => `<a class="chip" href="#/references?cat=${c}">${esc(catAr(c))}</a>`).join(' ')}</p>
  <p class="card-actions"><a class="btn btn-outline btn-sm" href="#/references/${x.id}">صفحة المرجع ${icon('chevron', 16)}</a> ${bookButtons(x)}</p></article>`;
}

const SHELF_NOTES = {
  'seerah-core': 'القرآن الكريم مصدرًا أول، ثم صحيحا البخاري ومسلم، وصحيح السيرة النبوية لإبراهيم العلي مرجعًا محققًا معاصرًا، وكتب السيرة والتاريخ الأولى: ابن هشام وابن سعد والواقدي (مع النقد العلمي لرواياته) والطبري وزاد المعاد والبداية والنهاية.',
  'companions-backbone': 'الكتب الستة الأساسية: الطبقات الكبرى، الاستيعاب، أسد الغابة، الإصابة، معرفة الصحابة لأبي نعيم، ومعرفة الصحابة لابن منده.',
  'expanded-biographies': 'أهم كتابين للتوسع في سيرة الشخصية: سير أعلام النبلاء وتاريخ دمشق، مع ضرورة نقد الروايات وعدم قبول كل ما فيهما دون مراجعة.',
  'virtues': 'لتوثيق الفضائل والمواقف مع تخريج الأحاديث والحكم عليها، لا لبناء السيرة الزمنية وحدها.',
  'hadith-verification': 'ليست بديلًا عن كتب التراجم، لكنها ضرورية لإثراء ملفات الشخصيات والتحقق من رواياتها وأنسابها.',
  'auxiliary': 'نستعين بها في الشرح والتحرير، ولا تحل محل المصادر المعتمدة عند الخلاف.',
};

export function bibliographyText(items) {
  const lines = ['مراجع سِراج — قائمة المراجع المعتمدة', ''];
  for (const c of SOURCE_CATEGORIES) {
    const list = items.filter(x => (x.categories || []).includes(c.id));
    if (!list.length) continue;
    lines.push(`## ${c.ar} (${list.length})`);
    for (const x of list) {
      const b = bookLinksOf(x.id);
      lines.push(`- ${citationOf(x)} — ${prioAr(x.priority)}${b.shamela ? ' — قراءة: ' + b.shamela : ''}${b.archive ? ' — تحميل: ' + b.archive : ''}${b.hosted ? ' — تحميل من سِراج: ' + b.hosted.file : ''}`);
    }
    lines.push('');
  }
  lines.push('ملحوظة: بعض المراجع تظهر في أكثر من تصنيف؛ القائمة مرتبة بالأرفف لا بعدد الكتب الفريدة.');
  return lines.join('\n');
}
export const bibliographyMd = items => '# ' + bibliographyText(items).replace(/^مراجع سِراج[^\n]*/, 'مراجع سِراج — قائمة المراجع المعتمدة');

export function References(ctx) {
  const sel=ctx.query.get('s'); if(sel) return ReferencePage({...ctx,params:{id:sel}});
  const cat = ctx.query.get('cat') || '', prio = ctx.query.get('priority') || '',
    avail = ctx.query.get('avail') || '', q = (ctx.query.get('q') || '').trim();
  const items = REncy.sourcesLib();
  const nq = normalizeArabic(q);
  const filtered = items.filter(x => (!cat || (x.categories || []).includes(cat))
    && (!prio || x.priority === prio)
    && (!avail || availabilityOf(x.id) === avail)
    && (!nq || normalizeArabic(x.title + ' ' + x.author + ' ' + (x.field || '')).includes(nq)));
  const dlCount = items.filter(x => availabilityOf(x.id) === 'download').length;
  const readCount = items.filter(x => availabilityOf(x.id) === 'read').length;
  const shelf = c => {
    const list = filtered.filter(x => (x.categories || []).includes(c.id));
    return list.length ? `<section class="ref-shelf"><h2 class="mt-8">${icon('layers', 22)} ${esc(c.ar)} (${list.length})</h2>
    <p class="text-muted">${esc(SHELF_NOTES[c.id] || '')}</p>
    <div class="grid grid-3 mt-6">${list.map(refCard).join('')}</div></section>` : '';
  };
  return `<section class="section container refs-page">${breadcrumb([{ label: 'الرئيسية', href: '#/' }, { label: 'المراجع' }])}
  <h1>المراجع</h1>
  <p class="hero-lead">باب المراجع في سِراج: ${items.length} مرجعًا في السجل تعتمد عليها الحكايات والموسوعات، مرتبة على أرفف، مع تقييم نقدي صريح لكل مرجع ودرجة ثبوته وأولويته، وروابط موثقة لقراءة الكتاب أو تحميله حيث يسمح الحق بذلك. لا مرجع فوق النقد العلمي، ولا ندّعي اكتمال التغطية.</p>
  <div class="card benefit"><h2>${icon('scale')} منهج الاعتماد</h2>
  <p>لا نعتمد على كتاب واحد، بل نجمع بين المصادر الأصلية والمراجع المحققة: <strong>القرآن الكريم</strong> مصدرًا أول يُستشهد بسورة وآية، ثم <strong>صحيحا البخاري ومسلم</strong> للتحقق الحديثي، و<strong>صحيح السيرة النبوية لإبراهيم العلي</strong> مرجعًا محققًا معاصرًا لتمييز الصحيح لا يغني عن الأصول، وكتب السيرة والتاريخ الأولى: <strong>سيرة ابن هشام</strong> و<strong>الطبقات الكبرى لابن سعد</strong> و<strong>مغازي الواقدي</strong> مع مراعاة النقد العلمي لرواياته فلا يُعتمد وحده فيما خالف الصحيح، و<strong>تاريخ الطبري</strong> بالأسانيد، و<strong>زاد المعاد</strong> للتحليل والترجيح، و<strong>البداية والنهاية لابن كثير</strong> لنقد الروايات.</p>
  <p class="meta">أولويات تراجم الصحابة: <strong>أساسية جدًا</strong> (ابن سعد، ابن عبد البر، ابن الأثير، ابن حجر) — <strong>أساسية للتوسع</strong> (الذهبي، ابن عساكر، أبو نعيم) — <strong>فضائل ومناقب</strong> (أحمد، النسائي، الدارقطني) — <strong>التحقق الحديثي</strong> (البخاري، مسلم، وبقية كتب الحديث).</p>
  <p class="chips">${SOURCE_TIERS.map(t => `<span class="chip">${esc(t.ar)}</span>`).join('')}</p>
  <p class="meta">حالة التحقق في سجلنا: ${items.filter(x => x.verification === 'verified').length} موثقًا، و${items.filter(x => x.verification !== 'verified').length} تحققه جزئي قيد الاستكمال — نصرّح بذلك في صفحة كل مرجع.</p></div>
  <div class="card benefit mt-6"><h2>${icon('book-open')} مكتبة الكتب</h2>
  <p>نتيح قراءة كتب المراجع وتحميلها بروابط موثقة: <strong>${dlCount}</strong> مرجعًا متاحًا للتحميل و<strong>${readCount}</strong> للقراءة الخارجية من أصل ${items.length}. نصوص المؤلفين القدامى في الملك العام، لكن الطبعات الحديثة المحققة والممسوحة ضوئيًا والكتب المعاصرة (كصحيح السيرة النبوية لإبراهيم العلي) لها حقوق نشر، فلا نعيد استضافتها؛ نربط بصفحة قراءتها في المكتبة الشاملة أو أرشيف الإنترنت أو ناشرها، ولا نرفع على سِراج إلا نسخة لها حق نشر واضح موثق في صفحة المرجع.</p>
  <p class="card-actions"><button class="btn btn-primary btn-sm" id="biblio-copy">${icon('scroll', 16)} نسخ قائمة المراجع كاملة</button>
  <button class="btn btn-outline btn-sm" id="biblio-txt">${icon('download', 16)} تنزيل القائمة .txt</button>
  <button class="btn btn-outline btn-sm" id="biblio-md">${icon('download', 16)} تنزيل القائمة .md</button>
  <button class="btn btn-ghost btn-sm" id="biblio-print">${icon('file', 16)} طباعة</button></p></div>
  <form id="ref-form" class="card filters mt-6" role="search">
  <div class="field grow"><label class="label" for="ref-q">بحث بالكتاب أو المؤلف</label><input type="search" class="input" id="ref-q" name="q" value="${esc(q)}" placeholder="مثال: ابن هشام، الإصابة، الذهبي…"></div>
  <div class="field"><label class="label">التصنيف</label><select class="select" name="cat"><option value="">الكل</option>
  ${SOURCE_CATEGORIES.map(c => `<option value="${c.id}" ${cat === c.id ? 'selected' : ''}>${esc(c.ar)}</option>`).join('')}</select></div>
  <div class="field"><label class="label">الأولوية</label><select class="select" name="priority"><option value="">الكل</option>
  ${SOURCE_PRIORITIES.map(c => `<option value="${c.id}" ${prio === c.id ? 'selected' : ''}>${esc(c.ar)}</option>`).join('')}</select></div>
  <div class="field"><label class="label">الإتاحة</label><select class="select" name="avail"><option value="">الكل</option>
  <option value="download" ${avail === 'download' ? 'selected' : ''}>متاح للتحميل</option>
  <option value="read" ${avail === 'read' ? 'selected' : ''}>قراءة خارجية</option></select></div>
  <button class="btn btn-primary" type="submit">${icon('search', 18)} تطبيق</button><a class="btn btn-ghost" href="#/references">إعادة تعيين</a></form>
  <nav class="chips mt-6" aria-label="أرفف المراجع">${SOURCE_CATEGORIES.map(c => `<a class="chip ${cat === c.id ? 'active' : ''}" href="#/references?cat=${c.id}">${esc(c.ar)} (${items.filter(x => (x.categories || []).includes(c.id)).length})</a>`).join('')}</nav>
  <h2 class="mt-8">النتائج (${filtered.length})</h2>
  ${filtered.length ? SOURCE_CATEGORIES.map(shelf).join('')
    : empty('لا مراجع مطابقة', 'جرّب كلمات أخرى أو وسّع عوامل التصفية.', '#/references', 'عرض الكل')}
  </section>`;
}
const copyText = async text => {
  try { await navigator.clipboard.writeText(text); return true } catch {
    const ta = document.createElement('textarea'); ta.value = text;
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy') } catch { }
    ta.remove(); return ok;
  }
};
References.mount = ctx => { if(ctx.query.get('s')) return ReferencePage.mount({...ctx,params:{id:ctx.query.get('s')}});
  document.getElementById('ref-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const p = new URLSearchParams();
    for (const [k, v] of new FormData(e.target)) if (v) p.set(k, v);
    location.hash = '#/references' + (p.toString() ? '?' + p : '');
  });
  const items = REncy.sourcesLib();
  document.getElementById('biblio-copy')?.addEventListener('click', async () =>
    toast(await copyText(bibliographyText(items)) ? 'نُسخت قائمة المراجع كاملة' : 'تعذّر النسخ'));
  document.getElementById('biblio-txt')?.addEventListener('click', () =>
    download('siraj-references.txt', bibliographyText(items)));
  document.getElementById('biblio-md')?.addEventListener('click', () =>
    download('siraj-references.md', bibliographyMd(items), 'text/markdown;charset=utf-8'));
  document.getElementById('biblio-print')?.addEventListener('click', () => window.print());
};

// ---- Related platform content (only where data actually links) ----
// Events link by source id; companions/lessons/stories cite by Arabic
// title phrases — matched against explicit aliases, never guessed.
const ALIASES = {
  quran: ['القرآن الكريم'], bukhari: ['صحيح البخاري'], muslim: ['صحيح مسلم'],
  'ibn-hisham': ['السيرة النبوية لابن هشام', 'سيرة ابن هشام'],
  'ibn-sad': ['الطبقات الكبرى'], waqidi: ['المغازي للواقدي', 'مغازي الواقدي'],
  tabari: ['تاريخ الرسل والملوك', 'تاريخ الطبري'],
  'ibn-qayyim': ['زاد المعاد'], 'ibn-kathir': ['البداية والنهاية'],
  'ibrahim-ali': ['صحيح السيرة النبوية لإبراهيم العلي'],
  mubarakpuri: ['الرحيق المختوم'], 'ibn-hajar-fath': ['فتح الباري'],
  'ibn-hajar-isaba': ['الإصابة في تمييز الصحابة'],
  'ibn-abd-al-barr-istiaab': ['الاستيعاب في معرفة الأصحاب'],
  'ibn-al-athir-usd': ['أسد الغابة'],
  'abu-nuaym-maarifa': ['معرفة الصحابة لأبي نعيم'],
  'ibn-manda-maarifa': ['معرفة الصحابة لابن منده'],
  'dhahabi-siyar': ['سير أعلام النبلاء'], 'dhahabi-tarikh-islam': ['تاريخ الإسلام للذهبي'],
  'ibn-asakir-tarikh-dimashq': ['تاريخ دمشق'], 'abu-nuaym-hilya': ['حلية الأولياء'],
  'ibn-al-jawzi-sifat': ['صفة الصفوة'],
  'ahmad-fadail': ['فضائل الصحابة لأحمد'], 'nasai-fadail': ['فضائل الصحابة للنسائي'],
  'daraqutni-fadail': ['فضائل الصحابة للدارقطني'],
  'abu-nuaym-fadail': ['فضائل الخلفاء الراشدين'],
  'musnad-ahmad': ['مسند أحمد', 'مسند الإمام أحمد'],
  'abu-dawud': ['سنن أبي داود'], tirmidhi: ['جامع الترمذي', 'سنن الترمذي'],
  'nasai-sunan': ['سنن النسائي'], 'ibn-majah': ['سنن ابن ماجه'],
  'ibn-hazm-jamhara': ['جمهرة أنساب العرب'], 'ibn-athir-kamil': ['الكامل في التاريخ'], 'baladhuri-futuh': ['فتوح البلدان'],
};
const cites = (id, text) => (ALIASES[id] || []).some(a => normalizeArabic(text).includes(normalizeArabic(a)));
export function relatedFor(id) {
  const events = REncy.historicalEvents().filter(e => (e.sources || []).includes(id));
  const companions = REncy.publishedCompanions()
    .filter(c => (c.references || []).some(r => cites(id, r)));
  const content = RContent.published()
    .filter(i => (i.sources || []).some(s => cites(id, s.title || '')));
  const history = HISTORY_EVENTS.filter(e => (e.sources || []).includes(id));
  return { events, companions, content, history };
}

const USAGE_BY_PRIORITY = {
  primary: 'يُستشهد به أولًا بسورة وآية، وتُبنى عليه إشارات الأحداث الكبرى.',
  hadith: 'يُرجع إليه للتحقق الحديثي من الفضائل والمواقف، وتُقدَّم رواياته عند التعارض مع كتب السيرة.',
  'core-seerah': 'من مصادرنا المعتمدة لضبط سياق أحداث السيرة وترتيبها، مع نقد رواياته ومقارنتها بغيره.',
  essential: 'من العمود الفقري لتراجم الصحابة والصحابيات؛ تُبنى عليه ملفات الشخصيات أولًا.',
  expansion: 'يُستعان به للتوسع في سيرة الشخصية وسياقها، مع نقد الروايات وعدم قبول كل ما فيه دون مراجعة.',
  virtues: 'يُستخدم لتوثيق فضائل الصحابة ومناقبهم مع تخريج الأحاديث والحكم عليها، لا لبناء السيرة الزمنية وحده.',
  auxiliary: 'مرجع مساعد في الشرح والتحرير، ولا يحل محل المصادر المعتمدة عند الخلاف.',
};

export function ReferencePage(ctx) {
  const x = REncy.sourceById(ctx.params.id);
  if (!x) return `<section class="section container">${empty('المرجع غير موجود', 'ربما تغيّر الرابط أو لم يُضف بعد إلى سجل المراجع.', '#/references', 'عودة إلى المراجع')}</section>`;
  const b = bookLinksOf(x.id);
  const rel = relatedFor(x.id);
  const relatedRefs = REncy.sourcesLib()
    .filter(y => y.id !== x.id && (y.categories || []).some(c => (x.categories || []).includes(c)))
    .slice(0, 6);
  const linkList = (list, href, label, cap = 12) => list.length
    ? `<p>${list.slice(0, cap).map(i => `<a class="chip" href="${href(i)}">${esc(label(i))}</a>`).join(' ')}</p>${list.length > cap ? `<p class="meta">و${list.length - cap} مادة أخرى في السجل تستند إليه.</p>` : ''}`
    : '<p class="text-muted">لا مواد مرتبطة بهذا المرجع في بيانات المنصة حتى الآن — نصرّح بذلك بدل اختلاق روابط.</p>';
  return `<article class="section container narrow refs-page">${breadcrumb([{ label: 'الرئيسية', href: '#/' }, { label: 'المراجع', href: '#/references' }, { label: x.title }])}
  <div class="ref-cover">${imgTag(sourceImg(x), 'card-thumb', { eager: true })}
  <p class="meta">صورة توضيحية لأجواء المرجع — ليست غلاف الكتاب ولا صورة أرشيفية.</p></div>
  <p class="eyebrow mt-6">${(x.categories || []).map(catAr).join(' — ')}</p>
  <h1>${esc(x.title)}</h1>
  <p class="hero-lead">${esc(x.author)}${x.deathAH ? ' (ت ' + x.deathAH + 'هـ)' : ''}</p>
  <div class="meta">${roleBadge(x)}<span class="badge">${esc(prioAr(x.priority))}</span><span class="badge tier-badge">${esc(tierAr(x.tier))}</span>${verifBadge(x)}${availBadge(x.id)}</div>
  <section class="card benefit mt-6"><h2>${icon('book-open')} مكتبة الكتاب — قراءة وتحميل</h2>
  ${bookButtons(x, true) ? `<p class="card-actions">${bookButtons(x, true)}</p>` : '<p class="text-muted">لا رابط قراءة أو تحميل موثق لهذا المرجع بعد؛ سنضيفه متى تحققنا من صفحة الكتاب نفسها، ولا نخمّن روابط.</p>'}
  ${b.contemporary ? '<p class="meta">كتاب معاصر محمي بحقوق النشر — يُقتنى من ناشره، ولا نستضيف نسخة منه على سِراج.</p>' : ''}
  ${b.edition ? `<p class="meta">النسخة المرتبطة: ${esc(b.edition)}</p>` : ''}
  ${b.hosted ? `<p class="meta">النسخة المستضافة على سِراج: ${esc(b.hosted.format)}${b.hosted.size ? ' — ' + esc(b.hosted.size) : ''}. مصدرها وحق نشرها: ${esc(b.hosted.provenance)}</p>` : ''}
  ${!b.hosted && (b.shamela || b.archive) ? '<p class="meta">الرابط خارجي إلى صفحة الكتاب في المكتبة الشاملة أو أرشيف الإنترنت؛ نص المؤلف القديم في الملك العام، والطبعة المرتبطة من عمل محققيها وناشريها فلا نعيد استضافتها هنا.</p>' : ''}
  <p class="card-actions"><button class="btn btn-outline btn-sm" id="cite-copy">${icon('scroll', 16)} نسخ الإحالة</button>
  <a class="btn btn-ghost btn-sm" href="#/references">عودة إلى كل المراجع</a></p></section>
  <section class="card benefit mt-6"><h2>${icon('scale')} كيف نستخدمه في سِراج</h2>
  ${x.importance ? `<p><strong>أهميته للمشروع:</strong> ${esc(x.importance)}</p>` : ''}
  <p>${esc(USAGE_BY_PRIORITY[x.priority] || '')}</p>
  ${x.field ? `<p><strong>مجاله:</strong> ${esc(x.field)}</p>` : ''}
  <p><strong>التقييم النقدي:</strong> ${esc(x.reliability || '')}</p>
  ${x.editionsNote ? `<p class="text-muted"><strong>ملحوظة الطبعات في سجلنا:</strong> ${esc(x.editionsNote)}</p>` : ''}
  <p class="meta">التصنيفات: ${(x.categories || []).map(c => `<a class="chip" href="#/references?cat=${c}">${esc(catAr(c))}</a>`).join(' ')}
  — الأولوية: ${esc(prioAr(x.priority))} — درجة الثبوت: ${esc(tierAr(x.tier))}
  — حالة التحقق في سجلنا: ${x.verification === 'verified' ? 'موثق' : 'جزئي، قيد الاستكمال'}.</p></section>
  <section class="card benefit mt-6"><h2>${icon('route')} مواد في المنصة تستند إليه</h2>
  <h3>غزوات وسرايا (${rel.events.length})</h3>
  ${linkList(rel.events, e => `#/${e.registry === 'saraya' ? 'sariyya' : 'ghazwa'}/${e.id}`, e => e.name)}
  <h3>صحابة وصحابيات (${rel.companions.length})</h3>
  ${linkList(rel.companions, c => `#/companion/${c.id}`, c => c.name)}
  <h3>أحداث التاريخ الإسلامي (${rel.history.length})</h3>
  ${linkList(rel.history, e => '#/history/event/' + e.id, e => e.title)}
  <h3>حكايات وقصص (${rel.content.length})</h3>
  ${linkList(rel.content, i => `#/${i.type === 'story' ? 'story' : 'lesson'}/${i.id}`, i => i.title)}
  </section>
  ${relatedRefs.length ? `<section class="mt-6"><h2>مراجع من الرف نفسه</h2>
  <div class="grid grid-3 mt-6">${relatedRefs.map(refCard).join('')}</div></section>` : ''}
  </article>`;
}
ReferencePage.mount = ctx => {
  const x = REncy.sourceById(ctx.params.id);
  document.getElementById('cite-copy')?.addEventListener('click', async () =>
    toast(await copyText(citationOf(x)) ? 'نُسخت الإحالة: ' + citationOf(x) : 'تعذّر النسخ'));
};
export { BOOK_LINKS };
