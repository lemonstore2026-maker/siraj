import{esc,breadcrumb,empty,sectionHead,toast,contentCard}from'../components/ui.js';
import{icon}from'../components/icons.js';
import*as RContent from'../services/repository.js';
import*as REncy from'../services/repository-ency.js';
const R={...RContent,...REncy};
import{COMPANION_CATEGORIES,COMPANION_PERIODS,companionQuiz,companionSections,companionCompleteness}from'../data/companions.js';
import{SOURCE_TIERS,SOURCE_CATEGORIES,SOURCE_PRIORITIES,EVENT_TYPES,GHAZAWAT_COUNT_NOTE,SARAYA_COUNT_NOTE,COUNT_HEADLINE,COUNTS_BY_SOURCE,COUNT_STATUS_AR}from'../data/encyclopedia.js';
import{completenessOf}from'../services/coverage.js';
import{placeMap,placeMapCard,osmUrl,hasCoords}from'../components/map.js';
import{toggleBookmark,bookmarksOf,award,logActivity,progressOf}from'../services/learning.js';
import{photoCover,imgTag,companionImg,eventImg,sourceImg,locationImg}from'../components/images.js';
import{journeyByEvent}from'../data/journeys.js';
const catAr=id=>COMPANION_CATEGORIES.find(c=>c.id===id)?.ar||id;
const periodAr=id=>COMPANION_PERIODS.find(c=>c.id===id)?.ar||id;
const tierAr=id=>SOURCE_TIERS.find(c=>c.id===id)?.ar||id||'';
const STATUS_AR={deep:'مقال مفصّل',partial:'مقال جزئي — قيد الاستكمال','pending-research':'بانتظار البحث',published:'منشور',draft:'مسودة',review:'قيد المراجعة',archived:'مؤرشف'};
const statusBadge=(item,kind)=>{const c=completenessOf(item,kind);
 return`<span class="badge ${c.complete?'badge-gold':''}">${STATUS_AR[c.computed]||c.computed}</span>`};
// v20: thematic photo cover + calligraphy name (never a portrait).
const nameCover=c=>photoCover(companionImg(c),c.name,'name-cover');
export function companionCard(c){return`<article class="card content-card biography-card">${nameCover(c)}<div class="card-body">
 <div class="meta"><span class="badge">${esc(c.gender==='female'?'صحابية':'صحابي')}</span>${(c.categories||[]).slice(0,2).map(x=>`<span>${esc(catAr(x))}</span>`).join('')}<span>${esc(periodAr(c.period))}</span></div>
 <h3><a href="#/companion/${c.id}">${esc(c.name)} رضي الله ${c.gender==='female'?'عنها':'عنه'}</a></h3>
 <p class="text-muted">${esc((c.titles||[]).join('، ')||c.kunya||'')}</p>
 <p>${esc(String(c.biography||'').slice(0,140))}…</p><p class="meta">اكتمال الملف: ${companionCompleteness(c).percent}% من أقسامه المنطبقة</p>
 <a class="btn btn-outline btn-sm" href="#/companion/${c.id}">اقرأ السيرة ${icon('chevron',16)}</a></div></article>`}
