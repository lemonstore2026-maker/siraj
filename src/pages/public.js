import{DAILY,FAQS,CATEGORIES,AGE_GROUPS,LEVELS,CONTENT_TYPES}from'../data/content.js';
import{published,paths,timeline,categories,settings,submitContact,quizzes}from'../services/repository.js';
import{sourcesLib,locations,locationById,publishedCompanions,ghazawat,saraya}from'../services/repository-ency.js';
import{placeMapCard,placeMap}from'../components/map.js';
import{esc,contentCard,pathCard,breadcrumb,empty,sectionHead,toast,modal,catName}from'../components/ui.js';
import{icon,ICON_NAMES}from'../components/icons.js';
import{isEmail}from'../services/validation.js';
import{t}from'../services/i18n.js';
import{nextPrayer,fmtTime}from'../services/prayer.js';
import{prayerSettings,placeLabel}from'./prayer.js';
import{imgTag,timelineImg,quizImg,CATEGORY_IMG}from'../components/images.js';
import{JOURNEYS}from'../data/journeys.js';
import{HISTORY_EVENTS}from'../data/history.js';
import{KIDS_STORIES}from'../data/kids.js';

// Flat architectural motif (proposal visual refs, patterns only): mosque dome,
// minarets, crescent, arches — emerald/ivory/gold, no figures.
const mosqueMotif=()=>`<svg class="trust-motif" viewBox="0 0 320 180" role="img" aria-label="رسم مسطح لمسجد بقبة ذهبية وهلال" focusable="false"><circle cx="272" cy="34" r="17" fill="#C6A15B"/><circle cx="281" cy="28" r="14" fill="#EFF3E8"/><path d="M0 168Q80 148 160 162T320 158V180H0Z" fill="#DDE9DC"/><g fill="#124C3D"><rect x="118" y="96" width="84" height="66" rx="4"/><rect x="62" y="70" width="14" height="92" rx="4"/><rect x="244" y="70" width="14" height="92" rx="4"/></g><path d="M160 38c26 18 38 34 38 58H122c0-24 12-40 38-58Z" fill="#C6A15B"/><rect x="157" y="22" width="6" height="18" rx="3" fill="#124C3D"/><circle cx="160" cy="18" r="6" fill="#C6A15B"/><path d="M62 70l7-22 7 22Z" fill="#C6A15B"/><path d="M244 70l7-22 7 22Z" fill="#C6A15B"/><g fill="#F7F3E9"><path d="M146 162v-30a14 14 0 0 1 28 0v30Z"/><path d="M126 140v-16a7 7 0 0 1 14 0v16Z"/><path d="M180 140v-16a7 7 0 0 1 14 0v16Z"/></g><g stroke="#176B50" stroke-width="5" fill="none" stroke-linecap="round"><path d="M34 162c0-26 4-42 14-56"/><path d="M48 106c-12-8-24-8-34-2M48 106c2-14 10-24 22-28M48 106c12-6 24-4 32 4"/></g></svg>`;

// Cinematic hero scene (2026-12-21 visual identity): layered SVG — stars and
// crescent, mosque architecture with minarets and palms, dunes, illuminated
// Makkah->Madinah route. Architecture/nature only, no figures; illustrative
// artwork, never presented as archival. Parallax via motion.js data-depth.
const heroScene=()=>`<div class="hero-scene" aria-hidden="true"><svg viewBox="0 0 1440 320" preserveAspectRatio="xMidYMax slice" focusable="false">
<g class="hero-layer" data-depth="6"><g fill="#E6D3A8"><circle cx="180" cy="46" r="3"/><circle cx="420" cy="82" r="2.4"/><circle cx="760" cy="40" r="3"/><circle cx="1020" cy="92" r="2.4"/><circle cx="90" cy="120" r="2.2"/><circle cx="620" cy="110" r="2.2"/><circle cx="1330" cy="120" r="2.6"/></g><circle cx="1246" cy="58" r="27" fill="#E6D3A8"/><circle cx="1261" cy="50" r="24" fill="#0E3A2E"/></g>
<g class="hero-layer" data-depth="12"><g fill="#176B50" opacity=".85"><rect x="596" y="196" width="248" height="86" rx="6"/><rect x="520" y="150" width="20" height="132" rx="6"/><rect x="900" y="150" width="20" height="132" rx="6"/><rect x="664" y="176" width="112" height="106" rx="6"/></g><path d="M720 104c34 24 50 44 50 72H670c0-28 16-48 50-72Z" fill="#C6A15B"/><rect x="716" y="84" width="8" height="22" rx="4" fill="#C6A15B"/><circle cx="720" cy="78" r="7" fill="#E6D3A8"/><path d="M520 150l10-34 10 34Z" fill="#C6A15B"/><path d="M900 150l10-34 10 34Z" fill="#C6A15B"/><g fill="#F7F3E9" opacity=".92"><path d="M700 282v-42a20 20 0 0 1 40 0v42Z"/><path d="M624 252v-22a10 10 0 0 1 20 0v22Z"/><path d="M796 252v-22a10 10 0 0 1 20 0v22Z"/><rect x="526" y="196" width="8" height="26" rx="4"/><rect x="906" y="196" width="8" height="26" rx="4"/></g>
<g stroke="#0B2F26" stroke-width="7" fill="none" stroke-linecap="round"><path d="M300 282c0-38 6-62 20-82"/><path d="M320 200c-18-12-36-12-52-3M320 200c3-20 15-35 33-41M320 200c18-9 36-6 48 6"/><path d="M1140 282c0-38-6-62-20-82"/><path d="M1120 200c18-12 36-12 52-3M1120 200c-3-20-15-35-33-41M1120 200c-18-9-36-6-48 6"/></g></g>
<g class="hero-layer" data-depth="20"><path d="M0 252Q260 196 560 238T1120 232T1440 244V320H0Z" fill="#0E3A2E"/><path class="hero-route" d="M330 292Q560 238 720 262T1110 252" fill="none" stroke="#C6A15B" stroke-width="3.5" stroke-linecap="round" pathLength="100"/><circle class="hero-route-dot" cx="330" cy="292" r="6" fill="#E6D3A8"/><circle class="hero-route-dot" cx="1110" cy="252" r="6" fill="#E6D3A8"/><text x="330" y="316" text-anchor="middle" fill="#E6D3A8" font-size="15" font-weight="700">مكة المكرمة</text><text x="1110" y="240" text-anchor="middle" fill="#E6D3A8" font-size="15" font-weight="700">المدينة المنورة</text><path d="M0 300Q380 262 780 292T1440 296V320H0Z" fill="#F7F3E9"/></g>
</svg></div>`;
// Cinematic illustrative images (2026-12-22, Mahmoud: «انا عايز صور في الموقع
// زي الصور المرفقة»): original generated artwork, architecture/objects/
// landscape only — no people, never archival. Labelled «صور توضيحية».
const CAT_IMG={quran:['cat-quran','مصحف مفتوح على كرسي خشبي بنور ذهبي — صورة توضيحية'],
seerah:['cat-seerah','ساحة مسجد بقبة خضراء ومآذن ونخيل وقت الغروب — صورة توضيحية'],
history:['cat-history','قافلة جمال بلا ركاب في الصحراء قرب حصن قديم — صورة توضيحية'],
sunnah:['cat-sunnah','مخطوطات جلدية قديمة ومصباح نحاسي — صورة توضيحية'],
stories:['cat-stories','قوس إسلامي مزخرف وفوانيس ومخطوط وريشة — صورة توضيحية']};
const catCover=kind=>{const[img,alt]=CAT_IMG[kind]||CAT_IMG.stories;
 return `<span class="cat-cover-wrap"><img class="cat-cover" src="assets/images/${img}.webp" alt="${alt}" width="800" height="533" loading="lazy" decoding="async"></span>`};
