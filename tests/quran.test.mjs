import test from 'node:test';import assert from 'node:assert/strict';
import{readFileSync}from'node:fs';
import{SURAHS,RECITERS,surahByNumber,globalAyah,reciterUrl}from'../src/data/quran.js';
const root=new URL('..',import.meta.url).pathname;
test('quran index: 114 surahs, ayah counts sum 6236',()=>{
  assert.equal(SURAHS.length,114);
  assert.equal(SURAHS.reduce((a,s)=>a+s.ayahs,0),6236);
  assert.deepEqual(SURAHS.map(s=>s.n),Array.from({length:114},(_,i)=>i+1));
  assert.ok(SURAHS.every(s=>s.name&&s.en&&s.ayahs>0&&['مكية','مدنية'].includes(s.type)));
  assert.equal(surahByNumber(36).ayahs,83);assert.equal(surahByNumber(9).type,'مدنية');
});
test('global ayah numbering',()=>{
  assert.equal(globalAyah(1,1),1);assert.equal(globalAyah(2,1),8);
  assert.equal(globalAyah(2,255),262);assert.equal(globalAyah(114,6),6236);
});
test('reciters: Mahmoud set, verified URL patterns, no Alafasy',()=>{
  assert.deepEqual(RECITERS.map(r=>r.id),['minshawi','banna','husary','abdulbasit','ayyoub','ali-jaber']);
  assert.ok(!JSON.stringify(RECITERS).toLowerCase().includes('alafasy'));
  const byId=id=>RECITERS.find(r=>r.id===id);
  assert.equal(reciterUrl(byId('minshawi'),2,255),'https://cdn.islamic.network/quran/audio/128/ar.minshawi/262.mp3');
  assert.equal(reciterUrl(byId('husary'),1,1),'https://cdn.islamic.network/quran/audio/128/ar.husary/1.mp3');
  assert.equal(reciterUrl(byId('ayyoub'),114,6),'https://cdn.islamic.network/quran/audio/128/ar.muhammadayyoub/6236.mp3');
  assert.equal(reciterUrl(byId('banna'),114,1),'https://cdn.islamic.network/quran/audio-surah/128/ar.mahmoudalialbanna/114.mp3');
  assert.equal(reciterUrl(byId('abdulbasit'),1,1),'https://cdn.islamic.network/quran/audio-surah/128/ar.abdulbasitmurattal/1.mp3');
  assert.equal(reciterUrl(byId('ali-jaber'),36,1),'https://cdn.mp3quran.net/audio/ali-jaber/r1/036.mp3');
});
test('quran route, nav button, floating button, CSP',()=>{
  const main=readFileSync(root+'src/main.js','utf8');
  assert.ok(main.includes("'quran':[quran,'QuranIndex','القرآن الكريم']"),'route');
  assert.ok(main.includes('quran-nav-btn')&&main.includes('القرآن الكريم'),'header button');
  assert.ok(main.includes('quran-fab'),'mobile floating button');
  const v=readFileSync(root+'vercel.json','utf8');
  for(const h of['api.alquran.cloud','cdn.islamic.network','cdn.mp3quran.net'])assert.ok(v.includes(h),h);
  const page=readFileSync(root+'src/pages/quran.js','utf8');
  assert.ok(page.includes('api.alquran.cloud/v1/surah/'),'uthmani text source');
  assert.ok(page.includes('أكمل القراءة')&&page.includes('ختمتي'),'resume + khatmah');
});