// v30 (Mahmoud): «قسم الصحابة يتم تفصيله وترتيبه صحابة وصحابيات دي الأساس»
// Two primary doors as the basis; categories under each gender, only
// categories with real members; counts honest from the registry.
const MOTHERS=['khadija','aisha','hafsa','umm-salama'];
export function Companions(ctx){const q=(ctx.query.get('q')||'').trim(),cat=ctx.query.get('cat')||'',
 period=ctx.query.get('period')||'',gender=ctx.query.get('gender')||'';
 const all=R.publishedCompanions();const total=all.length;
 const men=all.filter(c=>c.gender!=='female'),women=all.filter(c=>c.gender==='female');
 const inCat=(c,id)=>id==='mothers'?MOTHERS.includes(c.id):(c.categories||[]).includes(id);
 let items=all.filter(c=>(!q||(c.name+(c.kunya||'')+(c.titles||[]).join(' ')).includes(q))&&
  (!cat||inCat(c,cat))&&(!period||c.period===period)&&(!gender||c.gender===gender));
 const opt=(list,val)=>list.map(o=>`<option value="${o.id}" ${o.id===val?'selected':''}>${esc(o.ar)}</option>`).join('');
 const catsFor=(pool,extra=[])=>[...extra,...COMPANION_CATEGORIES]
  .map(c=>({...c,n:pool.filter(x=>inCat(x,c.id)).length})).filter(c=>c.n>0);
 const menCats=catsFor(men),womenCats=catsFor(women,[{id:'mothers',ar:'أمهات المؤمنين'}]);
 const catChips=(cats,g)=>cats.map(c=>`<a class="chip ${cat===c.id&&gender===g?'active':''}" href="#/companions?gender=${g}&cat=${c.id}">${esc(c.ar)} (${c.n})</a>`).join('');
 const nameChips=pool=>pool.map(c=>`<a class="chip" href="#/companion/${c.id}">${esc(c.name)}</a>`).join(' ');
 const umar=all.find(c=>c.id==='umar');
 const door=(g,title,count,desc,img)=>`<a class="card cat-card comp-door ${gender===g?'active':''}" href="#/companions?gender=${g}" ${gender===g?'aria-current="page"':''}>${imgTag(img,'card-thumb')}${icon('users',30)}<h2>${title}</h2><p class="text-muted">${desc}</p><span class="meta">${count} سيرة موثقة في السجل</span><span class="btn ${gender===g?'btn-gold':'btn-primary'} btn-sm">ادخل قسم ${title}</span></a>`;
 return`<section class="section container">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'المكتبة',href:'#/library'},{label:'موسوعة الصحابة والصحابيات'}])}
 <h1>موسوعة الصحابة والصحابيات</h1>
 <p class="hero-lead">${total} سيرة موثقة بالمصادر حتى الآن — الموسوعة تنمو بالمراجعة العلمية، ولا ندّعي اكتمالها. الأساس بابان: الصحابة، والصحابيات وأمهات المؤمنين، وتحت كل باب تصنيفاته وأسماؤه. أغلفة مصورة توضيحية للعمارة والطبيعة مع الاسم بخط عربي، بلا بورتريهات مختلقة.</p>
 <div class="grid grid-2 comp-doors">
 ${door('male','الصحابة',men.length,'الخلفاء الراشدون والعشرة المبشرون والسابقون والمهاجرون والأنصار وأهل بدر والرضوان والرواة وكتّاب الوحي والعلماء والقادة.','comp-courtyard')}
 ${door('female','الصحابيات وأمهات المؤمنين',women.length,'قسم متكامل لا صفحات مختصرة: أمهات المؤمنين والسابقات والمهاجرات والأنصاريات وراويات الحديث وعالماته، بملفات موثقة من الطبقات الكبرى والإصابة والاستيعاب وأسد الغابة.','comp-garden')}
 </div>
 ${gender?`<p class="mt-6"><a class="chip" href="#/companions">الكل (${total})</a> <a class="chip ${gender==='male'?'active':''}" href="#/companions?gender=male">الصحابة (${men.length})</a> <a class="chip ${gender==='female'?'active':''}" href="#/companions?gender=female">الصحابيات وأمهات المؤمنين (${women.length})</a></p>`:''}
 <section class="card benefit mt-6"><h2>${icon('users')} تصنيفات الصحابة</h2>
 <nav class="chips" aria-label="تصنيفات الصحابة">${catChips(menCats,'male')}</nav>
 <h3 class="mt-6">أسماء الصحابة</h3><p>${nameChips(men)}</p></section>
 <section class="card benefit mt-6"><h2>${icon('heart')} تصنيفات الصحابيات وأمهات المؤمنين</h2>
 <nav class="chips" aria-label="تصنيفات الصحابيات">${catChips(womenCats,'female')}</nav>
 <h3 class="mt-6">أسماء الصحابيات</h3><p>${nameChips(women)}</p>
 <p><a class="btn btn-outline btn-sm" href="#/references?cat=companions-backbone">مراجع تراجم الصحابة والصحابيات</a></p></section>
 ${umar?`<section class="card benefit mt-6 comp-featured"><p class="eyebrow">${icon('star8',16)} ملف مكتمل نموذجي</p><h2>${esc(umar.name)} رضي الله عنه</h2>
 <p class="text-muted">${esc(String(umar.biography||'').slice(0,220))}…</p>
 <p class="meta">اكتمال الملف: ${companionCompleteness(umar).percent}% من أقسامه المنطبقة (${companionCompleteness(umar).filled}/${companionCompleteness(umar).applicable} قسمًا منطبقًا)</p>
 <a class="btn btn-gold btn-sm" href="#/companion/${umar.id}">اقرأ سيرة عمر بن الخطاب كاملة</a></section>`:''}
 <p class="hero-actions mt-6"><a class="btn btn-primary" href="#/path/path-companions">${icon('route',18)} رحلة قصصية: في صحبة الصحابة</a>
 <a class="btn btn-outline" href="#/ghazawat">${icon('shield',18)} موسوعة الغزوات</a>
 <a class="btn btn-outline" href="#/references">${icon('scroll',18)} المراجع</a></p>
 <form id="comp-form" class="card filters" role="search">
 <div class="field grow"><label class="label" for="cq">بحث بالاسم أو الكنية أو اللقب</label><input type="search" class="input" id="cq" name="q" value="${esc(q)}" placeholder="مثال: أبو بكر، ذات النطاقين…"></div>
 <div class="field"><label class="label">التصنيف</label><select class="select" name="cat"><option value="">الكل</option><option value="mothers" ${cat==='mothers'?'selected':''}>أمهات المؤمنين</option>${opt(COMPANION_CATEGORIES,cat)}</select></div>
 <div class="field"><label class="label">الفترة</label><select class="select" name="period"><option value="">الكل</option>${opt(COMPANION_PERIODS,period)}</select></div>
 <div class="field"><label class="label">الباب</label><select class="select" name="gender"><option value="">الكل</option><option value="male" ${gender==='male'?'selected':''}>الصحابة</option><option value="female" ${gender==='female'?'selected':''}>الصحابيات وأمهات المؤمنين</option></select></div>
 <button class="btn btn-primary" type="submit">${icon('search',18)} تطبيق</button><a class="btn btn-ghost" href="#/companions">إعادة تعيين</a></form>
 <h2 class="mt-8">${gender==='male'?'الصحابة':gender==='female'?'الصحابيات وأمهات المؤمنين':'النتائج'} (${items.length})</h2>
 ${items.length?`<div class="grid grid-3">${items.map(companionCard).join('')}</div>`:empty('لا نتائج مطابقة','جرّب اسمًا آخر أو وسّع عوامل التصفية.','#/companions','عرض الكل')}
 </section>`}
Companions.mount=()=>{document.getElementById('comp-form').addEventListener('submit',e=>{e.preventDefault();
 const p=new URLSearchParams();for(const[k,v]of new FormData(e.target))if(v)p.set(k,v);
 location.hash='#/companions'+(p.toString()?'?'+p:'')})};
function networkSVG(center,related){const nodes=related.slice(0,8);const W=640,H=340,cx=W/2,cy=H/2;
 const pts=nodes.map((n,i)=>{const a=i/nodes.length*Math.PI*2-Math.PI/2;
  return{x:cx+Math.cos(a)*230,y:cy+Math.sin(a)*120,n}});
 return`<div class="network-wrap"><svg class="network-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="شبكة علاقات ${esc(center.name)}">
 ${pts.map(p=>`<line class="edge" x1="${cx}" y1="${cy}" x2="${p.x}" y2="${p.y}"/>`).join('')}
 <g class="node"><circle cx="${cx}" cy="${cy}" r="52"/><text x="${cx}" y="${cy+5}" text-anchor="middle" font-weight="700">${esc(center.name.split(' ')[0])} ${esc(center.name.split(' ')[1]||'')}</text></g>
 ${pts.map(p=>`<a href="#/companion/${p.n.id}" class="node" aria-label="${esc(p.n.name)}"><circle cx="${p.x}" cy="${p.y}" r="40"/><text x="${p.x}" y="${p.y+4}" text-anchor="middle">${esc(p.n.name.split(' ').slice(0,2).join(' '))}</text></a>`).join('')}
 </svg></div><p class="meta">اضغط أي اسم للانتقال إلى سيرته.</p>`}
