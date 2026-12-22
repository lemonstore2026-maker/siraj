import{contentById,paths,quizzes,published}from'../services/repository.js';
import{esc,contentCard,breadcrumb,empty,cover,catName,ageName,levelName,typeName,toast,modal,readingMinutes}from'../components/ui.js';
import{icon}from'../components/icons.js';
import{progressOf,completeLesson,uncompleteLesson,toggleBookmark,bookmarksOf,enroll,enrollmentsOf,pathProgress,recordAttempt,savePosition,collectionsOf,createCollection,collectionToggle,award}from'../services/learning.js';
import{download}from'../services/store.js';
import{audioPlayer,mountAudioPlayer}from'../components/audio-player.js';
import{logActivity}from'../services/learning.js';
import{imgTag,pathImg,quizImg,imgAlt}from'../components/images.js';
const needLogin=(ctx,action)=>{if(ctx.user)return false;modal('حساب قارئ اختياري',`<p>${action} يحتاج حساب قارئ اختياريًا — القراءة نفسها مفتوحة دون حساب.</p><p><a class="btn btn-primary" href="#/register">إنشاء حساب</a> <a class="btn btn-outline" href="#/login">تسجيل الدخول</a></p>`);return true};
const guestFavs=()=>{try{return JSON.parse(localStorage.getItem('siraj.favorites')||'[]')}catch{return[]}};
export function LessonPage(ctx){const item=contentById(ctx.params.id);if(!item||item.status!=='published')return`<section class="section container">${empty('المادة غير موجودة أو غير منشورة','ربما حُذفت أو ما زالت قيد المراجعة.','#/library','عودة للمكتبة')}</section>`;
const done=ctx.user&&progressOf(ctx.user.id)[item.id]?.completedAt;
const saved=(ctx.user&&bookmarksOf(ctx.user.id).includes(item.id))||guestFavs().includes(item.id);
const all=published();const siblings=all.filter(i=>(item.type==='story')===(i.type==='story'));
const idx=siblings.findIndex(i=>i.id===item.id);
const prev=idx>0?siblings[idx-1]:null,next=idx>=0&&idx<siblings.length-1?siblings[idx+1]:null;
const hrefOf=i=>`#/${i.type==='story'?'story':'lesson'}/${i.id}`;
let related=(item.related||[]).map(id=>contentById(id)).filter(i=>i&&i.status==='published');
if(related.length<3)related=[...related,...all.filter(i=>i.id!==item.id&&i.category===item.category&&!related.includes(i))].slice(0,3);
const att=item.attachments||{};
const dark=typeof document!=='undefined'&&document.documentElement.dataset.theme==='dark';
return`<div class="reading-progress" aria-hidden="true"><i id="reading-progress-bar"></i></div>
<article class="section container narrow reading-page">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'المكتبة',href:'#/library'},{label:item.title}])}
${cover(item)}
<div class="reading-col">
<p class="eyebrow mt-6">${esc(catName(item.category))} — ${esc(typeName(item.type))}</p><h1>${esc(item.title)}</h1><p class="hero-lead">${esc(item.subtitle||item.description)}</p>
<div class="meta"><span>${icon('clock',15)} قراءة ~${readingMinutes(item)} دقيقة</span><span>${esc(ageName(item.age))}</span><span>${esc(levelName(item.level))}</span></div>
<div class="reading-tools" role="toolbar" aria-label="أدوات القراءة">
<span class="reading-tools-group"><button class="btn btn-outline btn-sm" id="font-minus" aria-label="تصغير خط القراءة">A−</button><span class="meta" id="font-size-label" aria-live="polite"></span><button class="btn btn-outline btn-sm" id="font-plus" aria-label="تكبير خط القراءة">A+</button></span>
<button class="btn btn-outline btn-sm" id="reading-theme" aria-label="تبديل الوضع النهاري والليلي">${icon(dark?'sun':'moon',15)} <span>${dark?'نهاري':'ليلي'}</span></button>
<button class="btn btn-outline btn-sm" id="diacritics-toggle" aria-pressed="false" title="إظهار أو إخفاء التشكيل في متن الحكاية (النص القرآني لا يُمسّ)">التشكيل</button>
<button class="btn btn-outline btn-sm" id="copy-link">${icon('globe',15)} نسخ الرابط</button>
<button class="btn btn-outline btn-sm" id="copy-quote">${icon('quote',15)} نسخ اقتباس</button>
</div>
<p class="continue-reading" id="resume-banner" hidden>${icon('book-open',18)} توقفت هنا من قبل. <button class="btn btn-gold btn-sm" id="resume-btn">أكمل من حيث توقفت</button></p>
<div class="hero-actions mt-6"><button class="btn ${done?'btn-gold':'btn-primary'}" id="complete-btn">${icon('check',18)} ${done?'قرأتها — إلغاء':'قرأتها'}</button>
<button class="btn btn-outline" id="bookmark-btn" aria-pressed="${!!saved}">${icon('bookmark',18)} ${saved?'محفوظ':'حفظ'}</button>
<button class="btn btn-outline" id="collect-btn">${icon('folder',18)} أضف لمجموعة</button>
<button class="btn btn-ghost" id="download-btn">${icon('download',18)} تنزيل ملخص</button></div>
${att.videoUrl?`<div class="card benefit mt-6"><h2>${icon('video')} فيديو الحكاية</h2><video controls preload="none" style="width:100%" src="${esc(att.videoUrl)}"></video></div>`:''}
${audioPlayer(item)}
<section class="card benefit mt-6"><h2>${icon('target')} ماذا ستعرف؟</h2><ul>${(item.objectives||[]).map(o=>`<li>${esc(o)}</li>`).join('')}</ul></section>
<div class="lesson-body mt-6" id="lesson-body">${(item.body||[]).map(p=>`<p>${esc(p)}</p>`).join('')}</div>
<p class="text-muted"><strong>ملاحظة بصرية:</strong> ${esc(item.illustrationNote||'غلاف هندسي لا يوثّق مشهدًا تاريخيًا.')}</p>
${item.activity?`<section class="card benefit mt-6"><h2>${icon('edit')} وقفة تأمل</h2><p>${esc(item.activity)}</p><button class="btn btn-outline" id="activity-btn">تأملت فيها</button></section>`:''}
${item.quiz?`<section class="card benefit mt-6" id="lesson-quiz"><h2>${icon('help')} اختبر معلوماتك</h2><p><strong>${esc(item.quiz.question)}</strong></p><div class="quiz-options">${item.quiz.options.map((o,i)=>`<button class="quiz-option" data-i="${i}">${esc(o)}</button>`).join('')}</div><p id="quiz-feedback" role="status"></p></section>`:''}
<section class="card benefit mt-6"><h2>${icon('scroll')} المصادر والمراجع</h2><ul>${(item.sources||[]).map(x=>`<li><strong>${esc(x.title)}</strong>${x.note?' — '+esc(x.note):''}</li>`).join('')}</ul><p class="mt-4"><a href="#/contact?topic=${encodeURIComponent('ملاحظة على حكاية')}&msg=${encodeURIComponent('ملاحظة على مادة «'+item.title+'» ('+item.id+'): ')}">لاحظت معلومة تحتاج مراجعة؟ أرسل ملاحظتك</a></p></section>
</div>
<nav class="reading-pager mt-8" aria-label="الحكاية السابقة والتالية">
${prev?`<a class="card reading-pager-card" href="${hrefOf(prev)}"><span class="meta">${item.type==='story'?'القصة السابقة':'الحكاية السابقة'}</span><strong>${esc(prev.title)}</strong><span class="meta">${esc(catName(prev.category))} — قراءة ~${readingMinutes(prev)} دقيقة</span></a>`:'<span></span>'}
${next?`<a class="card reading-pager-card" href="${hrefOf(next)}"><span class="meta">${item.type==='story'?'القصة التالية':'الحكاية التالية'}</span><strong>${esc(next.title)}</strong><span class="meta">${esc(catName(next.category))} — قراءة ~${readingMinutes(next)} دقيقة</span></a>`:'<span></span>'}
</nav>
${related.length?`<h2 class="mt-8">قد يهمك أيضاً</h2><div class="grid grid-3">${related.map(contentCard).join('')}</div>`:''}
</article>`}
LessonPage.mount=(ctx)=>{const item=contentById(ctx.params.id);if(!item)return;
mountAudioPlayer(document,{onEnded:()=>{if(ctx.user)logActivity(ctx.user.id,'audio_listen',item.id);toast('أتممت الاستماع')}});
const posKey='siraj.readingPos.'+item.id;
try{localStorage.setItem('siraj.lastReading',JSON.stringify({id:item.id,title:item.title,at:Date.now()}))}catch{}
// --- reading progress (scaleX via rAF) + position save/resume ---
const bar=document.getElementById('reading-progress-bar');
const savedPos=Number(localStorage.getItem(posKey)||0);
const accountPos=ctx.user?progressOf(ctx.user.id)[item.id]?.scroll:0;
if(accountPos)setTimeout(()=>window.scrollTo(0,accountPos),50);
else if(savedPos>400){const b=document.getElementById('resume-banner');if(b){b.hidden=false;
document.getElementById('resume-btn').onclick=()=>window.scrollTo({top:savedPos,behavior:'smooth'})}}
let raf=0,saveTick;
const update=()=>{raf=0;const max=document.documentElement.scrollHeight-innerHeight;
const p=max>0?Math.min(1,Math.max(0,scrollY/max)):0;
if(bar)bar.style.transform=`scaleX(${p})`;
clearTimeout(saveTick);saveTick=setTimeout(()=>{
 if(p>=.98)localStorage.removeItem(posKey);
 else if(scrollY>200)localStorage.setItem(posKey,String(Math.round(scrollY)));
 if(ctx.user)savePosition(ctx.user,item.id,window.scrollY)},350)};
const onScroll=()=>{if(!raf)raf=requestAnimationFrame(update)};
addEventListener('scroll',onScroll,{passive:true});update();
window.__sirajCleanup=()=>{removeEventListener('scroll',onScroll);if(raf)cancelAnimationFrame(raf);clearTimeout(saveTick)};
// --- font size (persisted, 18–22px; default clamp 19–20px in CSS) ---
const body=document.getElementById('lesson-body'),fsLabel=document.getElementById('font-size-label');
let fs=Number(localStorage.getItem('siraj.readingFont')||0);
const applyFs=()=>{if(fs>=18&&fs<=22){body.style.fontSize=fs+'px';fsLabel.textContent=fs+'px'}
else{body.style.fontSize='';fsLabel.textContent='افتراضي'}};
applyFs();
document.getElementById('font-plus').onclick=()=>{fs=Math.min(22,(fs||20)+1);localStorage.setItem('siraj.readingFont',String(fs));applyFs()};
document.getElementById('font-minus').onclick=()=>{fs=Math.max(18,(fs||20)-1);localStorage.setItem('siraj.readingFont',String(fs));applyFs()};
// --- day/night toggle (same stored theme as header) ---
document.getElementById('reading-theme').onclick=e=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
document.documentElement.dataset.theme=next;localStorage.setItem('siraj.theme',next);
e.currentTarget.innerHTML=icon(next==='dark'?'sun':'moon',15)+` <span>${next==='dark'?'نهاري':'ليلي'}</span>`};
// --- diacritics toggle (default off; Qur'anic ﴿…﴾ spans never stripped) ---
const paras=[...body.querySelectorAll('p')];const originals=paras.map(p=>p.textContent);
const strip=t=>t.split(/(﴿[^﴾]*﴾)/g).map(seg=>seg.startsWith('﴿')?seg:seg.replace(/[ً-ٰٟۖ-ۭ]/g,'')).join('');
const applyDiacritics=on=>paras.forEach((p,i)=>p.textContent=on?originals[i]:strip(originals[i]));
applyDiacritics(false);
document.getElementById('diacritics-toggle').onclick=e=>{const on=e.currentTarget.getAttribute('aria-pressed')!=='true';
e.currentTarget.setAttribute('aria-pressed',String(on));applyDiacritics(on);
toast(on?'التشكيل ظاهر الآن':'التشكيل مخفي — النص القرآني كما هو')};
// --- copy link / quote ---
const copyText=async text=>{try{await navigator.clipboard.writeText(text);return true}catch{
 const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';
 document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch{}ta.remove();return ok}};
