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
  'cat-history','cat-sunnah','cat-stories','tl-thumb','quiz.webp','library.webp','media.webp',
  'صور توضيحية','loading="lazy"'])assert.ok(pub.includes(s),s);
 const css=read('src/design-system/app.css');
 for(const s of['.hero-photo','.cat-cover-wrap','.tl-thumb','map-parchment.webp','.home-action-img',
  'prefers-reduced-motion:reduce'])assert.ok(css.includes(s),s);
 assert.match(read('index.html'),/rel="preload" href="assets\/images\/hero\.webp"/);
 assert.match(read('sw.js'),/siraj-v26/);assert.match(read('sw.js'),/assets\/images\/hero\.webp/);
 assert.ok(read('src/components/images.js').includes("'tl-birth': 'cat-kaaba'"));
 assert.ok(!/اسأل سراج|روبوت/.test(pub),'no AI robot section')});
const NEW=['story-halima','story-black-stone','story-khadija','story-bilal','story-najashi','story-asma','story-musab','story-salman','story-zayd','cat-cave','comp-courtyard','comp-garden','comp-sea','comp-fortress','event-valley','event-trench','event-oasis','event-pass','prayer-dawn','kids-header'];
test('v20 images on all pages: 20 new webp within added-weight budget',()=>{
 let total=0;
 for(const n of NEW){const p=`assets/images/${n}.webp`;assert.ok(fs.existsSync(root+p),p);
  const b=fs.readFileSync(root+p);assert.equal(b.toString('ascii',0,4),'RIFF',p);
  assert.equal(b.toString('ascii',8,12),'WEBP',p);total+=b.length}
 assert.ok(total<2*1024*1024,'added total '+total)});
test('v20 coverage: registry maps every story/timeline/page, alt labelled illustrative',async()=>{
 const img=await import('../src/components/images.js');
 const {STORIES,TIMELINE}=await import('../src/data/content.js');
 for(const s of STORIES)assert.ok(img.STORY_IMG[s.id],s.id);
 for(const e of TIMELINE)assert.ok(img.TIMELINE_IMG[e.id],e.id);
 for(const r of['library','stories','timeline','companions','ghazawat','saraya','sources','locations','contact','privacy','terms','disclaimer','design-system'])
  assert.ok(img.PAGE_IMG[r],r);
 for(const n of[...IMGS,...NEW])assert.match(img.imgAlt(n),/صورة توضيحية$/,n);
 assert.match(img.imgTag('story-halima','x'),/loading="lazy"/);
 assert.match(img.imgTag('hero','x',{decorative:true}),/alt="" aria-hidden="true"/);
 assert.match(img.photoCover('comp-garden','خديجة'),/cover-title/);
 const {COMPANIONS}=await import('../src/data/companions.js');
 const {GHAZAWAT,SARAYA,SOURCES,LOCATIONS}=await import('../src/data/encyclopedia.js');
 for(const c of COMPANIONS)assert.ok(img.IMG_ALT[img.companionImg(c)],c.id);
 for(const e of[...GHAZAWAT,...SARAYA])assert.ok(img.IMG_ALT[img.eventImg(e)],e.id);
 for(const x of SOURCES)assert.ok(img.IMG_ALT[img.sourceImg(x)],x.id);
 for(const l of LOCATIONS)assert.ok(img.IMG_ALT[img.locationImg(l)],l.id)});
test('v20 integration: bands, covers, hero backgrounds wired in pages',()=>{
 const motion=read('src/components/motion.js');
 for(const s of['PAGE_IMG','bandImg','page-hero-photo',"'contact'","'design-system'"])assert.ok(motion.includes(s),s);
 const ui=read('src/components/ui.js');
 assert.ok(ui.includes('photoCover(contentImg(item))'));assert.ok(ui.includes('photoCover(pathImg(p))'));
 const enc=read('src/pages/encyclopedia.js');
 for(const s of['photoCover(companionImg(c),c.name','photoCover(eventImg(e),e.name','sourceImg','locationImg'])assert.ok(enc.includes(s),s);
 assert.ok(read('src/pages/quran.js').includes("imgTag('cat-quran','hero-bg-img'"));
 assert.ok(read('src/pages/prayer.js').includes("imgTag('prayer-dawn','hero-bg-img'"));
 assert.ok(read('src/pages/kids.js').includes("imgTag('kids-header'"));
 assert.ok(read('src/pages/auth.js').includes('auth-hero-img'));
 assert.ok(read('src/pages/dashboard.js').includes('dash-hero'));
 assert.ok(read('src/pages/learn.js').includes('detail-hero'));
 const css=read('src/design-system/app.css');
 for(const s of['.photo-cover','.page-hero-photo','.detail-hero','.hero-bg-img','.card-thumb','.auth-hero-img'])
  assert.ok(css.includes(s),s);
 assert.match(read('sw.js'),/siraj-v26/);
 assert.match(read('src/main.js'),/sw\.js\?v=26/);
 assert.match(read('index.html'),/\?v=26/)});
test('v21 regression: card cover photos fill cover, legacy 72px symbol rule scoped out',()=>{
 const css=read('src/design-system/app.css');
 // root cause was `.content-card .cover img{width:72px}` (specificity 0,2,1)
 // beating `.photo-cover .cover-photo` (0,2,0) -> tiny photo in cover corner
 assert.ok(!/\.content-card \.cover img\{width:72px/.test(css),'unscoped legacy rule gone');
 assert.match(css,/\.content-card \.cover img:not\(\.cover-photo\)\{width:72px;height:72px/);
 assert.match(css,/\.cover\.photo-cover \.cover-photo\{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover/);
 assert.match(css,/\.photo-cover\{position:relative;overflow:hidden/);
 assert.match(css,/\.cover\.photo-cover \.cover-photo\[data-fallback\]\{object-fit:contain/);
 // other cover types keep fill rules
 for(const s of['.cat-cover{width:100%;height:100%;object-fit:cover','.card-thumb{display:block;width:100%',
  '.tl-thumb{width:74px;height:50px;object-fit:cover','.detail-hero img{display:block;width:100%'])
  assert.ok(css.includes(s),s);
 assert.match(read('sw.js'),/siraj-v26/)});
test('v26 share card: OG/Twitter large image absolute jpg 1200x630',()=>{
 const html=read('index.html');
 for(const s of['property="og:image" content="https://lemonstore2026-maker.github.io/siraj/assets/images/share-card.jpg"',
  'property="og:image:width" content="1200"','property="og:image:height" content="630"',
  'property="og:image:type" content="image/jpeg"','property="og:image:alt"',
  'name="twitter:card" content="summary_large_image"',
  'name="twitter:image" content="https://lemonstore2026-maker.github.io/siraj/assets/images/share-card.jpg"',
  'سِراج — رحلة في نور المعرفة الإسلامية'])assert.ok(html.includes(s),s);
 assert.ok(!html.includes('og:image" content="https://lemonstore2026-maker.github.io/siraj/assets/identity/siraj-app-icon.svg"'));
 const b=fs.readFileSync(root+'assets/images/share-card.jpg');
 assert.equal(b[0],0xff);assert.equal(b[1],0xd8);
 assert.ok(b.length<300*1024,'share card '+b.length);
 assert.match(read('sw.js'),/assets\/images\/share-card\.jpg/);});