export function CompanionPage(ctx){const c=R.companionById(ctx.params.id);
 if(!c||c.status!=='published')return`<section class="section container">${empty('السيرة غير موجودة أو غير منشورة','ربما ما زالت قيد المراجعة العلمية.','#/companions','عودة للموسوعة')}</section>`;
 const related=(c.related||[]).map(id=>R.companionById(id)).filter(x=>x&&x.status==='published');
 const events=R.historicalEvents().filter(e=>(e.companionIds||[]).includes(c.id));
 const timeline=(c.timelineIds||[]).map(id=>R.timeline().find(t=>t.id===id)).filter(Boolean);
 const saved=ctx.user&&bookmarksOf(ctx.user.id).includes('companion:'+c.id);
 const read=ctx.user&&progressOf(ctx.user.id)['companion:'+c.id]?.completedAt;
 const quiz=companionQuiz(c,R.publishedCompanions());
 const deathLoc=c.death?.place?R.locations().find(l=>{const core=l.name.replace(/\s*\(.*\)/,'').trim();return c.death.place.includes(core)||core.includes(c.death.place)}):null;
 const recs=R.publishedCompanions().filter(x=>x.id!==c.id&&!related.some(r=>r.id===x.id)&&
  (x.categories||[]).some(cat=>(c.categories||[]).includes(cat))).slice(0,3);
 return`<article class="section container narrow">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'موسوعة الصحابة',href:'#/companions'},{label:c.name}])}
 ${nameCover(c)}<p class="eyebrow mt-6">${(c.categories||[]).map(catAr).join(' — ')}</p>
 <h1>${esc(c.name)} رضي الله ${c.gender==='female'?'عنها':'عنه'}</h1>
 <p class="hero-lead">${esc((c.titles||[]).join('، '))}${c.kunya?' — '+esc(c.kunya):''}</p>
 <div class="meta"><span>${esc(periodAr(c.period))}</span>${statusBadge(c,'companion')}
 ${c.death?.yearAH?`<span>توفي ${c.gender==='female'?'ت':''} سنة ${c.death.yearAH}هـ${c.death.place?' — '+esc(c.death.place):''}</span>`:''}</div>
 <div class="hero-actions mt-6"><button class="btn ${read?'btn-gold':'btn-primary'}" id="read-btn">${icon('check',18)} ${read?'قرأت هذه السيرة':'أتممت قراءة السيرة'}</button>
 <button class="btn btn-outline" id="bm-btn">${icon('bookmark',18)} ${saved?'محفوظة':'حفظ'}</button>
 <a class="btn btn-ghost" href="#/companions">كل السير</a></div>
 ${(()=>{const secs=companionSections(c),comp=companionCompleteness(c);
  const bodyHtml=b=>String(b).split('\n').filter(Boolean).map(x=>`<p>${esc(x)}</p>`).join('');
  return`<section class="card benefit mt-6"><h2>${icon('layers')} ملف مستقل من 20 قسمًا — اكتمال ${comp.percent}%</h2>
  <div class="progress" role="progressbar" aria-valuenow="${comp.percent}" aria-valuemin="0" aria-valuemax="100" aria-label="اكتمال الملف"><div class="progress-bar" style="transform:scaleX(${comp.percent/100})"></div></div>
  <p class="meta">${comp.filled} قسمًا مملوءًا موثقًا من ${comp.applicable} قسمًا منطبقًا — ${comp.pending} قيد البحث — ${comp.na} غير منطبق على هذه الشخصية. لا يُختلق محتوى لملء قسم.</p>
  <nav class="chips" aria-label="فهرس أقسام الملف">${secs.map((x,i)=>`<a class="chip ${x.status==='filled'?'active':''}" href="#/companion/${c.id}" data-section-link="sec-${x.id}">${i+1}. ${esc(x.ar)}${x.status==='pending'?' (قيد البحث)':x.status==='na'?' (غير منطبق)':''}</a>`).join('')}</nav></section>
  ${secs.map((x,i)=>`<section class="card benefit mt-6" id="sec-${x.id}"><h2>${i+1}. ${esc(x.ar)} ${x.status==='pending'?'<span class="badge">قيد البحث</span>':x.status==='na'?'<span class="badge">غير منطبق</span>':''}</h2>
  ${x.status==='filled'?bodyHtml(x.body):x.status==='pending'?'<p class="text-muted">هذا القسم قيد البحث والتوثيق من المصادر المعتمدة، ولا نعرض فيه معلومة غير محققة.</p>':'<p class="text-muted">هذا القسم غير منطبق على هذه الشخصية.</p>'}</section>`).join('')}`})()}
 ${deathLoc?placeMapCard(deathLoc,R.locations()):''}
 ${events.length?`<section class="card benefit mt-6"><h2>${icon('shield')} مشاركات موثقة في الغزوات والسرايا</h2>
 <p>${events.map(e=>`<a class="chip" href="#/${e.registry==='saraya'?'sariyya':'ghazwa'}/${e.id}">${esc(e.name)} — ${esc(e.dateAH||'')}</a>`).join(' ')}</p></section>`:''}
 ${timeline.length?`<section class="card benefit mt-6"><h2>${icon('route')} محطات مرتبطة في الخط الزمني</h2>
 <p>${timeline.map(t=>`<a class="chip" href="#/timeline?e=${t.id}">${esc(t.title)}</a>`).join(' ')}</p></section>`:''}
 <p class="meta mt-6">حالة التحقق: ${c.verification?.sourcesChecked?'مصادر مدققة':'قيد التدقيق'}${c.verification?.reviewedBy?' — '+esc(c.verification.reviewedBy):''} — صور توضيحية للعمارة والطبيعة فقط، بلا بورتريهات مدّعاة.</p>
 ${related.length?`<section class="card benefit mt-6"><h2>${icon('users')} شبكة العلاقات</h2>${networkSVG(c,related)}</section>`:''}
 <section class="card benefit mt-6" id="comp-quiz"><h2>${icon('help')} اختبر فهمك — 3 أسئلة</h2><div id="comp-quiz-root"></div></section>
 <section class="card benefit mt-6"><h2>${icon('scroll')} المصادر والمراجع</h2><ul>${(c.references||[]).map(r=>`<li>${esc(r)}</li>`).join('')}</ul>
 <p class="meta">حالة التحقق: ${c.verification?.sourcesChecked?'مصادر مدققة':'قيد التدقيق'}${c.verification?.reviewedBy?' — '+esc(c.verification.reviewedBy):''} — صور توضيحية للعمارة والطبيعة فقط، بلا بورتريهات مختلقة.</p></section>
 ${recs.length?`<h2 class="mt-8">سير ذات صلة</h2><div class="grid grid-3">${recs.map(companionCard).join('')}</div>`:''}
 </article>`}