const tlThumb=e=>imgTag(timelineImg(e),'tl-thumb',{w:480,h:320,decorative:true});
export function Home(ctx){const items=published();const lessons=items.filter(i=>i.type!=='story');const stories=items.filter(i=>i.type==='story');
const catCount=id=>items.filter(i=>i.category===id).length;
const quickPaths=[['moon','السيرة المكية','الدعوة والصبر وبناء الجيل الأول','#/library?cat=meccan',catCount('meccan')+' حكاية'],['home','السيرة المدنية','بناء المجتمع والدولة في المدينة','#/library?cat=medinan',catCount('medinan')+' حكاية'],['feather','مواقف من السنة','قصص موثقة تُروى وتُسمع','#/stories',stories.length+' قصة'],['heart','شمائل وأخلاق','صفات النبي ﷺ وهديه في الحياة','#/library?cat=character',catCount('character')+' حكاية'],['users','شخصيات وصحابة','موسوعة الصحابة والصحابيات','#/companions',publishedCompanions().length+' في السجل']];
let lastRead=null;try{lastRead=JSON.parse(localStorage.getItem('siraj.lastReading')||'null')}catch{}
const resumeItem=lastRead&&items.find(i=>i.id===lastRead.id);const daily=DAILY[Math.floor(Date.now()/864e5)%DAILY.length];const s=settings();
// «من ذاكرة التاريخ» (proposal §6): one real registry item, rotating deterministically by day.
const memoryPool=[...publishedCompanions().map(c=>({kind:'صحابي',title:c.name,snippet:(c.biography||'').slice(0,180),href:'#/companion/'+c.id})),...ghazawat().map(e=>({kind:'غزوة',title:e.name,snippet:(e.overview||'').slice(0,180),href:'#/ghazwa/'+e.id})),...saraya().map(e=>({kind:'سرية وبعث',title:e.name,snippet:(e.overview||'').slice(0,180),href:'#/sariyya/'+e.id})),...timeline().map(e=>({kind:'محطة من السيرة',title:e.title,snippet:(e.description||'').slice(0,180),href:'#/timeline?e='+e.id}))].filter(x=>x.snippet);
const memoryItem=memoryPool[Math.floor(Date.now()/864e5)%memoryPool.length];
return`${s.announcement?`<div class="announcement">${esc(s.announcement)}</div>`:''}
<section class="hero hero-cinematic"><div class="hero-photo hero-layer" data-depth="4" aria-hidden="true"><img src="assets/images/hero.webp" alt="" aria-hidden="true" width="1920" height="823" fetchpriority="high" decoding="async"></div><div class="container hero-grid"><div><p class="eyebrow">منصة معلوماتية لشرح السنة والسيرة بأسلوب قصصي</p><h1>نورُ السيرة…<br>يُروى حكايةً حكاية</h1><p class="brand-message">سِراج — رحلة في نور المعرفة الإسلامية</p><p class="hero-lead">سِراج يشرح السنة وسيرة النبي محمد ﷺ والتاريخ الإسلامي بأسلوب قصصي مناسب للجميع: حكايات ومقالات موثّقة بالمصادر، وقصص صوتية، وموسوعات وخط زمني — للأسرة والقارئ والباحث، وكلها مفتوحة دون حساب.</p><div class="hero-actions"><a class="btn btn-gold btn-lg" href="#/library">ابدأ رحلتك</a><a class="btn btn-ghost btn-lg" href="#/timeline">استكشف الخط الزمني</a></div><div class="meta hero-meta"><span><b data-count="${publishedCompanions().length}">${publishedCompanions().length}</b> صحابيًا وصحابية في السجل</span><span><b data-count="${ghazawat().length}">${ghazawat().length}</b> غزوة في السجل</span><span><b data-count="${saraya().length}">${saraya().length}</b> سرية وبعثًا في السجل</span><span><b data-count="${sourcesLib().length}">${sourcesLib().length}</b> مرجعًا في السجل</span></div></div>
<div class="hero-card float-soft"><span class="logo-reveal"><img src="assets/identity/siraj-horizontal.svg" alt="شعار سِراج SIRAJ" fetchpriority="high" decoding="async"></span><div class="daily-card"><p class="eyebrow">${icon('sun',16)} معرفة اليوم</p><p class="quote">«${esc(daily.text)}»</p><p class="meta">المصدر: ${esc(daily.source)}</p><a class="btn btn-outline btn-sm" href="#/lesson/${daily.lessonId}">اقرأ الحكاية المرتبطة</a></div></div></div>${heroScene()}</section>
<section class="section container flat flat-ivory quick-paths-section"><nav class="quick-paths" aria-label="مسارات سريعة">${quickPaths.map(q=>`<a class="quick-path" href="${q[3]}">${icon(q[0],26)}<span class="quick-path-title">${q[1]}</span><span class="quick-path-desc">${q[2]}</span><span class="meta">${q[4]}</span></a>`).join('')}</nav>
${resumeItem?`<p class="continue-reading">${icon('book-open',18)} أكمل القراءة: <a href="#/${resumeItem.type==='story'?'story':'lesson'}/${resumeItem.id}"><strong>${esc(resumeItem.title)}</strong></a></p>`:''}</section>
<section class="section container flat flat-ivory">${sectionHead('استكشف المعرفة','أقسام سِراج الأساسية','صور توضيحية سينمائية للعمارة والطبيعة، والمحتوى موثق بمصادره في كل قسم.')}
<div class="cat-row">${[['quran','القرآن الكريم','مصحف بالرسم العثماني وتلاوة وختمة','#/quran'],['seerah','السيرة النبوية','رحلة مرتبة من المولد إلى حجة الوداع','#/timeline'],['history','التاريخ الإسلامي','من مولد النبي ﷺ إلى الردة وفتوح فارس والروم ومصر','#/history'],['sunnah','شرح السنة','شمائل وأخلاق ومواقف موثقة تُروى وتُسمع','#/library?cat=character'],['stories','قصص وعبر','حكايات قصيرة ودروس مستفادة','#/stories']].map(c=>`<a class="cat-tile" href="${c[3]}">${catCover(c[0])}<span class="cat-tile-title">${c[1]}</span><span class="cat-tile-desc">${c[2]}</span></a>`).join('')}</div></section>
${(()=>{const j=JOURNEYS[Math.floor(Date.now()/864e5)%JOURNEYS.length];return `<section class="section container flat flat-emerald">${sectionHead('الرحلات السينمائية',j.title,'رحلة اليوم من محرك السرد السينمائي: فصول وخرائط وشخصيات ومصادر، من المادة الموثقة نفسها دون مبالغة في الأعداد.')}
<article class="card benefit journey-featured">${imgTag(j.hero.src,'card-thumb',{w:800,h:533})}<div><p class="eyebrow">بوابة القصة — ${esc(j.period)}</p><h3>${esc(j.title)}</h3><p class="text-muted">${esc(j.summary)}</p><p class="meta">${j.chapters.length} فصول مرتبة بمصادرها وخرائطها — و${JOURNEYS.length} رحلة في الفهرس</p><p class="card-actions"><a class="btn btn-gold btn-lg" href="#/journey/${j.slug}">ابدأ الرحلة السينمائية</a><a class="btn btn-outline btn-lg" href="#/journeys">كل الرحلات السينمائية</a></p></div></article></section>`})()}
<section class="section container flat flat-parchment">${sectionHead('أحداث بارزة في السيرة النبوية','من الخط الزمني الموثق')}
<div class="grid grid-2 home-events"><div class="timeline home-timeline" role="list">${timeline().filter(e=>['tl-birth','tl-revelation','tl-hijra','tl-conquest'].includes(e.id)).concat(timeline().slice(0,4)).filter((e,i,a)=>a.findIndex(x=>x.id===e.id)===i).slice(0,4).map(e=>`<a role="listitem" class="timeline-item" href="#/timeline?e=${e.id}"><span class="timeline-dot"></span>${tlThumb(e)}<span class="badge">${esc(e.yearLabel)}</span><strong>${esc(e.title)}</strong><span class="text-muted">${esc(e.era)}</span></a>`).join('')}<p class="mt-6"><a class="btn btn-outline" href="#/timeline">عرض الخط الزمني الكامل</a></p></div>
<div class="card benefit home-map"><h3>${icon('compass',22)} خريطة الرحلة النبوية</h3>${placeMap(locations(),{highlightId:'madinah',title:'خريطة توضيحية لرحلة السيرة بين مكة والمدينة'})}<p class="meta">خريطة توضيحية تقريبية لمواضع الأماكن وطريق الهجرة، ليست مسحًا أثريًا ولا وثيقة تاريخية.</p><p><a class="btn btn-primary btn-sm" href="#/locations">استكشف الخريطة التفاعلية</a></p></div></div></section>
<section class="section container flat flat-ivory"><div class="grid grid-3">
<article class="card benefit home-action"><img class="home-action-img" src="assets/images/quiz.webp" alt="علامة استفهام مضيئة فوق كتاب مفتوح — صورة توضيحية" width="800" height="533" loading="lazy" decoding="async"><h3>اختبر معلوماتك</h3><p class="text-muted">أسئلة خفيفة بعد الحكايات، بتفسير وإحالة لموضع المعلومة.</p><a class="btn btn-gold" href="#/library">ابدأ الاختبار</a></article>
<article class="card benefit home-action"><img class="home-action-img" src="assets/images/library.webp" alt="مكتبة تاريخية بأرفف مخطوطات ونوافذ مقوسة — صورة توضيحية" width="800" height="533" loading="lazy" decoding="async"><h3>مكتبتك الشخصية</h3><p class="text-muted">احفظ مفضلتك واستكمل قراءتك وختمتك من حيث وقفت.</p><a class="btn btn-primary" href="#/dashboard">اذهب إلى مكتبتي</a></article>
<article class="card benefit home-action"><img class="home-action-img" src="assets/images/media.webp" alt="مدينة حصينة بقباب ومآذن وقت الغروب — صورة توضيحية" width="800" height="533" loading="lazy" decoding="async"><h3>معرض الوسائط</h3><p class="text-muted">قصص صوتية وحكايات أطفال مصوّرة — صور توضيحية، لا صور أرشيفية.</p><p><a class="btn btn-outline" href="#/stories?audio=1">القصص الصوتية</a> <a class="btn btn-outline" href="#/kids">حكايات الأطفال</a></p></article>
</div></section>
<section class="section container flat flat-parchment">${sectionHead('رحلات قصصية','حكايات مرتبة على مهل','كل رحلة ترتّب الحكايات بتسلسلها التاريخي، تقرؤها وتسمعها بلا حساب، وتحفظ موضعك إن شئت.')}
<div class="grid grid-4">${paths().filter(p=>p.featured).slice(0,4).map(p=>pathCard(p)).join('')}</div></section>
<section class="section container flat flat-ivory">${sectionHead('من ذاكرة التاريخ','مادة حقيقية من سجلات سِراج، تتجدد كل يوم')}
<article class="card benefit"><p class="eyebrow">${icon('scroll',16)} ${esc(memoryItem.kind)} — اختيار اليوم</p><h3>${esc(memoryItem.title)}</h3><p class="text-muted">${esc(memoryItem.snippet)}…</p><a class="btn btn-primary btn-sm" href="${memoryItem.href}">اقرأ المادة الكاملة</a></article></section>
<section class="section container flat flat-sand">${sectionHead('محطات السيرة','اختر محطة من رحلة السيرة')}
<div class="grid grid-4">${categories().map(c=>`<a class="card cat-card" href="#/library?cat=${c.id}">${imgTag(CATEGORY_IMG[c.id]||'cat-stories','card-thumb')}${icon(c.icon||'book',30)}<h3>${esc(c.ar)}</h3><p class="text-muted">${esc(c.description||'')}</p><span class="meta">${items.filter(i=>i.category===c.id).length} مادة</span></a>`).join('')}</div></section>
<section class="section container flat flat-ivory">${sectionHead('حكايات ومقالات مميزة','ابدأ من هنا')}<div class="grid grid-3">${lessons.filter(i=>i.featured).slice(0,6).map(contentCard).join('')}</div>
<p class="mt-6"><a class="btn btn-primary" href="#/library">تصفح المكتبة كاملة</a></p></section>
<section class="section container flat flat-parchment">${sectionHead('قصص تاريخية','حكايات تُروى وتُستخلص منها العبر')}<div class="grid grid-3">${stories.slice(0,3).map(contentCard).join('')}</div>
<p class="mt-6"><a class="btn btn-outline" href="#/stories">كل القصص</a> <a class="btn btn-gold" href="#/stories?audio=1">${icon('headphones',16)} القصص الصوتية</a></p></section>
<section class="section container flat flat-ivory"><div class="kids-hero"><div><p class="eyebrow">ركن الصغار</p><h2>حكايات للأطفال مصوّرة ومسموعة</h2><p class="hero-lead">حكايات من السيرة بلغة بسيطة وصور مبهجة وصوت يُسمع، لأعمار ٤ إلى ١٢ سنة.</p><a class="btn btn-gold btn-lg" href="#/kids">ادخل ركن الأطفال</a></div><div class="kids-hero-art">${imgTag('kids-header','',{w:1200,h:675})}</div></div></section>
<section class="section container flat flat-ivory"><div class="prayer-home-card"><div><p class="eyebrow">${icon('clock',16)} سِراج لمواقيت الصلاة</p><h2>مواقيت الصلاة والقبلة</h2><p class="hero-lead">الصلاة القادمة في ${esc(placeLabel(prayerSettings()))}: <strong>${nextPrayer(new Date(),prayerSettings()).name}</strong> ${fmtTime(nextPrayer(new Date(),prayerSettings()).times[nextPrayer(new Date(),prayerSettings()).key])} بتوقيت المكان المختار — بحث عن أي مدينة أو قرية في العالم، وعدّ تنازلي حي وجدول شهري واتجاه قبلة.</p><a class="btn btn-gold btn-lg" href="#/prayer">افتح مواقيت الصلاة</a></div><div class="prayer-home-art">${imgTag('prayer-dawn','',{w:1200,h:675})}</div></div></section>
<section class="section container flat flat-emerald">${sectionHead('موسوعات سِراج','بحث موثق، وحالة اكتمال صريحة')}
<div class="grid grid-4">${[['users','الصحابة والصحابيات','سير موثقة وشبكة علاقات وأسئلة معلومات','# /companions','comp-courtyard'],['shield','الغزوات','سجل زمني بمقالات مفصلة للكبرى','# /ghazawat','event-valley'],['route','السرايا والبعوث','مهام دعوية واستطلاعية وعسكرية','# /saraya','cat-history'],['scroll','المراجع','كتب المراجع قراءة وتحميلًا وتقييم نقدي','# /references','cat-sunnah'],['book-open','القرآن الكريم','مصحف بالرسم العثماني وتلاوة ستة قراء وختمة','# /quran','cat-quran']].map(x=>`<a class="card cat-card" href="${x[3].replace(' ','')}">${imgTag(x[4],'card-thumb')}${icon(x[0],30)}<h3>${x[1]}</h3><p class="text-muted">${x[2]}</p></a>`).join('')}</div></section>
<section class="section container flat flat-sand">${sectionHead('لماذا سِراج؟','حكاية موثّقة، لا مجرد سرد')}
<div class="grid grid-4">${[['shield','مصادر موثقة','كل حكاية تذكر مراجعها، ونفرّق بين المعلومة الموثقة والتوضيح القصصي.'],['route','تسلسل تاريخي','خط زمني تفاعلي يربط الأحداث ببعضها من المولد إلى حجة الوداع.'],['target','ماذا ستعرف؟','في صدر كل حكاية خلاصة ما ستعرفه، وفي آخرها سؤال «اختبر معلوماتك».'],['users','مناسب للجميع','حكايات موسومة بمن تناسبه: أطفالًا وأسرة وكبارًا وباحثين.']].map(x=>`<div class="card benefit">${icon(x[0],30)}<h3>${x[1]}</h3><p class="text-muted">${x[2]}</p></div>`).join('')}</div></section>
<section class="section container flat flat-parchment">${sectionHead('مصادر موثوقة','منهجيتنا في التوثيق')}
<div class="card benefit trust-card"><div>${mosqueMotif()}</div><div><p>نحرص في سِراج على إسناد المعلومات إلى مصادرها، والتمييز بين النص المنقول والشرح القصصي، والإشارة إلى مواضع الاختلاف بين الروايات عند الحاجة. المعرفة أمانة؛ لذلك نوضح مصادرنا في كل مادة، ونرحب بالملاحظات العلمية والتحريرية، ونصحح أي خطأ يثبت وجوده.</p>
<p><a class="btn btn-primary" href="#/references">المراجع ومنهجية الاعتماد</a> <a class="btn btn-outline" href="#/about">تعرّف على منهجية سِراج</a></p></div></div></section>
<section class="section container flat flat-ivory">${sectionHead('آراء القرّاء','آراء حقيقية فقط')}
<div class="empty-state">${icon('heart',36)}<h3>لم تُنشر آراء بعد</h3><p>سِراج في مرحلة الإطلاق؛ لن نعرض آراء مختلقة. اقرأ واستمع بحرية، وشاركنا رأيك من صفحة التواصل.</p><a class="btn btn-primary" href="#/contact">شاركنا رأيك</a></div></section>
<section class="container"><div class="cta-band"><h2>ابدأ رحلتك مع السيرة اليوم</h2><p>كل المحتوى مفتوح دون حساب. وإن شئت، حساب قارئ اختياري يحفظ محفوظاتك وموضع قراءتك وختمتك.</p><a class="btn btn-gold btn-lg" href="#/library">تصفح المكتبة</a> <a class="btn btn-ghost btn-lg" href="#/about">تعرّف على سِراج</a></div></section>`}
export function About(){return`<section class="section container">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'عن سِراج'}])}
<div class="hero-grid"><div><p class="eyebrow">عن المنصة</p><h1>سِراج… مصباحٌ يروي السيرة</h1><p class="hero-lead">منصة معلوماتية عربية أولًا، تشرح السنة وسيرة النبي محمد ﷺ والتاريخ الإسلامي بأسلوب قصصي مناسب للجميع، بمحتوى موثّق بالمصادر المعتمدة، يُقرأ ويُسمع ويُناقش داخل الأسرة.</p></div><div class="hero-card">${imgTag('hero','about-hero-img',{w:1600,h:686})}</div></div>
<figure class="intro-embed"><video controls preload="none" playsinline width="1280" height="720" poster="assets/images/intro-poster.webp" src="assets/video/intro.mp4" aria-label="انترو سِراج — حين يضيء العلم الطريق"></video><figcaption>انترو سِراج — حين يضيء العلم الطريق</figcaption></figure>
<div class="grid grid-2 mt-8">${[['target','رسالتنا','أن نشرح السنة والسيرة النبوية بأسلوب قصصي ميسّر وموثوق ومحبب لكل عمر، بلغة عربية سليمة وتجربة رقمية راقية.'],['eye','رؤيتنا','مرجع عربي أول في شرح السنة والسيرة والتاريخ الإسلامي للأسرة والقارئ والباحث.'],['layers','منهجيتنا القصصية','تسلسل تاريخي، حكاية تُروى ثم تُوثَّق بمصادرها، رحلات قصصية مرتبة، وموسوعات مترابطة، وأسئلة خفيفة «اختبر معلوماتك».'],['shield','معايير المحتوى','لا نختلق وقائع، نذكر المصادر في كل مادة، نفرّق بين الموثّق والتوضيح القصصي، لا نصور النبي ﷺ أبدًا، وكل محتوى يمر بمراجعة قبل النشر.']].map(x=>`<div class="card benefit">${icon(x[0],30)}<h3>${x[1]}</h3><p>${x[2]}</p></div>`).join('')}</div>

${sectionHead('مصادرنا المعتمدة','لا نعتمد على كتاب واحد')}
<div class="card benefit"><p>نجمع في سِراج بين المصادر الأصلية والمراجع المحققة: القرآن الكريم مصدرًا أول، ثم صحيحا البخاري ومسلم، وكتب السيرة والتاريخ الأولى، والمراجع المحققة الجامعة — ومغازي الواقدي مع مراعاة النقد العلمي لرواياته. وكل معلومة تُصنَّف بدرجة ثبوتها، ويُذكر خلاف العلماء حيث وُجد.</p>
<ul>${sourcesLib().filter(x=>x.primary||x.core).map(x=>`<li><a href="#/references/${x.id}">${esc(x.title)}</a> — ${esc(x.author)}${x.primary?' <span class="badge badge-gold">المصدر الأول</span>':' <span class="badge badge-gold">مصدر معتمد</span>'}</li>`).join('')}</ul>
<p><a class="btn btn-outline" href="#/references">المراجع ومنهجية الاعتماد</a></p></div>
${sectionHead('منهجية المحتوى','كيف تُبنى المادة في سِراج')}
<div class="card benefit"><p>نحرص في سِراج على إسناد المعلومات إلى مصادرها، والتمييز بين النص المنقول والشرح القصصي، والإشارة إلى مواضع الاختلاف عند الحاجة. تُراجع المواد قبل نشرها بما يناسب طبيعة موضوعها، وتُحدّث عند ظهور ما يستدعي التصحيح أو الإضافة، ونبيّن حالة اكتمال كل مادة في الموسوعات بصراحة بدل ادعاء الإحاطة.</p></div>
${sectionHead('رسالة الثقة','المعرفة أمانة')}
<div class="card benefit"><p>لذلك نوضح مصادرنا، ونرحب بالملاحظات العلمية والتحريرية، ونسعى إلى تصحيح أي خطأ يثبت وجوده. إن لاحظت معلومة تحتاج مراجعة، أرسل ملاحظتك وسننظر فيها وفق منهجية الاعتماد المعلنة في مكتبة المصادر.</p>
<p><a class="btn btn-outline" href="#/contact?topic=${encodeURIComponent('ملاحظة على حكاية')}">أرسل ملاحظة تصحيح</a></p></div>
${sectionHead('لمن سِراج؟','لكل قارئ ومستمع')}
<div class="grid grid-3">${[['الأطفال','قصص مبسطة وصوتية ورحلة قصصية خاصة بالصغار.'],['الناشئة والكبار','حكايات ومقالات معمقة وخط زمني وموسوعات.'],['الأسرة','قراءة واستماع مشتركان وحكايات قبل النوم.'],['القارئ العام','شرح السنة والسيرة بأسلوب قصصي بلا مصطلحات معقدة.'],['الباحثون','مصادر مذكورة ودرجات ثبوت وإحالات بين المواد.'],['محبو القرآن','مصحف بالرسم العثماني وتلاوة ستة قراء وختمة.']].map(x=>`<div class="card benefit"><h3>${x[0]}</h3><p class="text-muted">${x[1]}</p></div>`).join('')}</div>
<div class="cta-band mt-8"><h2>جرّب بنفسك</h2><p>تصفح المكتبة أو ابدأ رحلة قصصية.</p><a class="btn btn-gold" href="#/library">المكتبة</a></div></section>`}
// v30 (Mahmoud): «المكتبة تشمل الكل» — hub of every content section with
// counts, search and dark-pill type filters; top bar stays slim.
const LIB_GROUPS=[['all','الكل'],['ency','موسوعات'],['stories','قصص وحكايات'],['history','تاريخ ورحلات'],['kids','أطفال'],['refs','مراجع وأماكن'],['quiz','اختبارات']];
function libraryHub(ctx,items,q){const hub=ctx.query.get('hub')||'all';
 const stories=items.filter(i=>i.type==='story'),lessons=items.filter(i=>i.type!=='story');
 const cards=[
  ['ency','users','موسوعة الصحابة والصحابيات','سير موثقة وعلاقات وأحداث مرتبطة',publishedCompanions().length+' في السجل','#/companions','comp-courtyard'],
  ['ency','shield','موسوعة الغزوات','سجل الغزوات بمقالات مفصلة للكبرى وحالة عدّ صريحة',ghazawat().length+' في السجل','#/ghazawat','event-valley'],
  ['ency','route','السرايا والبعوث','مهام دعوية واستطلاعية وعسكرية موثقة',saraya().length+' في السجل','#/saraya','cat-history'],
  ['history','scroll','التاريخ الإسلامي','من مولد النبي ﷺ والسيرة إلى الردة وفتوح فارس والروم ومصر',HISTORY_EVENTS.length+' حدثًا مفصلًا','#/history','cat-history'],
  ['history','clock','الخط الزمني للسيرة','رحلة مرتبة من عام الفيل إلى حجة الوداع',timeline().length+' محطة','#/timeline','cat-seerah'],
  ['stories','feather','القصص','قصص موثقة تُروى وتُسمع بصوت',stories.length+' قصة','#/stories','cat-stories'],
  ['stories','book-open','الحكايات والمقالات','شرح السنة والسيرة بأسلوب قصصي',lessons.length+' مادة','#/library?type=lesson','cat-sunnah'],
  ['kids','heart','حكايات للأطفال','مصوّرة ومسموعة لأعمار ٤ إلى ١٢ سنة',KIDS_STORIES.length+' حكايات','#/kids','kids-header'],
  ['history','compass','الرحلات السينمائية','فصول وخرائط وشخصيات ومصادر لكل حدث',JOURNEYS.length+' رحلة','#/journeys','media'],
  ['refs','scroll','المراجع','كتب المراجع قراءة وتحميلًا ومنهجية الاعتماد',sourcesLib().length+' مرجعًا','#/references','cat-sunnah'],
  ['refs','target','الأماكن','خريطة توضيحية لأماكن السيرة والفتوح',locations().length+' مكانًا','#/locations','map-parchment'],
  ['quiz','target','اختبر معلوماتك','أسئلة خفيفة بتفسير وإحالة للمصدر',quizzes().length+' اختبارات','#lib-quizzes','quiz'],
  ['stories','book-open','القرآن الكريم','مصحف بالرسم العثماني وتلاوة وختمة','114 سورة','#/quran','cat-quran']];
 const shown=cards.filter(c=>(hub==='all'||c[0]===hub)&&(!q||(c[2]+c[3]).includes(q)));
 return`<div class="lib-hub">${sectionHead('مكتبة سِراج','كل المحتوى من باب واحد','الصحابة والغزوات والتاريخ والقصص والأطفال والرحلات والمراجع — كل أقسام المنصة هنا، والبار العلوي مختصر.')}
 <nav class="chips" aria-label="تصفية أقسام المكتبة">${LIB_GROUPS.map(g=>`<a class="chip ${hub===g[0]?'active':''}" href="#/library${g[0]==='all'?'':'?hub='+g[0]}">${g[1]}</a>`).join('')}</nav>
 ${shown.length?`<div class="grid grid-4 mt-6">${shown.map(c=>`<a class="card cat-card lib-hub-card" href="${c[5]}">${imgTag(c[6],'card-thumb')}${icon(c[1],28)}<h3>${c[2]}</h3><p class="text-muted">${c[3]}</p><span class="meta">${c[4]}</span></a>`).join('')}</div>`
 :empty('لا قسم مطابق لبحثك','جرّب كلمة أخرى أو اعرض كل الأقسام.','#/library','كل الأقسام')}</div>`}
