import{esc,empty,statCard,toast,modal,catName,typeName}from'../components/ui.js';
import{imgTag,imgAlt}from'../components/images.js';
import{icon}from'../components/icons.js';
import*as RContent from'../services/repository.js';
import*as REncy from'../services/repository-ency.js';
const R={...RContent,...REncy};
import{users,publicUser,updateUser}from'../services/auth.js';
import{load,download,toCSV}from'../services/store.js';
import{CATEGORIES,CONTENT_TYPES,AGE_GROUPS,LEVELS}from'../data/content.js';
import{validateMediaFile,asciiStoragePath}from'../services/validation.js';
import{coverageReport,completenessOf}from'../services/coverage.js';
import{PROFILE_SECTIONS,companionSections,companionCompleteness}from'../data/companions.js';
import{HISTORY_ARCS,HISTORY_EVENTS,historyCompleteness}from'../data/history.js';
const ROLE_AR={reader:'قارئ',admin:'مدير المحتوى'};const roleAr=r=>r==='admin'?'مدير المحتوى':'قارئ';
const STATUS_AR={draft:'مسودة',review:'قيد المراجعة',published:'منشور',archived:'مؤرشف'};
export function Admin(ctx){const u=ctx.user;if(!u)return`<section class="section container narrow">${empty('يلزم تسجيل الدخول','','#/login','دخول')}</section>`;
if(u.role!=='admin')return`<section class="section container narrow"><div class="error-state"><h1>غير مصرّح</h1><p>إدارة المحتوى لمدير المحتوى فقط.</p><a class="btn btn-primary" href="#/dashboard">مكتبتي</a></div></section>`;
const isAdmin=true;const tab=ctx.query.get('tab')||'overview';
const tabs=[['overview','نظرة عامة','chart'],['content','المحتوى','book'],['review','قائمة المراجعة','eye'],['quizzes','اختبر معلوماتك وبنك الأسئلة','target'],['media','مكتبة الوسائط','image'],['companions','موسوعة الصحابة','users'],['ghazawat','الغزوات','shield'],['saraya','السرايا','route'],['history','التاريخ الإسلامي','landmark'],['sources','المصادر','scroll'],['locations','الأماكن','landmark']];
if(isAdmin)tabs.push(['users','القرّاء','users'],['categories','التصنيفات','grid'],['paths','الرحلات القصصية','route'],['notify','إشعار بمحتوى جديد','bell'],['messages','رسائل التواصل','mail'],['reports','التقارير والتصدير','download'],['audit','سجل التدقيق','scroll'],['coverage','تتبع التغطية التاريخية','chart'],['settings','إعدادات المنصة','settings']);
return`<section class="section container"><div class="sidebar-layout"><aside class="sidebar"><div class="card benefit"><h2>إدارة محتوى سِراج</h2><p class="meta">${esc(u.name)} — مدير المحتوى</p><a class="btn btn-primary btn-sm" href="#/admin?tab=content&edit=new">${icon('plus',16)} محتوى جديد</a> <a class="btn btn-outline btn-sm" href="#/dashboard">مكتبتي</a></div>
<nav>${tabs.map(x=>`<a class="side-link ${tab===x[0]?'active':''}" href="#/admin?tab=${x[0]}">${icon(x[2],18)} ${x[1]}</a>`).join('')}</nav></aside>
<div class="dash-main">${renderAdmin(ctx,tab,isAdmin)}</div></div></section>`}
function renderAdmin(ctx,tab,isAdmin){const u=ctx.user,q=(ctx.query.get('q')||'').trim();
const searchForm=`<form class="filters" method="get" onsubmit="event.preventDefault();location.hash='#/admin?tab=${tab}&q='+encodeURIComponent(this.q.value)"><div class="field grow"><label class="label">بحث</label><input type="search" class="input" name="q" value="${esc(q)}"></div><button class="btn btn-outline">بحث</button></form>`;
if(tab==='overview'){const all=users();const content=R.allContent();const act=load('activity',[]);const days=[...Array(7)].map((_,i)=>{const d=new Date(Date.now()-(6-i)*864e5).toISOString().slice(0,10);return{d,n:act.filter(a=>a.day===d).length}});const max=Math.max(1,...days.map(x=>x.n));
const recent=[...all].sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt))).slice(0,5);
return`<figure class="detail-hero dash-hero">${imgTag('media','',{w:1600,h:500})}<figcaption>${imgAlt('media')}</figcaption></figure><h1>نظرة عامة</h1><div class="stat-grid">${statCard('القرّاء',all.filter(x=>x.role!=='admin').length,'users')}${statCard('مدير المحتوى',all.filter(x=>x.role==='admin').length,'shield')}${statCard('حكايات ومقالات منشورة',content.filter(c=>c.status==='published').length,'book')}${statCard('بانتظار المراجعة',content.filter(c=>c.status==='review').length,'eye')}${statCard('رسائل جديدة',load('messages',[]).filter(m=>m.status==='new').length,'mail')}</div>
<div class="card benefit mt-6"><h2>نشاط القراءة — آخر 7 أيام</h2>${act.length?`<div class="chart">${days.map(x=>`<div class="chart-bar" style="--h:${Math.round(x.n/max*100)}%" data-value="${x.n}" data-label="${x.d.slice(5)}"></div>`).join('')}</div>`:'<p class="text-muted">لا نشاط مسجل بعد — الرسم يظهر من سجلات حقيقية فقط.</p>'}</div>
<div class="card benefit mt-6"><h2>أحدث التسجيلات</h2>${recent.length?`<ul>${recent.map(x=>`<li>${esc(x.name)} — ${roleAr(x.role)} — ${esc(String(x.createdAt).slice(0,10))}</li>`).join('')}</ul>`:'<p class="text-muted">لا قرّاء بعد.</p>'}</div>`}
if(tab==='content'){const edit=ctx.query.get('edit');if(edit)return contentForm(ctx,edit);
let items=R.allContent();const st=ctx.query.get('status')||'';if(st)items=items.filter(i=>i.status===st);if(q)items=items.filter(i=>(i.title+i.description).includes(q));
return`<h1>المحتوى (${items.length})</h1><p><a class="btn btn-primary" href="#/admin?tab=content&edit=new">${icon('plus',16)} محتوى جديد</a></p>${searchForm}
<nav class="chips">${[['','الكل'],['draft','مسودة'],['review','مراجعة'],['published','منشور'],['archived','مؤرشف']].map(x=>`<a class="chip ${st===x[0]?'active':''}" href="#/admin?tab=content${x[0]?'&status='+x[0]:''}">${x[1]}</a>`).join('')}</nav>
<div class="filters mt-6"><span>إجراءات جماعية على المحدد:</span><button class="btn btn-outline btn-sm" data-bulk="review">إرسال للمراجعة</button>${isAdmin?'<button class="btn btn-outline btn-sm" data-bulk="published">نشر</button><button class="btn btn-outline btn-sm" data-bulk="archived">أرشفة</button><button class="btn btn-danger btn-sm" data-bulk="delete">حذف</button>':''}</div>
<div class="table-wrap mt-6"><table><thead><tr><th><span class="sr-only">تحديد</span></th><th>العنوان</th><th>النوع</th><th>التصنيف</th><th>الحالة</th><th>إجراءات</th></tr></thead><tbody>
${items.map(i=>`<tr><td><input type="checkbox" class="bulk-check" value="${i.id}" aria-label="تحديد ${esc(i.title)}"></td><td><strong>${esc(i.title)}</strong></td><td>${typeName(i.type)}</td><td>${catName(i.category)}</td><td><span class="badge">${STATUS_AR[i.status]||i.status}</span></td>
<td><a class="btn btn-ghost btn-sm" href="#/admin?tab=content&edit=${i.id}">تحرير</a><button class="btn btn-ghost btn-sm" data-status="review" data-id="${i.id}">مراجعة</button>${isAdmin?`<button class="btn btn-ghost btn-sm" data-status="published" data-id="${i.id}">نشر</button><button class="btn btn-ghost btn-sm" data-status="archived" data-id="${i.id}">أرشفة</button><button class="btn btn-ghost btn-sm" data-del="${i.id}">حذف</button>`:''}</td></tr>`).join('')||'<tr><td colspan="6">لا محتوى مطابق.</td></tr>'}</tbody></table></div>`}
if(tab==='review'){const items=R.allContent().filter(i=>i.status==='review');return`<h1>قائمة المراجعة (${items.length})</h1>${items.length?items.map(i=>`<div class="card benefit"><h2>${esc(i.title)}</h2><p>${esc(i.description)}</p><p class="meta">مصادر: ${(i.sources||[]).map(s=>esc(s.title)).join('، ')||'لا مصادر — لا يُنشر'}</p>
<form class="form review-form" data-id="${i.id}"><div class="field"><label class="label">ملاحظة المراجعة</label><input class="input" name="note"></div>
${isAdmin?'<button class="btn btn-primary" name="act" value="published">اعتماد ونشر</button> <button class="btn btn-danger" name="act" value="draft">رفض وإعادة لمسودة</button>':'<p class="text-muted">بانتظار اعتماد مدير المحتوى.</p>'}</form></div>`).join(''):empty('لا محتوى بانتظار المراجعة','كل المواد مراجعة.','#/admin?tab=content','المحتوى')}`}
if(tab==='quizzes'){const qs=R.quizzes();return`<h1>اختبر معلوماتك وبنك الأسئلة</h1>
<form id="quiz-form" class="card form"><h2>مجموعة أسئلة جديدة</h2><div class="field"><label class="label">العنوان</label><input class="input" name="title" required></div><div class="field"><label class="label">الوصف</label><input class="input" name="description"></div>
<div class="field"><label class="label">التصنيف</label><select class="select" name="category">${R.categories().map(c=>`<option value="${c.id}">${esc(c.ar)}</option>`).join('')}</select></div>
<div class="field"><label class="label">سؤال أول (اختيار من متعدد)</label><input class="input" name="prompt" required></div>
<div class="field"><label class="label">الخيارات (افصل بـ |)</label><input class="input" name="options" required placeholder="أ | ب | ج | د"></div>
<div class="field"><label class="label">رقم الإجابة الصحيحة (يبدأ من 1)</label><input class="input" name="answer" type="number" min="1" value="1"></div>
<div class="field"><label class="label">شرح الإجابة</label><input class="input" name="explanation"></div><button class="btn btn-primary">إنشاء مجموعة الأسئلة</button></form>
${qs.map(z=>`<div class="card benefit mt-6"><h2>${esc(z.title)} <span class="meta">(${z.questions.length} أسئلة)</span></h2><p>${esc(z.description)}</p>
<ul>${z.questions.map(x=>`<li>[${x.type}] ${esc(x.prompt)}</li>`).join('')}</ul>
<p><a class="btn btn-outline btn-sm" href="#/quiz/${z.id}">معاينة</a> ${isAdmin?`<button class="btn btn-danger btn-sm" data-del-quiz="${z.id}">حذف</button>`:''}</p>
<form class="form add-q" data-id="${z.id}"><div class="filters"><div class="field grow"><label class="label">سؤال إضافي</label><input class="input" name="prompt" required></div>
<div class="field"><label class="label">النوع</label><select class="select" name="type"><option value="mcq">اختيار</option><option value="tf">صح/خطأ</option></select></div>
<div class="field grow"><label class="label">الخيارات |</label><input class="input" name="options" required></div>
<div class="field"><label class="label">الإجابة #</label><input class="input" name="answer" type="number" min="1" value="1"></div><button class="btn btn-outline btn-sm">إضافة سؤال</button></div></form></div>`).join('')}`}
if(tab==='media'){const list=R.mediaList();return`<h1>مكتبة الوسائط</h1><form id="media-form" class="card form"><h2>تسجيل وسائط برابط</h2>
<div class="field"><label class="label">العنوان</label><input class="input" name="title" required></div><div class="field"><label class="label">رابط https</label><input class="input" name="url" required placeholder="https://…"></div>
<div class="field"><label class="label">النوع</label><select class="select" name="kind"><option>صورة</option><option>صوت</option><option>فيديو</option><option>ملف</option></select></div>
<div class="field"><label class="label">أو اختر ملفًا للتحقق من نوعه وحجمه (لا يُرفع في الوضع المحلي)</label><input class="input" type="file" id="media-file"></div><p id="media-out" role="status"></p><button class="btn btn-primary">تسجيل</button></form>
${list.length?`<div class="table-wrap mt-6"><table><thead><tr><th>العنوان</th><th>النوع</th><th>الرابط</th><th></th></tr></thead><tbody>${list.map(m=>`<tr><td>${esc(m.title)}</td><td>${esc(m.kind)}</td><td><a href="${esc(m.url)}" target="_blank" rel="noopener">فتح</a></td><td>${isAdmin?`<button class="btn btn-ghost btn-sm" data-del-media="${m.id}">حذف</button>`:''}</td></tr>`).join('')}</tbody></table></div>`:'<p class="text-muted mt-6">لا وسائط مسجلة بعد. لإرفاق صوت/فيديو بحكاية: ضع رابطه في نموذج تحرير المحتوى.</p>'}`}
if(tab==='users'||['students','parents','teachers'].includes(tab)){let list=users().map(publicUser);if(q)list=list.filter(x=>(x.name+x.email).includes(q));
return`<h1>القرّاء ومدير المحتوى (${list.length})</h1>${searchForm}
<div class="filters mt-6"><span>جماعي:</span><button class="btn btn-outline btn-sm" data-bulk-user="suspend">إيقاف المحدد</button><button class="btn btn-outline btn-sm" data-bulk-user="activate">تفعيل المحدد</button>
<button class="btn btn-ghost btn-sm" data-export-users>تصدير CSV</button></div>
<div class="table-wrap mt-6"><table><thead><tr><th></th><th>الاسم</th><th>البريد</th><th>الحساب</th><th>الحالة</th><th>إجراءات</th></tr></thead><tbody>
${list.map(x=>`<tr><td><input type="checkbox" class="bulk-user" value="${x.id}"></td><td>${esc(x.name)}</td><td>${esc(x.email)}</td>
<td><select class="select role-select" data-id="${x.id}" aria-label="حساب ${esc(x.name)}">${Object.entries(ROLE_AR).map(([k,v])=>`<option value="${k}" ${k===x.role?'selected':''}>${v}</option>`).join('')}</select></td>
<td>${x.suspended?'<span class="badge">موقوف</span>':'نشط'}${x.verified?' — مؤكد':''}</td>
<td><button class="btn btn-ghost btn-sm" data-suspend="${x.id}" data-val="${x.suspended?'0':'1'}">${x.suspended?'تفعيل':'إيقاف'}</button></td></tr>`).join('')||'<tr><td colspan="6">لا قرّاء.</td></tr>'}</tbody></table></div>`}
if(tab==='categories'){return`<h1>التصنيفات</h1><form id="cat-form" class="card form"><h2>تصنيف جديد</h2><div class="field"><label class="label">الاسم بالعربية</label><input class="input" name="ar" required></div><div class="field"><label class="label">الوصف</label><input class="input" name="description"></div><button class="btn btn-primary">إضافة</button></form>
<div class="grid grid-3 mt-6">${R.categories().map(c=>`<div class="card benefit"><h3>${esc(c.ar)}</h3><p class="text-muted">${esc(c.description||'')}</p><p class="meta">${R.allContent().filter(i=>i.category===c.id).length} مادة</p>${CATEGORIES.some(x=>x.id===c.id)?'<span class="badge">أساسي</span>':`<button class="btn btn-danger btn-sm" data-del-cat="${c.id}">حذف</button>`}</div>`).join('')}</div>`}
if(tab==='paths'){return`<h1>الرحلات القصصية</h1><form id="path-form" class="card form"><h2>رحلة قصصية جديدة</h2><div class="field"><label class="label">العنوان</label><input class="input" name="title" required></div><div class="field"><label class="label">الوصف</label><textarea class="textarea" name="description"></textarea></div>
<div class="field"><label class="label">معرفات الحكايات (افصل بفاصلة)</label><input class="input" name="lessonIds" placeholder="birth, revelation-start, hijra"></div>
<div class="field"><label class="label">لمن هذه الرحلة؟</label><select class="select" name="age">${AGE_GROUPS.map(a=>`<option value="${a.id}">${a.ar}</option>`).join('')}</select></div><button class="btn btn-primary">إنشاء الرحلة</button></form>
${R.paths().map(p=>`<div class="card benefit mt-6"><h2>${esc(p.title)}</h2><p>${esc(p.description)}</p><p class="meta">${p.lessonIds.length} حكايات</p><a class="btn btn-outline btn-sm" href="#/path/${p.id}">معاينة</a></div>`).join('')}`}
if(tab==='notify'||tab==='certificates'){return`<h1>إشعار بمحتوى جديد</h1><form id="notify-form" class="card form"><div class="field"><label class="label">إلى</label><select class="select" name="role"><option value="all">كل القرّاء</option><option value="reader">القرّاء فقط</option></select></div>
<div class="field"><label class="label">العنوان</label><input class="input" name="title" required></div><div class="field"><label class="label">النص</label><textarea class="textarea" name="body"></textarea></div><button class="btn btn-primary">إرسال</button><p id="notify-out" role="status"></p></form>`}
if(tab==='messages'){const list=R.messages(u);return`<h1>رسائل التواصل (${list.length})</h1>${list.length?list.map(m=>`<div class="card benefit"><strong>${esc(m.name)}</strong> — ${esc(m.email)} <span class="badge">${esc(m.ref)}</span><p><em>${esc(m.topic||'')}</em></p><p>${esc(m.message)}</p><p class="meta">${esc(m.at.slice(0,16).replace('T',' '))}</p></div>`).join(''):empty('لا رسائل بعد','','','')}`}
if(tab==='reports'){return`<h1>التقارير والتصدير</h1><div class="grid grid-3">
${[['users','القرّاء'],['content','المحتوى'],['activity','نشاط القراءة'],['messages','رسائل التواصل']].map(x=>`<div class="card benefit"><h3>${x[1]}</h3><p><button class="btn btn-outline btn-sm" data-export="${x[0]}:csv">CSV</button> <button class="btn btn-ghost btn-sm" data-export="${x[0]}:json">JSON</button></p></div>`).join('')}</div>`}
if(tab==='audit'){const log=load('audit',[]);return`<h1>سجل التدقيق (${log.length})</h1>${log.length?`<div class="table-wrap"><table><thead><tr><th>الوقت</th><th>الفاعل</th><th>الإجراء</th><th>التفاصيل</th></tr></thead><tbody>${log.slice(0,100).map(l=>`<tr><td>${esc(l.at.slice(0,16).replace('T',' '))}</td><td>${esc(l.actor)} (${esc(l.role)})</td><td>${esc(l.action)}</td><td>${esc(l.detail)}</td></tr>`).join('')}</tbody></table></div>`:empty('لا إجراءات مسجلة بعد','','','')}`}
if(tab==='settings'){const s=R.settings();return`<h1>إعدادات المنصة</h1><form id="settings-form" class="card form">
<div class="field"><label class="label">اسم الموقع</label><input class="input" name="siteName" value="${esc(s.siteName)}"></div>
<div class="field"><label class="label">إعلان يظهر في الرئيسية (اتركه فارغًا للإخفاء)</label><input class="input" name="announcement" value="${esc(s.announcement)}"></div>
<div class="field"><label class="label">بريد الدعم المعروض</label><input class="input" name="supportEmail" type="email" value="${esc(s.supportEmail)}"></div>
<button class="btn btn-primary">حفظ الإعدادات</button></form>`}

if(['companions','ghazawat','saraya','sources','locations'].includes(tab)){
 const REG={companions:{title:'موسوعة الصحابة والصحابيات',list:()=>R.companions(),kind:'companion',href:i=>'#/companion/'+i.id},
  ghazawat:{title:'سجل الغزوات',list:()=>R.ghazawat(),kind:'ghazwa',href:i=>'#/ghazwa/'+i.id},
  saraya:{title:'سجل السرايا والبعوث',list:()=>R.saraya(),kind:'sariyya',href:i=>'#/sariyya/'+i.id},
  sources:{title:'المراجع',list:()=>R.sourcesLib(),kind:null,href:i=>'#/references/'+i.id},
  locations:{title:'أماكن السيرة',list:()=>R.locations(),kind:null,href:i=>'#/locations?l='+i.id}}[tab];
 const edit=ctx.query.get('edit');
 if(edit){const item=edit==='new'?{id:'new',name:'',title:'',status:'draft',overview:'',biography:'',dateAH:'',sources:[],references:[],verification:'partial',revisions:[]}
   :REG.list().find(x=>x.id===edit);
  if(!item)return empty('العنصر غير موجود','','#/admin?tab='+tab,'عودة');
  return`<h1>${edit==='new'?'عنصر جديد':('تحرير: '+esc(item.name||item.title))}</h1>
  <form id="reg-form" class="card form" data-tab="${tab}">
  <input type="hidden" name="id" value="${item.id}">
  <div class="field"><label class="label">الاسم / العنوان *</label><input class="input" name="name" value="${esc(item.name||item.title||'')}" required></div>
  <div class="filters"><div class="field"><label class="label">الحالة</label><select class="select" name="status">
   ${['draft','review','published','archived'].map(x=>`<option value="${x}" ${x===item.status?'selected':''}>${STATUS_AR[x]}</option>`).join('')}</select></div>
  <div class="field"><label class="label">التاريخ الهجري / الفترة</label><input class="input" name="dateAH" value="${esc(item.dateAH||item.period||'')}"></div>
  <div class="field"><label class="label">حالة التحقق</label><select class="select" name="verification">
   <option value="partial" ${item.verification!=='verified'?'selected':''}>جزئي</option>
   <option value="verified" ${item.verification==='verified'?'selected':''}>موثق</option></select></div></div>
  <div class="field"><label class="label">النظرة العامة / السيرة المختصرة</label>
  <textarea class="textarea" name="overview" rows="5">${esc(item.overview||item.biography||item.description||item.reliability||'')}</textarea></div>
  <div class="field"><label class="label">المصادر (معرّف مصدر أو عنوان في كل سطر — مطلوبة للنشر)</label>
  <textarea class="textarea" name="sources">${esc((item.sources||item.references||[]).join('\n'))}</textarea></div>
  <fieldset class="card benefit"><legend>قائمة التحقق من المصادر</legend>
  ${['مصادر مذكورة ومدققة','الخلافات والروايات المختلف فيها منوّهة','لا صور أو تفاصيل مختلقة','مراجعة علمية قبل النشر'].map((x,i)=>
   `<label class="checkbox-row"><input type="checkbox" name="check${i}" ${item.verificationChecklist?.[i]?'checked':''}> ${x}</label>`).join('')}</fieldset>
  ${tab==='companions'?`<fieldset class="card benefit"><legend>أقسام الملف العشرون — اكتمال ${companionCompleteness(item).percent}%</legend>
  <p class="meta">سطر لكل قسم بصيغة: معرّف القسم | الحالة (filled/pending/na) | المحتوى. الأقسام غير المذكورة تُشتق من حقول الملف أو تُعلَّم قيد البحث/غير منطبق. المعرّفات: ${PROFILE_SECTIONS.map(x=>x.id).join('، ')}</p>
  <textarea class="textarea" name="sections" rows="10">${esc(companionSections(item).map(x=>x.id+' | '+x.status+' | '+String(x.body||'').replace(/\n/g,' ')).join('\n'))}</textarea></fieldset>`:''}
  <div class="field"><label class="label">ملاحظة التعديل (تُحفظ في سجل المراجعات)</label><input class="input" name="revisionNote"></div>
  ${(item.revisions||[]).length?`<div class="card benefit"><h3>سجل المراجعات</h3><ul>${item.revisions.map(r=>`<li>${esc(String(r.at).slice(0,10))} — ${esc(r.editor)} — ${esc(r.note)}</li>`).join('')}</ul></div>`:''}
  <p><button class="btn btn-primary">حفظ</button> <a class="btn btn-ghost" href="#/admin?tab=${tab}">إلغاء</a></p></form>`}
 let items=REG.list();if(q)items=items.filter(i=>((i.name||i.title||'')+(i.overview||i.biography||'')).includes(q));
 return`<h1>${REG.title} (${items.length})</h1>
 <p><a class="btn btn-primary" href="#/admin?tab=${tab}&edit=new">${icon('plus',16)} عنصر جديد</a></p>${searchForm}
 <div class="table-wrap mt-6"><table><thead><tr><th>الاسم</th><th>التاريخ/الفترة</th><th>الحالة</th><th>الاكتمال</th><th>إجراءات</th></tr></thead><tbody>
 ${items.map(i=>`<tr><td><strong>${esc(i.name||i.title)}</strong></td><td>${esc(i.dateAH||i.period||'')}</td>
 <td><span class="badge">${STATUS_AR[i.status]||i.status||''}</span></td>
 <td>${REG.kind?esc({deep:'مفصّل',partial:'جزئي','pending-research':'بانتظار البحث'}[completenessOf(i,REG.kind).computed])+(tab==='companions'?' — '+companionCompleteness(i).percent+'% أقسام':''):'—'}</td>
 <td><a class="btn btn-ghost btn-sm" href="${REG.href(i)}">معاينة</a>
 <a class="btn btn-ghost btn-sm" href="#/admin?tab=${tab}&edit=${i.id}">تحرير</a>
 <button class="btn btn-ghost btn-sm" data-reg-status="review" data-tab="${tab}" data-id="${i.id}">مراجعة</button>
 ${isAdmin?`<button class="btn btn-ghost btn-sm" data-reg-status="published" data-tab="${tab}" data-id="${i.id}">نشر</button>
 <button class="btn btn-ghost btn-sm" data-reg-status="archived" data-tab="${tab}" data-id="${i.id}">أرشفة</button>
 <button class="btn btn-ghost btn-sm" data-reg-del data-tab="${tab}" data-id="${i.id}">حذف</button>`:''}</td></tr>`).join('')||'<tr><td colspan="5">لا عناصر.</td></tr>'}
 </tbody></table></div>`}
if(tab==='history'){const items=HISTORY_EVENTS.filter(e=>!q||e.title.includes(q));return`<h1>التاريخ الإسلامي (${items.length})</h1><p class="meta">سجل للقراءة والمعاينة — التحرير في ملف البيانات src/data/history.js. الأقواس: ${HISTORY_ARCS.map(a=>esc(a.title)).join('، ')}</p>${searchForm}<div class="table-wrap mt-6"><table><thead><tr><th>الحدث</th><th>القوس</th><th>التاريخ</th><th>الاكتمال</th><th>إجراءات</th></tr></thead><tbody>${items.map(e=>`<tr><td><strong>${esc(e.title)}</strong></td><td>${esc(HISTORY_ARCS.find(a=>a.id===e.arc)?.title||e.arc)}</td><td>${esc(e.dateAH)}</td><td>${historyCompleteness(e).level} — ${historyCompleteness(e).words} كلمة</td><td><a class="btn btn-ghost btn-sm" href="#/history/event/${e.id}">معاينة</a></td></tr>`).join('')}</tbody></table></div>`}
if(tab==='coverage'){const rep=coverageReport({ghazawat:R.ghazawat(),saraya:R.saraya(),companions:R.companions(),sources:R.sourcesLib(),locations:R.locations()});
 const block=(title,t)=>`<div class="card benefit"><h2>${title}</h2><div class="stat-grid">
 ${statCard('الإجمالي',t.total,'layers')}${statCard('مفصّل مكتمل',t.deep,'check')}${statCard('جزئي',t.partial,'edit')}
 ${statCard('بانتظار البحث',t['pending-research'],'search')}${statCard('غير موثق',t.unverified,'help')}
 ${statCard('بلا مصادر كافية',t.missingReferences,'scroll')}</div></div>`;
 return`<h1>تتبع التغطية التاريخية</h1>
 <p class="text-muted">أرقام محسوبة من السجلات الحقيقية. لا يُعدّ مقال مكتملًا إلا باستيفاء كل المعايير: حقول أساسية + مصادر كافية + سرد بطول كافٍ + تحقق ومراجعة.</p>
 <div class="card benefit mt-6"><h2>قاعدة العدّ: سجل الاتحاد وبذرة ابن سعد</h2>
 <p class="hero-lead">${esc(rep.counting.headline)}</p><p>${esc(rep.counting.rule)}</p>
 ${[['الغزوات',rep.counting.ghazawat],['السرايا والبعوث',rep.counting.saraya]].map(([t,c])=>`<p><strong>${t}:</strong> مقام الاتحاد ${c.unionTotal} سجلًا — بذرة ابن سعد حاضرة ${c.seedPresent}/${c.seedTotal} (${c.seedCoveragePct}%) — زائد على البذرة ${c.unionBeyondSeed} — حالات العدّ: ${Object.entries(c.byCountStatus).map(([k,v])=>esc(k)+': '+v).join('، ')}</p>`).join('')}</div>
 <div class="stat-grid">${statCard('أحداث تاريخية',rep.totals.events,'flag')}${statCard('غزوات',rep.totals.ghazawat,'shield')}
 ${statCard('سرايا',rep.totals.saraya,'route')}${statCard('سير صحابة',rep.totals.biographies,'users')}
 ${statCard('مصادر',rep.totals.sources,'scroll')}${statCard('أماكن',rep.totals.locations,'landmark')}</div>
 <div class="grid grid-2 mt-6">${block('الغزوات',rep.ghazawat)}${block('السرايا',rep.saraya)}${block('الصحابة والصحابيات',rep.companions)}
 <div class="card benefit"><h2>فحوص السلامة</h2><ul>
 <li>تكرارات محتملة (اسم+تاريخ): ${rep.duplicates.length}</li>
 <li>روابط غير متصلة: ${rep.unconnected.length}</li>
 <li>فجوات زمنية أكبر من سنتين: ${rep.chronologyGaps.length}</li></ul>
 ${rep.duplicates.length?`<p class="meta">${esc(JSON.stringify(rep.duplicates.slice(0,5)))}</p>`:''}
 ${rep.unconnected.length?`<p class="meta">${esc(JSON.stringify(rep.unconnected.slice(0,5)))}</p>`:''}</div></div>
 <div class="card benefit mt-6"><h2>اكتمال ملفات الصحابة بالأقسام العشرين</h2>
 <p>متوسط الاكتمال: <strong>${rep.companionsSections.averagePercent}%</strong> — ملفات كاملة الأقسام: ${rep.companionsSections.completeFiles} من ${rep.totals.biographies}. النسبة من الأقسام المنطبقة فقط؛ «غير منطبق» لا يُحسب نقصًا.</p>
 <p>${Object.values(rep.companionsSections.bySection).map(x=>`<span class="chip">${esc(x.ar)}: مملوء ${x.filled} — قيد البحث ${x.pending} — غير منطبق ${x.na}</span>`).join(' ')}</p>
 <h3>أقل الملفات اكتمالًا</h3><ul>${[...rep.companionsSections.files].sort((a,b)=>a.percent-b.percent).slice(0,10).map(x=>`<li><strong>${esc(x.name)}</strong> — ${x.percent}% (${x.filled}/${x.applicable}) — قيد البحث: ${esc(x.pendingSections.join('، ')||'لا شيء')}</li>`).join('')}</ul></div>
 <div class="card benefit mt-6"><h2>تغطية المصادر</h2>
 <p>إجمالي المصادر: ${rep.totals.sources} — العمود الفقري لتراجم الصحابة: ${rep.sourcesCoverage.backbone} — مصادر سيرة معتمدة: ${rep.sourcesCoverage.core} + القرآن مصدرًا أول.</p>
 <p>${Object.entries(rep.sourcesCoverage.byCategory).map(([k,v])=>`<span class="chip">${esc(k)}: ${v}</span>`).join(' ')}</p>
 <p>${Object.entries(rep.sourcesCoverage.byPriority).map(([k,v])=>`<span class="chip">أولوية ${esc(k)}: ${v}</span>`).join(' ')}</p></div>
 <div class="card benefit mt-6"><h2>التغطية حسب تصنيف الصحابة</h2>
 <p>${Object.entries(rep.byCompanionCategory).map(([k,v])=>`<span class="chip">${esc(k)}: ${v}</span>`).join(' ')}</p>
 <h2>الأحداث حسب السنة الهجرية</h2>
 <p>${Object.entries(rep.byHijriYear).map(([k,v])=>`<span class="chip">${esc(k)}: ${v}</span>`).join(' ')}</p>
 <p><button class="btn btn-outline btn-sm" data-coverage-export="json">تصدير التقرير JSON</button>
 <button class="btn btn-ghost btn-sm" data-coverage-export="csv">تصدير CSV</button></p></div>
 <div class="card benefit mt-6"><h2>مقالات غير مكتملة — ما ينقصها</h2>
 <ul>${[...rep.ghazawat.incomplete,...rep.saraya.incomplete,...rep.companions.incomplete].slice(0,40).map(x=>
  `<li><strong>${esc(x.name)}</strong> — ينقص: ${esc(x.missing.join('، '))}</li>`).join('')||'<li>لا شيء — كل المقالات مكتملة المعايير.</li>'}</ul></div>`}

return empty('قسم غير موجود','','#/admin','الإدارة')}
function contentForm(ctx,edit){const item=edit==='new'?{id:'new',type:'seerah',title:'',subtitle:'',description:'',body:[],category:'meccan',age:'family',level:'beginner',durationMin:10,objectives:[],sources:[],related:[],status:'draft',coverPattern:1,activity:'',attachments:{audioUrl:'',videoUrl:''}}:R.contentById(edit);
if(!item)return empty('المحتوى غير موجود','','#/admin?tab=content','المحتوى');
const sel=(list,val)=>list.map(o=>`<option value="${o.id}" ${o.id===val?'selected':''}>${esc(o.ar)}</option>`).join('');
return`<h1>${edit==='new'?'محتوى جديد':'تحرير: '+esc(item.title)}</h1><form id="content-form" class="card form">
<input type="hidden" name="id" value="${item.id}">
<div class="field"><label class="label">العنوان *</label><input class="input" name="title" value="${esc(item.title)}" required></div>
<div class="field"><label class="label">العنوان الفرعي</label><input class="input" name="subtitle" value="${esc(item.subtitle||'')}"></div>
<div class="field"><label class="label">الوصف *</label><textarea class="textarea" name="description" required>${esc(item.description)}</textarea></div>
<div class="field"><label class="label">المحتوى (فقرة في كل سطر فارغ بينها)</label><textarea class="textarea" name="body" rows="8">${esc((item.body||[]).join('\n\n'))}</textarea></div>
<div class="filters"><div class="field"><label class="label">النوع</label><select class="select" name="type">${sel(CONTENT_TYPES,item.type)}</select></div>
<div class="field"><label class="label">التصنيف</label><select class="select" name="category">${sel(R.categories(),item.category)}</select></div>
<div class="field"><label class="label">لمن هذه الرحلة؟</label><select class="select" name="age">${sel(AGE_GROUPS,item.age)}</select></div>
<div class="field"><label class="label">عمق المحتوى</label><select class="select" name="level">${sel(LEVELS,item.level)}</select></div>
<div class="field"><label class="label">المدة (دقائق)</label><input class="input" name="durationMin" type="number" min="1" value="${item.durationMin}"></div>
<div class="field"><label class="label">الحالة</label><select class="select" name="status">${Object.entries(STATUS_AR).map(([k,v])=>`<option value="${k}" ${k===item.status?'selected':''}>${v}</option>`).join('')}</select></div></div>
<div class="field"><label class="label">ماذا سيعرف القارئ؟ (نقطة في كل سطر)</label><textarea class="textarea" name="objectives">${esc((item.objectives||[]).join('\n'))}</textarea></div>
<div class="field"><label class="label">المصادر (مصدر في كل سطر — مطلوبة للنشر)</label><textarea class="textarea" name="sources">${esc((item.sources||[]).map(s=>s.title).join('\n'))}</textarea></div>
<div class="field"><label class="label">نشاط تطبيقي</label><input class="input" name="activity" value="${esc(item.activity||'')}"></div>
<div class="filters"><div class="field grow"><label class="label">رابط صوت https أو assets/audio/… (اختياري)</label><input class="input" name="audioUrl" value="${esc(item.attachments?.audioUrl||'')}"></div>
<div class="field grow"><label class="label">رابط فيديو https أو assets/… (اختياري)</label><input class="input" name="videoUrl" value="${esc(item.attachments?.videoUrl||'')}"></div></div>
<label class="checkbox-row"><input type="checkbox" name="featured" ${item.featured?'checked':''}> مادة مميزة في الرئيسية</label>
<p id="err" class="field-error" role="alert"></p><p><button class="btn btn-primary">حفظ</button> <a class="btn btn-ghost" href="#/admin?tab=content">إلغاء</a></p></form>`}
Admin.mount=(ctx)=>{const u=ctx.user;if(!u)return;const on=(s,ev,fn)=>document.querySelectorAll(s).forEach(el=>el.addEventListener(ev,fn));const wrap=fn=>e=>{try{fn(e)}catch(err){toast(err.message,'error')}};
on('[data-status]','click',wrap(e=>{R.setContentStatus(u,e.target.dataset.id,e.target.dataset.status);toast('تم تحديث الحالة');ctx.rerender()}));
on('[data-del]','click',wrap(e=>{if(confirm('حذف هذا المحتوى نهائيًا؟')){R.deleteContent(u,e.target.dataset.del);ctx.rerender()}}));
on('[data-bulk]','click',wrap(e=>{const ids=[...document.querySelectorAll('.bulk-check:checked')].map(x=>x.value);if(!ids.length)return toast('حدّد عنصرًا واحدًا على الأقل','error');ids.forEach(id=>e.target.dataset.bulk==='delete'?R.deleteContent(u,id):R.setContentStatus(u,id,e.target.dataset.bulk));toast('طُبق على '+ids.length);ctx.rerender()}));
on('.review-form','submit',wrap(e=>{e.preventDefault();const act=e.submitter?.value||'published';R.setContentStatus(u,e.target.dataset.id,act,new FormData(e.target).get('note'));toast(act==='published'?'نُشر المحتوى':'أُعيد لمسودة');ctx.rerender()}));
on('#content-form','submit',wrap(e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));const old=f.id!=='new'?R.contentById(f.id):{};
const item={...old,id:f.id,title:f.title,subtitle:f.subtitle,description:f.description,body:f.body.split(/\n\s*\n/).filter(Boolean),type:f.type,category:f.category,age:f.age,level:f.level,durationMin:Number(f.durationMin)||10,status:f.status,objectives:f.objectives.split('\n').filter(Boolean),sources:f.sources.split('\n').filter(Boolean).map(title=>({title,note:''})),activity:f.activity,featured:!!f.featured,coverPattern:old.coverPattern||1,related:old.related||[],attachments:{audioUrl:f.audioUrl,videoUrl:f.videoUrl},illustrationNote:old.illustrationNote||'غلاف هندسي، لا يصوّر النبي ﷺ ولا يوثّق مشهدًا تاريخيًا.'};
R.saveContent(u,item);toast('حُفظ المحتوى');location.hash='#/admin?tab=content'}));
on('#quiz-form','submit',wrap(e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));R.saveQuiz(u,{title:f.title,description:f.description,category:f.category,questions:[{id:'q1',type:'mcq',prompt:f.prompt,options:f.options.split('|').map(s=>s.trim()),answer:Number(f.answer)-1,explanation:f.explanation}]});toast('أُنشئت مجموعة الأسئلة');ctx.rerender()}));
on('.add-q','submit',wrap(e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));const z=R.quizzes().find(x=>x.id===e.target.dataset.id);z.questions.push({id:'q'+Date.now(),type:f.type,prompt:f.prompt,options:f.options.split('|').map(s=>s.trim()),answer:Number(f.answer)-1,explanation:''});R.saveQuiz(u,z);toast('أُضيف السؤال');ctx.rerender()}));
on('[data-del-quiz]','click',wrap(e=>{R.deleteQuiz(u,e.target.dataset.delQuiz);ctx.rerender()}));
on('#media-file','change',e=>{const file=e.target.files[0];const out=document.getElementById('media-out');if(!file)return;const err=validateMediaFile(file);out.textContent=err||`ملف صالح: ${file.name} — مسار التخزين المقترح: ${asciiStoragePath(file.name)} (يُرفع إلى Supabase Storage في الإنتاج)`});
on('#media-form','submit',wrap(e=>{e.preventDefault();R.registerMedia(u,Object.fromEntries(new FormData(e.target)));toast('سُجلت الوسائط');ctx.rerender()}));
on('[data-del-media]','click',wrap(e=>{R.deleteMedia(u,e.target.dataset.delMedia);ctx.rerender()}));
on('.role-select','change',wrap(e=>{updateUser(u,e.target.dataset.id,{role:e.target.value});toast('حُدّث الدور');ctx.rerender()}));
on('[data-suspend]','click',wrap(e=>{updateUser(u,e.target.dataset.suspend,{suspended:e.target.dataset.val==='1'});ctx.rerender()}));
on('[data-bulk-user]','click',wrap(e=>{const ids=[...document.querySelectorAll('.bulk-user:checked')].map(x=>x.value);if(!ids.length)return toast('حدّد مستخدمًا','error');ids.forEach(id=>updateUser(u,id,{suspended:e.target.dataset.bulkUser==='suspend'}));ctx.rerender()}));
const exportData=(name,fmt)=>{const map={users:()=>users().map(publicUser),content:()=>R.allContent().map(i=>({id:i.id,title:i.title,type:i.type,category:i.category,status:i.status})),activity:()=>load('activity',[]),messages:()=>load('messages',[])};const rows=map[name]();download('siraj-'+name+'.'+fmt,fmt==='csv'?toCSV(rows):JSON.stringify(rows,null,2),fmt==='csv'?'text/csv;charset=utf-8':'application/json')};
on('[data-export]','click',e=>{const[n,f]=e.target.dataset.export.split(':');exportData(n,f)});
on('[data-export-users]','click',()=>exportData('users','csv'));
on('#cat-form','submit',wrap(e=>{e.preventDefault();R.saveCategory(u,Object.fromEntries(new FormData(e.target)));ctx.rerender()}));
on('[data-del-cat]','click',wrap(e=>{R.deleteCategory(u,e.target.dataset.delCat);ctx.rerender()}));
on('#path-form','submit',wrap(e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));R.savePath(u,{title:f.title,description:f.description,age:f.age,level:'beginner',featured:true,lessonIds:f.lessonIds.split(',').map(s=>s.trim()).filter(Boolean)});toast('أُنشئت الرحلة القصصية');ctx.rerender()}));
on('#notify-form','submit',wrap(e=>{e.preventDefault();const n=R.sendNotification(u,Object.fromEntries(new FormData(e.target)));document.getElementById('notify-out').textContent='أُرسل إلى '+n+' مستخدم';toast('أُرسل الإشعار')}));