CompanionPage.mount=(ctx)=>{const c=R.companionById(ctx.params.id);if(!c)return;
 document.querySelectorAll('[data-section-link]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();
  document.getElementById(a.dataset.sectionLink)?.scrollIntoView({behavior:'smooth',block:'start'})}));
 const need=action=>{if(ctx.user)return false;toast(action+' يحتاج حسابًا مجانيًا','error');location.hash='#/register';return true};
 document.getElementById('bm-btn').onclick=()=>{if(need('الحفظ'))return;
  toast(toggleBookmark(ctx.user,'companion:'+c.id)?'حُفظت في مكتبتك':'أُزيلت من المحفوظة');ctx.rerender()};
 document.getElementById('read-btn').onclick=()=>{if(need('حفظ التقدم'))return;
  const got=award(ctx.user.id,10,'قراءة سيرة صحابي','companion-read:'+c.id);
  if(got)logActivity(ctx.user.id,'companion_read',c.id);
  import('../services/learning.js').then(m=>m.completeLesson(ctx.user,'companion:'+c.id)).catch(()=>{});
  toast(got?'حُفظت قراءتك لهذه السيرة':'قرأت هذه السيرة من قبل');setTimeout(()=>ctx.rerender(),600)};
 const quiz=companionQuiz(c,R.publishedCompanions());const root=document.getElementById('comp-quiz-root');
 let idx=0,score=0;
 const renderQ=()=>{if(idx>=quiz.length){root.innerHTML=`<p><strong>النتيجة: ${score}/${quiz.length}</strong></p>
   <p><button class="btn btn-outline btn-sm" id="cq-retry">إعادة</button></p>`;
   document.getElementById('cq-retry').onclick=()=>{idx=0;score=0;renderQ()};return}
  const x=quiz[idx];
  root.innerHTML=`<p class="meta">سؤال ${idx+1} من ${quiz.length}</p><p><strong>${esc(x.prompt)}</strong></p>
  <div class="quiz-options">${x.options.map((o,i)=>`<button class="quiz-option" data-i="${i}">${esc(o)}</button>`).join('')}</div>
  <p role="status" id="cq-fb"></p><p><button class="btn btn-gold btn-sm" id="cq-next" hidden>التالي</button></p>`;
  root.querySelectorAll('.quiz-option').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.i);const ok=i===x.answer;
   if(ok)score++;root.querySelectorAll('.quiz-option').forEach((y,j)=>{y.disabled=true;
    y.classList.toggle('correct',j===x.answer);y.classList.toggle('wrong',j===i&&!ok)});
   document.getElementById('cq-fb').textContent=(ok?'إجابة صحيحة. ':'ليست الإجابة الصحيحة. ')+(x.explanation||'');
   const n=document.getElementById('cq-next');n.hidden=false;n.onclick=()=>{idx++;renderQ()}})};
 renderQ()};
// ---- Ghazawat / Saraya ----
const countsTable=()=>`<section class="card benefit mt-6"><h2>اختلاف العدّ بين المصادر</h2>
 <p class="hero-lead">${esc(COUNT_HEADLINE)}</p>
 <p class="text-muted">قاعدة سِراج: مقام التغطية سجلُّ الاتحاد — كل حدث ورد في مصدر معتمد يدخله بحالة عدّ صريحة — وبذرة العدّ قائمة ابن سعد المفصّلة بالأسماء والتواريخ. لا نعلن اكتمالًا برقم واحد لأن المصادر نفسها تختلف بالدمج والفصل وبحدّ السرية والبعث.</p>
 <div class="table-wrap"><table class="table"><thead><tr><th>المصدر / الرواية</th><th>الغزوات</th><th>السرايا والبعوث</th><th>ملاحظة</th><th>المرجع</th></tr></thead>
 <tbody>${COUNTS_BY_SOURCE.map(r=>`<tr><td><strong>${esc(r.source)}</strong></td><td>${esc(r.ghazawat)}</td><td>${esc(r.saraya)}</td><td>${esc(r.note)}</td><td>${esc(r.ref)}</td></tr>`).join('')}</tbody></table></div></section>`;
const countBadge=e=>e.countStatus&&e.countStatus!=='agreed'?`<span class="badge tier-badge">${esc(COUNT_STATUS_AR[e.countStatus]||e.countStatus)}</span>`:'';
const eventCard=(e,kind)=>{const loc=R.locationById(e.locationId);
 return`<article class="card content-card event-card">${photoCover(eventImg(e),e.name,'name-cover')}
 <div class="card-body"><div class="meta"><span class="badge">${esc(EVENT_TYPES[e.type]||e.type)}</span>
 <span>${esc(e.dateAH||'')}</span>${loc?`<span>${esc(loc.name)}</span>`:''}${statusBadge(e,kind)}${countBadge(e)}</div>
 <h3><a href="#/${kind==='sariyya'?'sariyya':'ghazwa'}/${e.id}">${esc(e.name)}</a></h3>
 <p class="text-muted">${esc(String(e.overview||'').slice(0,150))}…</p>
 <a class="btn btn-outline btn-sm" href="#/${kind==='sariyya'?'sariyya':'ghazwa'}/${e.id}">اقرأ ${kind==='sariyya'?'السرية':'الغزوة'} ${icon('chevron',16)}</a></div></article>`};
