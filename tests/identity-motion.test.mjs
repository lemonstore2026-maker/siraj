import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
const root=new URL('../',import.meta.url).pathname;
const read=p=>fs.readFileSync(root+p,'utf8');
const walk=d=>fs.readdirSync(root+d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+e.name+'/'):[d+e.name]);
test('v18 identity: emerald/gold/parchment tokens, burgundy swept from UI',()=>{
 const tk=read('src/design-system/tokens.css');
 for(const t of['--emerald-deep: #0B2F26','--emerald-primary: #124C3D','--emerald-active: #176B50',
  '--gold: #C6A15B','--parchment: #F4F0E6','--ivory: #F7F3E9','--charcoal: #202522',
  '--color-bg: #0A2620','--motion-cinematic: 900ms','--ease-motion: cubic-bezier(.2,.7,.2,1)'])
  assert.ok(tk.includes(t),t);
 const burgundy=/#(701F3D|481329|913B5C|B9788D|E8CBD4|5C1A33|38101F)\b/i;
 for(const f of[...walk('src/'),'index.html','manifest.webmanifest','assets/favicon.svg'])
  assert.ok(!burgundy.test(read(f)),'burgundy in '+f);
 assert.match(read('index.html'),/theme-color" content="#124C3D"/);
 assert.match(read('sw.js'),/siraj-v18/);assert.match(read('index.html'),/\?v=18/)});
test('v18 contrast AA: white on emerald stops, dark on gold, dark theme pairs',()=>{
 const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
 const cr=(a,b)=>{const[x,y]=[lum(a),lum(b)];return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 for(const[a,b]of[['#FFFFFF','#0B2F26'],['#FFFFFF','#124C3D'],['#FFFFFF','#176B50'],
  ['#202522','#F7F3E9'],['#202522','#C6A15B'],['#0B2F26','#C6A15B'],['#55615A','#F7F3E9'],
  ['#7A5F2E','#F7F3E9'],['#F7F3E9','#0A2620'],['#DDE9DC','#0A2620'],['#C6A15B','#0A2620'],['#78AFA0','#0A2620']])
  assert.ok(cr(a,b)>=4.5,`${a} on ${b} = ${cr(a,b).toFixed(2)}`);
 assert.ok(cr('#FFFFFF','#C6A15B')<4.5,'white-on-gold stays banned')});
test('v18 cinematic hero: layers, illuminated route, logo reveal, brand message',()=>{
 const pub=read('src/pages/public.js');
 for(const s of['hero-cinematic','hero-layer','data-depth','hero-route','logo-reveal',
  'رحلة في نور المعرفة الإسلامية','ابدأ رحلتك','مكة المكرمة','المدينة المنورة'])
  assert.ok(pub.includes(s),s);
 const css=read('src/design-system/app.css');
 for(const s of['@keyframes routeDraw','@keyframes logoSweep','@keyframes manuscriptIn',
  '.logo-reveal::after','.cat-tile:hover','prefers-reduced-motion:reduce'])
  assert.ok(css.includes(s),s);
 const motion=read('src/components/motion.js');
 assert.match(motion,/initParallax/);assert.match(motion,/pointer: fine/);
 assert.match(motion,/reducedMotion\(\)/);assert.match(motion,/requestAnimationFrame/)});
test('v18 home sections: 5 category tiles, events, journey map, quiz/library/media, no AI robot',()=>{
 const pub=read('src/pages/public.js');
 for(const s of['القرآن الكريم','السيرة النبوية','التاريخ الإسلامي','شرح السنة','قصص وعبر',
  'أحداث بارزة في السيرة النبوية','خريطة الرحلة النبوية','اختبر معلوماتك','مكتبتك الشخصية','معرض الوسائط',
  'ليست مسحًا أثريًا ولا وثيقة تاريخية','رسوم توضيحية، لا صور أرشيفية'])
  assert.ok(pub.includes(s),s);
 for(const href of['#/quran','#/timeline','#/ghazawat','#/library?cat=character','#/stories','#/dashboard','#/locations'])
  assert.ok(pub.includes(href),href);
 assert.ok(!pub.includes('اسأل سراج')&&!pub.includes('ابدأ المحادثة'),'no AI assistant section')});
test('v18 animated map route + logo handling on dark',()=>{
 const map=read('src/components/map.js');
 assert.match(map,/map-route/);assert.match(map,/pathLength="100"/);assert.match(map,/map-route-glow/);
 const css=read('src/design-system/app.css');
 assert.match(css,/\.map-route\{[^}]*animation:routeDraw/);
 assert.match(css,/\[data-theme="dark"\] \.brand img[^{]*\{filter:none;background:var\(--parchment\)/);
 assert.match(css,/\.site-footer \.footer-logo\{filter:none;background:var\(--parchment\)/)});
