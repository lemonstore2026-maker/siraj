import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const root=new URL('../',import.meta.url).pathname;
const read=p=>fs.readFileSync(root+p,'utf8');
const IMGS=['hero','cat-quran','cat-seerah','cat-history','cat-sunnah','cat-stories','map-parchment','quiz','library','media','cat-kaaba'];
test('v19 cinematic images: 11 optimized webp, total weight budget',()=>{
 let total=0;
 for(const n of IMGS){const p=`assets/images/${n}.webp`;assert.ok(fs.existsSync(root+p),p);
  const b=fs.readFileSync(root+p);assert.equal(b.toString('ascii',0,4),'RIFF',p);
  assert.equal(b.toString('ascii',8,12),'WEBP',p);total+=b.length}
 assert.ok(total<2.5*1024*1024,'total '+total)});
test('v19 integration: hero photo, category covers, timeline thumbs, parchment map, action cards',()=>{
 const pub=read('src/pages/public.js');
 for(const s of['hero-photo','assets/images/hero.webp','fetchpriority="high"','cat-quran','cat-seerah',
  'cat-history','cat-sunnah','cat-stories','cat-kaaba','tl-thumb','quiz.webp','library.webp','media.webp',
  'صور توضيحية','loading="lazy"'])assert.ok(pub.includes(s),s);
 const css=read('src/design-system/app.css');
 for(const s of['.hero-photo','.cat-cover-wrap','.tl-thumb','map-parchment.webp','.home-action-img',
  'prefers-reduced-motion:reduce'])assert.ok(css.includes(s),s);
 assert.match(read('index.html'),/rel="preload" href="assets\/images\/hero\.webp"/);
 assert.match(read('sw.js'),/siraj-v19/);assert.match(read('sw.js'),/assets\/images\/hero\.webp/);
 assert.ok(!/اسأل سراج|روبوت/.test(pub),'no AI robot section')});