export function Ghazawat(ctx){const q=(ctx.query.get('q')||'').trim(),st=ctx.query.get('status')||'';
 let items=R.ghazawat();const total=items.length;
 const counts={deep:0,partial:0,'pending-research':0};
 items.forEach(e=>counts[completenessOf(e,'ghazwa').computed]++);
 if(q)items=items.filter(e=>(e.name+(e.altNames||[]).join(' ')).includes(q));
 if(st)items=items.filter(e=>completenessOf(e,'ghazwa').computed===st);
 return`<section class="section container">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'موسوعة الغزوات'}])}
 <h1>موسوعة الغزوات</h1><p class="hero-lead">سجلّ اتحاد موثق لغزوات النبي ﷺ مرتب زمنيًا: ${total} سجلًا في مقام الاتحاد (بذرة ابن سعد 27)، منها ${counts.deep} مقالات مفصّلة و${counts.partial} جزئية و${counts['pending-research']} بانتظار البحث — لا ندّعي اكتمال الموسوعة برقم واحد.</p>
 <p class="hero-lead">${esc(COUNT_HEADLINE)}</p>
 <p class="text-muted">${esc(GHAZAWAT_COUNT_NOTE)}</p>
 <p class="hero-actions"><a class="btn btn-outline" href="#/saraya">${icon('route',18)} السرايا والبعوث</a>
 <a class="btn btn-outline" href="#/companions">${icon('users',18)} الصحابة والصحابيات</a>
 <a class="btn btn-outline" href="#/references">${icon('scroll',18)} المراجع</a>
 <a class="btn btn-outline" href="#/timeline">${icon('calendar',18)} الخط الزمني</a>
 <a class="btn btn-gold" href="#/journeys?group=seerah-ghazawat">${icon('route',18)} الرحلات السينمائية للغزوات الكبرى</a></p>
 <form id="gh-form" class="card filters" role="search"><div class="field grow"><label class="label">بحث</label>
 <input type="search" class="input" name="q" value="${esc(q)}" placeholder="مثال: بدر، الخندق…"></div>
 <div class="field"><label class="label">حالة المقال</label><select class="select" name="status"><option value="">الكل</option>
 ${Object.entries({deep:'مفصّل',partial:'جزئي','pending-research':'بانتظار البحث'}).map(([k,v])=>`<option value="${k}" ${st===k?'selected':''}>${v}</option>`).join('')}</select></div>
 <button class="btn btn-primary">${icon('search',18)} تطبيق</button></form>
 <h2 class="mt-8">النتائج (${items.length})</h2>
 ${items.length?`<div class="grid grid-3">${items.map(e=>eventCard(e,'ghazwa')).join('')}</div>`:empty('لا نتائج','جرّب كلمة أخرى.','#/ghazawat','عرض الكل')}
 ${countsTable()}
 </section>`}
Ghazawat.mount=()=>{document.getElementById('gh-form').addEventListener('submit',e=>{e.preventDefault();
 const p=new URLSearchParams();for(const[k,v]of new FormData(e.target))if(v)p.set(k,v);
 location.hash='#/ghazawat'+(p.toString()?'?'+p:'')})};
export function Saraya(ctx){const q=(ctx.query.get('q')||'').trim(),type=ctx.query.get('type')||'';
 let items=R.saraya();const total=items.length;
 const counts={deep:0,partial:0,'pending-research':0};
 items.forEach(e=>counts[completenessOf(e,'sariyya').computed]++);
 if(q)items=items.filter(e=>(e.name+(e.leader||'')).includes(q));
 if(type)items=items.filter(e=>e.type===type);
 return`<section class="section container">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'السرايا والبعوث'}])}
 <h1>السرايا والبعوث</h1><p class="hero-lead">سجلّ اتحاد للسرايا والبعوث والمهام الاستطلاعية: ${total} سجلًا في مقام الاتحاد (بذرة ابن سعد 47 سرية)، منها ${counts.deep} مفصّلة و${counts.partial} جزئية و${counts['pending-research']} بانتظار البحث. ليست كل سرية قتالًا؛ فمنها الدعوة والاستطلاع والوفود.</p>
 <p class="hero-lead">${esc(COUNT_HEADLINE)}</p>
 <p class="text-muted">${esc(SARAYA_COUNT_NOTE)}</p>
 <p class="hero-actions"><a class="btn btn-outline" href="#/ghazawat">${icon('shield',18)} الغزوات</a>
 <a class="btn btn-outline" href="#/references">${icon('scroll',18)} المراجع</a></p>
 <form id="sa-form" class="card filters" role="search"><div class="field grow"><label class="label">بحث بالاسم أو القائد</label>
 <input type="search" class="input" name="q" value="${esc(q)}"></div>
 <div class="field"><label class="label">النوع</label><select class="select" name="type"><option value="">الكل</option>
 ${Object.entries(EVENT_TYPES).map(([k,v])=>`<option value="${k}" ${type===k?'selected':''}>${v}</option>`).join('')}</select></div>
 <button class="btn btn-primary">${icon('search',18)} تطبيق</button></form>
 <h2 class="mt-8">النتائج (${items.length})</h2>
 ${items.length?`<div class="grid grid-3">${items.map(e=>eventCard(e,'sariyya')).join('')}</div>`:empty('لا نتائج','جرّب كلمة أخرى.','#/saraya','عرض الكل')}
 ${countsTable()}
 </section>`}
Saraya.mount=()=>{document.getElementById('sa-form').addEventListener('submit',e=>{e.preventDefault();
 const p=new URLSearchParams();for(const[k,v]of new FormData(e.target))if(v)p.set(k,v);
 location.hash='#/saraya'+(p.toString()?'?'+p:'')})};
