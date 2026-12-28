// SIRAJ shell + hash router. v16 perf: route modules are code-split via
// dynamic import — first load fetches only the shell + the current route
// group, not every page/data module (was ~770KB JS / 30 files upfront).
// Search data (repository + surah index) loads lazily on first search open.
import{session,logout}from'./services/auth.js';
import{load}from'./services/store.js';
import{esc,toast,modal,skeleton}from'./components/ui.js';
import{icon}from'./components/icons.js';
import{initMotion}from'./components/motion.js';
import{maybeIntro,showIntro}from'./components/intro.js';
import{t,setLang}from'./services/i18n.js';
import'./services/logger.js';
// EN toggle hidden until full translation exists (v16): i18n code preserved,
// but a partial EN/LTR shell over Arabic content confused readers. Force ar.
setLang('ar');
const pub=()=>import('./pages/public.js'),learn=()=>import('./pages/learn.js'),
auth=()=>import('./pages/auth.js'),dash=()=>import('./pages/dashboard.js'),
admin=()=>import('./pages/admin.js'),enc=()=>import('./pages/encyclopedia.js'),
quran=()=>import('./pages/quran.js'),kids=()=>import('./pages/kids.js'),
prayer=()=>import('./pages/prayer.js'),refs=()=>import('./pages/references.js'),hist=()=>import('./pages/history.js'),journey=()=>import('./pages/journey.js');
// [loader, exportName|factory, title]
const ROUTES={'':[pub,'Home','الرئيسية'],'about':[pub,'About','عن سِراج'],'library':[pub,'Library','المكتبة'],'timeline':[pub,'TimelinePage','الخط الزمني للسيرة'],'stories':[pub,'Stories','القصص'],'kids':[kids,'Kids','حكايات للأطفال'],'prayer':[prayer,'Prayer','مواقيت الصلاة'],'quran':[quran,'QuranIndex','القرآن الكريم'],'companions':[enc,'Companions','موسوعة الصحابة والصحابيات'],'ghazawat':[enc,'Ghazawat','موسوعة الغزوات'],'saraya':[enc,'Saraya','السرايا والبعوث'],'history':[hist,'History','التاريخ الإسلامي'],'journeys':[journey,'JourneysIndex','الرحلات التاريخية'],'references':[refs,'References','المراجع'],'sources':[refs,'References','المراجع'],'locations':[enc,'Locations','أماكن السيرة'],'contact':[pub,'Contact','تواصل معنا'],'privacy':[pub,m=>m.Legal('privacy'),'سياسة الخصوصية'],'terms':[pub,m=>m.Legal('terms'),'شروط الاستخدام'],'disclaimer':[pub,m=>m.Legal('disclaimer'),'إخلاء مسؤولية المحتوى'],'design-system':[pub,'DesignSystem','نظام التصميم'],'login':[auth,'Login','تسجيل الدخول'],'register':[auth,'Register','إنشاء حساب'],'verify':[auth,'Verify','تأكيد البريد'],'recover':[auth,'Recover','استعادة كلمة المرور'],'dashboard':[dash,'Dashboard','مكتبتي'],'admin':[admin,'Admin','إدارة المحتوى']};
const PARAM_ROUTES=[[/^lesson\/(.+)$/,learn,'LessonPage','حكاية'],[/^story\/(.+)$/,learn,'LessonPage','قصة'],[/^path\/(.+)$/,learn,'PathPage','رحلة قصصية'],[/^quiz\/(.+)$/,learn,'QuizPage','اختبر معلوماتك'],[/^companion\/(.+)$/,enc,'CompanionPage','سيرة صحابي'],[/^ghazwa\/(.+)$/,enc,'GhazwaPage','غزوة'],[/^sariyya\/(.+)$/,enc,'SariyyaPage','سرية'],[/^quran\/(\d+)$/,quran,'SurahPage','سورة من القرآن الكريم'],[/^kids\/(.+)$/,kids,'KidsReader','حكاية مصوّرة للأطفال'],[/^references\/(.+)$/,refs,'ReferencePage','مرجع'],[/^journey\/(.+)$/,journey,'JourneyPage','رحلة تاريخية'],[/^history\/event\/(.+)$/,hist,'HistoryEvent','حدث تاريخي'],[/^history\/khalid$/,hist,'KhalidPage','خالد بن الوليد'],[/^history\/(.+)$/,hist,'HistoryArc','التاريخ الإسلامي']];
let theme=localStorage.getItem('siraj.theme')||'light';document.documentElement.dataset.theme=theme;
function parse(){const h=location.hash.replace(/^#\/?/,'');const[path,qs]=h.split('?');return{path:path||'',query:new URLSearchParams(qs||'')}}
// v30 (Mahmoud): slim top bar — «المكتبة تشمل الكل»؛ content sections live
// inside the library hub, so they highlight المكتبة. Drawer/footer keep all.
const SECTION_OF={lesson:'library',story:'library',stories:'library',path:'library',quiz:'library',companion:'library',companions:'library',ghazwa:'library',ghazawat:'library',sariyya:'library',saraya:'library',quran:'library',kids:'library',timeline:'library',locations:'library',history:'library',reference:'references',references:'references',sources:'references',journey:'journeys',journeys:'journeys',prayer:'prayer',about:'about'};
// v30: header «القرآن الكريم» button removed at Mahmoud's word —
// «يكفي الزر العائم». Floating draggable FAB + drawer/footer links remain.
function shell(user,path,content){const section=SECTION_OF[path.split('/')[0]]||path;
const nav=[['',t('home')],['library',t('library')],['journeys','الرحلات التاريخية'],['prayer','مواقيت الصلاة'],['references','المراجع'],['about',t('about')]];
const drawerNav=[['',t('home')],['quran','القرآن الكريم'],['library',t('library')],['companions','الصحابة'],['ghazawat','الغزوات'],['saraya','السرايا'],['history','التاريخ الإسلامي'],['journeys','الرحلات التاريخية'],['timeline',t('timeline')],['stories',t('stories')],['kids','للأطفال'],['prayer','مواقيت الصلاة'],['references','المراجع'],['locations','الأماكن'],['about',t('about')],['contact',t('contact')]];
const unread=user?load('notifications',[]).filter(n=>n.userId===user.id&&!n.read).length:0;
return`<header class="site-header"><div class="container header-inner">
<button class="icon-btn nav-toggle" id="drawer-btn" aria-label="فتح القائمة" aria-expanded="false" aria-controls="drawer">${icon('menu')}</button>
<a class="brand" href="#/"><img src="assets/identity/siraj-symbol.svg" alt="" aria-hidden="true"><span>سِراج<small>SIRAJ</small></span></a>
<nav class="main-nav" aria-label="التنقل الرئيسي">${nav.map(n=>`<a class="nav-link ${section===n[0]?'active':''}" ${section===n[0]?'aria-current="page"':''} href="#/${n[0]}">${n[1]}</a>`).join('')}</nav>
<div class="header-actions">
<a class="btn btn-sm madar-back-btn" href="https://madar101.com" aria-label="الرجوع لمنصة مدار 101"><span class="madar-back-arrow" aria-hidden="true">←</span><span class="madar-back-full">الرجوع لمنصة مدار 101</span><span class="madar-back-compact">مدار 101</span></a>
<button class="icon-btn" id="search-btn" aria-label="${t('search')}">${icon('search')}</button>
<button class="icon-btn" id="theme-btn" aria-label="الوضع الليلي/النهاري">${icon(theme==='dark'?'sun':'moon')}</button>
${user?`<a class="icon-btn" href="#/dashboard?tab=notifications" aria-label="${t('notifications')}" ${unread?`data-count="${unread}"`:''}>${icon('bell')}</a>
<span class="dropdown"><button class="btn btn-outline btn-sm" id="user-btn" aria-haspopup="true" aria-expanded="false">${icon('user',16)} ${esc(user.name.split(' ')[0])}</button>
<span class="dropdown-menu" id="user-menu"><a href="#/dashboard">${t('dashboard')}</a>${user.role==='admin'?`<a href="#/admin">${t('admin')}</a>`:''}<a href="#/dashboard?tab=profile">حسابي</a><button id="logout-btn">${t('logout')}</button></span></span>`
:`<a class="btn btn-ghost btn-sm login-btn" href="#/login">${t('login')}</a><a class="btn btn-primary btn-sm register-btn" href="#/register">${t('register')}</a>`}
</div></div></header>
<div class="scrim" id="scrim"></div><aside class="drawer" id="drawer" aria-label="قائمة جانبية" aria-hidden="true"><button class="icon-btn" id="drawer-close" aria-label="إغلاق القائمة">${icon('x')}</button>
<img loading="lazy" decoding="async" src="assets/identity/siraj-horizontal.svg" alt="سِراج SIRAJ" class="drawer-logo">
<nav>${drawerNav.map(n=>`<a class="side-link ${section===n[0]?'active':''}" ${section===n[0]?'aria-current="page"':''} href="#/${n[0]}">${n[1]}</a>`).join('')}
${user?`<a class="side-link" href="#/dashboard">${t('dashboard')}</a>${user.role==='admin'?`<a class="side-link" href="#/admin">${t('admin')}</a>`:''}`:`<a class="side-link" href="#/login">${t('login')}</a><a class="side-link" href="#/register">${t('register')}</a>`}
<a class="side-link" href="#/design-system">${t('design')}</a>
<a class="side-link madar-back-drawer" href="https://madar101.com">← الرجوع لمنصة مدار 101</a>
${user?`<a class="side-link" href="#/dashboard?tab=notifications">${t('notifications')}${unread?` (${unread})`:''}</a>`:''}
<button class="side-link drawer-theme" id="drawer-theme-btn" type="button">${theme==='dark'?'الوضع النهاري':'الوضع الليلي'}</button></nav></aside>
<main id="main" tabindex="-1">${content}</main>
<a class="quran-fab" id="quran-fab" href="#/quran" aria-label="القرآن الكريم" title="القرآن الكريم — اسحب لتحريك الزر">${icon('book-open',22)}<span>القرآن</span></a>
<footer class="site-footer"><div class="container footer-grid">
<div class="footer-brand"><img loading="lazy" decoding="async" src="assets/identity/siraj-horizontal.svg" alt="سِراج SIRAJ" class="footer-logo"><p>منصة معلوماتية عربية تشرح السنة وسيرة النبي محمد ﷺ بأسلوب قصصي مناسب للجميع، بمصادر موثقة.</p><p class="footer-tagline">معرفة موثوقة، وسرد يقرّب المعنى</p><p class="footer-madar"><a href="https://madar101.com">سِراج — من منظومة مدار 101</a></p></div>
<nav aria-label="أقسام المنصة"><h3>الأقسام</h3><a href="#/quran">القرآن الكريم</a><a href="#/library">المكتبة</a><a href="#/stories">القصص</a><a href="#/companions">موسوعة الصحابة</a><a href="#/ghazawat">الغزوات</a><a href="#/history">التاريخ الإسلامي</a><a href="#/journeys">الرحلات التاريخية</a><a href="#/saraya">السرايا</a><a href="#/timeline">الخط الزمني</a><a href="#/kids">حكايات للأطفال</a><a href="#/prayer">مواقيت الصلاة</a><a href="#/locations">الأماكن</a></nav>
<nav aria-label="روابط سريعة"><h3>روابط سريعة</h3><a href="#/">الرئيسية</a><a href="#/references">المراجع</a><a href="#/dashboard">مكتبتي</a><a href="#/register">إنشاء حساب</a><button type="button" class="footer-link-btn" id="intro-replay">شاهد الانترو</button><a href="#/design-system">نظام التصميم</a></nav>
<nav aria-label="المنهجية والتواصل"><h3>المنهجية والتواصل</h3><a href="#/about">عن سِراج ومنهجيتنا</a><a href="#/references">مصادرنا ومراجعنا</a><a href="#/contact">تواصل معنا</a><a href="#/privacy">الخصوصية</a><a href="#/terms">الشروط</a><a href="#/disclaimer">إخلاء المسؤولية</a></nav>
</div><div class="container footer-bottom"><span>© 2026 سِراج SIRAJ — محتوى موثق بالمصادر، وأغلفة هندسية لا تصوّر النبي ﷺ.</span><a class="maz-credit" href="https://maz-studio-nine.vercel.app/" target="_blank" rel="noopener" aria-label="MAZ studio"><span>BY</span><img src="assets/brand/maz-studio-logo.svg" alt="MAZ studio" width="26" height="26" loading="lazy" decoding="async"><b>MAZ</b><span>studio</span></a></div></footer>`}
const moduleCache=new Map();
function loadRoute(loader){if(!moduleCache.has(loader))moduleCache.set(loader,loader());return moduleCache.get(loader)}
let renderSeq=0;
async function render(){const seq=++renderSeq;window.onscroll=null;try{window.__sirajCleanup?.()}catch{}window.__sirajCleanup=null;const{path,query}=parse();const user=session();
let route=ROUTES[path],params={};
if(!route)for(const[re,loader,name,title]of PARAM_ROUTES){const m=path.match(re);if(m){route=[loader,name,title];params={id:decodeURIComponent(m[1])};break}}
const app=document.getElementById('app');
if(!route){document.title='غير موجود — سِراج';app.innerHTML=shell(user,path,`<section class="section container"><div class="error-state"><h1>404 — الصفحة غير موجودة</h1><p>الرابط الذي طلبته غير متاح.</p><a class="btn btn-primary" href="#/">العودة للرئيسية</a></div></section>`);bindShell(user);return}
const[loader,name,title]=route;document.title=title+' — سِراج SIRAJ';
const ctx={user,query,params,rerender:render};
try{
 if(!moduleCache.has(loader)){app.innerHTML=shell(user,path,`<section class="section container">${skeleton()}</section>`);bindShell(user)}
 const mod=await loadRoute(loader);
 if(seq!==renderSeq)return; // a newer navigation won
 const fn=typeof name==='function'?name(mod):mod[name];
 app.innerHTML=shell(user,path,fn(ctx));fn.mount?.(ctx);
}catch(err){if(seq!==renderSeq)return;console.error(err);app.innerHTML=shell(user,path,`<section class="section container"><div class="error-state"><h1>حدث خطأ</h1><p>${esc(err.message)}</p><a class="btn btn-primary" href="#/">الرئيسية</a></div></section>`)}
bindShell(user);initMotion(path);window.scrollTo(0,0);document.getElementById('main')?.focus({preventScroll:true});maybeIntro(path)}

function initQuranFab(){const fab=document.getElementById('quran-fab');if(!fab)return;
try{const pos=JSON.parse(localStorage.getItem('siraj.quranFab')||'null');if(pos){fab.style.insetInlineEnd='auto';fab.style.left=Math.min(pos.x,innerWidth-76)+'px';fab.style.top=Math.min(pos.y,innerHeight-76)+'px';fab.style.bottom='auto'}}catch{}
let start=null,moved=false;
fab.addEventListener('pointerdown',e=>{start={x:e.clientX,y:e.clientY,left:fab.offsetLeft,top:fab.offsetTop};moved=false;fab.setPointerCapture(e.pointerId)});
fab.addEventListener('pointermove',e=>{if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dx)+Math.abs(dy)>6){moved=true;fab.classList.add('dragging');fab.style.insetInlineEnd='auto';fab.style.bottom='auto';fab.style.left=Math.max(4,Math.min(innerWidth-72,start.left+dx))+'px';fab.style.top=Math.max(4,Math.min(innerHeight-72,start.top+dy))+'px'}});
fab.addEventListener('pointerup',()=>{if(moved){localStorage.setItem('siraj.quranFab',JSON.stringify({x:fab.offsetLeft,y:fab.offsetTop}))}start=null;fab.classList.remove('dragging')});
fab.addEventListener('click',e=>{if(moved){e.preventDefault();moved=false}})}
// v16: broken/empty images never show as broken boxes — geometric symbol
// fallback once, then hide the <img> (cover pattern remains behind it).
document.addEventListener('error',e=>{const img=e.target;
if(!img||img.tagName!=='IMG')return;
if(img.dataset.fallback){img.style.display='none';return}
img.dataset.fallback='1';img.src='assets/identity/siraj-symbol.svg'},true);
function bindShell(user){initQuranFab();const drawer=document.getElementById('drawer'),scrim=document.getElementById('scrim');
const drawerBtn=document.getElementById('drawer-btn');
const toggle=open=>{drawer.classList.toggle('open',open);scrim.classList.toggle('open',open);drawer.setAttribute('aria-hidden',String(!open));drawerBtn.setAttribute('aria-expanded',String(open));if(open)document.getElementById('drawer-close').focus();else drawerBtn.focus()};
document.getElementById('drawer-btn').onclick=()=>toggle(true);
document.getElementById('drawer-close').onclick=()=>toggle(false);
scrim.onclick=()=>toggle(false);
drawer.querySelectorAll('a').forEach(a=>a.onclick=()=>toggle(false));
const flipTheme=()=>{theme=theme==='dark'?'light':'dark';localStorage.setItem('siraj.theme',theme);document.documentElement.dataset.theme=theme;render()};
document.getElementById('theme-btn').onclick=flipTheme;
const dtb=document.getElementById('drawer-theme-btn');if(dtb)dtb.onclick=flipTheme;
document.getElementById('search-btn').onclick=async()=>{
 // Lazy-load search data only when search is first opened (v16 perf).
 const[repo,ency,qdata,histd,journeyd]=await Promise.all([import('./services/repository.js'),import('./services/repository-ency.js'),import('./data/quran.js'),import('./data/history.js'),import('./data/journeys.js')]);
 const{published}=repo;const{publishedCompanions,ghazawat,saraya,sourcesLib,locations}=ency;const{SURAHS}=qdata;
 const r=modal('بحث في سِراج',`<form id="global-search" class="form"><div class="field"><label class="label" for="gs-q">ابحث في الحكايات والقصص والصحابة والغزوات والمصادر</label><input type="search" class="input" name="q" id="gs-q" placeholder="مثال: الهجرة، بدر، خديجة…"></div><div id="gs-results"></div><button class="btn btn-primary">بحث في المكتبة</button></form>`);
const input=r.querySelector('#gs-q');input.focus();
input.addEventListener('input',()=>{const q=input.value.trim();const res=q?[...published().filter(i=>(i.title+i.description).includes(q)).map(i=>({kind:i.type==='story'?'قصة':'حكاية',title:i.title,href:'#/'+(i.type==='story'?'story':'lesson')+'/'+i.id})),
...publishedCompanions().filter(c=>(c.name+(c.kunya||'')).includes(q)).map(c=>({kind:c.gender==='female'?'صحابية':'صحابي',title:c.name+' رضي الله '+(c.gender==='female'?'عنها':'عنه'),href:'#/companion/'+c.id})),
...ghazawat().filter(e=>e.name.includes(q)).map(e=>({kind:'غزوة',title:e.name,href:'#/ghazwa/'+e.id})),
...saraya().filter(e=>e.name.includes(q)).map(e=>({kind:'سرية',title:e.name,href:'#/sariyya/'+e.id})),
...locations().filter(l=>l.name.includes(q)).map(l=>({kind:'مكان',title:l.name,href:'#/locations?l='+l.id})),
...SURAHS.filter(s=>s.name.includes(q)||('سورة '+s.name).includes(q)).map(s=>({kind:'سورة',title:'سورة '+s.name,href:'#/quran/'+s.n})),
...sourcesLib().filter(x=>(x.title+x.author).includes(q)).map(x=>({kind:'مرجع',title:x.title,href:'#/references/'+x.id})),...journeyd.JOURNEYS.filter(j=>(j.title+j.summary).includes(q)).map(j=>({kind:'رحلة تاريخية',title:j.title,href:'#/journey/'+j.slug})),...histd.HISTORY_EVENTS.filter(e=>(e.title+e.place.name+e.leaders).includes(q)).map(e=>({kind:'حدث تاريخي',title:e.title,href:'#/history/event/'+e.id}))].slice(0,8):[];
r.querySelector('#gs-results').innerHTML=res.map(i=>`<p><span class="badge">${esc(i.kind)}</span> <a href="${i.href}">${esc(i.title)}</a></p>`).join('')||(q?'<p class="text-muted">لم نعثر على نتائج مطابقة. جرّب كلمات أخرى أو تصفح التصنيفات القريبة.</p>':'');
r.querySelectorAll('#gs-results a').forEach(a=>a.onclick=()=>r.closeModal())});
r.querySelector('#global-search').addEventListener('submit',e=>{e.preventDefault();r.closeModal();location.hash='#/library?q='+encodeURIComponent(input.value.trim())})};
const ub=document.getElementById('user-btn');if(ub){ub.onclick=e=>{e.stopPropagation();const open=ub.parentElement.classList.toggle('open');ub.setAttribute('aria-expanded',String(open))};document.onclick=e=>{if(ub.isConnected&&!ub.parentElement.contains(e.target)){ub.parentElement.classList.remove('open');ub.setAttribute('aria-expanded','false')}}}
document.onkeydown=e=>{if(e.key==='Escape'){if(drawer.classList.contains('open'))toggle(false);if(ub){ub.parentElement.classList.remove('open');ub.setAttribute('aria-expanded','false')}}};
const skip=document.querySelector('.skip-link');if(skip&&!skip.dataset.bound){skip.dataset.bound='1';skip.addEventListener('click',e=>{e.preventDefault();document.getElementById('main')?.focus()})}
document.getElementById('intro-replay')?.addEventListener('click',()=>showIntro({sound:true}));
document.getElementById('logout-btn')?.addEventListener('click',()=>{logout();toast('تم تسجيل الخروج');location.hash='#/';render()})}
window.addEventListener('hashchange',render);
render();
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){let refreshing=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(refreshing||sessionStorage.getItem('siraj-sw-v17'))return;refreshing=true;sessionStorage.setItem('siraj-sw-v17','1');location.reload()});navigator.serviceWorker.register('sw.js?v=34',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{})}
