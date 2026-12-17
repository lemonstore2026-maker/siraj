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
export function prayerTimes(date,{lat,lng,method='egyptian',asrFactor=1,timeZone}={}){
 const m=METHODS[method]||METHODS.egyptian;
 const tz=timeZone??(-date.getTimezoneOffset()/60);
 const jd=julian(date.getFullYear(),date.getMonth()+1,date.getDate())-lng/(15*24);
 const {decl,eqt}=sunPosition(jd);
 const dhuhr=12-eqt;
 const angleTime=(angle,after)=>{const t=acos((-sin(angle)-sin(decl)*sin(lat))/(cos(decl)*cos(lat)))/15;
   return after?dhuhr+t:dhuhr-t};
 const asrAngle=-atan(1/(asrFactor+tan(Math.abs(lat-decl))));
 const maghrib=angleTime(0.833,true);
 const raw={fajr:angleTime(m.fajr,false),sunrise:angleTime(0.833,false),dhuhr,
   asr:angleTime(asrAngle,true),maghrib,
   isha:m.ishaMinutes?maghrib+m.ishaMinutes/60:angleTime(m.isha,true)};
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
export function nextPrayer(now,opts){
 const today=timesAsDates(now,prayerTimes(now,opts));
 for(const[key,name]of PRAYERS){if(key==='sunrise')continue;
  if(today[key]>now)return{key,name,at:today[key],today}}
 const tomorrow=new Date(now);tomorrow.setDate(tomorrow.getDate()+1);
 const t=timesAsDates(tomorrow,prayerTimes(tomorrow,opts));
 return{key:'fajr',name:'الفجر',at:t.fajr,today}}
