import test from 'node:test';import assert from 'node:assert/strict';
import{CATEGORIES,LESSONS,STORIES,TIMELINE,PATHS,QUIZZES,DAILY}from'../src/data/content.js';
const ids=new Set([...LESSONS,...STORIES].map(i=>i.id));const cats=new Set(CATEGORIES.map(c=>c.id));
test('counts meet spec',()=>{assert.ok(LESSONS.length>=12,LESSONS.length);assert.ok(STORIES.length>=8);assert.ok(TIMELINE.length>=14);assert.ok(PATHS.length>=4);assert.equal(CATEGORIES.length,11)});
test('every item sourced, categorized, objectives',()=>{for(const i of[...LESSONS,...STORIES]){assert.ok(cats.has(i.category),i.id+' category');assert.ok(i.sources?.length,i.id+' sources');assert.ok(i.objectives?.length,i.id+' objectives');assert.ok(i.body?.length>=2,i.id+' body');assert.equal(i.status,'published')}});
test('related and path and timeline references exist',()=>{for(const i of[...LESSONS,...STORIES])for(const r of i.related||[])assert.ok(ids.has(r),i.id+' -> '+r);
for(const p of PATHS)for(const id of p.lessonIds)assert.ok(ids.has(id),p.id+' -> '+id);
for(const e of TIMELINE)for(const id of e.lessons||[])assert.ok(ids.has(id),e.id+' -> '+id);
for(const d of DAILY)assert.ok(ids.has(d.lessonId))});
test('timeline chronological',()=>{const s=[...TIMELINE].sort((a,b)=>a.sort-b.sort);assert.deepEqual(s.map(e=>e.sort),[...new Set(s.map(e=>e.sort))].sort((a,b)=>a-b))});
test('quizzes cover all question types with valid answers',()=>{const types=new Set();for(const q of QUIZZES)for(const x of q.questions){types.add(x.type);
if(['mcq','tf','image'].includes(x.type)){assert.ok(x.options.length>=2);assert.ok(x.answer>=0&&x.answer<x.options.length)}
if(x.type==='matching')assert.ok(x.pairs.length>=2);
if(x.type==='ordering')assert.ok(x.items.length>=3)}
for(const t of['mcq','tf','matching','ordering','image'])assert.ok(types.has(t),t)});
test('no depiction language in covers',()=>{for(const i of[...LESSONS,...STORIES])assert.match(i.illustrationNote||'',/هندسي|لا يصوّر|لا تصوّر/)});
