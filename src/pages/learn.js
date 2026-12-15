import{contentById,paths,quizzes,published}from'../services/repository.js';
import{esc,contentCard,breadcrumb,empty,cover,catName,ageName,levelName,typeName,toast,modal}from'../components/ui.js';
import{icon}from'../components/icons.js';
import{progressOf,completeLesson,uncompleteLesson,toggleBookmark,bookmarksOf,enroll,enrollmentsOf,pathProgress,recordAttempt,savePosition,collectionsOf,createCollection,collectionToggle,award}from'../services/learning.js';
import{download}from'../services/store.js';
import{audioPlayer,mountAudioPlayer}from'../components/audio-player.js';
import{logActivity}from'../services/learning.js';
const needLogin=(ctx,action)=>{if(ctx.user)return false;modal('يلزم تسجيل الدخول',`<p>${action} يحتاج حسابًا مجانيًا لحفظ تقدّمك.</p><p><a class="btn btn-primary" href="#/register">إنشاء حساب</a> <a class="btn btn-outline" href="#/login">تسجيل الدخول</a></p>`);return true};
export function LessonPage(ctx){const item=contentById(ctx.params.id);if(!item||item.status!=='published')return`<section class="section container">${empty('المادة غير موجودة أو غير منشورة','ربما حُذفت أو ما زالت قيد المراجعة.','#/library','عودة للمكتبة')}</section>`;
const done=ctx.user&&progressOf(ctx.user.id)[item.id]?.completedAt;const saved=ctx.user&&bookmarksOf(ctx.user.id).includes(item.id);
const related=(item.related||[]).map(id=>contentById(id)).filter(i=>i&&i.status==='published');
const att=item.attachments||{};
return`<article class="section container narrow">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'المكتبة',href:'#/library'},{label:item.title}])}
${cover(item)}<p class="eyebrow mt-6">${esc(catName(item.category))} — ${esc(typeName(item.type))}</p><h1>${esc(item.title)}</h1><p class="hero-lead">${esc(item.subtitle||item.description)}</p>
<div class="meta"><span>${icon('clock',15)} ${item.durationMin} دقيقة</span><span>${esc(ageName(item.age))}</span><span>${esc(levelName(item.level))}</span></div>
<div class="hero-actions mt-6"><button class="btn ${done?'btn-gold':'btn-primary'}" id="complete-btn">${icon('check',18)} ${done?'أتممت هذا الدرس — إلغاء':'أتممت الدرس'}</button>
<button class="btn btn-outline" id="bookmark-btn">${icon('bookmark',18)} ${saved?'محفوظ':'حفظ'}</button>
<button class="btn btn-outline" id="collect-btn">${icon('folder',18)} أضف لمجموعة</button>
<button class="btn btn-ghost" id="download-btn">${icon('download',18)} تنزيل ملخص</button></div>
${att.videoUrl?`<div class="card benefit mt-6"><h2>${icon('video')} فيديو الدرس</h2><video controls preload="none" style="width:100%" src="${esc(att.videoUrl)}"></video></div>`:''}
${audioPlayer(item)}
<section class="card benefit mt-6"><h2>${icon('target')} أهداف التعلم</h2><ul>${(item.objectives||[]).map(o=>`<li>${esc(o)}</li>`).join('')}</ul></section>
<div class="lesson-body mt-6">${(item.body||[]).map(p=>`<p>${esc(p)}</p>`).join('')}</div>
<p class="text-muted"><strong>ملاحظة بصرية:</strong> ${esc(item.illustrationNote||'غلاف هندسي تعليمي لا يوثّق مشهدًا تاريخيًا.')}</p>
${item.activity?`<section class="card benefit mt-6"><h2>${icon('edit')} نشاط تطبيقي</h2><p>${esc(item.activity)}</p><button class="btn btn-outline" id="activity-btn">أنجزت النشاط</button></section>`:''}
${item.quiz?`<section class="card benefit mt-6" id="lesson-quiz"><h2>${icon('help')} تحقق من فهمك</h2><p><strong>${esc(item.quiz.question)}</strong></p><div class="quiz-options">${item.quiz.options.map((o,i)=>`<button class="quiz-option" data-i="${i}">${esc(o)}</button>`).join('')}</div><p id="quiz-feedback" role="status"></p></section>`:''}
<section class="card benefit mt-6"><h2>${icon('scroll')} المصادر والمراجع</h2><ul>${(item.sources||[]).map(s=>`<li><strong>${esc(s.title)}</strong>${s.note?' — '+esc(s.note):''}</li>`).join('')}</ul></section>
${related.length?`<h2 class="mt-8">دروس ذات صلة</h2><div class="grid grid-3">${related.map(contentCard).join('')}</div>`:''}
</article>`}
LessonPage.mount=(ctx)=>{const item=contentById(ctx.params.id);if(!item)return;
mountAudioPlayer(document,{onEnded:()=>{if(ctx.user){const got=award(ctx.user.id,10,'استماع '+(item.type==='story'?'قصة صوتية':'صوت درس'),'audio:'+item.id);if(got){logActivity(ctx.user.id,'audio_listen',item.id);toast('أتممت الاستماع +10 نقاط')}else toast('أتممت الاستماع')}else toast('أتممت الاستماع — أنشئ حسابًا لحفظ تقدمك')}});
if(ctx.user){const pos=progressOf(ctx.user.id)[item.id]?.scroll;if(pos)setTimeout(()=>window.scrollTo(0,pos),50);let tick;window.onscroll=()=>{clearTimeout(tick);tick=setTimeout(()=>savePosition(ctx.user,item.id,window.scrollY),400)}}
document.getElementById('complete-btn').onclick=()=>{if(needLogin(ctx,'حفظ التقدم'))return;const done=progressOf(ctx.user.id)[item.id]?.completedAt;if(done){uncompleteLesson(ctx.user,item.id);toast('أُلغي إتمام الدرس')}else{completeLesson(ctx.user,item.id);toast('أحسنت! +20 نقطة')}ctx.rerender()};
document.getElementById('bookmark-btn').onclick=()=>{if(needLogin(ctx,'الحفظ'))return;toast(toggleBookmark(ctx.user,item.id)?'حُفظ في مكتبتك':'أُزيل من المحفوظة');ctx.rerender()};
document.getElementById('collect-btn').onclick=()=>{if(needLogin(ctx,'المجموعات'))return;const cols=collectionsOf(ctx.user.id);const r=modal('أضف إلى مجموعة',`${cols.map(c=>`<p><button class="btn btn-outline" data-col="${c.id}">${c.items.includes(item.id)?'إزالة من':'إضافة إلى'} ${esc(c.title)}</button></p>`).join('')}<form id="new-col" class="form"><div class="field"><label class="label">مجموعة جديدة</label><input class="input" name="title" required></div><button class="btn btn-primary">إنشاء وإضافة</button></form>`);
r.querySelectorAll('[data-col]').forEach(b=>b.onclick=()=>{collectionToggle(ctx.user,b.dataset.col,item.id);toast('تم تحديث المجموعة');document.getElementById('modal-root').innerHTML=''});
r.querySelector('#new-col').addEventListener('submit',e=>{e.preventDefault();const c=createCollection(ctx.user,new FormData(e.target).get('title'));collectionToggle(ctx.user,c.id,item.id);toast('أُنشئت المجموعة');document.getElementById('modal-root').innerHTML=''})};
document.getElementById('download-btn').onclick=()=>download(item.id+'-summary.md',`# ${item.title}\n\n${item.description}\n\n## أهداف التعلم\n${(item.objectives||[]).map(o=>'- '+o).join('\n')}\n\n## المحتوى\n${(item.body||[]).join('\n\n')}\n\n## المصادر\n${(item.sources||[]).map(s=>'- '+s.title).join('\n')}\n\n— سِراج SIRAJ`,'text/markdown;charset=utf-8');
document.getElementById('activity-btn')?.addEventListener('click',e=>{if(needLogin(ctx,'النشاط'))return;const got=award(ctx.user.id,10,'إنجاز نشاط','activity:'+item.id);toast(got?'+10 نقاط للنشاط':'أنجزت هذا النشاط من قبل');e.target.disabled=true});
document.querySelectorAll('#lesson-quiz .quiz-option').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.i);const ok=i===item.quiz.answer;document.querySelectorAll('#lesson-quiz .quiz-option').forEach((x,j)=>{x.classList.toggle('correct',j===item.quiz.answer);x.classList.toggle('wrong',j===i&&!ok);x.disabled=true});document.getElementById('quiz-feedback').textContent=(ok?'إجابة صحيحة. ':'ليست الإجابة الصحيحة. ')+(item.quiz.explanation||'');if(ctx.user&&ok)award(ctx.user.id,5,'سؤال درس','lq:'+item.id)})};
export function PathPage(ctx){const p=paths().find(x=>x.id===ctx.params.id);if(!p)return`<section class="section container">${empty('المسار غير موجود','','#/library','المكتبة')}</section>`;
const items=p.lessonIds.map(id=>contentById(id)).filter(Boolean);const prog=ctx.user?pathProgress(ctx.user.id,p):null;const enrolled=ctx.user&&enrollmentsOf(ctx.user.id).includes(p.id);
return`<section class="section container">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'المسارات',href:'#/library'},{label:p.title}])}
<p class="eyebrow">مسار تعليمي — ${esc(ageName(p.age))} — ${esc(levelName(p.level))}</p><h1>${esc(p.title)}</h1><p class="hero-lead">${esc(p.description)}</p>
${prog?`<div class="progress" role="progressbar" aria-valuenow="${prog.pct}"><div class="progress-bar" style="width:${prog.pct}%"></div></div><p class="meta">تقدّمك: ${prog.completed}/${prog.total} (${prog.pct}%)</p>`:''}
<p><button class="btn btn-primary" id="enroll-btn">${enrolled?'مسجّل في هذا المسار':'التحق بالمسار'}</button> ${prog&&prog.pct===100?'<a class="btn btn-gold" href="#/dashboard?tab=certificates">شهادتك جاهزة</a>':''}</p>
<ol class="path-list">${items.map((i,x)=>{const done=ctx.user&&progressOf(ctx.user.id)[i.id]?.completedAt;return`<li class="card benefit"><span class="badge">${x+1}</span> ${done?icon('check',18):''} <a href="#/lesson/${i.id}"><strong>${esc(i.title)}</strong></a><p class="text-muted">${esc(i.description)}</p><span class="meta">${i.durationMin} دقيقة — ${esc(catName(i.category))}</span></li>`}).join('')}</ol></section>`}
PathPage.mount=(ctx)=>{document.getElementById('enroll-btn').onclick=()=>{if(needLogin(ctx,'الالتحاق'))return;enroll(ctx.user,ctx.params.id);toast('التحقت بالمسار');ctx.rerender()}};
export function QuizPage(ctx){const q=quizzes().find(x=>x.id===ctx.params.id);if(!q)return`<section class="section container">${empty('الاختبار غير موجود','','#/library','المكتبة')}</section>`;
return`<section class="section container narrow">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'المكتبة',href:'#/library'},{label:q.title}])}<h1>${esc(q.title)}</h1><p class="text-muted">${esc(q.description)} — تغذية راجعة فورية بعد كل سؤال.</p>
<div id="quiz-root"></div></section>`}
QuizPage.mount=(ctx)=>{const q=quizzes().find(x=>x.id===ctx.params.id);const root=document.getElementById('quiz-root');let idx=0,score=0;const answers=[];
function renderQ(){if(idx>=q.questions.length){const pct=ctx.user?recordAttempt(ctx.user,q.id,score,q.questions.length):Math.round(score/q.questions.length*100);
root.innerHTML=`<div class="card benefit"><h2>النتيجة: ${score}/${q.questions.length} (${pct}%)</h2><p>${pct>=90?'ممتاز! إتقان واضح.':pct>=60?'جيد — راجع الشروحات أدناه.':'بداية طيبة — أعد قراءة الدروس المرتبطة ثم حاول مجددًا.'}</p>${ctx.user?'<p class="meta">حُفظت محاولتك في لوحتك.</p>':'<p><a class="btn btn-primary" href="#/register">أنشئ حسابًا لحفظ نتائجك</a></p>'}<ol>${q.questions.map((x,i)=>`<li><strong>${esc(x.prompt)}</strong><br>${answers[i]?'✓ صحيحة':'✕ غير صحيحة'} — ${esc(x.explanation||'')}</li>`).join('')}</ol><p><button class="btn btn-primary" id="retry">إعادة الاختبار</button> <a class="btn btn-outline" href="#/library">المكتبة</a></p></div>`;
document.getElementById('retry').onclick=()=>{idx=0;score=0;answers.length=0;renderQ()};return}
const x=q.questions[idx];let body='';
if(x.type==='matching')body=`<div class="matching">${x.pairs.map((p,i)=>`<div class="field"><label class="label">${esc(p.left)}</label><select class="select" data-pair="${i}"><option value="">اختر…</option>${[...x.pairs].sort((a,b)=>a.right.localeCompare(b.right,'ar')).map(p2=>`<option>${esc(p2.right)}</option>`).join('')}</select></div>`).join('')}</div><button class="btn btn-primary" id="check">تحقق</button>`;
else if(x.type==='ordering')body=`<p class="text-muted">رتّب بالضغط على العناصر بالترتيب الصحيح:</p><div class="quiz-options" id="ord-pool">${[...x.items].sort(()=>0.5-Math.random()).map(s=>`<button class="quiz-option" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div><p>ترتيبك: <strong id="ord-out"></strong></p><button class="btn btn-primary" id="check" disabled>تحقق</button> <button class="btn btn-ghost" id="ord-reset">إعادة</button>`;
else body=`${x.type==='image'?`<div class="cover cover-${x.imagePattern||1}" role="img" aria-label="نمط هندسي تعليمي"><img src="assets/identity/siraj-symbol.svg" alt=""></div>`:''}<div class="quiz-options">${(x.options||[]).map((o,i)=>`<button class="quiz-option" data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
root.innerHTML=`<div class="card benefit"><p class="meta">سؤال ${idx+1} من ${q.questions.length} — ${{mcq:'اختيار من متعدد',tf:'صح أم خطأ',matching:'مطابقة',ordering:'ترتيب أحداث',image:'سؤال بصري'}[x.type]||x.type}</p><h2>${esc(x.prompt)}</h2>${body}<p id="fb" role="status"></p><p><button class="btn btn-gold" id="next" hidden>${idx+1===q.questions.length?'عرض النتيجة':'السؤال التالي'}</button></p></div>`;
const fb=document.getElementById('fb'),next=document.getElementById('next');
const finish=ok=>{answers[idx]=ok;if(ok)score++;fb.textContent=(ok?'إجابة صحيحة. ':'إجابة غير صحيحة. ')+(x.explanation||'');next.hidden=false;next.focus()};
next.onclick=()=>{idx++;renderQ()};
if(x.type==='matching')document.getElementById('check').onclick=e=>{const ok=x.pairs.every((p,i)=>root.querySelector(`[data-pair="${i}"]`).value===p.right);e.target.disabled=true;finish(ok)};
else if(x.type==='ordering'){const picked=[];root.querySelectorAll('#ord-pool .quiz-option').forEach(b=>b.onclick=()=>{b.disabled=true;b.classList.add('selected');picked.push(b.dataset.v);document.getElementById('ord-out').textContent=picked.join(' ← ');document.getElementById('check').disabled=picked.length!==x.items.length});
document.getElementById('ord-reset').onclick=renderQ;document.getElementById('check').onclick=e=>{e.target.disabled=true;finish(JSON.stringify(picked)===JSON.stringify(x.items))}}
else root.querySelectorAll('.quiz-option').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.i);root.querySelectorAll('.quiz-option').forEach((y,j)=>{y.disabled=true;y.classList.toggle('correct',j===x.answer);y.classList.toggle('wrong',j===i&&i!==x.answer)});finish(i===x.answer)})}
renderQ()};
