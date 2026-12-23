import{CITIES,METHODS,PRAYERS,prayerTimes,fmtTime,qiblaBearing,nextPrayer,methodForCountry,resolveMethod,zonedParts,zonedToInstant}from'../services/prayer.js';
import{esc,toast}from'../components/ui.js';
import{icon}from'../components/icons.js';
import{imgTag}from'../components/images.js';
const KEY='siraj.prayer';
// v30 worldwide: any city/village via Open-Meteo geocoding, map coordinate
// picker, chosen-place timezone + auto method by country.
const DEFAULT_PLACE={city:'الزقازيق',admin:'الشرقية',country:'مصر',countryCode:'EG',lat:30.5877,lng:31.5020,timezone:'Africa/Cairo',method:'auto',asrFactor:1,notify:false,remind:10};
export function prayerSettings(){try{const s={...DEFAULT_PLACE,...JSON.parse(localStorage.getItem(KEY)||'{}')};
 if(!s.timezone)s.timezone='Africa/Cairo';if(!s.countryCode)s.countryCode='EG';return s}
 catch{return{...DEFAULT_PLACE}}}
export const placeLabel=s=>[s.city,s.admin,s.country].filter(Boolean).join('، ');
const estTimezone=lng=>{const h=Math.round(lng/15);return h===0?'UTC':'Etc/GMT'+(h>0?'-':'+')+Math.abs(h)};
// Schematic equirectangular world picker: click -> lat/lng (coordinate
// picker, honestly not a detailed map; search gives exact place+timezone).
const worldPicker=s=>{const x=((s.lng+180)/360*720).toFixed(1),y=((90-s.lat)/180*360).toFixed(1);
 const land='M58 92 L120 52 L205 44 L252 78 L238 118 L196 128 L178 168 L196 232 L168 292 L140 262 L128 196 L96 150 L60 128 Z M318 66 L392 48 L470 40 L560 58 L640 44 L692 84 L660 128 L596 118 L560 158 L520 138 L486 176 L452 150 L420 196 L392 158 L352 168 L330 118 Z M352 176 L420 182 L448 226 L420 292 L384 268 L356 222 Z M560 196 L636 188 L668 232 L612 262 L566 238 Z';
 return`<div class="world-picker-wrap"><svg class="world-picker" id="p-world" viewBox="0 0 720 360" role="button" tabindex="0" aria-label="خريطة عالم تخطيطية: اضغط أي نقطة لاختيار إحداثياتها">
 <rect width="720" height="360" class="wp-sea"/><path d="${land}" class="wp-land"/>
 ${[-60,-30,0,30,60].map(lat=>`<line x1="0" x2="720" y1="${(90-lat)*2}" y2="${(90-lat)*2}" class="wp-grid"/>`).join('')}
 ${[-120,-60,0,60,120].map(lng=>`<line y1="0" y2="360" x1="${(lng+180)*2}" x2="${(lng+180)*2}" class="wp-grid"/>`).join('')}
 <circle cx="${x}" cy="${y}" r="9" class="wp-pin"/><circle cx="${x}" cy="${y}" r="3.5" class="wp-pin-core"/>
 <text x="${x}" y="${Math.max(16,y-16)}" text-anchor="middle" class="wp-label">${esc(s.city)}</text></svg>
 <p class="meta">اضغط أي نقطة على الخريطة لاختيار إحداثياتها — خريطة تخطيطية لاختيار الموقع، والمنطقة الزمنية عندها تقديرية من خط الطول. للقرية أو المدينة بالاسم والمنطقة الزمنية الدقيقة استخدم البحث أعلاه.</p></div>`};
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
 const z=zonedParts(now,s.timezone);
 const times=prayerTimes(now,s),next=nextPrayer(now,s);
 const dates={};for(const k in times)dates[k]=zonedToInstant(z.y,z.m,z.d,times[k],s.timezone);
 const resolved=resolveMethod(s.method,s.countryCode);
 const qibla=qiblaBearing(s.lat,s.lng);
 const dayStart=dates.sunrise,dayEnd=dates.maghrib;
 const prog=Math.max(0,Math.min(1,(now-dayStart)/(dayEnd-dayStart)));
 const ang=Math.PI*(1-prog),sx=200+160*Math.cos(ang),sy=170-140*Math.sin(ang);
 const monthRows=[];const y=z.y,mo=z.m;
 for(let d=1;d<=new Date(Date.UTC(y,mo,0)).getUTCDate();d++){const dt=zonedToInstant(y,mo,d,12,s.timezone),t=prayerTimes(dt,s);
  monthRows.push(`<tr class="${d===z.d?'today-row':''}"><td>${d}</td>${PRAYERS.map(([k])=>`<td>${fmtTime(t[k])}</td>`).join('')}</tr>`)}
 return`<section class="section container prayer-page">
 <div class="prayer-hero">${imgTag('prayer-dawn','hero-bg-img',{w:1600,h:900,decorative:true})}
  <p class="eyebrow" style="color:#E6D3A8">${icon('sun',16)} سِراج لمواقيت الصلاة</p>
  <h1>مواقيت الصلاة — ${esc(placeLabel(s))}</h1>
  <p class="prayer-dates">${new Intl.DateTimeFormat('ar-EG',{timeZone:s.timezone,weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(now)}<br><span>${hijri(now)}</span><br><span class="meta" style="color:#DDE9DC">${esc(s.timezone)} — بتوقيت المكان المختار</span></p>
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
  <div class="card prayer-settings"><h2>${icon('target',20)} الموقع وطريقة الحساب — للعالم كله</h2>
   <div class="field"><label class="label" for="p-search">ابحث عن أي مدينة أو قرية في العالم</label>
   <input class="input" id="p-search" type="search" autocomplete="off" placeholder="مثال: صبيح، لندن، كوالالمبور، قرية صغيرة…" aria-describedby="p-search-note">
   <div id="p-results" class="place-results" role="listbox" aria-label="نتائج البحث عن مكان"></div>
   <p class="meta" id="p-search-note">البحث بالاسم يحتاج اتصالًا بالإنترنت؛ أما حساب المواقيت نفسه فيعمل داخل متصفحك دون خادم، ومكانك المحفوظ يعمل دون اتصال.</p></div>
   <div class="field"><label class="label" for="p-city">مدن مصرية سريعة</label>
   <select class="select" id="p-city"><option value="">اختر مدينة سريعة…</option>${CITIES.map(c=>`<option ${c.name===s.city&&s.countryCode==='EG'?'selected':''}>${c.name}</option>`).join('')}</select></div>
   <p><button class="btn btn-primary btn-sm" id="p-geo">${icon('route',16)} استخدم موقعي الحالي</button></p>
   ${worldPicker(s)}
   <div class="grid grid-2"><div class="field"><label class="label" for="p-lat">خط العرض</label><input class="input" id="p-lat" type="number" step="0.0001" min="-90" max="90" value="${s.lat}"></div>
   <div class="field"><label class="label" for="p-lng">خط الطول</label><input class="input" id="p-lng" type="number" step="0.0001" min="-180" max="180" value="${s.lng}"></div></div>
   <div class="field"><label class="label" for="p-method">طريقة الحساب</label>
   <select class="select" id="p-method"><option value="auto" ${s.method==='auto'?'selected':''}>تلقائي حسب الدولة (${METHODS[resolved].name})</option>${Object.entries(METHODS).map(([k,m])=>`<option value="${k}" ${s.method===k?'selected':''}>${m.name}</option>`).join('')}</select></div>
   <div class="field"><label class="label" for="p-asr">مذهب العصر</label>
   <select class="select" id="p-asr"><option value="1" ${s.asrFactor===1?'selected':''}>الجمهور (الشافعي)</option><option value="2" ${s.asrFactor===2?'selected':''}>الحنفي</option></select></div>
   <div class="field"><label class="label"><input type="checkbox" id="p-notify" ${s.notify?'checked':''}> تنبيه الأذان (إشعار المتصفح + نغمة هادئة)</label></div>
   <div class="field"><label class="label" for="p-remind">تذكير قبل الأذان</label>
   <select class="select" id="p-remind">${[0,5,10,15,30].map(n=>`<option value="${n}" ${s.remind===n?'selected':''}>${n===0?'عند الأذان فقط':n+' دقائق'}</option>`).join('')}</select></div>
   <p class="text-muted">التنبيه يعمل ما دامت الصفحة مفتوحة. الحساب فلكي داخل متصفحك، وقد يختلف دقيقة أو دقيقتين عن تقويم جهتك الرسمية. عند خطوط العرض العالية تُقدَّر الفجر والعشاء بنسبة من الليل عند غياب الشفق الفلكي.</p>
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
 <div class="card mt-8 prayer-month"><h2>جدول الشهر — ${new Intl.DateTimeFormat('ar-EG',{timeZone:s.timezone,month:'long',year:'numeric'}).format(now)} — ${esc(placeLabel(s))}</h2>
  <div class="table-wrap"><table class="prayer-table"><thead><tr><th>اليوم</th>${PRAYERS.map(([,n])=>`<th>${n}</th>`).join('')}</tr></thead>
  <tbody>${monthRows.join('')}</tbody></table></div></div>
</section>`}
Prayer.mount=ctx=>{
 const rerender=()=>ctx.rerender();
 const upd=patch=>{save({...prayerSettings(),...patch});rerender()};
 document.getElementById('p-city').onchange=e=>{const c=CITIES.find(x=>x.name===e.target.value);
  if(c)upd({city:c.name,admin:'',country:'مصر',countryCode:'EG',lat:c.lat,lng:c.lng,timezone:'Africa/Cairo'})};
 // Worldwide place search (Open-Meteo geocoding): any city or village.
 const searchEl=document.getElementById('p-search'),resultsEl=document.getElementById('p-results');
 let searchTimer=0,searchSeq=0;
 searchEl.addEventListener('input',()=>{clearTimeout(searchTimer);const q=searchEl.value.trim();const seq=++searchSeq;
  if(q.length<2){resultsEl.innerHTML='';return}
  resultsEl.innerHTML='<p class="meta">جارٍ البحث…</p>';
  searchTimer=setTimeout(async()=>{try{
   const res=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=10&language=ar&format=json&name='+encodeURIComponent(q));
   if(!res.ok)throw new Error('geocoding '+res.status);
   const data=await res.json();if(seq!==searchSeq)return;
   const rows=data.results||[];
   resultsEl.innerHTML=rows.length?rows.map((r,i)=>`<button type="button" class="place-result" role="option" data-i="${i}"><strong>${esc(r.name)}</strong><span>${esc([r.admin1,r.country].filter(Boolean).join(' · '))}${r.timezone?' · '+esc(r.timezone):''}</span></button>`).join('')
    :'<p class="meta">لا نتائج — جرّب اسمًا آخر أو اضغط على الخريطة.</p>';
   resultsEl.querySelectorAll('.place-result').forEach(btn=>btn.onclick=()=>{const r=rows[+btn.dataset.i];
    upd({city:r.name,admin:r.admin1||'',country:r.country||'',countryCode:r.country_code||'',
     lat:+r.latitude.toFixed(4),lng:+r.longitude.toFixed(4),timezone:r.timezone||estTimezone(r.longitude)});
    toast('تم اختيار '+r.name+(r.country?' — '+r.country:''))});
  }catch{if(seq===searchSeq)resultsEl.innerHTML='<p class="meta">تعذر البحث — تحقق من الاتصال، أو اختر من الخريطة والمدن السريعة.</p>'}},350)});
 const world=document.getElementById('p-world');
 const pickFromEvent=e=>{const r=world.getBoundingClientRect();
  const lng=+(((e.clientX-r.left)/r.width)*360-180).toFixed(4);
  const lat=+(90-((e.clientY-r.top)/r.height)*180).toFixed(4);
  upd({city:'نقطة على الخريطة',admin:'',country:'',countryCode:'',lat,lng,timezone:estTimezone(lng)});
  toast('تم اختيار الإحداثيات '+lat+'، '+lng)};
 world.addEventListener('click',pickFromEvent);
 world.addEventListener('keydown',e=>{const s=prayerSettings();const step=e.shiftKey?5:1;let{lat,lng}=s;
  if(e.key==='ArrowUp')lat=Math.min(90,lat+step);else if(e.key==='ArrowDown')lat=Math.max(-90,lat-step);
  else if(e.key==='ArrowLeft')lng=Math.min(180,lng+step);else if(e.key==='ArrowRight')lng=Math.max(-180,lng-step);
  else return;e.preventDefault();
  upd({city:'نقطة على الخريطة',admin:'',country:'',countryCode:'',lat:+lat.toFixed(4),lng:+lng.toFixed(4),timezone:estTimezone(lng)})});
 document.getElementById('p-geo').onclick=()=>{if(!navigator.geolocation)return toast('المتصفح لا يدعم تحديد الموقع');
  navigator.geolocation.getCurrentPosition(p=>{upd({city:'موقعي الحالي',admin:'',country:'',countryCode:'',
   lat:+p.coords.latitude.toFixed(4),lng:+p.coords.longitude.toFixed(4),
   timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||estTimezone(p.coords.longitude)});toast('تم تحديث الموقع')},
   ()=>toast('تعذر الحصول على الموقع — تحقق من الإذن'))};
 const coord=()=>{const lat=parseFloat(document.getElementById('p-lat').value),lng=parseFloat(document.getElementById('p-lng').value);
  if(isFinite(lat)&&isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180)
   upd({city:'موقع مخصص',admin:'',country:'',countryCode:'',lat,lng,timezone:estTimezone(lng)})};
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