export function EventPage(kind){return function(ctx){const e=R.eventById(ctx.params.id);
 if(!e)return`<section class="section container">${empty('الحدث غير موجود','ربما لم يُضف إلى السجل بعد.',kind==='sariyya'?'#/saraya':'#/ghazawat','عودة للسجل')}</section>`;
 const loc=R.locationById(e.locationId);
 const comps=(e.companionIds||[]).map(id=>R.companionById(id)).filter(Boolean);
 const d=e.detailed||{};const detailed=ctx.query.get('level')==='detailed'&&completenessOf(e,kind).complete;
 const srcs=(e.sources||d.bibliography||[]).map(id=>R.sourceById(id)).filter(Boolean);
 const saved=ctx.user&&bookmarksOf(ctx.user.id).includes('event:'+e.id);
 const section=(title,body)=>body?`<section class="card benefit mt-6"><h2>${esc(title)}</h2>${Array.isArray(body)?body.map(p=>`<p>${esc(p)}</p>`).join(''):`<p>${esc(body)}</p>`}</section>`:'';
 const list=(title,arr)=>arr?.length?`<section class="card benefit mt-6"><h2>${esc(title)}</h2><ul>${arr.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>`:'';
 return`<article class="section container narrow">${breadcrumb([{label:'الرئيسية',href:'#/'},
  {label:kind==='sariyya'?'السرايا والبعوث':'موسوعة الغزوات',href:kind==='sariyya'?'#/saraya':'#/ghazawat'},{label:e.name}])}
 ${photoCover(eventImg(e),e.name,'name-cover')}
 <p class="eyebrow mt-6">${esc(EVENT_TYPES[e.type]||e.type)}${(e.altNames||[]).length?' — تُعرف أيضًا بـ'+esc(e.altNames.join('، ')):''}</p>
 <h1>${esc(e.name)}</h1>
 <div class="meta"><span>${icon('calendar',15)} ${esc(e.dateAH||'')}${e.gregorianApprox?' ('+esc(e.gregorianApprox)+')':''}</span>
 ${loc?`<span>${icon('landmark',15)} <a href="#/locations?l=${loc.id}">${esc(loc.name)}</a></span>`:''}
 ${e.leader?`<span>القيادة: ${esc(e.leader)}</span>`:''}${statusBadge(e,kind)}
 <span class="badge tier-badge">التحقق: ${e.verification==='verified'?'موثق':'جزئي'}</span><span class="badge tier-badge">حالة العدّ: ${esc(COUNT_STATUS_AR[e.countStatus||'agreed']||e.countStatus||'')}</span>${e.inIbnSadSeed?'<span class="badge tier-badge">من بذرة ابن سعد</span>':'<span class="badge tier-badge">سجل اتحاد زائد على بذرة ابن سعد</span>'}</div>
 <div class="hero-actions mt-6">
 ${completenessOf(e,kind).complete?`<a class="btn ${detailed?'btn-outline':'btn-primary'}" href="#/${kind==='sariyya'?'sariyya':'ghazwa'}/${e.id}">نظرة عامة</a>
 <a class="btn ${detailed?'btn-primary':'btn-outline'}" href="#/${kind==='sariyya'?'sariyya':'ghazwa'}/${e.id}?level=detailed">المقال المفصّل للباحثين</a>`
 :`<span class="badge">هذا المقال ${STATUS_AR[completenessOf(e,kind).computed]} — يُستكمل بالبحث والمراجعة</span>`}
 ${kind==='ghazwa'&&journeyByEvent(e.id)?`<a class="btn btn-gold" href="#/journey/${journeyByEvent(e.id).slug}">${icon('route',18)} ابدأ الرحلة السينمائية</a>`:''}
 <button class="btn btn-outline" id="ev-bm">${icon('bookmark',18)} ${saved?'محفوظة':'حفظ'}</button>
 ${e.timelineId?`<a class="btn btn-ghost" href="#/timeline?e=${e.timelineId}">في الخط الزمني</a>`:''}</div>
 ${section('نظرة عامة',e.overview)}
 ${loc?placeMapCard(loc,R.locations()):''}
 ${e.purpose?section('الهدف',e.purpose):''}
 ${e.participantsNote?section('المشاركون',e.participantsNote):''}
 ${detailed?`
 ${section('الخلفية التاريخية',d.background)}${section('السياق السياسي والاجتماعي',d.context)}
 ${section('الأسباب',d.causes)}${section('الأحداث الممهّدة',d.leadUp)}
 ${d.parties?section('الأطراف',d.parties):''}
 ${section('سرد الأحداث',d.narrative)}${list('وقائع بارزة',d.incidents)}
 ${list('قرارات استراتيجية',d.decisions)}${section('النتيجة',d.outcome)}
 ${section('الآثار والنتائج',d.consequences)}
 ${d.tierNotes?section('درجة ثبوت الروايات',d.tierNotes):''}`:`
 ${e.outcome?section('النتيجة',e.outcome):''}
 ${e.narrative?section('السرد',e.narrative):''}`}
 ${e.countNote?section('حالة العدّ والخلاف فيه',e.countNote):''}
 ${e.disputed?section('خلافات وتصنيفات مختلف فيها',e.disputed):''}
 ${(e.quranRefs||[]).length?`<section class="card benefit mt-6"><h2>${icon('book')} آيات مرتبطة</h2>
 <ul>${e.quranRefs.map(r=>`<li>سورة ${esc(r.surah)} — الآية ${esc(String(r.ayah))}${r.note?' — '+esc(r.note):''}</li>`).join('')}</ul></section>`:''}
 ${(e.hadithRefs||[]).length?`<section class="card benefit mt-6"><h2>${icon('scroll')} أحاديث وروايات مرتبطة</h2>
 <ul>${e.hadithRefs.map(r=>`<li>${esc(r.collection)}${r.book?' — '+esc(r.book):''}${r.note?' — '+esc(r.note):''}</li>`).join('')}</ul></section>`:''}
 ${comps.length?`<section class="card benefit mt-6"><h2>${icon('users')} صحابة مرتبطون بالحدث</h2>
 <p>${comps.map(c=>`<a class="chip" href="#/companion/${c.id}">${esc(c.name)}</a>`).join(' ')}</p></section>`:''}
 ${list('دروس وعبر',e.lessons||d.lessons)}
 <section class="card benefit mt-6"><h2>${icon('scroll')} المصادر والمراجع</h2>
 ${srcs.length?`<ul>${srcs.map(s=>`<li><a href="#/references/${s.id}">${esc(s.title)}</a> — ${esc(s.author)} <span class="badge tier-badge">${esc(tierAr(s.tier))}</span></li>`).join('')}</ul>`
 :'<p class="text-muted">لا مصادر مدققة مرتبطة بعد — لذلك لا يُعدّ المقال مكتملًا.</p>'}
 <p class="meta">حالة الاكتمال محسوبة آليًا من معايير معلنة؛ المقال القصير لا يُسمّى مكتملًا أبدًا.</p></section>
 </article>`}}
