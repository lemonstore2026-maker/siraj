import{CITIES,METHODS,PRAYERS,prayerTimes,timesAsDates,fmtTime,qiblaBearing,nextPrayer}from'../services/prayer.js';
import{esc,toast}from'../components/ui.js';
import{icon}from'../components/icons.js';
import{imgTag}from'../components/images.js';
const KEY='siraj.prayer';
export function prayerSettings(){try{return{city:'الزقازيق',lat:30.5877,lng:31.5020,method:'egyptian',asrFactor:1,notify:false,remind:10,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return{city:'الزقازيق',lat:30.5877,lng:31.5020,method:'egyptian',asrFactor:1,notify:false,remind:10}}}
const save=s=>localStorage.setItem(KEY,JSON.stringify(s));
const hijri=d=>{try{return new Intl.DateTimeFormat('ar-EG-u-ca-islamic',{day:'numeric',month:'long',year:'numeric'}).format(d)}catch{return''}};
const greg=d=>new Intl.DateTimeFormat('ar-EG',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(d);
function chime(){try{const ctx=new(window.AudioContext||window.webkitAudioContext)();
 [523.25,659.25,783.99].forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();
 o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,ctx.currentTime+i*.35);
 g.gain.exponentialRampToValueAtTime(.18,ctx.currentTime+i*.35+.06);
 g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+i*.35+1.1);
 o.connect(g).connect(ctx.destination);o.start(ctx.currentTime+i*.35);o.stop(ctx.currentTime+i*.35+1.2)})}catch{}}
