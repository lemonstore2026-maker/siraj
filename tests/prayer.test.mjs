import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import{prayerTimes,qiblaBearing,CITIES,METHODS,nextPrayer}from'../src/services/prayer.js';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const near=(a,b,tol=0.12)=>assert.ok(Math.abs(a-b)<=tol,`${a} not within ${tol}h of ${b}`);
test('Cairo 2026-12-17 Egyptian method matches reference (few-min tolerance)',()=>{
 const t=prayerTimes(new Date(2026,11,17),{lat:30.0444,lng:31.2357,timeZone:2});
 near(t.fajr,5.20);near(t.sunrise,6.78);near(t.dhuhr,11.87);near(t.asr,14.78,0.16);
 near(t.maghrib,16.97);near(t.isha,18.33);
 assert.ok(t.fajr<t.sunrise&&t.sunrise<t.dhuhr&&t.dhuhr<t.asr&&t.asr<t.maghrib&&t.maghrib<t.isha)});
test('Zagazig default city + 20 preset cities + methods differ',()=>{
 assert.equal(CITIES.length,20);assert.equal(CITIES[1].name,'الزقازيق');
 const d=new Date(2026,11,17),base={lat:30.5877,lng:31.502,timeZone:2};
 const eg=prayerTimes(d,base),isna=prayerTimes(d,{...base,method:'isna'}),
  makkah=prayerTimes(d,{...base,method:'makkah'}),hanafi=prayerTimes(d,{...base,asrFactor:2});
 assert.ok(isna.fajr>eg.fajr); // smaller fajr angle = later fajr
 near(makkah.isha-makkah.maghrib,1.5,0.02); // Umm al-Qura: isha = maghrib+90min
 assert.ok(hanafi.asr>eg.asr+0.4); // Hanafi asr notably later
 assert.deepEqual(Object.keys(METHODS),['egyptian','makkah','mwl','isna','diyanet'])});
test('qibla bearing Cairo ~136 degrees',()=>{
 near(qiblaBearing(30.0444,31.2357),136,1.5);
 near(qiblaBearing(30.5877,31.502),138.9,1.5)});
test('next prayer rolls to tomorrow fajr after isha',()=>{
 const late=new Date(2026,11,17,23,0);
 const n=nextPrayer(late,{lat:30.0444,lng:31.2357});
 assert.equal(n.key,'fajr');assert.equal(n.at.getDate(),18)});
test('prayer section wired: route, nav, homepage card, worldwide search',()=>{
 const main=read('src/main.js');
 assert.match(main,/'prayer':\[prayer,'Prayer','مواقيت الصلاة'\]/);
 assert.match(main,/\['prayer','مواقيت الصلاة'\]/);
 const pub=read('src/pages/public.js');assert.match(pub,/prayer-home-card/);assert.match(pub,/#\/prayer/);
 const page=read('src/pages/prayer.js');
 for(const x of['countdown','qibla-dial','prayer-table','geolocation','Notification','AudioContext','islamic','geocoding-api.open-meteo.com','p-search','p-world','world-picker'])
  assert.ok(page.includes(x),x);
 assert.ok(!/fetch\(|https?:\/\//.test(read('src/services/prayer.js')));
 assert.match(read('sw.js'),/siraj-v31/)});
