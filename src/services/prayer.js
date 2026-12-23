// SIRAJ prayer times — in-browser solar calculation (PrayTimes-style), no API dependency.
const D=Math.PI/180, R=180/Math.PI;
const sin=d=>Math.sin(d*D), cos=d=>Math.cos(d*D), tan=d=>Math.tan(d*D);
const asin=x=>Math.asin(x)*R, acos=x=>Math.acos(Math.max(-1,Math.min(1,x)))*R, atan=x=>Math.atan(x)*R, atan2=(y,x)=>Math.atan2(y,x)*R;
const fix=a=>((a%360)+360)%360, fixH=h=>((h%24)+24)%24;
export const METHODS={
 egyptian:{name:'الهيئة المصرية العامة للمساحة',fajr:19.5,isha:17.5},
 makkah:{name:'أم القرى — مكة المكرمة',fajr:18.5,ishaMinutes:90},
 mwl:{name:'رابطة العالم الإسلامي',fajr:18,isha:17},
 isna:{name:'أمريكا الشمالية ISNA',fajr:15,isha:15},
 diyanet:{name:'الشؤون الدينية التركية',fajr:18,isha:17}};
export const CITIES=[
 ['القاهرة',30.0444,31.2357],['الزقازيق',30.5877,31.5020],['الإسكندرية',31.2001,29.9187],
 ['المنصورة',31.0409,31.3785],['طنطا',30.7865,31.0004],['أسيوط',27.1809,31.1837],
 ['الأقصر',25.6872,32.6396],['أسوان',24.0889,32.8998],['بورسعيد',31.2653,32.3019],
 ['الإسماعيلية',30.5965,32.2715],['بنها',30.4667,31.1833],['شبين الكوم',30.5549,31.0106],
 ['دمنهور',31.0341,30.4682],['سوهاج',26.5570,31.6948],['قنا',26.1642,32.7267],
 ['الفيوم',29.3084,30.8428],['بني سويف',29.0661,31.0994],['المنيا',28.1099,30.7503],
 ['العريش',31.1321,33.7984],['مطروح',31.3543,27.2373]
].map(([name,lat,lng])=>({name,lat,lng}));
// Auto-suggest calculation method by ISO country code (v30 worldwide).
export function methodForCountry(cc=''){cc=String(cc).toUpperCase();
 if(cc==='EG')return'egyptian';if(cc==='SA')return'makkah';
 if(cc==='TR')return'diyanet';if(cc==='US'||cc==='CA')return'isna';
 return'mwl'}