export function Prayer(){const s=prayerSettings();const now=new Date();
 const times=prayerTimes(now,s),dates=timesAsDates(now,times),next=nextPrayer(now,s);
 const qibla=qiblaBearing(s.lat,s.lng);
 const dayStart=dates.sunrise,dayEnd=dates.maghrib;
 const prog=Math.max(0,Math.min(1,(now-dayStart)/(dayEnd-dayStart)));
 const ang=Math.PI*(1-prog),sx=200+160*Math.cos(ang),sy=170-140*Math.sin(ang);
 const monthRows=[];const y=now.getFullYear(),mo=now.getMonth();
 for(let d=1;d<=new Date(y,mo+1,0).getDate();d++){const dt=new Date(y,mo,d),t=prayerTimes(dt,s);
  monthRows.push(`<tr class="${d===now.getDate()?'today-row':''}"><td>${d}</td>${PRAYERS.map(([k])=>`<td>${fmtTime(t[k])}</td>`).join('')}</tr>`)}
 return`<section class="section container prayer-page">
 <div class="prayer-hero">${imgTag('prayer-dawn','hero-bg-img',{w:1600,h:900,decorative:true})}
  <p class="eyebrow" style="color:#E6D3A8">${icon('sun',16)} سِراج لمواقيت الصلاة</p>
  <h1>مواقيت الصلاة — ${esc(s.city)}</h1>
  <p class="prayer-dates">${greg(now)}<br><span>${hijri(now)}</span></p>
  <div class="next-prayer"><span>الصلاة القادمة</span><strong id="next-name">${next.name}</strong>
  <span id="next-at">${fmtTime(next.at.getHours()+next.at.getMinutes()/60)}</span>
  <div class="countdown" id="countdown" aria-live="off">--:--:--</div>
  <span class="meta" style="color:#DDE9DC">متبقٍّ على الأذان</span></div>
  <svg class="sun-arc" viewBox="0 0 400 190" aria-hidden="true">
   <path d="M40 170 A160 140 0 0 1 360 170" fill="none" stroke="rgba(230,211,168,.45)" stroke-width="2" stroke-dasharray="5 6"/>
   <line x1="20" y1="170" x2="380" y2="170" stroke="rgba(247,243,233,.35)"/>
   <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="13" fill="#E6D3A8"/><circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="20" fill="none" stroke="#C6A15B" opacity=".6"/>
   <text x="40" y="188" fill="#DDE9DC" font-size="12" text-anchor="middle">الشروق ${fmtTime(times.sunrise)}</text>
   <text x="360" y="188" fill="#DDE9DC" font-size="12" text-anchor="middle">المغرب ${fmtTime(times.maghrib)}</text></svg>
 </div>
 <div class="grid grid-3 prayer-cards">${PRAYERS.map(([k,name])=>`
  <div class="card prayer-card ${next.key===k&&dates[k]>now?'is-next':''} ${dates[k]<=now?'is-past':''}">
   <span>${name}</span><strong>${fmtTime(times[k])}</strong>
   ${next.key===k&&dates[k]>now?'<em>القادمة</em>':''}</div>`).join('')}</div>
 <div class="grid grid-2 mt-8">
  <div class="card prayer-settings"><h2>${icon('target',20)} الموقع وطريقة الحساب</h2>
   <div class="field"><label class="label" for="p-city">المدينة</label>
   <select class="input" id="p-city">${CITIES.map(c=>`<option ${c.name===s.city?'selected':''}>${c.name}</option>`).join('')}<option value="custom" ${s.city==='موقع مخصص'||s.city==='موقعي الحالي'?'selected':''}>${esc(s.city==='موقعي الحالي'?'موقعي الحالي':'موقع مخصص')}</option></select></div>
   <p><button class="btn btn-primary btn-sm" id="p-geo">${icon('route',16)} استخدم موقعي الحالي</button></p>
   <div class="grid grid-2"><div class="field"><label class="label" for="p-lat">خط العرض</label><input class="input" id="p-lat" type="number" step="0.0001" value="${s.lat}"></div>
   <div class="field"><label class="label" for="p-lng">خط الطول</label><input class="input" id="p-lng" type="number" step="0.0001" value="${s.lng}"></div></div>
   <div class="field"><label class="label" for="p-method">طريقة الحساب</label>
   <select class="input" id="p-method">${Object.entries(METHODS).map(([k,m])=>`<option value="${k}" ${s.method===k?'selected':''}>${m.name}</option>`).join('')}</select></div>
   <div class="field"><label class="label" for="p-asr">مذهب العصر</label>
   <select class="input" id="p-asr"><option value="1" ${s.asrFactor===1?'selected':''}>الجمهور (الشافعي)</option><option value="2" ${s.asrFactor===2?'selected':''}>الحنفي</option></select></div>
   <div class="field"><label class="label"><input type="checkbox" id="p-notify" ${s.notify?'checked':''}> تنبيه الأذان (إشعار المتصفح + نغمة هادئة)</label></div>
   <div class="field"><label class="label" for="p-remind">تذكير قبل الأذان</label>
   <select class="input" id="p-remind">${[0,5,10,15,30].map(n=>`<option value="${n}" ${s.remind===n?'selected':''}>${n===0?'عند الأذان فقط':n+' دقائق'}</option>`).join('')}</select></div>
   <p class="text-muted">التنبيه يعمل ما دامت الصفحة مفتوحة. الحساب فلكي داخل متصفحك بلا أي خادم، وقد يختلف دقيقة أو دقيقتين عن تقويم جهتك الرسمية.</p>
  </div>
  <div class="card qibla-card"><h2>${icon('compass',20)} اتجاه القبلة</h2>
   <svg class="qibla-dial" viewBox="0 0 220 220" role="img" aria-label="اتجاه القبلة ${qibla.toFixed(0)} درجة">
    <circle cx="110" cy="110" r="100" fill="none" stroke="var(--color-border-strong)" stroke-width="2"/>
    ${[0,45,90,135,180,225,270,315].map(a=>`<line x1="110" y1="14" x2="110" y2="${a%90?'24':'30'}" stroke="var(--color-muted)" transform="rotate(${a} 110 110)"/>`).join('')}
    <text x="110" y="34" text-anchor="middle" font-weight="700">ش</text>
    <g id="qibla-needle" transform="rotate(${qibla.toFixed(1)} 110 110)">
     <polygon points="110,26 122,110 98,110" fill="#176B50"/><polygon points="110,194 120,110 100,110" fill="#C6A15B"/></g>
    <circle cx="110" cy="110" r="8" fill="#124C3D"/></svg>
   <p><strong>${qibla.toFixed(1)}°</strong> من الشمال — نحو مكة المكرمة</p>
   <p><button class="btn btn-outline btn-sm" id="p-compass">فعّل بوصلة الجهاز</button></p>
   <p class="text-muted" id="p-compass-note">السهم ثابت على اتجاه القبلة من موقعك. بوصلة الجهاز (إن توفرت) تدير القرص مع اتجاه هاتفك.</p>
  </div>
 </div>
 <div class="card mt-8 prayer-month"><h2>جدول الشهر — ${new Intl.DateTimeFormat('ar-EG',{month:'long',year:'numeric'}).format(now)}</h2>
  <div class="table-wrap"><table class="prayer-table"><thead><tr><th>اليوم</th>${PRAYERS.map(([,n])=>`<th>${n}</th>`).join('')}</tr></thead>
  <tbody>${monthRows.join('')}</tbody></table></div></div>
</section>`}
Prayer.mount=ctx=>{
 const rerender=()=>ctx.rerender();
 const upd=patch=>{save({...prayerSettings(),...patch});rerender()};
 document.getElementById('p-city').onchange=e=>{const c=CITIES.find(x=>x.name===e.target.value);
  if(c)upd({city:c.name,lat:c.lat,lng:c.lng})};
 document.getElementById('p-geo').onclick=()=>{if(!navigator.geolocation)return toast('المتصفح لا يدعم تحديد الموقع');
  navigator.geolocation.getCurrentPosition(p=>{upd({city:'موقعي الحالي',lat:+p.coords.latitude.toFixed(4),lng:+p.coords.longitude.toFixed(4)});toast('تم تحديث الموقع')},
   ()=>toast('تعذر الحصول على الموقع — تحقق من الإذن'))};
 const coord=()=>{const lat=parseFloat(document.getElementById('p-lat').value),lng=parseFloat(document.getElementById('p-lng').value);
  if(isFinite(lat)&&isFinite(lng))upd({city:'موقع مخصص',lat,lng})};
 document.getElementById('p-lat').onchange=coord;document.getElementById('p-lng').onchange=coord;
 document.getElementById('p-method').onchange=e=>upd({method:e.target.value});
 document.getElementById('p-asr').onchange=e=>upd({asrFactor:+e.target.value});
 document.getElementById('p-remind').onchange=e=>upd({remind:+e.target.value});
 document.getElementById('p-notify').onchange=async e=>{const on=e.target.checked;
  if(on&&'Notification'in window&&Notification.permission==='default')await Notification.requestPermission();
  save({...prayerSettings(),notify:on});toast(on?'تنبيه الأذان مفعّل ما دامت الصفحة مفتوحة':'أوقفنا التنبيه')};
 document.getElementById('p-compass').onclick=async()=>{
  const note=document.getElementById('p-compass-note');
  try{if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission)
    await DeviceOrientationEvent.requestPermission()}catch{}
  const dial=document.querySelector('.qibla-dial');let got=false;
  const handler=e=>{const heading=e.webkitCompassHeading??(e.alpha!=null?360-e.alpha:null);
   if(heading==null)return;got=true;dial.style.transform=`rotate(${-heading}deg)`};
  window.addEventListener('deviceorientationabsolute',handler);
  window.addEventListener('deviceorientation',handler);
  setTimeout(()=>{if(!got)note.textContent='بوصلة الجهاز غير متاحة هنا — السهم يعرض اتجاه القبلة من الشمال.'},1500)};
 const fired=new Set();
 const tick=()=>{const el=document.getElementById('countdown');if(!el)return clearInterval(timer);
  const s=prayerSettings(),now=new Date(),next=nextPrayer(now,s);
  let diff=Math.max(0,next.at-now);const h=Math.floor(diff/36e5),m=Math.floor(diff%36e5/6e4),sec=Math.floor(diff%6e4/1e3);
  el.textContent=`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
  const nm=document.getElementById('next-name');if(nm&&nm.textContent!==next.name)rerender();
  if(s.notify){const mins=diff/6e4;
   for(const[when,label]of[[s.remind,'remind'],[0,'adhan']]){
    const key=next.key+next.at.toDateString()+label;
    if(when===0&&diff<1500&&!fired.has(key)){fired.add(key);chime();
     if('Notification'in window&&Notification.permission==='granted')new Notification('حان وقت صلاة '+next.name,{body:'سِراج لمواقيت الصلاة — '+s.city});
     toast('حان وقت صلاة '+next.name)}
    else if(when>0&&mins<=when&&mins>when-0.05&&!fired.has(key)){fired.add(key);chime();
     if('Notification'in window&&Notification.permission==='granted')new Notification('بعد '+when+' دقائق: صلاة '+next.name,{body:'سِراج لمواقيت الصلاة — '+s.city})}}}};
 const timer=setInterval(tick,1000);tick()};
