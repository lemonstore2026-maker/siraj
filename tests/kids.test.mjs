import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import{STORIES}from'../src/data/content.js';
import{KIDS_STORIES,AGE_BANDS}from'../src/data/kids.js';
import{SCENE_TYPES,sceneSVG}from'../src/components/kids-scenes.js';
test('kids: 9 stories x 4 scenes, valid types/bands, audio exists',()=>{
 assert.equal(KIDS_STORIES.length,9);
 for(const k of KIDS_STORIES){const s=STORIES.find(x=>x.id===k.storyId);assert.ok(s,k.storyId);
  assert.ok(AGE_BANDS.some(b=>b.id===k.ageBand),k.ageBand);
  assert.equal(k.scenes.length,4,k.storyId);assert.ok(k.lesson.length>10);
  for(const sc of k.scenes){assert.ok(SCENE_TYPES.includes(sc.scene),sc.scene);
   assert.ok(sc.text.length>30&&sc.title.length>2)}
  assert.ok(fs.existsSync(new URL('../'+s.attachments.audioUrl,import.meta.url)),s.attachments.audioUrl)}
 for(const b of AGE_BANDS)assert.ok(KIDS_STORIES.some(k=>k.ageBand===b.id),'band '+b.id)});
test('kids scenes: svg renders, no depiction language',()=>{
 for(const t of SCENE_TYPES){const svg=sceneSVG(t,1,'رسم');assert.match(svg,/<svg/);assert.doesNotMatch(svg,/وجه|بورتريه/)}
 const data=fs.readFileSync(new URL('../src/data/kids.js',import.meta.url),'utf8');
 assert.doesNotMatch(data,/قال النبي ﷺ ل|وجه النبي|صورة النبي/)});
test('kids routes + entry points wired',()=>{
 const main=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/'kids':\[kids,'Kids'/);assert.match(main,/kids\\\//);assert.match(main,/\['kids','للأطفال'\]/);
 const pub=fs.readFileSync(new URL('../src/pages/public.js',import.meta.url),'utf8');
 assert.match(pub,/#\/kids/);assert.match(pub,/حكايات للأطفال مصوّرة ومسموعة/);
 const page=fs.readFileSync(new URL('../src/pages/kids.js',import.meta.url),'utf8');
 assert.match(page,/kids-audio-el/);assert.match(page,/ماذا تعلمنا/);assert.match(page,/ركن الأهل/)});