const regSave={companions:R.saveCompanion,ghazawat:(a,i)=>R.saveEvent(a,{...i,registry:'ghazawat'}),
 saraya:(a,i)=>R.saveEvent(a,{...i,registry:'saraya'}),sources:R.saveSource,locations:R.saveLocation};
const regItem=(tab,id)=>({companions:R.companions,ghazawat:R.ghazawat,saraya:R.saraya,sources:R.sourcesLib,locations:R.locations}[tab]().find(x=>x.id===id));
on('#reg-form','submit',wrap(e=>{e.preventDefault();const tab=e.target.dataset.tab;
 const f=Object.fromEntries(new FormData(e.target));const old=f.id!=='new'?regItem(tab,f.id):{};
 const srcs=f.sources.split('\n').map(x=>x.trim()).filter(Boolean);
 const item={...old,id:f.id,name:f.name,title:f.name,status:f.status,revisionNote:f.revisionNote,
  verification:tab==='companions'?{...(old.verification||{}),sourcesChecked:f.verification==='verified'}:f.verification,
  verificationChecklist:[0,1,2,3].map(i=>!!f['check'+i])};
 if(tab==='companions'){item.biography=f.overview;item.references=srcs;item.period=f.dateAH||old.period;
  item.sections={};for(const line of String(f.sections||'').split('\n')){const m=line.match(/^\s*([a-z-]+)\s*\|\s*(filled|pending|na)\s*\|?\s*(.*)$/);
   if(m&&PROFILE_SECTIONS.some(x=>x.id===m[1]))item.sections[m[1]]={status:m[2],body:m[3].trim()}}}
 else if(tab==='sources'){item.reliability=f.overview}
 else if(tab==='locations'){item.description=f.overview}
 else{item.overview=f.overview;item.dateAH=f.dateAH;item.sources=srcs}
 regSave[tab](u,item);toast('حُفظ مع سجل مراجعة');location.hash='#/admin?tab='+tab}));
