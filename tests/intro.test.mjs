import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const root=new URL('../',import.meta.url).pathname;
const read=p=>fs.readFileSync(root+p,'utf8');

test('v22 intro assets: web-optimized mp4 <=1.5MB + webp poster',()=>{
 const v=fs.readFileSync(root+'assets/video/intro.mp4');
 assert.ok(v.length<=1.5*1024*1024,'video bytes '+v.length);
 assert.equal(v.toString('ascii',4,8),'ftyp');
 assert.ok(v.indexOf('moov')<v.indexOf('mdat'),'faststart moov before mdat');
 const p=fs.readFileSync(root+'assets/images/intro-poster.webp');
 assert.equal(p.toString('ascii',0,4),'RIFF');assert.equal(p.toString('ascii',8,12),'WEBP')});

test('v22 intro decision: homepage first visit, 30-day re-show, reduced/save-data skip',async()=>{
 const {shouldShowIntro,INTRO_RESOW_MS,INTRO_KEY}=await import('../src/components/intro.js');
 assert.equal(INTRO_KEY,'siraj.introSeen');
 const now=Date.now();
 assert.equal(shouldShowIntro({path:'',seenAt:0,now}),true);
 assert.equal(shouldShowIntro({path:'about',seenAt:0,now}),false);
 assert.equal(shouldShowIntro({path:'',seenAt:now-1000,now}),false);
 assert.equal(shouldShowIntro({path:'',seenAt:now-INTRO_RESOW_MS-1,now}),true);
 assert.equal(shouldShowIntro({path:'',seenAt:0,now,reducedMotion:true}),false);
 assert.equal(shouldShowIntro({path:'',seenAt:0,now,saveData:true}),false)});

test('v22 splash wiring: muted autoplay, skip/sound/Escape, focus, fade+remove',()=>{
 const intro=read('src/components/intro.js');
 for(const s of['intro-splash','autoplay','playsinline','تخطي','تشغيل الصوت','Escape',
  'skipBtn.focus','ended','closing','wrap.remove','prefers-reduced-motion: reduce',
  'navigator.connection?.saveData','aria-modal','assets/video/intro.mp4',
  'assets/images/intro-poster.webp'])assert.ok(intro.includes(s),s);
 const main=read('src/main.js');
 assert.ok(main.includes("from'./components/intro.js'"));
 assert.ok(main.includes('maybeIntro(path)'));
 assert.ok(main.includes('id="intro-replay"'));assert.ok(main.includes('شاهد الانترو'));
 assert.ok(main.includes('showIntro({sound:true})'));
 assert.match(main,/sw\.js\?v=32/)});

test('v22 about embed: controls, preload none, poster, caption',()=>{
 const pub=read('src/pages/public.js');
 for(const s of['intro-embed','<video controls preload="none"','poster="assets/images/intro-poster.webp"',
  'src="assets/video/intro.mp4"','انترو سِراج — حين يضيء العلم الطريق'])assert.ok(pub.includes(s),s);
 // embed sits inside About() before the values grid
 assert.ok(pub.indexOf('intro-embed')>pub.indexOf('export function About'));
 assert.ok(pub.indexOf('intro-embed')<pub.indexOf('رسالتنا'))});

test('v22 css + sw: fullscreen cover splash, video runtime-cached not precached',()=>{
 const css=read('src/design-system/app.css');
 for(const s of['.intro-splash{position:fixed;inset:0','.intro-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover',
  '.intro-skip','.intro-embed video','prefers-reduced-motion:reduce'])assert.ok(css.includes(s),s);
 const sw=read('sw.js');
 assert.match(sw,/siraj-v32/);assert.match(sw,/siraj-media-v1/);
 assert.ok(sw.includes("/assets/video/"));assert.ok(sw.includes('Content-Range'));
 const core=sw.split('\n').find(l=>l.startsWith('const CORE'));
 assert.ok(!core.includes('intro.mp4'),'video not precached');
 assert.ok(core.includes('intro-poster.webp'),'poster precached');
 assert.match(read('index.html'),/\?v=32/)});
