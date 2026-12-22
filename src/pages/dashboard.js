// مكتبتي — personal reader library (informational platform, not an LMS).
// Optional reader account: bookmarks, continue reading/listening, khatmah,
// collections, new-content notifications, account. No points/badges/levels/
// certificates/classes/assignments.
import{esc,contentCard,pathCard,empty,statCard,toast}from'../components/ui.js';
import{icon}from'../components/icons.js';
import{paths,contentById,quizzes}from'../services/repository.js';
import*as L from'../services/learning.js';
import{updateProfile}from'../services/auth.js';
import{surahByNumber}from'../data/quran.js';
import{imgTag,imgAlt}from'../components/images.js';
const qget=(k,d)=>{try{const v=localStorage.getItem('siraj.quran.'+k);return v?JSON.parse(v):d}catch{return d}};
const TABS=[['overview','مكتبتي','home'],['saved','محفوظاتي','bookmark'],['journeys','رحلاتي القصصية','route'],['collections','مجموعاتي','folder'],['notifications','إشعارات الجديد','bell'],['profile','حسابي','settings']];
const LEGACY={paths:'journeys',achievements:'overview',certificates:'overview',classes:'overview',children:'overview',teaching:'overview',quizzes:'overview'};
export function Dashboard(ctx){const u=ctx.user;
if(!u)return`<section class="section container narrow"><figure class="detail-hero dash-hero">${imgTag('library','',{w:1600,h:500})}<figcaption>${imgAlt('library')}</figcaption></figure>${empty('مكتبتي تحتاج حساب قارئ اختياري','كل حكايات سِراج وقصصه وموسوعاته مفتوحة للقراءة والاستماع دون حساب. الحساب فقط لحفظ محفوظاتك وموضع قراءتك وختمتك.','#/register','حساب قارئ اختياري')}</section>`;
let tab=LEGACY[ctx.query.get('tab')]||ctx.query.get('tab')||'overview';
if(!TABS.some(x=>x[0]===tab))tab='overview';
const unread=L.notificationsOf(u.id).filter(n=>!n.read).length;
return`<section class="section container"><div class="sidebar-layout"><aside class="sidebar" aria-label="مكتبتي">
<div class="card benefit"><div class="avatar">${esc(u.name.slice(0,1))}</div><h2>${esc(u.name)}</h2><p class="meta">${u.role==='admin'?'مدير المحتوى':'قارئ'} — ${esc(u.email)}${u.verified?' — بريد مؤكد':' — <a href="#/verify">أكّد بريدك</a>'}</p>
${u.role==='admin'?'<a class="btn btn-gold btn-sm" href="#/admin">إدارة المحتوى</a>':''}</div>
<nav>${TABS.map(x=>`<a class="side-link ${tab===x[0]?'active':''}" href="#/dashboard?tab=${x[0]}">${icon(x[2],18)} ${x[1]}${x[0]==='notifications'&&unread?` <span class="badge">${unread}</span>`:''}</a>`).join('')}</nav></aside>
<div class="dash-main">${renderTab(ctx,tab)}</div></div></section>`}
function renderTab(ctx,tab){const u=ctx.user;
const read=Object.entries(L.progressOf(u.id)).filter(([,p])=>p.completedAt);
const khatmah=qget('khatmah',{read:[],listened:[]});
const kDone=new Set([...(khatmah.read||[]),...(khatmah.listened||[])]).size;
if(tab==='overview'){const last=L.lastPosition(u.id);const lastItem=last&&contentById(last.lessonId);
const qLast=qget('last',null);const qSurah=qLast&&surahByNumber(qLast.surah);
const attempts=L.attemptsOf(u.id);
return`<figure class="detail-hero dash-hero">${imgTag('library','',{w:1600,h:500})}<figcaption>${imgAlt('library')}</figcaption></figure><h1>أهلًا بك في مكتبتك يا ${esc(u.name)}</h1>
<div class="stat-grid">${statCard('حكايات قرأتها',read.length,'book')}${statCard('محفوظاتي',L.bookmarksOf(u.id).length,'bookmark')}${statCard('من ختمتي',kDone+'/114','moon')}${statCard('مجموعاتي',L.collectionsOf(u.id).length,'folder')}</div>
${lastItem?`<div class="card benefit mt-6"><h2>أكمل القراءة من حيث توقفت</h2><p><strong>${esc(lastItem.title)}</strong></p><a class="btn btn-primary" href="#/${lastItem.type==='story'?'story':'lesson'}/${lastItem.id}">أكمل القراءة</a></div>`
:`<div class="card benefit mt-6"><h2>ابدأ أول حكاية</h2><p>تصفح المكتبة واختر حكاية أو قصة صوتية تعجبك.</p><a class="btn btn-primary" href="#/library">المكتبة</a></div>`}
<div class="card benefit mt-6"><h2>${icon('book-open',22)} ختمتي</h2>
<div class="progress" role="progressbar" aria-valuenow="${Math.round(kDone/114*100)}" aria-valuemin="0" aria-valuemax="100"><div class="progress-bar" style="transform:scaleX(${kDone/114})"></div></div>
<p class="meta">أتممت ${kDone} من 114 سورة — قراءةً: ${(khatmah.read||[]).length}، استماعًا: ${(khatmah.listened||[]).length}</p>
<p>${qSurah?`<a class="btn btn-primary" href="#/quran/${qSurah.n}?ayah=${qLast.ayah||1}">أكمل من سورة ${esc(qSurah.name)}</a>`:'<a class="btn btn-primary" href="#/quran">افتح المصحف</a>'}</p></div>
${attempts.length?`<h2 class="mt-8">آخر «اختبر معلوماتك»</h2><ul>${attempts.slice(0,5).map(a=>`<li>${esc(quizzes().find(q=>q.id===a.quizId)?.title||a.quizId)} — أجبت عن ${a.score} من ${a.total} <span class="meta">${esc(a.at.slice(0,10))}</span></li>`).join('')}</ul>`:''}
<h2 class="mt-8">قراءاتي الأخيرة</h2>${L.activityOf(u.id).length?`<ul>${L.activityOf(u.id).slice(0,10).map(a=>`<li>${esc(a.day)} — ${{lesson_complete:'قرأت حكاية',audio_listen:'استمعت إلى قصة',quiz_attempt:'اختبرت معلوماتك',companion_read:'قرأت سيرة'}[a.type]||'قراءة'}: ${esc(contentById(a.ref)?.title||a.ref)}</li>`).join('')}</ul>`:'<p class="text-muted">لا قراءات محفوظة بعد.</p>'}`}
if(tab==='journeys'){const saved=L.enrollmentsOf(u.id);
return`<h1>رحلاتي القصصية</h1>${saved.length?`<div class="grid grid-2">${paths().filter(p=>saved.includes(p.id)).map(p=>pathCard(p,L.pathProgress(u.id,p))).join('')}</div>`:empty('لم تحفظ رحلة بعد','احفظ أي رحلة قصصية من صفحتها لتجدها هنا.','#/library','استكشف الرحلات')}
<h2 class="mt-8">كل الرحلات القصصية</h2><div class="grid grid-2">${paths().map(p=>pathCard(p,L.pathProgress(u.id,p))).join('')}</div>`}
if(tab==='saved'){const items=L.bookmarksOf(u.id).map(id=>contentById(id)).filter(Boolean);
return`<h1>محفوظاتي</h1>${items.length?`<div class="grid grid-3">${items.map(contentCard).join('')}</div>`:empty('لا محفوظات بعد','احفظ أي حكاية أو قصة بزر الحفظ في صفحتها.','#/library','المكتبة')}`}
if(tab==='collections'){const cols=L.collectionsOf(u.id);
return`<h1>مجموعاتي</h1><form id="col-form" class="filters card"><div class="field grow"><label class="label">مجموعة جديدة</label><input class="input" name="title" required placeholder="مثال: حكايات قبل النوم للأسرة"></div><button class="btn btn-primary">إنشاء</button></form>
${cols.length?cols.map(c=>`<div class="card benefit mt-6"><h2>${esc(c.title)} <span class="meta">(${c.items.length})</span></h2>${c.items.length?`<div class="grid grid-3">${c.items.map(id=>contentById(id)).filter(Boolean).map(contentCard).join('')}</div>`:'<p class="text-muted">فارغة — أضف من صفحة أي حكاية.</p>'}<button class="btn btn-danger btn-sm" data-del-col="${c.id}">حذف المجموعة</button></div>`).join(''):empty('لا مجموعات بعد','أنشئ مجموعة لتنظيم حكاياتك المفضلة.','','')}`}
if(tab==='notifications'){const list=L.notificationsOf(u.id);
return`<h1>إشعارات المحتوى الجديد</h1><p><button class="btn btn-outline btn-sm" id="read-all">تعليم الكل كمقروء</button></p>
${list.length?list.map(n=>`<div class="notif-item card benefit ${n.read?'':'unread'}"><strong>${esc(n.title)}</strong><p>${esc(n.body)}</p><p class="meta">${esc(n.at.slice(0,16).replace('T',' '))}</p>${n.read?'':`<button class="btn btn-ghost btn-sm" data-read="${n.id}">تعليم كمقروء</button>`}</div>`).join(''):empty('لا إشعارات','ستصلك هنا أخبار الحكايات والمحتوى الجديد.','','')}`}
if(tab==='profile'){const rem=L.reminderOf(u.id);
return`<h1>حسابي</h1>
<form id="profile-form" class="card form"><div class="field"><label class="label">الاسم</label><input class="input" name="name" value="${esc(u.name)}" required></div>
<p class="meta">البريد: ${esc(u.email)} — ${u.role==='admin'?'مدير المحتوى':'حساب قارئ اختياري'}</p><button class="btn btn-primary">حفظ</button></form>
<form id="reminder-form" class="card form mt-6"><h2>تذكير قراءة يومي</h2><div class="field"><label class="label">الوقت</label><input class="input" name="time" type="time" value="${esc(rem?.time||'19:00')}"></div>
<div class="field"><label class="label">نص التذكير</label><input class="input" name="text" value="${esc(rem?.text||'وقت حكاية من السيرة')}"></div><button class="btn btn-outline">ضبط التذكير</button></form>`}
return empty('قسم غير موجود','','#/dashboard','مكتبتي')}
Dashboard.mount=(ctx)=>{const u=ctx.user;if(!u)return;const on=(sel,ev,fn)=>document.querySelectorAll(sel).forEach(el=>el.addEventListener(ev,fn));
on('#col-form','submit',e=>{e.preventDefault();try{L.createCollection(u,new FormData(e.target).get('title'));ctx.rerender()}catch(err){toast(err.message,'error')}});
on('[data-del-col]','click',e=>{L.deleteCollection(u,e.target.dataset.delCol);ctx.rerender()});
on('#read-all','click',()=>{L.markRead(u,'all');ctx.rerender()});
on('[data-read]','click',e=>{L.markRead(u,e.target.dataset.read);ctx.rerender()});
on('#profile-form','submit',e=>{e.preventDefault();updateProfile(u,Object.fromEntries(new FormData(e.target)));toast('حُفظ حسابك');ctx.rerender()});
on('#reminder-form','submit',e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));L.setReminder(u,f.time,f.text);toast('ضُبط التذكير')})};