export const resolveMethod=(method,countryCode)=>!method||method==='auto'?methodForCountry(countryCode):method;
// --- Timezone helpers: prayer times must follow the CHOSEN place, not device.
export function zonedParts(date,timeZone){try{
 const f=new Intl.DateTimeFormat('en-US',{timeZone,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'});
 const o={};for(const x of f.formatToParts(date))if(x.type!=='literal')o[x.type]=+x.value;
 return{y:o.year,m:o.month,d:o.day,hour:o.hour%24,minute:o.minute,second:o.second}}
 catch{return{y:date.getFullYear(),m:date.getMonth()+1,d:date.getDate(),hour:date.getHours(),minute:date.getMinutes(),second:date.getSeconds()}}}
export function tzOffsetHours(date,timeZone){if(!timeZone)return-date.getTimezoneOffset()/60;
 const z=zonedParts(date,timeZone);
 const asUTC=Date.UTC(z.y,z.m-1,z.d,z.hour,z.minute,z.second);
 return Math.round((asUTC-date.getTime())/36e5*4)/4}
// Wall-clock time (decimal hours) on a YMD in timeZone -> real instant.
export function zonedToInstant(y,m,d,hours,timeZone){
 const guess=Date.UTC(y,m-1,d,0,0,0)+hours*36e5;
 if(!timeZone)return new Date(y,m-1,d,0,0,0,hours*36e5);
 let inst=guess-tzOffsetHours(new Date(guess),timeZone)*36e5;
 inst=guess-tzOffsetHours(new Date(inst),timeZone)*36e5; // refine across DST edges
 return new Date(inst)}
export const PRAYERS=[['fajr','الفجر'],['sunrise','الشروق'],['dhuhr','الظهر'],['asr','العصر'],['maghrib','المغرب'],['isha','العشاء']];
function julian(y,m,d){if(m<=2){y--;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);
 return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function sunPosition(jd){const Dd=jd-2451545.0;
 const g=fix(357.529+0.98560028*Dd), q=fix(280.459+0.98564736*Dd);
 const L=fix(q+1.915*sin(g)+0.020*sin(2*g)), e=23.439-0.00000036*Dd;
 const RA=fixH(atan2(cos(e)*sin(L),cos(L))/15);
 const decl=asin(sin(e)*sin(L));
 const eqt=q/15-RA; return{decl,eqt:((eqt+12)%24+24)%24-12}}
// date: Date (local). opts: {lat,lng,method,asrFactor(1|2),timeZone(hours, default from date)}
// returns {fajr,sunrise,dhuhr,asr,maghrib,isha} as decimal local hours + Date objects via timesAsDates
export function prayerTimes(date,{lat,lng,method='egyptian',asrFactor=1,timeZone,timezone,countryCode}={}){
 const m=METHODS[resolveMethod(method,countryCode)]||METHODS.mwl;
 const zone=timezone||(typeof timeZone==='string'?timeZone:null);
 const tz=typeof timeZone==='number'?timeZone:tzOffsetHours(date,zone);
 const ymd=zone?zonedParts(date,zone):{y:date.getFullYear(),m:date.getMonth()+1,d:date.getDate()};
 const jd=julian(ymd.y,ymd.m,ymd.d)-lng/(15*24);
 const {decl,eqt}=sunPosition(jd);
 const dhuhr=12-eqt;
 const hourAngle=angle=>{const c=(-sin(angle)-sin(decl)*sin(lat))/(cos(decl)*cos(lat));
   return(c<-1||c>1)?NaN:acos(c)/15};
 const angleTime=(angle,after)=>{const t=hourAngle(angle);return after?dhuhr+t:dhuhr-t};
 const asrAngle=-atan(1/(asrFactor+tan(Math.abs(lat-decl))));
 // High latitudes / polar day-night: portion-of-night estimate, never NaN.
 let sunrise=angleTime(0.833,false),maghrib=angleTime(0.833,true);
 if(Number.isNaN(sunrise)||Number.isNaN(maghrib)){sunrise=dhuhr-3;maghrib=dhuhr+3}
 const night=fixH(sunrise-maghrib);
 let fajr=angleTime(m.fajr,false);
 if(Number.isNaN(fajr))fajr=sunrise-(m.fajr/60)*night;
 let isha=m.ishaMinutes?maghrib+m.ishaMinutes/60:angleTime(m.isha,true);
 if(Number.isNaN(isha))isha=maghrib+((m.isha||18)/60)*night;
 let asr=angleTime(asrAngle,true);if(Number.isNaN(asr))asr=dhuhr+(maghrib-dhuhr)/2;
 const raw={fajr,sunrise,dhuhr,asr,maghrib,isha};
 const adj=tz-lng/15, out={};
 for(const k in raw)out[k]=fixH(raw[k]+adj);
 return out}
export function timesAsDates(date,times){const out={};
 for(const k in times){const d=new Date(date);d.setHours(0,0,0,0);
  d.setMinutes(Math.round(times[k]*60));out[k]=d}return out}
export function fmtTime(h){h=fixH(h);let hh=Math.floor(h),mm=Math.round((h-hh)*60);
 if(mm===60){mm=0;hh=(hh+1)%24}const ap=hh<12?'ص':'م';const h12=hh%12||12;
 return `${h12}:${String(mm).padStart(2,'0')} ${ap}`}
export function qiblaBearing(lat,lng){const kaabaLat=21.4225,kaabaLng=39.8262;
 const dLng=kaabaLng-lng;
 return fix(atan2(sin(dLng),cos(lat)*tan(kaabaLat)-sin(lat)*cos(dLng)))}
export function nextPrayer(now,opts={}){
 const zone=opts.timezone||(typeof opts.timeZone==='string'?opts.timeZone:null);
 if(!zone){const today=timesAsDates(now,prayerTimes(now,opts));
  for(const[key,name]of PRAYERS){if(key==='sunrise')continue;
   if(today[key]>now)return{key,name,at:today[key],today}}
  const tomorrow=new Date(now);tomorrow.setDate(tomorrow.getDate()+1);
  const t=timesAsDates(tomorrow,prayerTimes(tomorrow,opts));
  return{key:'fajr',name:'الفجر',at:t.fajr,today}}
 // Chosen-place timezone: YMD + wall times there, instants for countdown.
 const z=zonedParts(now,zone);
 const dayInstants=(y,m,d)=>{const times=prayerTimes(zonedToInstant(y,m,d,12,zone),opts);
  const out={};for(const k in times)out[k]=zonedToInstant(y,m,d,times[k],zone);
  return{times,dates:out}};
 const today=dayInstants(z.y,z.m,z.d);
 for(const[key,name]of PRAYERS){if(key==='sunrise')continue;
  if(today.dates[key]>now)return{key,name,at:today.dates[key],today:today.dates,times:today.times}}
 const t=dayInstants(z.y,z.m,z.d+1);
 return{key:'fajr',name:'الفجر',at:t.dates.fajr,today:t.dates,times:today.times}}