export const GhazwaPage=EventPage('ghazwa');export const SariyyaPage=EventPage('sariyya');
const bindEventBookmark=ctx=>{const b=document.getElementById('ev-bm');if(!b)return;
 b.onclick=()=>{if(!ctx.user){toast('الحفظ يحتاج حسابًا مجانيًا','error');location.hash='#/register';return}
  toast(toggleBookmark(ctx.user,'event:'+ctx.params.id)?'حُفظت في مكتبتك':'أُزيلت من المحفوظة');ctx.rerender()}};
GhazwaPage.mount=bindEventBookmark;SariyyaPage.mount=bindEventBookmark;
// ---- Sources & Locations ----
export function Sources(ctx){const sel=R.sourceById(ctx.query.get('s')||'');
 const cat=ctx.query.get('cat')||'',prio=ctx.query.get('priority')||'',q=(ctx.query.get('q')||'').trim();
 const items=R.sourcesLib();
 const catAr=id=>SOURCE_CATEGORIES.find(x=>x.id===id)?.ar||id;
 const prioAr=id=>SOURCE_PRIORITIES.find(x=>x.id===id)?.ar||id||'';
 const roleBadge=x=>x.primary?'<span class="badge badge-gold">المصدر الأول</span>'
  :x.backbone?'<span class="badge badge-gold">العمود الفقري للتراجم</span>'
  :x.core?'<span class="badge badge-gold">مصدر معتمد</span>':'<span class="badge">مرجع مساعد</span>';
 const card=x=>`<article class="card benefit source-card">${imgTag(sourceImg(x),'card-thumb')}
 <div class="meta">${roleBadge(x)}<span class="badge">${esc(prioAr(x.priority))}</span><span class="badge tier-badge">${esc(tierAr(x.tier))}</span></div>
 <h3><a href="#/sources?s=${x.id}">${esc(x.title)}</a></h3>
 <p class="text-muted">${esc(x.author)}${x.deathAH?' (ت '+x.deathAH+'هـ)':''}</p>
 <p>${esc(x.importance||String(x.reliability||'').slice(0,160))}</p>
 <p class="meta">${(x.categories||[]).map(c=>`<a class="chip" href="#/sources?cat=${c}">${esc(catAr(c))}</a>`).join(' ')}</p>
 <a class="btn btn-outline btn-sm" href="#/sources?s=${x.id}">التقييم الكامل</a></article>`;
 const filtered=items.filter(x=>(!cat||(x.categories||[]).includes(cat))&&(!prio||x.priority===prio)
  &&(!q||(x.title+x.author).includes(q)));
 const group=(id,title,note)=>{const list=filtered.filter(x=>(x.categories||[]).includes(id));
  return list.length?`<h2 class="mt-8">${esc(title)} (${list.length})</h2>${note?`<p class="text-muted">${esc(note)}</p>`:''}
  <div class="grid grid-3 mt-6">${list.map(card).join('')}</div>`:''};
 return`<section class="section container">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'مكتبة المصادر'}])}
 <h1>مكتبة المصادر</h1>
 <p class="hero-lead">المصادر التي تعتمد عليها موسوعات سِراج (${items.length} مصدرًا)، مع تقييم نقدي صريح لكل مصدر ودرجة ثبوته وأولويته. لا مصدر فوق النقد العلمي.</p>
 ${sel?`<article class="card benefit mt-6">${imgTag(sourceImg(sel),'card-thumb')}<h2>${esc(sel.title)}</h2>
 <p class="meta">${roleBadge(sel)} <span class="badge">${esc(prioAr(sel.priority))}</span> ${esc(sel.author)}${sel.deathAH?' (ت '+sel.deathAH+'هـ)':''} — ${esc(sel.field||'')}
 <span class="badge tier-badge">${esc(tierAr(sel.tier))}</span></p>
 ${sel.importance?`<p><strong>أهميته للمشروع:</strong> ${esc(sel.importance)}</p>`:''}
 <p><strong>التقييم النقدي:</strong> ${esc(sel.reliability||'')}</p>
 ${sel.editionsNote?`<p class="text-muted">${esc(sel.editionsNote)}</p>`:''}
 <p class="meta">التصنيفات: ${(sel.categories||[]).map(c=>esc(catAr(c))).join('، ')} — حالة التحقق: ${sel.verification==='verified'?'موثق':'جزئي'}</p></article>`:''}
 <form id="src-form" class="card filters mt-6" role="search">
 <div class="field grow"><label class="label">بحث بالكتاب أو المؤلف</label><input type="search" class="input" name="q" value="${esc(q)}"></div>
 <div class="field"><label class="label">التصنيف</label><select class="select" name="cat"><option value="">الكل</option>
 ${SOURCE_CATEGORIES.map(c=>`<option value="${c.id}" ${cat===c.id?'selected':''}>${esc(c.ar)}</option>`).join('')}</select></div>
 <div class="field"><label class="label">الأولوية</label><select class="select" name="priority"><option value="">الكل</option>
 ${SOURCE_PRIORITIES.map(c=>`<option value="${c.id}" ${prio===c.id?'selected':''}>${esc(c.ar)}</option>`).join('')}</select></div>
 <button class="btn btn-primary" type="submit">${icon('search',18)} تطبيق</button><a class="btn btn-ghost" href="#/sources">إعادة تعيين</a></form>
 <nav class="chips mt-6" aria-label="تصنيفات المصادر">${SOURCE_CATEGORIES.map(c=>`<a class="chip ${cat===c.id?'active':''}" href="#/sources?cat=${c.id}">${esc(c.ar)} (${items.filter(x=>(x.categories||[]).includes(c.id)).length})</a>`).join('')}</nav>
 <h2 class="mt-8">مصادرنا المعتمدة</h2>
 <div class="card benefit"><h3>منهجية الاعتماد</h3>
 <p>لا نعتمد على كتاب واحد، بل نجمع بين المصادر الأصلية والمراجع المحققة: القرآن الكريم مصدرًا أول، ثم صحيحا البخاري ومسلم، وكتب السيرة والتاريخ الأولى، والمراجع المحققة الجامعة. ومغازي الواقدي تُقرأ مع مراعاة النقد العلمي لرواياته، فلا يُعتمد وحده فيما خالف الصحيح. ولموسوعة الصحابة عمود فقري من ستة كتب تراجم، وكتب فضائل تُوثَّق رواياتها بالتخريج والحكم، وكتب حديث للتحقق. وكل معلومة في سِراج تُصنَّف بدرجة ثبوتها:</p>
 <p class="chips">${SOURCE_TIERS.map(t=>`<span class="chip">${esc(t.ar)}</span>`).join('')}</p>
 <p class="meta">الأولويات: أساسية جدًا (ابن سعد، ابن عبد البر، ابن الأثير، ابن حجر) — أساسية للتوسع (الذهبي، ابن عساكر، أبو نعيم) — فضائل ومناقب (أحمد، النسائي، الدارقطني) — التحقق الحديثي (البخاري، مسلم، وبقية كتب الحديث).</p></div>
 ${filtered.length?`
 ${group('seerah-core','مصادرنا المعتمدة للسيرة','القرآن أولًا، ثم الصحيحان وكتب السيرة والتاريخ الأولى والمراجع المحققة.')}
 ${group('companions-backbone','العمود الفقري لتراجم الصحابة','الكتب الستة الأساسية: الطبقات الكبرى، الاستيعاب، أسد الغابة، الإصابة، معرفة الصحابة لأبي نعيم، ومعرفة الصحابة لابن منده.')}
 ${group('expanded-biographies','سير وتراجم موسعة','أهم كتابين للتوسع في سيرة الشخصية: سير أعلام النبلاء وتاريخ دمشق، مع ضرورة نقد الروايات وعدم قبول كل ما فيهما دون مراجعة.')}
 ${group('virtues','فضائل الصحابة ومناقبهم','لتوثيق الفضائل والمواقف مع تخريج الأحاديث والحكم عليها، لا لبناء السيرة الزمنية وحدها.')}
 ${group('hadith-verification','التحقق الحديثي والأنساب','ليست بديلًا عن كتب التراجم، لكنها ضرورية لإثراء ملفات الشخصيات والتحقق من رواياتها وأنسابها.')}
 ${group('auxiliary','مراجع مساعدة','نستعين بها في الشرح والتحرير، ولا تحل محل المصادر المعتمدة عند الخلاف.')}`
 :empty('لا مصادر مطابقة','جرّب تصنيفًا أو أولوية أخرى.','#/sources','عرض الكل')}
 </section>`}
