import{test}from'node:test';import assert from'node:assert/strict';
import{existsSync,statSync,readFileSync}from'node:fs';
import{STORIES,TIMELINE}from'../src/data/content.js';
import{COMPANIONS,COMPANION_CATEGORIES,companionQuiz}from'../src/data/companions.js';
import{GHAZAWAT,SARAYA,SOURCES,LOCATIONS}from'../src/data/encyclopedia.js';
import{validateContent}from'../src/services/validation.js';
import{completenessOf,coverageReport}from'../src/services/coverage.js';
const root=new URL('../',import.meta.url).pathname;
test('audio stories: all 9 have real MP3 on disk + audioUrl + duration',()=>{
 assert.equal(STORIES.length,9);
 for(const s of STORIES){assert.equal(s.attachments.audioUrl,`assets/audio/${s.id}.mp3`,s.id);
  assert.ok(s.attachments.audioDurationSec>=30,s.id+' duration');
  const f=root+s.attachments.audioUrl;assert.ok(existsSync(f),f);
  assert.ok(statSync(f).size>200000,s.id+' size sane')}});
test('validation accepts relative assets media, rejects other schemes',()=>{
 const base={title:'x',description:'y',category:'meccan',type:'story',status:'draft',sources:[{}]};
 assert.deepEqual(validateContent({...base,attachments:{audioUrl:'assets/audio/halima.mp3',videoUrl:''}}),[]);
 assert.deepEqual(validateContent({...base,attachments:{audioUrl:'https://example.com/a.mp3',videoUrl:''}}),[]);
 assert.ok(validateContent({...base,attachments:{audioUrl:'javascript:alert(1)',videoUrl:''}}).length);
 assert.ok(validateContent({...base,attachments:{audioUrl:'assets/../secret',videoUrl:''}}).length)});
test('audio player hooks + stories audio filter + SW audio cache',()=>{
 const learn=readFileSync(root+'src/pages/learn.js','utf8');
 const player=readFileSync(root+'src/components/audio-player.js','utf8');
 const pub=readFileSync(root+'src/pages/public.js','utf8');
 const sw=readFileSync(root+'sw.js','utf8');
 assert.match(learn,/mountAudioPlayer/);assert.match(player,/data-audio-play/);
 assert.match(player,/data-audio-seek/);assert.match(player,/data-audio-speed/);
 assert.match(player,/siraj\.audioPos\./);assert.match(pub,/audio=1/);
 assert.match(sw,/siraj-audio/);assert.match(sw,/siraj-v2/)});
test('companions: >=24 profiles, all 13 categories, women present, relations resolve',()=>{
 assert.ok(COMPANIONS.length>=24,COMPANIONS.length);
 assert.equal(COMPANION_CATEGORIES.length,13);
 assert.ok(COMPANIONS.filter(c=>c.gender==='female').length>=6);
 const ids=new Set(COMPANIONS.map(c=>c.id));const tl=new Set(TIMELINE.map(t=>t.id));
 for(const cat of COMPANION_CATEGORIES)
  assert.ok(COMPANIONS.some(c=>(c.categories||[]).includes(cat.id)),'category '+cat.id);
 for(const c of COMPANIONS){assert.ok(c.biography&&c.conversion&&c.references?.length>=2,c.id);
  assert.ok(c.lessons?.length,c.id+' lessons');assert.equal(c.status,'published',c.id);
  for(const r of c.related||[])assert.ok(ids.has(r),c.id+' -> '+r);
  for(const t of c.timelineIds||[])assert.ok(tl.has(t),c.id+' timeline '+t);
  const quiz=companionQuiz(c,COMPANIONS);assert.equal(quiz.length,3,c.id+' quiz');
  for(const q of quiz){assert.ok(q.options.length>=3);assert.ok(q.options[q.answer],c.id+' answer')}}});
