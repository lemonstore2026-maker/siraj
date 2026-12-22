import{STORIES}from'../data/content.js';
import{KIDS_STORIES,AGE_BANDS,kidsStory}from'../data/kids.js';
import{sceneSVG}from'../components/kids-scenes.js';
import{esc,breadcrumb,empty,fmtTime}from'../components/ui.js';
import{icon}from'../components/icons.js';
import{imgTag,STORY_IMG}from'../components/images.js';
const storyOf=k=>STORIES.find(s=>s.id===k.storyId);
const bandLabel=id=>AGE_BANDS.find(b=>b.id===id)?.label||id;
export function Kids(ctx){const band=ctx.query.get('age')||'';
 const list=KIDS_STORIES.filter(k=>!band||k.ageBand===band);
 return`<section class="section container kids-zone">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'حكايات للأطفال'}])}
 <div class="kids-hero"><div><p class="eyebrow">${icon('star',16)} ركن الصغار</p><h1>حكايات للأطفال</h1>
 <p class="hero-lead">حكايات من السيرة النبوية مصوّرة ومسموعة، بلغة بسيطة وصور مبهجة، ومصادر موثقة للأهل.</p></div>
 <div class="kids-hero-art">${imgTag('kids-header','',{w:1200,h:675})}</div></div>
 <nav class="chips kids-chips" aria-label="تصفية حسب العمر">${[['','كل الأعمار'],...AGE_BANDS.map(b=>[b.id,b.label])].map(x=>`<a class="chip ${band===x[0]?'active':''}" href="#/kids${x[0]?'?age='+x[0]:''}">${x[1]}</a>`).join('')}</nav>
 ${list.length?`<div class="grid grid-3 kids-grid">${list.map(k=>{const s=storyOf(k);return`<article class="card kids-card">
  <a class="kids-cover" href="#/kids/${k.storyId}" aria-label="اقرأ ${esc(s.title)}">${sceneSVG(k.scenes[0].scene,k.scenes[0].palette,'رسم توضيحي لقصة '+s.title)}</a>
  <div class="card-body"><div class="meta"><span class="badge badge-gold">${bandLabel(k.ageBand)}</span><span>${icon('headphones',14)} ${fmtTime(s.attachments.audioDurationSec)} دقيقة صوت</span><span>${icon('image',14)} ٤ مشاهد</span></div>
  <h3><a href="#/kids/${k.storyId}">${esc(s.title)}</a></h3><p class="text-muted">${esc(k.lesson)}</p>
  <p class="card-actions"><a class="btn btn-primary btn-sm" href="#/kids/${k.storyId}">${icon('book',15)} اقرأ وشاهد</a>
  <a class="btn btn-gold btn-sm" href="#/kids/${k.storyId}?play=1">${icon('play',15)} استمع</a></p></div></article>`}).join('')}</div>`
 :empty('لا حكايات لهذا العمر بعد','جرّب عمرًا آخر.','#/kids','كل الحكايات')}
 <div class="card benefit mt-8"><h3>${icon('users',20)} ركن الأهل</h3><p>الرسوم توضيحية تعليمية من وحي الخيال لبيئة القصة (طبيعة وأماكن وأشياء)، وليست تصويرًا تاريخيًا، ولا تصوّر النبي ﷺ ولا وجوه الصحابة. كل حكاية مبسّطة من القصة الموثقة بمصادرها في صفحة القصة الأصلية.</p></div>
 </section>`}