Sources.mount=()=>{document.getElementById('src-form').addEventListener('submit',e=>{e.preventDefault();
 const p=new URLSearchParams();for(const[k,v]of new FormData(e.target))if(v)p.set(k,v);
 location.hash='#/sources'+(p.toString()?'?'+p:'')})};
export function Locations(ctx){const sel=R.locationById(ctx.query.get('l')||'');
 const items=R.locations();
 const eventsAt=id=>R.historicalEvents().filter(e=>e.locationId===id);
 return`<section class="section container">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'أماكن السيرة'}])}
 <h1>أماكن السيرة</h1><p class="hero-lead">سجلّ الأماكن المرتبطة بأحداث السيرة، مع التنبيه إلى أن بعض المواضع التاريخية لا تُحدَّد بدقة اليوم.</p>
 <section class="card benefit mt-6"><h2>${icon('compass')} خريطة توضيحية لأماكن السيرة</h2>
 ${placeMap(items,{highlightId:sel?.id||null,zoom:!!sel,title:'خريطة توضيحية لأماكن السيرة'})}
 <p class="meta">خريطة توضيحية تقريبية لمواضع الأماكن، ليست مسحًا أثريًا — اضغط أي نقطة لعرض المكان وأحداثه.</p></section>
 ${sel?`<article class="card benefit mt-6">${imgTag(locationImg(sel),'card-thumb')}<h2>${esc(sel.name)}</h2><p>${esc(sel.description||'')}</p>
 ${sel.modernNote?`<p class="text-muted">${esc(sel.modernNote)}</p>`:''}
 ${sel.coordsNote?`<p class="meta">${esc(sel.coordsNote)}</p>`:''}
 ${hasCoords(sel)?`<p><a class="btn btn-outline btn-sm" href="${osmUrl(sel)}" target="_blank" rel="noopener noreferrer">${icon('pin',15)} افتح في خرائط OpenStreetMap</a></p>`:''}
 ${eventsAt(sel.id).length?`<h3>أحداث مرتبطة</h3><p>${eventsAt(sel.id).map(e=>`<a class="chip" href="#/${e.registry==='saraya'?'sariyya':'ghazwa'}/${e.id}">${esc(e.name)}</a>`).join(' ')}</p>`:''}
 </article>`:''}
 <div class="grid grid-3 mt-6">${items.map(l=>`<article class="card benefit location-card">${imgTag(locationImg(l),'card-thumb')}<h3><a href="#/locations?l=${l.id}">${esc(l.name)}</a></h3>
 <p class="text-muted">${esc(String(l.description||'').slice(0,130))}…</p>
 <p class="meta">${eventsAt(l.id).length} حدث مرتبط</p></article>`).join('')}</div>
 </section>`}