on('[data-reg-status]','click',wrap(e=>{const{tab,id}=e.target.dataset;const st=e.target.dataset.regStatus;
 const item=regItem(tab,id);
 if(tab==='companions')R.setCompanionStatus(u,id,st);
 else if(tab==='ghazawat'||tab==='saraya')R.setEventStatus(u,item,st);
 else regSave[tab](u,{...item,status:st,revisionNote:'تغيير الحالة إلى '+st});
 toast('تم تحديث الحالة');ctx.rerender()}));
on('[data-reg-del]','click',wrap(e=>{if(!confirm('حذف هذا العنصر نهائيًا؟'))return;
 const{tab,id}=e.target.dataset;const item=regItem(tab,id);
 if(tab==='companions')R.deleteCompanion(u,id);
 else if(tab==='ghazawat'||tab==='saraya')R.deleteEvent(u,item);
 else if(tab==='sources')R.deleteSource(u,id);else R.deleteLocation(u,id);
 ctx.rerender()}));
on('[data-coverage-export]','click',e=>{const rep=coverageReport({ghazawat:R.ghazawat(),saraya:R.saraya(),
 companions:R.companions(),sources:R.sourcesLib(),locations:R.locations()});
 if(e.target.dataset.coverageExport==='json')download('siraj-coverage.json',JSON.stringify(rep,null,2),'application/json');
 else{const rows=[['section','total','deep','partial','pending','unverified','missingReferences','countStatus','inIbnSadSeed'],
  ...['ghazawat','saraya','companions'].map(k=>[k,rep[k].total,rep[k].deep,rep[k].partial,rep[k]['pending-research'],rep[k].unverified,rep[k].missingReferences,'','']),
  ...['ghazawat','saraya'].flatMap(k=>Object.entries(rep.counting[k].byCountStatus).map(([cs,v])=>[k+'-countStatus',v,'','','','','',cs,''])),
  ...['ghazawat','saraya'].map(k=>[k+'-ibnSadSeed',rep.counting[k].seedPresent+'/'+rep.counting[k].seedTotal,'','','','','','',rep.counting[k].seedCoveragePct+'%'])];
  download('siraj-coverage.csv',rows.map(r=>r.join(',')).join('\n'),'text/csv;charset=utf-8')}});
on('#settings-form','submit',wrap(e=>{e.preventDefault();R.saveSettings(u,Object.fromEntries(new FormData(e.target)));toast('حُفظت الإعدادات');ctx.rerender()}))};