const pageUrl=location.origin+location.pathname+'#/'+(item.type==='story'?'story':'lesson')+'/'+item.id;
document.getElementById('copy-link').onclick=async()=>toast(await copyText(pageUrl)?'نُسخ رابط الحكاية':'تعذّر النسخ، انسخ الرابط من شريط العنوان');
document.getElementById('copy-quote').onclick=async()=>{const sel=String(getSelection()||'').trim();
const quote=sel||(item.body||[])[0]||item.description;
toast(await copyText(`«${quote}»
— ${item.title} | سِراج
${pageUrl}`)?'نُسخ الاقتباس':'تعذّر النسخ')};
document.getElementById('complete-btn').onclick=()=>{if(needLogin(ctx,'حفظ موضع القراءة'))return;const done=progressOf(ctx.user.id)[item.id]?.completedAt;if(done){uncompleteLesson(ctx.user,item.id);toast('أُلغي تعليمها كمقروءة')}else{completeLesson(ctx.user,item.id);toast('حُفظت في قراءاتك')}ctx.rerender()};
document.getElementById('bookmark-btn').onclick=()=>{
 if(ctx.user){toast(toggleBookmark(ctx.user,item.id)?'حُفظ في مكتبتك':'أُزيل من المحفوظة');ctx.rerender();return}
 const favs=guestFavs();const i=favs.indexOf(item.id);
 if(i>=0)favs.splice(i,1);else favs.push(item.id);
 localStorage.setItem('siraj.favorites',JSON.stringify(favs));
 toast(i>=0?'أُزيل من المفضلة على هذا الجهاز':'حُفظ في المفضلة على هذا الجهاز');ctx.rerender()};
