import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const {readingMinutes,teaser,catFamily,contentCard}=await import('../src/components/ui.js');
const {LESSONS,STORIES}=await import('../src/data/content.js');

test('reading time computed from body, teaser, category families',()=>{
 const item={body:[Array(300).fill('كلمة').join(' ')],description:'أ'.repeat(200)};
 assert.equal(readingMinutes(item),2);
 assert.equal(readingMinutes({body:['قصير']}),1);
 assert.ok(teaser(item).endsWith('…')&&teaser(item).length<=111);
 for(const i of[...LESSONS,...STORIES])assert.ok(readingMinutes(i)>=1&&readingMinutes(i)<=3,i.id);
 assert.deepEqual(['meccan','medinan','character','history'].map(catFamily),[1,2,3,4]);
 const card=contentCard(STORIES[0]);
 assert.match(card,/data-family=/);assert.match(card,/قراءة ~\d+ دقيقة/);
 assert.match(card,/card-teaser/);assert.match(card,/badge-family/);
 assert.ok(!card.includes(STORIES[0].durationMin+' دقيقة</span>'))});

test('homepage quick paths link real routes/filters, registry counters labelled',()=>{
 const pub=read('src/pages/public.js');
 for(const label of['السيرة المكية','السيرة المدنية','مواقف من السنة','شمائل وأخلاق','شخصيات وصحابة'])
  assert.ok(pub.includes(label),label);
 for(const href of['#/library?cat=meccan','#/library?cat=medinan','#/stories','#/library?cat=character','#/companions'])
  assert.ok(pub.includes(href),href);
 assert.equal((pub.match(/في السجل/g)||[]).length>=4,true);
 assert.match(pub,/quick-paths/);assert.match(pub,/siraj\.lastReading/);
 assert.match(pub,/continue-reading/)});

test('reading page: progress scaleX rAF, tools, pager, related, position, diacritics',()=>{
 const learn=read('src/pages/learn.js');
 for(const s of['reading-progress-bar','scaleX(${p})','requestAnimationFrame(update)',
  'reading-tools','font-plus','font-minus','siraj.readingFont','reading-theme','siraj.theme',
  'diacritics-toggle','aria-pressed="false"','copy-link','copy-quote','navigator.clipboard',
  'reading-pager','الحكاية السابقة','القصة التالية','قد يهمك أيضاً',
  'siraj.readingPos.','resume-banner','أكمل من حيث توقفت','siraj.favorites','siraj.lastReading',
  '__sirajCleanup'])
  assert.ok(learn.includes(s),s);
 // diacritics strip must preserve Qur'anic spans
 assert.match(learn,/﴿\[\^﴾\]\*﴾/);
 const css=read('src/design-system/app.css');
 assert.match(css,/\.reading-col\{max-width:72ch/);
 assert.match(css,/\.lesson-body\{max-width:70ch/);
 assert.match(css,/font-family:var\(--font-reading\)/);
 assert.match(css,/\.lesson-body p\{margin:0 0 1\.4rem;transition:none/);
 const tk=read('src/design-system/tokens.css');
 assert.match(tk,/--reading-fs: clamp\(19px/);
 assert.match(tk,/--font-reading: "Amiri", "Noto Naskh Arabic"/)});

test('motion tokens, stagger cap, page fade, reduced-motion audit, transform-only progress',()=>{
 const tk=read('src/design-system/tokens.css');
 for(const t of['--motion-fast: 200ms','--motion-med: 280ms','--motion-slow: 600ms',
  '--motion-page: 320ms','--ease-motion: cubic-bezier(.2,.7,.2,1)'])
  assert.ok(tk.includes(t),t);
 const motion=read('src/components/motion.js');
 assert.match(motion,/Math\.min\(i, 4\) \* 50/);
 const css=read('src/design-system/app.css');
 assert.match(css,/manuscriptIn var\(--motion-page\)/);
 assert.match(css,/translateY\(8px\)/);
 assert.match(css,/prefers-reduced-motion:reduce\)\{\s*\n \*,\*::before/);
 assert.match(css,/\.float-soft,\.page-enter,\.map-pulse,\.skeleton\{animation:none/);
 assert.ok(!/transition:[^}]*\b(width|inline-size|block-size)\b/.test(css+read('src/design-system/styles.css')),
  'no width transitions');
 assert.match(read('src/design-system/styles.css'),/\.progress-bar \{[^}]*transform: scaleX\(0\)/s)});

test('emerald kept, surfaces/cards/footer/map/quran column, error distinct',()=>{
 const css=read('src/design-system/app.css');
 assert.match(css,/\.flat-sand,\.flat-parchment\{--flat-bg:var\(--surface-parchment\)\}/);
 assert.match(css,/\.card\{border-radius:var\(--radius-card\);border-color:var\(--card-border\)\}/);
 assert.match(css,/main \.card:hover\{transform:translateY\(-2px\)/);
 assert.match(css,/\.page-hero::before\{background:var\(--emerald-deep\)\}/);
 assert.match(css,/\.page-hero::after,\.flat-emerald::after\{opacity:\.05\}/);
 assert.match(css,/\.site-footer\{background:var\(--emerald-deep\)\}/);
 assert.match(css,/\.map-sea-bg\{fill:#E9EFE4\}/);
 assert.match(css,/\.quran-body,\.quran-basmala\{max-width:72ch/);
 assert.match(css,/\.quran-body \.ayah-end\{/);
 assert.match(css,/\.error-state\{background:#FBEDEC;border:1px solid #B3372F/);
 assert.match(css,/\.timeline-progress\{[^}]*scaleY\(0\)/s);
 const tk=read('src/design-system/tokens.css');
 assert.match(tk,/--surface-parchment: #EFF3E8/);
 assert.match(tk,/--family-1: #124C3D/);
 // report green/petrol palette not adopted
 for(const hex of['#1B4D3E','#163A4A','#4EA88B','#63A4C7','#0F1419'])
  assert.ok(!(css+tk).includes(hex),hex)});

test('lazy media, audio preload none, font swap, self-hosted Amiri Quran OFL, cache v23',()=>{
 assert.match(read('src/components/audio-player.js'),/preload="none"/);
 assert.match(read('src/pages/kids.js'),/preload="none"/);
 assert.ok(!read('src/pages/learn.js').includes('preload="metadata"'));
 const idx=read('index.html');
 assert.match(idx,/display=swap/);assert.match(idx,/Noto\+Naskh\+Arabic/);
 assert.match(idx,/\?v=26/);
 assert.match(read('sw.js'),/siraj-v26/);
 assert.match(read('sw.js'),/amiri-quran-arabic\.woff2/);
 const font=fs.readFileSync(new URL('../assets/fonts/amiri-quran-arabic.woff2',import.meta.url));
 assert.equal(font.subarray(0,4).toString(),'wOF2');
 assert.match(read('assets/fonts/AmiriQuran-OFL.txt'),/SIL Open Font License/);
 assert.match(read('src/design-system/tokens.css'),/@font-face\{font-family:"Amiri Quran"[^}]*font-display:swap/s);
 const imgs=read('src/components/images.js');assert.match(imgs,/loading="lazy"/);assert.match(imgs,/decoding="async"/)});
