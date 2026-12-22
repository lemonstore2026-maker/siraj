// SIRAJ — Qur'an module: index, Uthmani reader, recitation player, khatmah.
// Text: api.alquran.cloud (cached per surah). Audio streams verified 2026-12-15.
import{SURAHS,RECITERS,surahByNumber,reciterUrl}from'../data/quran.js';
import{esc,breadcrumb,sectionHead,toast,fmtTime}from'../components/ui.js';
import{icon}from'../components/icons.js';
import{imgTag}from'../components/images.js';
const K='siraj.quran.';
const get=(k,d)=>{try{const v=localStorage.getItem(K+k);return v?JSON.parse(v):d}catch{return d}};
const set=(k,v)=>{try{localStorage.setItem(K+k,JSON.stringify(v))}catch{}};
const stripDiacritics=s=>String(s).replace(/[ً-ٰٟۖ-ۭ]/g,'').replace(/[إأآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
export const quranLast=()=>get('last',null);
export function QuranIndex(ctx){
  const q=(ctx.query.get('q')||'').trim();
  const khatmah=get('khatmah',{read:[],listened:[]});
  const last=quranLast();
  const done=new Set([...khatmah.read,...khatmah.listened]);
  const pct=Math.round(done.size/114*100);
  const list=SURAHS.filter(s=>!q||stripDiacritics(s.name).includes(stripDiacritics(q))||String(s.n)===q||s.en.toLowerCase().includes(q.toLowerCase()));
  return`<section class="section container">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'القرآن الكريم'}])}
  <div class="quran-hero heritage-pattern">${imgTag('cat-quran','hero-bg-img',{w:1600,h:700,decorative:true})}<p class="eyebrow">${icon('book-open',16)} المصدر الأول في سِراج</p><h1>القرآن الكريم</h1>
  <p class="hero-lead">اقرأ بالرسم العثماني واستمع لتلاوة ستة من كبار القراء، وتابع ختمتك سورةً سورة.</p>
  <div class="hero-actions">${last?`<a class="btn btn-gold btn-lg" href="#/quran/${last.surah}?ayah=${last.ayah}">${icon('bookmark',18)} أكمل القراءة — ${esc(surahByNumber(last.surah)?.name||'')}، الآية ${last.ayah}</a>`:''}
  <a class="btn btn-ghost btn-lg" href="#/quran/1">${icon('book-open',18)} ابدأ بالفاتحة</a></div></div>
  <div class="card benefit mt-6"><h2>${icon('target',22)} ختمتي</h2>
  <div class="progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><div class="progress-bar" style="transform:scaleX(${pct/100})"></div></div>
  <p class="meta">أتممت ${done.size} من 114 سورة (${pct}%) — قراءةً: ${khatmah.read.length}، استماعًا: ${khatmah.listened.length}. تُحسب من سجلاتك الفعلية على هذا الجهاز.</p></div>
  <form id="quran-search" class="card filters mt-6" role="search"><div class="field grow"><label class="label" for="qq">ابحث عن سورة</label>
  <input type="search" class="input" id="qq" name="q" value="${esc(q)}" placeholder="مثال: الكهف، يس، 36…"></div>
  <button class="btn btn-primary" type="submit">${icon('search',18)} بحث</button>${q?'<a class="btn btn-ghost" href="#/quran">الكل</a>':''}</form>
  <h2 class="mt-8">فهرس السور (${list.length})</h2>
  ${list.length?`<div class="grid grid-3">${list.map(s=>`<a class="card surah-card" href="#/quran/${s.n}">
    <span class="surah-num" aria-hidden="true">${s.n}</span><span class="surah-main"><strong>سورة ${esc(s.name)}</strong>
    <span class="meta">${s.ayahs} آية — ${s.type} — ${esc(s.en)}</span></span>
    ${khatmah.read.includes(s.n)?`<span class="badge badge-gold">${icon('check',13)} قُرئت</span>`:''}
    ${khatmah.listened.includes(s.n)?`<span class="badge">${icon('headphones',13)} سُمعت</span>`:''}</a>`).join('')}</div>`
  :`<div class="empty-state">${icon('search',36)}<h3>لا سورة بهذا الاسم</h3><p>جرّب اسمًا آخر أو رقم السورة.</p><a class="btn btn-primary" href="#/quran">عرض الفهرس كاملًا</a></div>`}
  <p class="meta mt-6">النص بالرسم العثماني من api.alquran.cloud، والتلاوات من cdn.islamic.network وmp3quran.net.</p></section>`;
}
QuranIndex.mount=()=>{document.getElementById('quran-search').addEventListener('submit',e=>{e.preventDefault();const q=new FormData(e.target).get('q').trim();location.hash='#/quran'+(q?'?q='+encodeURIComponent(q):'')})};

export function SurahPage(ctx){
  const s=surahByNumber(ctx.params.id);
  if(!s)return`<section class="section container"><div class="error-state"><h1>سورة غير موجودة</h1><a class="btn btn-primary" href="#/quran">فهرس السور</a></div></section>`;
  return`<section class="section container">${breadcrumb([{label:'الرئيسية',href:'#/'},{label:'القرآن الكريم',href:'#/quran'},{label:'سورة '+s.name}])}
  <div class="quran-hero heritage-pattern">${imgTag('cat-quran','hero-bg-img',{w:1600,h:700,decorative:true})}<p class="eyebrow">السورة ${s.n} — ${s.type} — ${s.ayahs} آية</p><h1>سورة ${esc(s.name)}</h1></div>
  <div id="quran-reader" aria-busy="true"><div class="skeleton" style="min-height:320px"></div><p class="meta mt-6">جارٍ تحميل نص السورة…</p></div>
  <nav class="quran-pager mt-8" aria-label="التنقل بين السور">
  ${s.n>1?`<a class="btn btn-outline" href="#/quran/${s.n-1}">السورة السابقة: ${esc(surahByNumber(s.n-1).name)}</a>`:'<span></span>'}
  <a class="btn btn-ghost" href="#/quran">الفهرس</a>
  ${s.n<114?`<a class="btn btn-outline" href="#/quran/${s.n+1}">السورة التالية: ${esc(surahByNumber(s.n+1).name)}</a>`:'<span></span>'}</nav></section>`;
}
SurahPage.mount=async ctx=>{
  const s=surahByNumber(ctx.params.id);if(!s)return;
  const root=document.getElementById('quran-reader');if(!root)return;
  const startAyah=Math.min(Math.max(1,Number(ctx.query.get('ayah'))||1),s.ayahs);
  let data=get('text.'+s.n,null);
  if(!data){
    try{
      const r=await fetch('https://api.alquran.cloud/v1/surah/'+s.n);
      if(!r.ok)throw new Error('HTTP '+r.status);
      const j=await r.json();data=j.data.ayahs.map(a=>({n:a.numberInSurah,text:a.text.trim()}));
      set('text.'+s.n,data);
    }catch(err){
      root.removeAttribute('aria-busy');
      root.innerHTML=`<div class="error-state">${icon('help',36)}<h2>تعذّر تحميل نص السورة</h2>
      <p>يبدو أن الاتصال غير متاح الآن. النص يُحفظ على جهازك بعد أول تحميل، فتستطيع القراءة دون اتصال بعدها.</p>
      <button class="btn btn-primary" id="quran-retry">${icon('restart',16)} إعادة المحاولة</button>
      <a class="btn btn-ghost" href="#/quran">عودة للفهرس</a></div>`;
      document.getElementById('quran-retry').onclick=()=>ctx.rerender();
      return;
    }
  }
  root.removeAttribute('aria-busy');
  // Basmala: API prefixes it to first ayah except Al-Fatiha (it IS ayah 1) and At-Tawba (none).
  const BASMALA='بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِیمِ';
  const ayahs=data.map(a=>{
    let text=a.text;
    if(a.n===1&&s.n!==1&&s.n!==9&&text.startsWith(BASMALA))text=text.slice(BASMALA.length).trim();
    return{n:a.n,text};
  });
  let reciter=RECITERS.find(r=>r.id===get('reciter','minshawi'))||RECITERS[0];
  let speed=get('speed',1),fontSize=get('fontSize',1.85),autoScroll=get('autoScroll',true);
  let current=startAyah,playing=false;
  const khatmah=get('khatmah',{read:[],listened:[]});
  const audio=new Audio();audio.preload='auto';
  root.innerHTML=`
  <div class="card quran-player" aria-label="مشغّل التلاوة">
    <div class="quran-player-row">
      <button class="btn btn-primary" id="qp-play" aria-label="تشغيل أو إيقاف التلاوة">${icon('play',18)} <span>استمع</span></button>
      <button class="icon-btn" id="qp-prev" aria-label="الآية السابقة">${icon('chevron',18)}</button>
      <span class="meta" id="qp-status">الآية ${current} من ${s.ayahs}</span>
      <button class="icon-btn qp-next" id="qp-next" aria-label="الآية التالية">${icon('chevron',18)}</button>
      <label class="meta">القارئ <select class="select" id="qp-reciter" aria-label="اختيار القارئ">
        ${RECITERS.map(r=>`<option value="${r.id}" ${r.id===reciter.id?'selected':''}>${esc(r.name)}</option>`).join('')}</select></label>
      <label class="meta">السرعة <select class="select" id="qp-speed" aria-label="سرعة التشغيل">
        ${[0.75,1,1.25,1.5].map(v=>`<option value="${v}" ${v===speed?'selected':''}>${v}×</option>`).join('')}</select></label>
      <label class="meta"><input type="checkbox" id="qp-scroll" ${autoScroll?'checked':''}> تمرير تلقائي</label>
    </div>
    <div class="progress" role="progressbar" aria-label="تقدّم التلاوة"><div class="progress-bar" id="qp-bar" style="transform:scaleX(0)"></div></div>
    <p class="meta" id="qp-mode"></p>
  </div>
  <div class="quran-tools">
    <span class="meta">حجم الخط</span>
    <button class="btn btn-outline btn-sm" id="qf-minus" aria-label="تصغير الخط">A−</button>
    <button class="btn btn-outline btn-sm" id="qf-plus" aria-label="تكبير الخط">A+</button>
    <button class="btn btn-outline btn-sm" id="q-bookmark">${icon('bookmark',15)} احفظ موضعي هنا</button>
    <button class="btn btn-outline btn-sm" id="q-read">${icon('check',15)} ${khatmah.read.includes(s.n)?'قُرئت — إلغاء':'أتممت قراءتها'}</button>
  </div>
  ${s.n!==9?`<p class="quran-text quran-basmala" dir="rtl">${BASMALA}</p>`:''}
  <div class="quran-text quran-body" dir="rtl" id="quran-body" style="font-size:${fontSize}rem">
  ${ayahs.map(a=>`<span class="ayah" id="ayah-${a.n}" data-ayah="${a.n}" tabindex="0" role="button" aria-label="الآية ${a.n} — اضغط للاستماع منها">${esc(a.text)} <span class="ayah-end">﴿${a.n}﴾</span></span>`).join(' ')}
  </div>`;
  const $=id=>document.getElementById(id);
  const status=$('qp-status'),bar=$('qp-bar'),playBtn=$('qp-play'),modeNote=$('qp-mode');
  const modeText=()=>reciter.mode==='ayah'
    ?'تلاوة آيةً آية مع تمييز الآية الجارية. اضغط أي آية للاستماع منها.'
    :'تلاوة السورة كاملة في ملف واحد لهذا القارئ (التمييز آيةً آية متاح مع المنشاوي والحصري ومحمد أيوب).';
  modeNote.textContent=modeText();
  function highlight(scroll=true){
    root.querySelectorAll('.ayah.current').forEach(e=>e.classList.remove('current'));
    const el=$('ayah-'+current);if(el){el.classList.add('current');if(scroll&&autoScroll)el.scrollIntoView({behavior:'smooth',block:'center'})}
    status.textContent=`الآية ${current} من ${s.ayahs} — ${reciter.name}`;
    if(reciter.mode==='ayah')bar.style.transform='scaleX('+(current/s.ayahs)+')';
  }
  function savePos(){set('last',{surah:s.n,ayah:current});set('listenPos',{surah:s.n,ayah:current,reciter:reciter.id,time:audio.currentTime||0})}
  function loadAyah(ayah,autoplay=true){
    current=Math.min(Math.max(1,ayah),s.ayahs);
    audio.src=reciterUrl(reciter,s.n,current);audio.playbackRate=speed;
    highlight();savePos();
    if(autoplay)audio.play().catch(()=>toast('تعذّر بدء الصوت، تحقق من الاتصال','error'));
  }
  function markListened(){
    const k=get('khatmah',{read:[],listened:[]});
    if(!k.listened.includes(s.n)){k.listened.push(s.n);set('khatmah',k);toast('أتممت سماع سورة '+s.name+' — أُضيفت لختمتك')}
  }
  audio.addEventListener('play',()=>{playing=true;playBtn.innerHTML=icon('pause',18)+' <span>إيقاف مؤقت</span>'});
  audio.addEventListener('pause',()=>{playing=false;playBtn.innerHTML=icon('play',18)+' <span>استمع</span>';savePos()});
  audio.addEventListener('timeupdate',()=>{
    if(reciter.mode==='surah'&&audio.duration)bar.style.transform='scaleX('+(audio.currentTime/audio.duration)+')';
  });
  audio.addEventListener('ended',()=>{
    if(reciter.mode==='ayah'&&current<s.ayahs){loadAyah(current+1);return}
    playing=false;playBtn.innerHTML=icon('play',18)+' <span>استمع</span>';bar.style.transform='scaleX(1)';markListened();savePos();
  });
  audio.addEventListener('error',()=>{if(audio.src)toast('تعذّر تحميل التلاوة، جرّب قارئًا آخر أو تحقق من الاتصال','error')});
  playBtn.onclick=()=>{
    if(playing){audio.pause();return}
    if(!audio.src||audio.ended){loadAyah(current);return}
    audio.playbackRate=speed;audio.play().catch(()=>toast('تعذّر بدء الصوت','error'));
  };
  $('qp-next').onclick=()=>{if(reciter.mode==='ayah')loadAyah(current+1,playing||true);else toast('هذا القارئ بملف سورة كاملة — استخدم شريط التقدّم أو قارئًا آيةً آية')};
  $('qp-prev').onclick=()=>{if(reciter.mode==='ayah')loadAyah(current-1,true);else{audio.currentTime=0}};
  $('qp-reciter').onchange=e=>{
    reciter=RECITERS.find(r=>r.id===e.target.value)||RECITERS[0];set('reciter',reciter.id);
    modeNote.textContent=modeText();const was=playing;audio.pause();
    if(was||audio.src)loadAyah(current,was);else highlight(false);
    toast('القارئ: '+reciter.name);
  };
  $('qp-speed').onchange=e=>{speed=Number(e.target.value);set('speed',speed);audio.playbackRate=speed};
  $('qp-scroll').onchange=e=>{autoScroll=e.target.checked;set('autoScroll',autoScroll)};
  root.querySelectorAll('.ayah').forEach(el=>{
    const go=()=>{const n=Number(el.dataset.ayah);if(reciter.mode==='ayah')loadAyah(n);else{current=n;highlight(false);savePos();toast('حُفظ موضعك عند الآية '+n)}};
    el.addEventListener('click',go);
    el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
  });
  $('qf-plus').onclick=()=>{fontSize=Math.min(2.6,+(fontSize+0.15).toFixed(2));set('fontSize',fontSize);$('quran-body').style.fontSize=fontSize+'rem'};
  $('qf-minus').onclick=()=>{fontSize=Math.max(1.1,+(fontSize-0.15).toFixed(2));set('fontSize',fontSize);$('quran-body').style.fontSize=fontSize+'rem'};
  $('q-bookmark').onclick=()=>{savePos();toast('حُفظ موضعك: سورة '+s.name+'، الآية '+current)};
  $('q-read').onclick=e=>{
    const k=get('khatmah',{read:[],listened:[]});
    if(k.read.includes(s.n)){k.read=k.read.filter(x=>x!==s.n);e.currentTarget.innerHTML=icon('check',15)+' أتممت قراءتها'}
    else{k.read.push(s.n);e.currentTarget.innerHTML=icon('check',15)+' قُرئت — إلغاء';toast('أُضيفت سورة '+s.name+' لختمتك')}
    set('khatmah',k);
  };
  // Resume: if returning to same surah, restore ayah (position saved on pause/ayah change).
  const pos=get('listenPos',null);
  if(pos&&pos.surah===s.n&&!ctx.query.get('ayah'))current=Math.min(Math.max(1,pos.ayah||1),s.ayahs);
  highlight(false);
  if(startAyah>1||current>1)$('ayah-'+current)?.scrollIntoView({block:'center'});
  set('last',{surah:s.n,ayah:current});
};