document.getElementById('collect-btn').onclick=()=>{if(needLogin(ctx,'المجموعات'))return;const cols=collectionsOf(ctx.user.id);const r=modal('أضف إلى مجموعة',`${cols.map(c=>`<p><button class="btn btn-outline" data-col="${c.id}">${c.items.includes(item.id)?'إزالة من':'إضافة إلى'} ${esc(c.title)}</button></p>`).join('')}<form id="new-col" class="form"><div class="field"><label class="label">مجموعة جديدة</label><input class="input" name="title" required></div><button class="btn btn-primary">إنشاء وإضافة</button></form>`);
r.querySelectorAll('[data-col]').forEach(b=>b.onclick=()=>{collectionToggle(ctx.user,b.dataset.col,item.id);toast('تم تحديث المجموعة');document.getElementById('modal-root').innerHTML=''});
r.querySelector('#new-col').addEventListener('submit',e=>{e.preventDefault();const c=createCollection(ctx.user,new FormData(e.target).get('title'));collectionToggle(ctx.user,c.id,item.id);toast('أُنشئت المجموعة');document.getElementById('modal-root').innerHTML=''})};
document.getElementById('download-btn').onclick=()=>download(item.id+'-summary.md',`# ${item.title}

${item.description}

## ماذا ستعرف؟
${(item.objectives||[]).map(o=>'- '+o).join('\n')}

## المحتوى
${(item.body||[]).join('\n\n')}

## المصادر
${(item.sources||[]).map(x=>'- '+x.title).join('\n')}

— سِراج SIRAJ`,'text/markdown;charset=utf-8');
document.getElementById('activity-btn')?.addEventListener('click',e=>{toast('بارك الله فيك');e.target.disabled=true});
document.querySelectorAll('#lesson-quiz .quiz-option').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.i);const ok=i===item.quiz.answer;document.querySelectorAll('#lesson-quiz .quiz-option').forEach((x,j)=>{x.classList.toggle('correct',j===item.quiz.answer);x.classList.toggle('wrong',j===i&&!ok);x.disabled=true});document.getElementById('quiz-feedback').textContent=(ok?'إجابة صحيحة. ':'ليست الإجابة الصحيحة. ')+(item.quiz.explanation||'');})};
export function PathPage(ctx){const p=paths().find(x=>x.id===ctx.params.id);if(!p)return`<section class="section container">${empty('الرحلة غير موجودة','','#/library','المكتبة')}</section>`;
const items=p.lessonIds.map(id=>contentById(id)).filter(Boolean);const prog=ctx.user?pathProgress(ctx.user.id,p):null;const enrolled=ctx.user&&enrollmentsOf(ctx.user.id).includes(p.id);
return`<section class="section container">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'الرحلات القصصية',href:'#/library'},{label:p.title}])}
<figure class="detail-hero">${imgTag(pathImg(p),'',{w:1600,h:600})}<figcaption>${imgAlt(pathImg(p))}</figcaption></figure>
<p class="eyebrow">رحلة قصصية — لمن تناسبها: ${esc(ageName(p.age))} — ${esc(levelName(p.level))}</p><h1>${esc(p.title)}</h1><p class="hero-lead">${esc(p.description)}</p>
${prog?`<div class="progress" role="progressbar" aria-valuenow="${prog.pct}"><div class="progress-bar" style="transform:scaleX(${prog.pct/100})"></div></div><p class="meta">قرأت منها: ${prog.completed}/${prog.total} (${prog.pct}%)</p>`:''}
<p><button class="btn btn-primary" id="enroll-btn">${enrolled?'في مكتبتي — إزالة':'احفظ الرحلة في مكتبتي'}</button></p>
<ol class="path-list">${items.map((i,x)=>{const done=ctx.user&&progressOf(ctx.user.id)[i.id]?.completedAt;return`<li class="card benefit"><span class="badge">${x+1}</span> ${done?icon('check',18):''} <a href="#/lesson/${i.id}"><strong>${esc(i.title)}</strong></a><p class="text-muted">${esc(i.description)}</p><span class="meta">قراءة ~${readingMinutes(i)} دقيقة — ${esc(catName(i.category))}</span></li>`}).join('')}</ol></section>`}
PathPage.mount=(ctx)=>{document.getElementById('enroll-btn').onclick=()=>{if(needLogin(ctx,'حفظ الرحلة في مكتبتك'))return;const was=enrollmentsOf(ctx.user.id).includes(ctx.params.id);enroll(ctx.user,ctx.params.id);toast(was?'أُزيلت من مكتبتك':'حُفظت الرحلة في مكتبتك');ctx.rerender()}};
export function QuizPage(ctx){const q=quizzes().find(x=>x.id===ctx.params.id);if(!q)return`<section class="section container">${empty('الأسئلة غير موجودة','','#/library','المكتبة')}</section>`;
return`<section class="section container narrow">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'المكتبة',href:'#/library'},{label:q.title}])}
<figure class="detail-hero">${imgTag(quizImg(q),'',{w:1600,h:600})}<figcaption>${imgAlt(quizImg(q))}</figcaption></figure><h1>${esc(q.title)}</h1><p class="text-muted">${esc(q.description)} — شرح فوري بعد كل سؤال، بلا درجات ولا حساب.</p>
<div id="quiz-root"></div></section>`}
QuizPage.mount=(ctx)=>{const q=quizzes().find(x=>x.id===ctx.params.id);const root=document.getElementById('quiz-root');let idx=0,score=0;const answers=[];
function renderQ(){if(idx>=q.questions.length){const pct=ctx.user?recordAttempt(ctx.user,q.id,score,q.questions.length):Math.round(score/q.questions.length*100);
root.innerHTML=`<div class="card benefit"><h2>أجبت عن ${score} من ${q.questions.length} (${pct}%)</h2><p>${pct>=90?'ما شاء الله، معرفة راسخة.':pct>=60?'أحسنت — الشروحات أدناه تزيدك بيانًا.':'بداية طيبة — الشروحات أدناه تفتح لك الباب، ثم جرّب مجددًا.'}</p>${ctx.user?'<p class="meta">حُفظت نتيجتك في مكتبتك.</p>':''}<ol>${q.questions.map((x,i)=>`<li><strong>${esc(x.prompt)}</strong><br>${answers[i]?'✓ صحيحة':'✕ غير صحيحة'} — ${esc(x.explanation||'')}</li>`).join('')}</ol><p><button class="btn btn-primary" id="retry">جرّب مجددًا</button> <a class="btn btn-outline" href="#/library">المكتبة</a></p></div>`;
document.getElementById('retry').onclick=()=>{idx=0;score=0;answers.length=0;renderQ()};return}
const x=q.questions[idx];let body='';
if(x.type==='matching')body=`<div class="matching">${x.pairs.map((p,i)=>`<div class="field"><label class="label">${esc(p.left)}</label><select class="select" data-pair="${i}"><option value="">اختر…</option>${[...x.pairs].sort((a,b)=>a.right.localeCompare(b.right,'ar')).map(p2=>`<option>${esc(p2.right)}</option>`).join('')}</select></div>`).join('')}</div><button class="btn btn-primary" id="check">تحقق</button>`;
else if(x.type==='ordering')body=`<p class="text-muted">رتّب بالضغط على العناصر بالترتيب الصحيح:</p><div class="quiz-options" id="ord-pool">${[...x.items].sort(()=>0.5-Math.random()).map(s=>`<button class="quiz-option" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div><p>ترتيبك: <strong id="ord-out"></strong></p><button class="btn btn-primary" id="check" disabled>تحقق</button> <button class="btn btn-ghost" id="ord-reset">إعادة</button>`;
else body=`${x.type==='image'?`<div class="cover cover-${x.imagePattern||1}" role="img" aria-label="نمط هندسي"><img loading="lazy" decoding="async" src="assets/identity/siraj-symbol.svg" alt="" aria-hidden="true"></div>`:''}<div class="quiz-options">${(x.options||[]).map((o,i)=>`<button class="quiz-option" data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
root.innerHTML=`<div class="card benefit"><p class="meta">سؤال ${idx+1} من ${q.questions.length} — ${{mcq:'اختيار من متعدد',tf:'صح أم خطأ',matching:'مطابقة',ordering:'ترتيب أحداث',image:'سؤال بصري'}[x.type]||x.type}</p><h2>${esc(x.prompt)}</h2>${body}<p id="fb" role="status"></p><p><button class="btn btn-gold" id="next" hidden>${idx+1===q.questions.length?'عرض النتيجة':'السؤال التالي'}</button></p></div>`;
const fb=document.getElementById('fb'),next=document.getElementById('next');
const finish=ok=>{answers[idx]=ok;if(ok)score++;fb.textContent=(ok?'إجابة صحيحة. ':'إجابة غير صحيحة. ')+(x.explanation||'');next.hidden=false;next.focus()};
next.onclick=()=>{idx++;renderQ()};
if(x.type==='matching')document.getElementById('check').onclick=e=>{const ok=x.pairs.every((p,i)=>root.querySelector(`[data-pair="${i}"]`).value===p.right);e.target.disabled=true;finish(ok)};
else if(x.type==='ordering'){const picked=[];root.querySelectorAll('#ord-pool .quiz-option').forEach(b=>b.onclick=()=>{b.disabled=true;b.classList.add('selected');picked.push(b.dataset.v);document.getElementById('ord-out').textContent=picked.join(' ← ');document.getElementById('check').disabled=picked.length!==x.items.length});
document.getElementById('ord-reset').onclick=renderQ;document.getElementById('check').onclick=e=>{e.target.disabled=true;finish(JSON.stringify(picked)===JSON.stringify(x.items))}}
else root.querySelectorAll('.quiz-option').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.i);root.querySelectorAll('.quiz-option').forEach((y,j)=>{y.disabled=true;y.classList.toggle('correct',j===x.answer);y.classList.toggle('wrong',j===i&&i!==x.answer)});finish(i===x.answer)})}
renderQ()};