export function KidsReader(ctx){const k=kidsStory(ctx.params.id);const s=k&&storyOf(k);
 if(!k||!s)return`<section class="section container">${empty('الحكاية غير موجودة','ارجع إلى حكايات الأطفال.','#/kids','حكايات للأطفال')}</section>`;
 const slides=[...k.scenes.map((sc,i)=>({kind:'scene',sc,i})),{kind:'lesson'}];
 return`<section class="section container kids-zone kids-reader">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'حكايات للأطفال',href:'#/kids'},{label:s.title}])}
 <div class="kids-reader-head">${imgTag(STORY_IMG[s.id]||'kids-header','kids-reader-thumb',{w:480,h:320,decorative:true})}<h1>${esc(s.title)}</h1><span class="badge badge-gold">${bandLabel(k.ageBand)}</span></div>
 <div class="kids-stage" id="kids-stage" tabindex="0" aria-label="مشاهد الحكاية، استخدم الأسهم للتنقل">
 ${slides.map((sl,i)=>sl.kind==='scene'
  ?`<article class="kids-slide" data-slide="${i}" ${i?'hidden':''}><div class="kids-scene">${sceneSVG(sl.sc.scene,sl.sc.palette,'رسم توضيحي: '+sl.sc.title)}</div>
    <div class="kids-text"><p class="kids-scene-num">المشهد ${['١','٢','٣','٤'][i]} من ٤</p><h2>${esc(sl.sc.title)}</h2><p>${esc(sl.sc.text)}</p></div></article>`
  :`<article class="kids-slide kids-lesson" data-slide="${i}" hidden><div class="kids-scene">${sceneSVG('stars',2,'نجوم')}</div>
    <div class="kids-text"><p class="kids-scene-num">نهاية الحكاية</p><h2>${icon('heart',24)} ماذا تعلمنا؟</h2><p>${esc(k.lesson)}</p>
    <p class="card-actions"><button class="btn btn-gold" id="kids-replay2">${icon('restart',16)} اسمعها من جديد</button>
    <a class="btn btn-outline" href="#/kids">حكاية أخرى</a></p></div></article>`).join('')}
 </div>
 <div class="kids-controls">
  <button class="btn btn-outline kids-nav" id="kids-prev" aria-label="المشهد السابق">${icon('chevron',18)} السابق</button>
  <div class="kids-dots" role="tablist" aria-label="مشاهد الحكاية">${slides.map((_,i)=>`<button class="kids-dot ${i?'':'active'}" data-dot="${i}" aria-label="المشهد ${i+1}"></button>`).join('')}</div>
  <button class="btn btn-primary kids-nav" id="kids-next">التالي ${icon('chevron',18)}</button>
 </div>
 <div class="kids-audio card">
  <button class="btn btn-gold kids-play" id="kids-play" aria-label="تشغيل صوت القصة">${icon('play',26)}<span>استمع للقصة</span></button>
  <div class="kids-audio-main"><div class="kids-progress" role="progressbar" aria-label="تقدم الصوت"><div id="kids-bar"></div></div>
  <div class="meta"><span id="kids-time">0:00 / ${fmtTime(s.attachments.audioDurationSec)}</span>
  <label class="kids-toggle"><input type="checkbox" id="kids-auto" checked> تنقّل المشاهد مع الصوت</label>
  <label>السرعة <select id="kids-speed" class="input kids-speed" aria-label="سرعة الصوت"><option value="0.75">بطيئة</option><option value="1" selected>عادية</option><option value="1.25">أسرع</option></select></label>
  <button class="btn btn-outline btn-sm" id="kids-replay">${icon('restart',15)} من البداية</button></div></div>
  <audio id="kids-audio-el" preload="none" src="${esc(s.attachments.audioUrl)}"></audio>
 </div>
 <div class="card benefit mt-6"><h3>${icon('users',20)} ركن الأهل</h3>
 <p>المصادر: ${s.sources.map(x=>esc(x.title)).join('؛ ')}. <a href="#/story/${s.id}">اقرأ القصة الكاملة الموثقة</a>.</p>
 <p class="text-muted">الرسوم خيال تعليمي لبيئة القصة، ليست تصويرًا تاريخيًا، ولا تصوّر النبي ﷺ ولا وجوه الصحابة رضي الله عنهم.</p></div>
 </section>`}
KidsReader.mount=ctx=>{const k=kidsStory(ctx.params.id);if(!k)return;
 const slides=[...document.querySelectorAll('.kids-slide')],dots=[...document.querySelectorAll('.kids-dot')];
 const audio=document.getElementById('kids-audio-el'),playBtn=document.getElementById('kids-play');
 let cur=0;const total=slides.length;
 const show=i=>{cur=Math.max(0,Math.min(total-1,i));slides.forEach((el,x)=>el.hidden=x!==cur);
  dots.forEach((d,x)=>d.classList.toggle('active',x===cur));
  document.getElementById('kids-prev').disabled=cur===0;
  document.getElementById('kids-next').disabled=cur===total-1;};
 document.getElementById('kids-next').onclick=()=>show(cur+1);
 document.getElementById('kids-prev').onclick=()=>show(cur-1);
 dots.forEach(d=>d.onclick=()=>show(+d.dataset.dot));
 const stage=document.getElementById('kids-stage');
 stage.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(cur+1);if(e.key==='ArrowRight')show(cur-1)});
 let tx=null;stage.addEventListener('pointerdown',e=>tx=e.clientX);
 stage.addEventListener('pointerup',e=>{if(tx===null)return;const dx=e.clientX-tx;tx=null;
  if(Math.abs(dx)>48)show(cur+(dx<0?1:-1))}); // swipe left = next (RTL reading flow)
 const setPlayUI=()=>{playBtn.innerHTML=audio.paused
  ?playBtn.innerHTML.replace(/استمع للقصة|إيقاف مؤقت/,'استمع للقصة')
  :playBtn.innerHTML.replace(/استمع للقصة|إيقاف مؤقت/,'إيقاف مؤقت');
  playBtn.setAttribute('aria-label',audio.paused?'تشغيل صوت القصة':'إيقاف صوت القصة')};
 const toggle=()=>{if(audio.paused)audio.play().catch(()=>{});else audio.pause()};
 playBtn.onclick=toggle;
 const replay=()=>{audio.currentTime=0;show(0);audio.play().catch(()=>{})};
 document.getElementById('kids-replay').onclick=replay;
 document.getElementById('kids-replay2')?.addEventListener('click',replay);
 document.getElementById('kids-speed').onchange=e=>audio.playbackRate=+e.target.value;
 audio.addEventListener('play',setPlayUI);audio.addEventListener('pause',setPlayUI);
 audio.addEventListener('timeupdate',()=>{const d=audio.duration||0;
  document.getElementById('kids-bar').style.transform='scaleX('+(d?audio.currentTime/d:0)+')';
  document.getElementById('kids-time').textContent=fmtTime(audio.currentTime)+' / '+fmtTime(d);
  if(d&&document.getElementById('kids-auto').checked&&!audio.paused){
   const idx=Math.min(3,Math.floor(audio.currentTime/d*4));if(idx!==cur&&cur<4)show(idx)}});
 audio.addEventListener('ended',()=>{setPlayUI();show(total-1)});
 show(0);
 if(ctx.query.get('play')==='1')audio.play().catch(()=>{});
};