test('ghazawat/saraya registries: counts, deep criteria, relations resolve',()=>{
 assert.ok(GHAZAWAT.length>=25,GHAZAWAT.length);
 assert.ok(SARAYA.length>=18,SARAYA.length);
 const deep=GHAZAWAT.filter(e=>e.status==='deep');
 for(const id of['badr','uhud','khandaq','hudaybiyyah','khaybar','mutah','fath-makkah','hunayn','taif','tabuk'])
  assert.ok(deep.some(e=>e.id===id),'deep '+id);
 const compIds=new Set(COMPANIONS.map(c=>c.id));
 const locIds=new Set(LOCATIONS.map(l=>l.id));const srcIds=new Set(SOURCES.map(s=>s.id));
 for(const e of[...GHAZAWAT,...SARAYA]){
  assert.ok(e.name&&e.dateAH&&e.overview,e.id);
  if(e.locationId)assert.ok(locIds.has(e.locationId),e.id+' location');
  for(const cid of e.companionIds||[])assert.ok(compIds.has(cid),e.id+' companion '+cid);
  for(const sid of e.sources||[])assert.ok(srcIds.has(sid),e.id+' source '+sid);
  const c=completenessOf(e,e.registry==='saraya'||SARAYA.includes(e)?'sariyya':'ghazwa');
  assert.ok(c.honest,e.id+' declared deep but criteria unmet: '+c.missing.join(','))}});
test('coverage: short article never complete; report computes from data',()=>{
 const fake={id:'x',name:'قصير',dateAH:'2هـ',locationId:'badr',overview:'قصير',outcome:'انتهى',
  lessons:['درس'],sources:['a','b'],status:'deep',verification:'verified',detailed:{}};
 const c=completenessOf(fake,'ghazwa');assert.equal(c.complete,false);assert.equal(c.honest,false);
 const rep=coverageReport({ghazawat:GHAZAWAT,saraya:SARAYA,companions:COMPANIONS,sources:SOURCES,locations:LOCATIONS});
 assert.equal(rep.totals.ghazawat,GHAZAWAT.length);
 assert.equal(rep.ghazawat.deep+rep.ghazawat.partial+rep.ghazawat['pending-research'],GHAZAWAT.length);
 assert.deepEqual(rep.unconnected,[])});
test('sources library: اعتماد core set (Quran primary + 9 core) + auxiliary',()=>{
 assert.ok(SOURCES.length>=13);
 const core=SOURCES.filter(s=>s.core);
 assert.equal(core.length,9,'core اعتماد books');
 assert.deepEqual(core.map(s=>s.id).sort(),
  ['bukhari','ibn-hisham','ibn-kathir','ibn-qayyim','ibn-sad','ibrahim-ali','muslim','tabari','waqidi']);
 const quran=SOURCES.find(s=>s.id==='quran');
 assert.ok(quran&&quran.primary,'Quran is primary source');
 const ali=SOURCES.find(s=>s.id==='ibrahim-ali');
 assert.match(ali.title,/صحيح السيرة النبوية/);assert.match(ali.author,/إبراهيم العلي/);
 assert.match(ali.reliability,/ولا يغني عن المصادر الأصلية/);
 assert.match(SOURCES.find(s=>s.id==='waqidi').reliability,/متكلَّم فيه/);
 for(const id of['mubarakpuri','ibn-hajar-fath','ibn-hajar-isaba']){
  const aux=SOURCES.find(s=>s.id===id);assert.ok(aux&&!aux.core,id+' auxiliary')}
 for(const s of SOURCES)assert.ok(s.reliability&&s.tier,s.id);
 const enc=readFileSync(root+'src/pages/encyclopedia.js','utf8');
 const pub=readFileSync(root+'src/pages/public.js','utf8');
 assert.match(enc,/مصادرنا المعتمدة/);assert.match(enc,/منهجية الاعتماد/);
 assert.match(enc,/مراجع مساعدة/);assert.match(pub,/مصادرنا المعتمدة/);
 assert.ok(LOCATIONS.length>=12)});
test('encyclopedia routes registered + schema tables',()=>{
 const main=readFileSync(root+'src/main.js','utf8');
 for(const r of['companions','ghazawat','saraya','sources','locations','companion','ghazwa','sariyya'])
  assert.ok(main.includes(r),r);
 const sql=readFileSync(root+'supabase/schema.sql','utf8');
 for(const t of['companions','companion_categories','companion_relations','companion_revisions',
  'historical_events','event_participants','locations','sources','article_sources','relations'])
  assert.ok(sql.includes('public.'+t),t)});
