import{Home,About,Library,TimelinePage,Stories,Contact,Legal,DesignSystem}from'./pages/public.js';
import{LessonPage,PathPage,QuizPage}from'./pages/learn.js';
import{Login,Register,Verify,Recover}from'./pages/auth.js';
import{Dashboard}from'./pages/dashboard.js';
import{Admin}from'./pages/admin.js';
import{Companions,CompanionPage,Ghazawat,GhazwaPage,Saraya,SariyyaPage,Sources,Locations}from'./pages/encyclopedia.js';
import{QuranIndex,SurahPage}from'./pages/quran.js';
import{Kids,KidsReader}from'./pages/kids.js';
import{Prayer}from'./pages/prayer.js';
import{SURAHS}from'./data/quran.js';
import{session,logout}from'./services/auth.js';
import{published,settings,publishedCompanions,ghazawat,saraya,sourcesLib}from'./services/repository.js';
import{notificationsOf}from'./services/learning.js';
import{esc,toast,modal,skeleton}from'./components/ui.js';
import{icon}from'./components/icons.js';
import{initMotion}from'./components/motion.js';
import{t,lang,setLang}from'./services/i18n.js';
import'./services/logger.js';
const ROUTES={'':[Home,'الرئيسية'],'about':[About,'عن سِراج'],'library':[Library,'المكتبة'],'timeline':[TimelinePage,'الخط الزمني للسيرة'],'stories':[Stories,'القصص'],'kids':[Kids,'حكايات للأطفال'],'prayer':[Prayer,'مواقيت الصلاة'],'quran':[QuranIndex,'القرآن الكريم'],'companions':[Companions,'موسوعة الصحابة والصحابيات'],'ghazawat':[Ghazawat,'موسوعة الغزوات'],'saraya':[Saraya,'السرايا والبعوث'],'sources':[Sources,'مكتبة المصادر'],'locations':[Locations,'أماكن السيرة'],'contact':[Contact,'تواصل معنا'],'privacy':[Legal('privacy'),'سياسة الخصوصية'],'terms':[Legal('terms'),'شروط الاستخدام'],'disclaimer':[Legal('disclaimer'),'إخلاء مسؤولية المحتوى'],'design-system':[DesignSystem,'نظام التصميم'],'login':[Login,'تسجيل الدخول'],'register':[Register,'إنشاء حساب'],'verify':[Verify,'تأكيد البريد'],'recover':[Recover,'استعادة كلمة المرور'],'dashboard':[Dashboard,'مكتبتي'],'admin':[Admin,'إدارة المحتوى']};
const PARAM_ROUTES=[[/^lesson\/(.+)$/,LessonPage,'حكاية'],[/^story\/(.+)$/,LessonPage,'قصة'],[/^path\/(.+)$/,PathPage,'رحلة قصصية'],[/^quiz\/(.+)$/,QuizPage,'اختبر معلوماتك'],[/^companion\/(.+)$/,CompanionPage,'سيرة صحابي'],[/^ghazwa\/(.+)$/,GhazwaPage,'غزوة'],[/^sariyya\/(.+)$/,SariyyaPage,'سرية'],[/^quran\/(\d+)$/,SurahPage,'سورة من القرآن الكريم'],[/^kids\/(.+)$/,KidsReader,'حكاية مصوّرة للأطفال']];
let theme=localStorage.getItem('siraj.theme')||'light';document.documentElement.dataset.theme=theme;
function parse(){const h=location.hash.replace(/^#\/?/,'');const[path,qs]=h.split('?');return{path:path||'',query:new URLSearchParams(qs||'')}}
const SECTION_OF={lesson:'library',story:'stories',path:'library',quiz:'library',companion:'companions',ghazwa:'ghazawat',sariyya:'saraya',quran:'quran',kids:'kids'};
function shell(user,path,content){const section=SECTION_OF[path.split('/')[0]]||path;const nav=[['',t('home')],['quran','القرآن الكريم'],['prayer','مواقيت الصلاة'],['library',t('library')],['companions','الصحابة'],['ghazawat','الغزوات'],['timeline',t('timeline')],['stories',t('stories')],['kids','للأطفال'],['about',t('about')],['contact',t('contact')]];
const unread=user?notificationsOf(user.id).filter(n=>!n.read).length:0;
return`<header class="site-header"><div class="container header-inner">
<button class="icon-btn nav-toggle" id="drawer-btn" aria-label="فتح القائمة" aria-expanded="false" aria-controls="drawer">${icon('menu')}</button>
<a class="brand" href="#/"><img src="assets/identity/siraj-symbol.svg" alt=""><span>سِراج<small>SIRAJ</small></span></a>
<nav class="main-nav" aria-label="التنقل الرئيسي">${nav.map(n=>`<a class="nav-link ${section===n[0]?'active':''}" ${section===n[0]?'aria-current="page"':''} href="#/${n[0]}">${n[1]}</a>`).join('')}</nav>
<div class="header-actions">
<a class="btn btn-gold btn-sm quran-nav-btn" href="#/quran" aria-label="القرآن الكريم">${icon('book-open',16)} القرآن الكريم</a>
<button class="icon-btn" id="search-btn" aria-label="${t('search')}">${icon('search')}</button>
<button class="icon-btn" id="theme-btn" aria-label="الوضع الليلي/النهاري">${icon(theme==='dark'?'sun':'moon')}</button>
<button class="icon-btn" id="lang-btn" aria-label="Language">${icon('globe')}<span>${lang==='ar'?'EN':'ع'}</span></button>
${user?`<a class="icon-btn" href="#/dashboard?tab=notifications" aria-label="${t('notifications')}" ${unread?`data-count="${unread}"`:''}>${icon('bell')}</a>
<span class="dropdown"><button class="btn btn-outline btn-sm" id="user-btn" aria-haspopup="true" aria-expanded="false">${icon('user',16)} ${esc(user.name.split(' ')[0])}</button>
<span class="dropdown-menu" id="user-menu"><a href="#/dashboard">${t('dashboard')}</a>${user.role==='admin'?`<a href="#/admin">${t('admin')}</a>`:''}<a href="#/dashboard?tab=profile">حسابي</a><button id="logout-btn">${t('logout')}</button></span></span>`
:`<a class="btn btn-ghost btn-sm login-btn" href="#/login">${t('login')}</a><a class="btn btn-primary btn-sm" href="#/register">${t('register')}</a>`}
</div></div></header>
<div class="scrim" id="scrim"></div><aside class="drawer" id="drawer" aria-label="قائمة جانبية" aria-hidden="true"><button class="icon-btn" id="drawer-close" aria-label="إغلاق القائمة">${icon('x')}</button>
<img loading="lazy" decoding="async" src="assets/identity/siraj-horizontal.svg" alt="سِراج SIRAJ">
<nav>${nav.map(n=>`<a class="side-link ${section===n[0]?'active':''}" ${section===n[0]?'aria-current="page"':''} href="#/${n[0]}">${n[1]}</a>`).join('')}
${user?`<a class="side-link" href="#/dashboard">${t('dashboard')}</a>${user.role==='admin'?`<a class="side-link" href="#/admin">${t('admin')}</a>`:''}`:`<a class="side-link" href="#/login">${t('login')}</a><a class="side-link" href="#/register">${t('register')}</a>`}
<a class="side-link" href="#/design-system">${t('design')}</a></nav></aside>
${lang==='en'?`<div class="announcement" dir="ltr">${t('enNote')}</div>`:''}
<main id="main" tabindex="-1">${content}</main>
<a class="quran-fab" id="quran-fab" href="#/quran" aria-label="القرآن الكريم" title="القرآن الكريم — اسحب لتحريك الزر">${icon('book-open',22)}<span>القرآن</span></a>
<footer class="site-footer"><div class="container footer-grid">
<div><img loading="lazy" decoding="async" src="assets/identity/siraj-horizontal.svg" alt="سِراج SIRAJ" class="footer-logo"><p>منصة معلوماتية عربية تشرح السنة وسيرة النبي محمد ﷺ بأسلوب قصصي مناسب للجميع، بمصادر موثقة.</p></div>
<nav aria-label="روابط المنصة"><h3>المنصة</h3><a href="#/quran">القرآن الكريم</a><a href="#/about">عن سِراج</a><a href="#/library">المكتبة</a><a href="#/timeline">الخط الزمني</a><a href="#/stories">القصص</a><a href="#/kids">حكايات للأطفال</a><a href="#/prayer">مواقيت الصلاة</a><a href="#/companions">موسوعة الصحابة</a><a href="#/ghazawat">الغزوات</a><a href="#/saraya">السرايا</a><a href="#/sources">المصادر</a><a href="#/locations">الأماكن</a></nav>
<nav aria-label="روابط القراءة"><h3>القراءة</h3><a href="#/register">إنشاء حساب</a><a href="#/dashboard">مكتبتي</a><a href="#/design-system">نظام التصميم</a><a href="#/contact">تواصل</a></nav>
<nav aria-label="روابط قانونية"><h3>قانوني</h3><a href="#/privacy">الخصوصية</a><a href="#/terms">الشروط</a><a href="#/disclaimer">إخلاء المسؤولية</a></nav>
</div><div class="container footer-bottom">© 2026 سِراج SIRAJ — محتوى موثق بالمصادر، وأغلفة هندسية لا تصوّر النبي ﷺ.</div></footer>`}
function render(){window.onscroll=null;try{window.__sirajCleanup?.()}catch{}window.__sirajCleanup=null;const{path,query}=parse();const user=session();
let page=ROUTES[path],params={};
if(!page)for(const[re,fn,title]of PARAM_ROUTES){const m=path.match(re);if(m){page=[fn,title];params={id:decodeURIComponent(m[1])};break}}
const app=document.getElementById('app');
if(!page){document.title='غير موجود — سِراج';app.innerHTML=shell(user,path,`<section class="section container"><div class="error-state"><h1>404 — الصفحة غير موجودة</h1><p>الرابط الذي طلبته غير متاح.</p><a class="btn btn-primary" href="#/">العودة للرئيسية</a></div></section>`);bindShell(user);return}
const[fn,title]=page;document.title=title+' — سِراج SIRAJ';
const ctx={user,query,params,rerender:render};
try{app.innerHTML=shell(user,path,fn(ctx));fn.mount?.(ctx)}catch(err){console.error(err);app.innerHTML=shell(user,path,`<section class="section container"><div class="error-state"><h1>حدث خطأ</h1><p>${esc(err.message)}</p><a class="btn btn-primary" href="#/">الرئيسية</a></div></section>`)}
bindShell(user);initMotion(path);window.scrollTo(0,0);document.getElementById('main')?.focus({preventScroll:true})}

function initQuranFab(){const fab=document.getElementById('quran-fab');if(!fab)return;
try{const pos=JSON.parse(localStorage.getItem('siraj.quranFab')||'null');if(pos){fab.style.insetInlineEnd='auto';fab.style.left=Math.min(pos.x,innerWidth-76)+'px';fab.style.top=Math.min(pos.y,innerHeight-76)+'px';fab.style.bottom='auto'}}catch{}
let start=null,moved=false;
fab.addEventListener('pointerdown',e=>{start={x:e.clientX,y:e.clientY,left:fab.offsetLeft,top:fab.offsetTop};moved=false;fab.setPointerCapture(e.pointerId)});
fab.addEventListener('pointermove',e=>{if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dx)+Math.abs(dy)>6){moved=true;fab.classList.add('dragging');fab.style.insetInlineEnd='auto';fab.style.bottom='auto';fab.style.left=Math.max(4,Math.min(innerWidth-72,start.left+dx))+'px';fab.style.top=Math.max(4,Math.min(innerHeight-72,start.top+dy))+'px'}});
fab.addEventListener('pointerup',()=>{if(moved){localStorage.setItem('siraj.quranFab',JSON.stringify({x:fab.offsetLeft,y:fab.offsetTop}))}start=null;fab.classList.remove('dragging')});
fab.addEventListener('click',e=>{if(moved){e.preventDefault();moved=false}})}
function bindShell(user){initQuranFab();const drawer=document.getElementById('drawer'),scrim=document.getElementById('scrim');
const drawerBtn=document.getElementById('drawer-btn');
const toggle=open=>{drawer.classList.toggle('open',open);scrim.classList.toggle('open',open);drawer.setAttribute('aria-hidden',String(!open));drawerBtn.setAttribute('aria-expanded',String(open));if(open)document.getElementById('drawer-close').focus();else drawerBtn.focus()};
document.getElementById('drawer-btn').onclick=()=>toggle(true);
document.getElementById('drawer-close').onclick=()=>toggle(false);
scrim.onclick=()=>toggle(false);
drawer.querySelectorAll('a').forEach(a=>a.onclick=()=>toggle(false));
document.getElementById('theme-btn').onclick=()=>{theme=theme==='dark'?'light':'dark';localStorage.setItem('siraj.theme',theme);document.documentElement.dataset.theme=theme;render()};
document.getElementById('lang-btn').onclick=()=>{setLang(lang==='ar'?'en':'ar');render()};
document.getElementById('search-btn').onclick=()=>{const r=modal('بحث في سِراج',`<form id="global-search" class="form"><div class="field"><label class="label">ابحث في الحكايات والقصص والصحابة والغزوات والمصادر</label><input class="input" name="q" id="gs-q" placeholder="مثال: الهجرة، بدر، خديجة…"></div><div id="gs-results"></div><button class="btn btn-primary">بحث في المكتبة</button></form>`);
const input=r.querySelector('#gs-q');input.focus();
input.addEventListener('input',()=>{const q=input.value.trim();const res=q?[...published().filter(i=>(i.title+i.description).includes(q)).map(i=>({title:i.title,href:'#/'+(i.type==='story'?'story':'lesson')+'/'+i.id})),
...publishedCompanions().filter(c=>(c.name+(c.kunya||'')).includes(q)).map(c=>({title:c.name+' رضي الله '+(c.gender==='female'?'عنها':'عنه'),href:'#/companion/'+c.id})),
...ghazawat().filter(e=>e.name.includes(q)).map(e=>({title:e.name,href:'#/ghazwa/'+e.id})),
...saraya().filter(e=>e.name.includes(q)).map(e=>({title:e.name,href:'#/sariyya/'+e.id})),
...SURAHS.filter(s=>s.name.includes(q)||('سورة '+s.name).includes(q)).map(s=>({title:'سورة '+s.name,href:'#/quran/'+s.n})),
...sourcesLib().filter(x=>(x.title+x.author).includes(q)).map(x=>({title:x.title,href:'#/sources?s='+x.id}))].slice(0,8):[];
r.querySelector('#gs-results').innerHTML=res.map(i=>`<p><a href="${i.href}">${esc(i.title)}</a></p>`).join('')||(q?'<p class="text-muted">لا نتائج فورية.</p>':'');
r.querySelectorAll('#gs-results a').forEach(a=>a.onclick=()=>document.getElementById('modal-root').innerHTML='')});
r.querySelector('#global-search').addEventListener('submit',e=>{e.preventDefault();document.getElementById('modal-root').innerHTML='';location.hash='#/library?q='+encodeURIComponent(input.value.trim())})};
const ub=document.getElementById('user-btn');if(ub){ub.onclick=e=>{e.stopPropagation();const open=ub.parentElement.classList.toggle('open');ub.setAttribute('aria-expanded',String(open))};document.onclick=e=>{if(ub.isConnected&&!ub.parentElement.contains(e.target)){ub.parentElement.classList.remove('open');ub.setAttribute('aria-expanded','false')}}}
document.onkeydown=e=>{if(e.key==='Escape'){if(drawer.classList.contains('open'))toggle(false);if(ub){ub.parentElement.classList.remove('open');ub.setAttribute('aria-expanded','false')}}};
const skip=document.querySelector('.skip-link');if(skip&&!skip.dataset.bound){skip.dataset.bound='1';skip.addEventListener('click',e=>{e.preventDefault();document.getElementById('main')?.focus()})}
document.getElementById('logout-btn')?.addEventListener('click',()=>{logout();toast('تم تسجيل الخروج');location.hash='#/';render()})}
window.addEventListener('hashchange',render);
render();
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){let refreshing=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(refreshing||sessionStorage.getItem('siraj-sw-v15'))return;refreshing=true;sessionStorage.setItem('siraj-sw-v15','1');location.reload()});navigator.serviceWorker.register('sw.js?v=15',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{})}