export function Library(ctx){const q=(ctx.query.get('q')||'').trim(),cat=ctx.query.get('cat')||'',age=ctx.query.get('age')||'',level=ctx.query.get('level')||'',type=ctx.query.get('type')||'',audio=ctx.query.get('audio')||'';
let items=published();const featured=items.filter(i=>i.featured).slice(0,3);const recent=[...items].sort((a,b)=>String(b.addedAt).localeCompare(String(a.addedAt))).slice(0,3);
const filtered=items.filter(i=>(!q||(i.title+i.description+i.subtitle).includes(q))&&(!cat||i.category===cat)&&(!age||i.age===age||i.age==='all')&&(!level||i.level===level)&&(!type||i.type===type)&&(!audio||i.attachments?.audioUrl));
const opt=(list,val)=>list.map(o=>`<option value="${o.id}" ${o.id===val?'selected':''}>${esc(o.ar)}</option>`).join('');
return`<section class="section container">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'المكتبة'}])}<h1>المكتبة</h1><p class="text-muted">المكتبة تشمل الكل: كل أقسام سِراج من باب واحد، وابحث وصفِّ في ${items.length} حكاية ومقالًا وقصة منشورة، كلها مفتوحة دون حساب.</p>
${libraryHub(ctx,items,q)}
<form id="lib-form" class="card filters" role="search"><div class="field grow"><label class="label" for="q">بحث</label><input type="search" class="input" id="q" name="q" value="${esc(q)}" placeholder="ابحث بعنوان أو موضوع…"></div>
<div class="field"><label class="label">التصنيف</label><select class="select" name="cat"><option value="">الكل</option>${opt(categories(),cat)}</select></div>
<div class="field"><label class="label">لمن هذه الحكاية؟</label><select class="select" name="age"><option value="">الكل</option>${opt(AGE_GROUPS,age)}</select></div>
<div class="field"><label class="label">عمق المحتوى</label><select class="select" name="level"><option value="">الكل</option>${opt(LEVELS,level)}</select></div>
<div class="field"><label class="label">النوع</label><select class="select" name="type"><option value="">الكل</option>${opt(CONTENT_TYPES,type)}</select></div>
<div class="field"><label class="label">الوسائط</label><select class="select" name="audio"><option value="">الكل</option><option value="1" ${audio==='1'?'selected':''}>صوتي فقط</option></select></div>
<button class="btn btn-primary" type="submit">${icon('search',18)} تطبيق</button><a class="btn btn-ghost" href="#/library">إعادة تعيين</a></form>
${!q&&!cat&&!type?`${sectionHead('مميز','مواد مختارة')}<div class="grid grid-3">${featured.map(contentCard).join('')}</div>${sectionHead('جديد','أُضيف مؤخرًا')}<div class="grid grid-3">${recent.map(contentCard).join('')}</div>`:''}
<h2 class="mt-8">النتائج (${filtered.length})</h2>
${filtered.length?`<div class="grid grid-3">${filtered.map(contentCard).join('')}</div>`:empty('لا نتائج مطابقة','جرّب كلمة بحث أخرى أو وسّع عوامل التصفية.','# /library'.replace(' ',''),'عرض الكل')}
<h2 class="mt-8" id="lib-quizzes">اختبر معلوماتك</h2><div class="grid grid-3">${quizzes().map(z=>`<article class="card benefit">${imgTag(quizImg(z),'card-thumb')}${icon('target',28)}<h3>${esc(z.title)}</h3><p class="text-muted">${esc(z.description)}</p><p class="meta">${z.questions.length} أسئلة خفيفة — ${esc(catName(z.category))}</p><a class="btn btn-primary btn-sm" href="#/quiz/${z.id}">اختبر معلوماتك</a></article>`).join('')}</div>
</section>`}
Library.mount=()=>{document.getElementById('lib-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);const p=new URLSearchParams();for(const[k,v]of f)if(v)p.set(k,v);location.hash='#/library'+(p.toString()?'?'+p:'')})};
// v31 (Mahmoud): «لمن احرك الخط الزمني فقط هو اللي يتحرك ويكون فريم في
// الجهة المقابلة ثابت يعرض فيه» — the timeline column scrolls on its own,
// the opposite frame stays fixed (sticky) showing the active station.
// Scrolling the timeline updates the frame (IntersectionObserver), clicking
// a station updates the frame and scrolls only the timeline column — the
// page itself never jumps. Mobile: compact sticky frame on top, timeline
// below it. Station -> detailed history event / cinematic journey links.
const TL_EVENT={'tl-birth':'birth','tl-bani-sad':'childhood','tl-mother-death':'childhood',
'tl-marriage':'marriage-khadija','tl-black-stone':'kaaba-rebuilding','tl-revelation':'revelation',
'tl-secret':'secret-call','tl-abyssinia':'abyssinia','tl-boycott':'public-call',
'tl-sorrow':'sorrow-taif','tl-isra':'isra-miraj','tl-aqaba':'aqaba','tl-hijra':'hijra',
'tl-madina':'madina-founding','tl-badr':'major-ghazawat','tl-hudaybiyyah':'hudaybiyyah-fath',
'tl-conquest':'hudaybiyyah-fath','tl-farewell':'farewell','tl-death':'prophet-death'};
const TL_JOURNEY={'tl-badr':'badr','tl-hudaybiyyah':'hudaybiyyah','tl-conquest':'fath-makkah'};
const TL_GHAZWA={'tl-badr':'badr','tl-hudaybiyyah':'hudaybiyyah','tl-conquest':'fath-makkah'};
export function TimelinePage(ctx){const events=timeline();const sel=events.find(e=>e.id===ctx.query.get('e'))||events[0];const items=published();
const frame=e=>{const related=(e.lessons||[]).map(id=>items.find(i=>i.id===id)).filter(Boolean);
const ev=TL_EVENT[e.id],jr=TL_JOURNEY[e.id]||ev,gz=TL_GHAZWA[e.id];
return`<article class="card timeline-detail tl-frame" data-frame="${e.id}" ${e.id===sel.id?'':'hidden'} aria-label="${esc(e.title)}">
${imgTag(timelineImg(e),'card-thumb tl-frame-img')}<p class="eyebrow">${esc(e.era)} — ${esc(e.yearLabel)}</p><h2>${esc(e.title)}</h2><p class="tl-frame-desc">${esc(e.description)}</p>
<p class="card-actions">${ev?`<a class="btn btn-gold btn-sm" href="#/history/event/${ev}">المقال المفصل في التاريخ الإسلامي</a>`:''}${jr?`<a class="btn btn-primary btn-sm" href="#/journey/${jr}">ابدأ الرحلة السينمائية</a>`:''}${gz?`<a class="btn btn-outline btn-sm" href="#/ghazwa/${gz}">في موسوعة الغزوات</a>`:''}</p>
<h3>المصادر</h3><ul class="tl-frame-sources">${(e.sources||[]).map(s=>`<li>${esc(s)}</li>`).join('')}</ul>
${related.length?`<h3>حكايات مرتبطة</h3><div class="grid tl-frame-related">${related.map(contentCard).join('')}</div>`:''}</article>`};
return`<section class="section container">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'الخط الزمني'}])}<h1>الخط الزمني للسيرة النبوية</h1><p class="hero-actions"><a class="btn btn-outline btn-sm" href="#/history/seerah">قوس السيرة النبوية في التاريخ الإسلامي</a> <a class="btn btn-outline btn-sm" href="#/ghazawat">موسوعة الغزوات</a> <a class="btn btn-outline btn-sm" href="#/saraya">السرايا والبعوث</a></p><p class="text-muted">رحلة مرتبة زمنيًا من مولد النبي ﷺ في عام الفيل إلى وفاته. حرّك الخط الزمني أو اختر أي محطة، وسيعرض الإطار الثابت في الجهة المقابلة تفاصيلها وحكاياتها دون أن تتحرك الصفحة.</p>
<div class="tl-stage"><div class="tl-scroll" tabindex="0" role="region" aria-label="محطات الخط الزمني — قابلة للتمرير"><div class="timeline" role="list">${events.map(e=>`<a role="listitem" class="timeline-item ${e.id===sel.id?'active':''}" data-station="${e.id}" href="#/timeline?e=${e.id}" ${e.id===sel.id?'aria-current="true"':''}><span class="timeline-dot"></span>${tlThumb(e)}<span class="badge">${esc(e.yearLabel)}</span><strong>${esc(e.title)}</strong><span class="text-muted">${esc(e.era)}</span></a>`).join('')}</div></div>
<div class="tl-frame-wrap" aria-live="polite">${events.map(frame).join('')}</div></div></section>`}
TimelinePage.mount=()=>{const col=document.querySelector('.tl-scroll');if(!col)return;
const stations=[...col.querySelectorAll('[data-station]')];
const frames=[...document.querySelectorAll('[data-frame]')];
const tl=col.querySelector('.timeline');
const line=document.createElement('span');line.className='timeline-progress';line.setAttribute('aria-hidden','true');tl.appendChild(line);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let active=stations.find(s=>s.classList.contains('active'))?.dataset.station||stations[0]?.dataset.station;
let lockUntil=0;
const show=id=>{if(!id||id===active&&frames.some(f=>f.dataset.frame===id&&!f.hidden))return;active=id;
stations.forEach(s=>{const on=s.dataset.station===id;s.classList.toggle('active',on);
if(on)s.setAttribute('aria-current','true');else s.removeAttribute('aria-current')});
frames.forEach(f=>{f.hidden=f.dataset.frame!==id});
try{history.replaceState(null,'','#/timeline?e='+id)}catch{}};
const scrollColTo=el=>{const top=el.offsetTop-col.clientHeight/2+el.clientHeight/2;
col.scrollTo({top,behavior:reduced?'auto':'smooth'})};
const onClick=e=>{const a=e.target.closest('[data-station]');if(!a)return;
e.preventDefault();lockUntil=Date.now()+700;show(a.dataset.station);
if(innerWidth>900)scrollColTo(a)};
col.addEventListener('click',onClick);
const onKey=e=>{const a=e.target.closest?.('[data-station]');if(!a)return;
const i=stations.indexOf(a);let j=null;
if(e.key==='ArrowDown')j=Math.min(stations.length-1,i+1);
else if(e.key==='ArrowUp')j=Math.max(0,i-1);
else if(e.key==='Home')j=0;else if(e.key==='End')j=stations.length-1;
if(j===null||j===i)return;e.preventDefault();lockUntil=Date.now()+700;
show(stations[j].dataset.station);stations[j].focus({preventScroll:true});
if(innerWidth>900)scrollColTo(stations[j])};
col.addEventListener('keydown',onKey);
let io=null;
const buildIO=()=>{io?.disconnect();
const desktop=innerWidth>900;
io=new IntersectionObserver(es=>{if(Date.now()<lockUntil)return;
const vis=es.filter(x=>x.isIntersecting)
.sort((a,b)=>Math.abs(a.boundingClientRect.top-(desktop?col.getBoundingClientRect().top+col.clientHeight/2:innerHeight/2))
-Math.abs(b.boundingClientRect.top-(desktop?col.getBoundingClientRect().top+col.clientHeight/2:innerHeight/2)));
if(vis[0])show(vis[0].target.dataset.station)},
{root:desktop?col:null,rootMargin:desktop?'-42% 0px -42% 0px':'-30% 0px -55% 0px',threshold:0});
stations.forEach(s=>io.observe(s))};
buildIO();
let raf=0;const progress=()=>{raf=0;const max=col.scrollHeight-col.clientHeight;
const p=max>0?Math.min(1,Math.max(0,col.scrollTop/max)):0;
line.style.transform=`scaleY(${p})`};
const onScroll=()=>{if(!raf)raf=requestAnimationFrame(progress)};
col.addEventListener('scroll',onScroll,{passive:true});progress();
let rz=0;const onResize=()=>{clearTimeout(rz);rz=setTimeout(buildIO,200)};
addEventListener('resize',onResize);
const start=stations.find(s=>s.dataset.station===active);
if(start&&innerWidth>900)requestAnimationFrame(()=>scrollColTo(start));
window.__sirajCleanup=()=>{io?.disconnect();col.removeEventListener('click',onClick);
col.removeEventListener('keydown',onKey);col.removeEventListener('scroll',onScroll);
removeEventListener('resize',onResize);if(raf)cancelAnimationFrame(raf);clearTimeout(rz)}};
export function Stories(ctx){const aud=ctx.query.get('audience')||'';const audioOnly=ctx.query.get('audio')==='1';let items=published().filter(i=>i.type==='story'&&i.audience!=='children'); // v31 Mahmoud: kids stories live only in #/kidsif(aud)items=items.filter(i=>i.audience===aud||i.audience==='family');if(audioOnly)items=items.filter(i=>i.attachments?.audioUrl);
return`<section class="section container">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'القصص'}])}<h1>${audioOnly?'القصص الصوتية':'قصص من السيرة والتاريخ'}</h1><p class="text-muted">قصص موثقة بالمصادر للبالغين والأسرة، وكل قصة متاحة الآن بصوت يُروى ويُستمع إليه. أما حكايات الصغار المصورة والمسموعة فلها قسمها الخاص: <a href="#/kids">حكايات للأطفال</a>.</p>
<nav class="chips" aria-label="تصفية القصص">${[['','الكل'],['adults','قصص للبالغين'],['family','للأسرة']].map(x=>`<a class="chip ${aud===x[0]?'active':''}" href="#/stories${x[0]?'?audience='+x[0]:''}">${x[1]}</a>`).join('')}<a class="chip ${audioOnly?'active':''}" href="#/stories?audio=1">${icon('headphones',15)} قصص صوتية</a></nav>
${items.length?`<div class="grid grid-3 mt-6">${items.map(contentCard).join('')}</div>`:empty('لا قصص في هذا التصنيف بعد','تابعنا، تُضاف قصص جديدة بعد مراجعتها.','#/library','تصفح المكتبة')}</section>`}
export function Contact(ctx){const s=settings();const preTopic=ctx?.query?.get('topic')||'';const preMsg=ctx?.query?.get('msg')||'';return`<section class="section container">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'تواصل'}])}<h1>تواصل معنا</h1>
<div class="grid grid-2"><form id="contact-form" class="card form" novalidate><h2>أرسل رسالة</h2>
<div class="field"><label class="label" for="c-name">الاسم *</label><input class="input" id="c-name" name="name" required autocomplete="name"></div>
<div class="field"><label class="label" for="c-email">البريد الإلكتروني *</label><input class="input" id="c-email" name="email" type="email" required autocomplete="email"></div>
<div class="field"><label class="label" for="c-topic">الموضوع</label><select class="select" id="c-topic" name="topic">${['استفسار عام','دعم حساب','ملاحظة على حكاية','اقتراح موضوع','ملاحظة على مصدر'].map(o=>`<option ${o===preTopic?'selected':''}>${o}</option>`).join('')}</select></div>
<div class="field"><label class="label" for="c-msg">رسالتك *</label><textarea class="textarea" id="c-msg" name="message" rows="5" required>${esc(preMsg)}</textarea></div>
<button class="btn btn-primary" type="submit">إرسال الرسالة</button><p id="contact-result" role="status"></p></form>
<div><div class="card benefit"><h2>معلومات الدعم</h2><p>${s.supportEmail?`البريد: <a href="mailto:${esc(s.supportEmail)}">${esc(s.supportEmail)}</a>`:'استخدم نموذج التواصل وسيصلك رقم مرجعي لمتابعة رسالتك.'}</p><p class="text-muted">نرد على الرسائل خلال أيام العمل. ملاحظات التوثيق والمصادر لها أولوية خاصة.</p></div>
<h2 class="mt-8">أسئلة شائعة</h2><div class="accordion">${FAQS.map(f=>`<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div></div></div></section>`}
Contact.mount=()=>{document.getElementById('contact-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);const data=Object.fromEntries(f);const out=document.getElementById('contact-result');
if(!data.name.trim())return out.textContent='من فضلك أدخل الاسم.';if(!isEmail(data.email))return out.textContent='من فضلك أدخل بريدًا إلكترونيًا صحيحًا.';if(data.message.trim().length<10)return out.textContent='رسالتك قصيرة جدًا (10 أحرف على الأقل).';
try{const ref=submitContact(data);out.innerHTML=`تم الاستلام بنجاح. رقمك المرجعي: <strong>${ref}</strong>`;toast('تم إرسال رسالتك');e.target.reset()}catch(err){out.textContent=err.message}})};
const LEGAL={privacy:['سياسة الخصوصية',['نجمع الحد الأدنى من البيانات اللازمة لحساب القارئ الاختياري: الاسم والبريد ومحفوظاتك وموضع قراءتك وختمتك. القراءة والاستماع لا يحتاجان حسابًا أصلًا.','لا نبيع بياناتك ولا نشاركها لأغراض إعلانية.','في وضع التشغيل المحلي تُحفظ البيانات في متصفحك فقط؛ وفي الإنتاج تُحفظ في قاعدة بيانات Supabase محمية بسياسات RLS.','يمكنك طلب حذف حسابك وبياناتك عبر نموذج التواصل.']],
terms:['شروط الاستخدام',['استخدام سِراج للقراءة والاستماع الشخصي والأسري.','المحتوى محمي؛ لا يُعاد نشره تجاريًا دون إذن.','أنت مسؤول عن سرية كلمة مرورك وعن نشاط حسابك.','قد نوقف حسابًا يسيء الاستخدام أو ينشر محتوى مخالفًا.']],
disclaimer:['إخلاء مسؤولية المحتوى',['نبذل جهدنا في توثيق المعلومات من مصادر السيرة والتاريخ المعتمدة ونذكرها في كل مادة.','الأغلفة والرسوم هندسية، لا تصوّر النبي ﷺ ولا توثّق مشاهد تاريخية بعينها.','عند اختلاف الروايات نعرض المشهور وننبّه عند الحاجة؛ وللفتوى والتحقيق العلمي راجع أهل الاختصاص.','إن وجدت خطأ أو ملاحظة على مصدر، أخبرنا عبر صفحة التواصل.']]};
export const Legal=key=>()=>`<section class="section container narrow">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:LEGAL[key][0]}])}<h1>${LEGAL[key][0]}</h1>${LEGAL[key][1].map(p=>`<p>${p}</p>`).join('')}<p class="text-muted">آخر تحديث: ديسمبر 2026</p></section>`;
export function DesignSystem(){const colors=[['زمردي أساسي Primary','#124C3D'],['زمردي عميق Deep','#0B2F26'],['زمردي متوسط Medium','#176B50'],['زمردي هادئ Muted','#78AFA0'],['زمردي فاتح Light','#DDE9DC'],['عاجي Ivory','#F7F3E9'],['أبيض White','#FFFFFF'],['ذهبي هادئ Muted Gold','#C6A15B'],['رمادي نصي Text Gray','#55615A'],['فحمي Dark Charcoal','#202522']];
const concepts=[['concept-a-central-light','أ — نور مركزي بهالات'],['concept-b-lamp-arch','ب — نور داخل قوس تراثي'],['concept-c-horizontal','ج — قفل أفقي'],['concept-d-stacked','د — قفل مكدّس'],['concept-e-symbol-only','هـ — رمز فقط'],['concept-f-monochrome','و — أحادي اللون'],['concept-g-app-icon','ز — أيقونة تطبيق'],['concept-h-wordmark','ح — اسم مع نقطة نور']];
return`<section class="section container">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'نظام التصميم'}])}<h1>نظام تصميم سِراج</h1><p class="text-muted">هوية الملفات المرفوعة مصدر الحقيقة دون تعديل، ولوحة موسعة معتمدة بتوكنز دلالية ومكونات قابلة لإعادة الاستخدام. الذهبي الزخرفي لا يُستخدم نصًا صغيرًا على العاجي؛ للنص الذهبي بديل آمن التباين.</p>
<h2>الألوان</h2><div class="swatches">${colors.map(c=>`<div class="swatch" data-name="${c[0]}" data-hex="${c[1]}"><span style="background:${c[1]}"></span>${c[0]}<br><code>${c[1]}</code></div>`).join('')}</div>
<h2>الخطوط وأدوار النص</h2><div class="card benefit"><h1 style="font-family:Cairo">Cairo — عناوين عربية</h1><p style="font-family:Tajawal">Tajawal — نص الواجهة والقراءة اليومية في سِراج.</p><p class="quote">Amiri — للنصوص التراثية والاقتباسات.</p><p class="quran-text">﴿وَقُل رَّبِّ زِدْنِي عِلْمًا﴾ <span class="ayah-end">﴿١١٤﴾</span></p><blockquote class="hadith-quote">نص حديث بصيغة عرض موثقة مع تخريجه أسفله.<footer>التخريج يظهر هنا بخط المراجع.</footer></blockquote><p class="reference-text">مرجع: الطبقات الكبرى لابن سعد — تراجم النساء. <span class="timeline-date">17 رمضان 2هـ</span> <span class="card-meta">بطاقة بيانات وصفية</span></p><p lang="en" dir="ltr" style="font-family:Inter">Inter — English interface text.</p></div>
<h2>اللغة البصرية التراثية</h2><div class="grid grid-3"><div class="card benefit heritage-pattern"><h3>نمط هندسي</h3><p>لرؤوس الأقسام والأغلفة باعتدال.</p></div><div class="arch-ornament"><h3>قوس تراثي</h3><p>لبطاقات خاصة مختارة.</p></div><div class="card benefit manuscript-card"><h3>بطاقة مخطوط</h3><p>للمقالات والمصادر الأرشيفية.</p><p><span class="badge archival-badge">مصدر أرشيفي</span></p></div></div>
<p class="section-ornament mt-6">${icon('star8',20)} زخرفة فاصلة ${icon('star8',20)}</p>
<h2>تبويبات وشارات دلالية</h2><div class="card benefit"><nav class="tabs" role="tablist"><a class="tab active" role="tab" aria-selected="true" href="#/design-system">نظرة عامة</a><a class="tab" role="tab" href="#/companions">الصحابة</a><a class="tab" role="tab" href="#/references">المراجع</a></nav><p class="mt-4"><span class="badge badge-success">نجاح</span> <span class="badge badge-gold">تحذير/ذهبي</span> <span class="badge badge-error">خطأ</span> <span class="badge badge-info">معلومة</span></p><div class="progress mt-4" role="progressbar" aria-valuenow="65" aria-valuemin="0" aria-valuemax="100"><div class="progress-bar" style="transform:scaleX(.65)"></div></div></div>
<h2>الأزرار والحالات</h2><div class="card benefit"><p><button class="btn btn-primary">أساسي</button> <button class="btn btn-gold">ذهبي</button> <button class="btn btn-outline">محدد</button> <button class="btn btn-ghost">شبح</button> <button class="btn btn-danger">خطر</button> <button class="btn btn-primary" disabled>معطّل</button> <button class="btn btn-primary is-loading" disabled>جارٍ التحميل</button></p>
<p><button class="btn btn-outline" id="ds-modal">فتح نافذة</button> <button class="btn btn-outline" id="ds-toast">إشعار</button> <span class="dropdown"><button class="btn btn-outline" id="ds-drop" aria-haspopup="true">قائمة منسدلة</button><span class="dropdown-menu" id="ds-menu"><a href="#/library">المكتبة</a><a href="#/timeline">الخط الزمني</a><a href="#/stories">القصص</a></span></span></p></div>
<h2>النماذج</h2><form class="card form" id="ds-form"><div class="field"><label class="label" for="ds-in">حقل نصي</label><input class="input" id="ds-in" placeholder="مثال…"></div><div class="field"><label class="label">اختيار</label><select class="select"><option>مختصر</option><option>مفصّل</option><option>بحثي</option></select></div><button class="btn btn-primary">حفظ (تجريبي يعمل)</button></form>
<h2>الأيقونات — خط موحد 1.8 على شبكة 24</h2><p class="text-muted">${ICON_NAMES.length} أيقونة خطية متسقة الحجم والسماكة واللون، بلا إيموجي، وحالة نشطة ذهبية آمنة التباين.</p><div class="grid grid-4">${ICON_NAMES.map(n=>`<div class="card benefit icon-cell">${icon(n,26)}<span>${n}</span></div>`).join('')}</div>
<h2>حالات التحميل والفراغ والخطأ</h2><div class="grid grid-3"><div class="skeleton" style="min-height:140px"></div>${empty('لا محتوى بعد','هذه حالة فراغ حقيقية مع إجراء واضح.','#/library','تصفح المكتبة')}<div class="error-state"><h3>حدث خطأ</h3><p>رسالة خطأ واضحة مع طريق للعودة.</p><a class="btn btn-outline" href="#/">الرئيسية</a></div></div>
<h2>الشعار الحالي المعتمد — يبقى حيًا دون استبدال</h2><div class="grid grid-3"><div class="card benefit"><img loading="lazy" decoding="async" src="assets/identity/siraj-symbol.svg" alt="رمز سِراج" width="110"></div><div class="card benefit"><img loading="lazy" decoding="async" src="assets/identity/siraj-horizontal.svg" alt="شعار سِراج الأفقي"></div><div class="card benefit"><img loading="lazy" decoding="async" src="assets/identity/siraj-app-icon.svg" alt="أيقونة تطبيق سِراج" width="110"></div></div>
<h2>مفاهيم شعار بديلة — للمراجعة فقط</h2><p class="text-muted">مفاهيم جديدة مشتقة من هندسة الرمز الحالي في <code>identity/concepts/</code> لمراجعة محمود؛ لا تحل محل الشعار الحي إلا بقراره.</p>
<div class="grid grid-4 logo-concept-grid">${concepts.map(c=>`<div class="card benefit"><img loading="lazy" decoding="async" src="identity/concepts/${c[0]}.svg" alt="${c[1]}" width="150"><p class="card-meta">${c[1]}</p></div>`).join('')}</div></section>`}
DesignSystem.mount=()=>{document.getElementById('ds-modal').onclick=()=>modal('نافذة سِراج','<p>نافذة حوار قابلة للإغلاق بزر الإغلاق أو الخلفية أو مفتاح Escape.</p>');document.getElementById('ds-toast').onclick=()=>toast('هذا إشعار تجريبي يعمل');const d=document.getElementById('ds-drop'),m=document.getElementById('ds-menu');d.onclick=()=>m.parentElement.classList.toggle('open');document.getElementById('ds-form').addEventListener('submit',e=>{e.preventDefault();toast('تم الحفظ في عرض نظام التصميم')})};
