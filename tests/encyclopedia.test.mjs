import{test}from'node:test';import assert from'node:assert/strict';
import{existsSync,statSync,readFileSync}from'node:fs';
import{STORIES,TIMELINE}from'../src/data/content.js';
import{COMPANIONS,COMPANION_CATEGORIES,companionQuiz,PROFILE_SECTIONS,companionSections,companionCompleteness}from'../src/data/companions.js';
import{GHAZAWAT,SARAYA,SOURCES,LOCATIONS,SOURCE_CATEGORIES,SOURCE_PRIORITIES}from'../src/data/encyclopedia.js';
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
 assert.match(sw,/siraj-audio/);assert.match(sw,/siraj-v33/)});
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
 assert.ok(SOURCES.length>=32,SOURCES.length);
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
 for(const id of['mubarakpuri','ibn-hajar-fath']){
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

test('companions sources: 6-book backbone, priorities, categories, grouped page',()=>{
 const backbone=SOURCES.filter(x=>x.backbone).map(x=>x.id).sort();
 assert.deepEqual(backbone,['abu-nuaym-maarifa','ibn-abd-al-barr-istiaab','ibn-al-athir-usd',
  'ibn-hajar-isaba','ibn-manda-maarifa','ibn-sad']);
 const essential=SOURCES.filter(x=>x.priority==='essential').map(x=>x.id).sort();
 assert.deepEqual(essential,['ibn-abd-al-barr-istiaab','ibn-al-athir-usd','ibn-hajar-isaba','ibn-sad']);
 for(const id of['dhahabi-siyar','dhahabi-tarikh-islam','ibn-asakir-tarikh-dimashq','abu-nuaym-maarifa'])
  assert.equal(SOURCES.find(x=>x.id===id).priority,'expansion',id);
 for(const id of['ahmad-fadail','nasai-fadail','daraqutni-fadail','abu-nuaym-fadail']){
  const x=SOURCES.find(s=>s.id===id);assert.ok(x.categories.includes('virtues'),id);
  assert.match(x.importance,/لا في بناء السيرة الزمنية|لا لبناء السيرة الزمنية/,id)}
 for(const id of['musnad-ahmad','abu-dawud','tirmidhi','nasai-sunan','ibn-majah','ibn-hazm-jamhara','bukhari','muslim'])
  assert.ok(SOURCES.find(x=>x.id===id).categories.includes('hadith-verification'),id);
 const catIds=new Set(SOURCE_CATEGORIES.map(c=>c.id)),prioIds=new Set(SOURCE_PRIORITIES.map(c=>c.id));
 for(const x of SOURCES){assert.ok(x.categories?.length&&x.categories.every(c=>catIds.has(c)),x.id+' categories');
  assert.ok(prioIds.has(x.priority),x.id+' priority');assert.ok(x.importance,x.id+' importance')}
 for(const c of SOURCE_CATEGORIES)assert.ok(SOURCES.some(x=>x.categories.includes(c.id)),'empty category '+c.id);
 assert.match(SOURCES.find(x=>x.id==='dhahabi-siyar').importance,/نقد الروايات/);
 assert.match(SOURCES.find(x=>x.id==='ibn-asakir-tarikh-dimashq').importance,/نقد الروايات/);
 const enc=readFileSync(root+'src/pages/encyclopedia.js','utf8');
 for(const t of['العمود الفقري لتراجم الصحابة','سير وتراجم موسعة','فضائل الصحابة ومناقبهم','التحقق الحديثي والأنساب','أساسية جدًا','الصحابيات وأمهات المؤمنين'])
  assert.ok(enc.includes(t),t);
 const policy=readFileSync(root+'docs/SOURCES-POLICY.md','utf8');
 assert.match(policy,/العمود الفقري/);assert.match(policy,/أم عمارة/);assert.match(policy,/20 قسمًا/)});
test('female companions >=12, Mahmoud list present, Nusayba=Umm Amara single profile',()=>{
 const women=COMPANIONS.filter(c=>c.gender==='female');
 assert.ok(women.length>=12,women.length);
 for(const id of['khadija','aisha','hafsa','umm-salama','fatima','asma','nusayba','sumayya',
  'shifa-bint-abdullah','umm-sulaym','safiyya-bint-abd-al-muttalib'])
  assert.ok(women.some(c=>c.id===id),id);
 const nusayba=COMPANIONS.filter(c=>c.name.includes('نسيبة')||c.kunya==='أم عمارة');
 assert.equal(nusayba.length,1,'Nusayba/Umm Amara must be one profile');
 assert.match(nusayba[0].name,/نسيبة بنت كعب/);assert.equal(nusayba[0].kunya,'أم عمارة');
 for(const c of women){assert.ok(c.categories.includes('women'),c.id);
  assert.ok(c.references.length>=3,c.id+' references')}});
test('20-section profile files: Umar complete, completeness computed honestly',()=>{
 assert.equal(PROFILE_SECTIONS.length,20);
 const umar=COMPANIONS.find(c=>c.id==='umar');
 const secs=companionSections(umar);
 assert.equal(secs.length,20);
 assert.ok(secs.every(x=>x.status==='filled'&&x.body.length>40),
  secs.filter(x=>x.status!=='filled').map(x=>x.id).join(','));
 assert.equal(companionCompleteness(umar).percent,100);
 for(const c of COMPANIONS){const k=companionCompleteness(c),ss=companionSections(c);
  assert.equal(ss.length,20,c.id);assert.equal(k.filled+k.pending,k.applicable,c.id);
  assert.equal(k.applicable+k.na,20,c.id);
  assert.equal(k.percent,Math.round(k.filled/k.applicable*100),c.id);
  for(const x of ss)assert.ok(['filled','pending','na'].includes(x.status),c.id+' '+x.id);
  if(c.id!=='umar')assert.ok(k.percent<100||k.pending===0,c.id)}
 const khadija=companionSections(COMPANIONS.find(c=>c.id==='khadija'));
 assert.equal(khadija.find(x=>x.id==='ghazawat').status,'na','died before Hijra');
 assert.equal(khadija.find(x=>x.id==='hijra').status,'na');
 const enc=readFileSync(root+'src/pages/encyclopedia.js','utf8');
 assert.match(enc,/ملف مستقل من 20 قسمًا/);assert.match(enc,/data-section-link/);
 assert.match(enc,/قيد البحث/);assert.match(enc,/غير منطبق/);
 const adm=readFileSync(root+'src/pages/admin.js','utf8');
 assert.match(adm,/أقسام الملف العشرون/);assert.match(adm,/اكتمال ملفات الصحابة بالأقسام العشرين/);
 assert.match(adm,/تغطية المصادر/)});
test('coverage: companion sections + sources coverage computed',()=>{
 const rep=coverageReport({ghazawat:GHAZAWAT,saraya:SARAYA,companions:COMPANIONS,sources:SOURCES,locations:LOCATIONS});
 assert.equal(rep.companionsSections.files.length,COMPANIONS.length);
 assert.ok(rep.companionsSections.averagePercent>0&&rep.companionsSections.averagePercent<100);
 assert.equal(rep.companionsSections.completeFiles,1,'only Umar exemplar complete');
 assert.equal(Object.keys(rep.companionsSections.bySection).length,20);
 for(const x of Object.values(rep.companionsSections.bySection))
  assert.equal(x.filled+x.pending+x.na,COMPANIONS.length);
 assert.equal(rep.sourcesCoverage.backbone,6);assert.equal(rep.sourcesCoverage.core,9);
 assert.equal(rep.sourcesCoverage.byCategory['companions-backbone'],6);
 assert.equal(rep.sourcesCoverage.byCategory.virtues,4);
 assert.equal(rep.sourcesCoverage.byPriority.essential,4)});
test('design system: expanded tokens, dark theme, heritage + typography roles',()=>{
 const tokens=readFileSync(root+'src/design-system/tokens.css','utf8');
 for(const t of['--emerald-primary: #124C3D','--emerald-deep: #0B2F26','--emerald-medium: #176B50',
  '--emerald-muted: #78AFA0','--emerald-light: #DDE9DC','--ivory: #F7F3E9','--white: #FFFFFF',
  '--gold: #C6A15B','--text-gray: #55615A','--charcoal: #202522',
  '--primary-600: #124C3D','--primary-900: #0B2F26','--accent-gold: #C6A15B',
  '--semantic-success','--semantic-warning','--semantic-error','--semantic-info',
  '--font-quran','Scheherazade New','--color-bg: #0A2620','--color-surface: #10362B',
  '--color-text-secondary: #DDE9DC','--color-accent: #C6A15B','--color-border: #0B2F26'])
  assert.ok(tokens.includes(t),t);
 const styles=readFileSync(root+'src/design-system/styles.css','utf8');
 for(const c of['.quran-text','.hadith-quote','.reference-text','.article-body','.timeline-date',
  '.card-meta','.heritage-pattern','.arch-ornament','.manuscript-card','.section-ornament',
  '.archival-badge','.tabs','.badge-info','.biography-card','.event-card','.source-card'])
  assert.ok(styles.includes(c),c);
 const pub=readFileSync(root+'src/pages/public.js','utf8');
 assert.match(pub,/مفاهيم شعار بديلة/);assert.match(pub,/الشعار الحالي المعتمد/);
 assert.match(pub,/identity\/concepts\//)});
test('logo concepts exist, identity originals untouched',()=>{
 const concepts=['concept-a-central-light','concept-b-lamp-arch','concept-c-horizontal',
  'concept-d-stacked','concept-e-symbol-only','concept-f-monochrome','concept-g-app-icon','concept-h-wordmark'];
 for(const c of concepts){const f=root+'identity/concepts/'+c+'.svg';
  assert.ok(existsSync(f),c);assert.match(readFileSync(f,'utf8'),/<svg/)}
 for(const f of['siraj-symbol.svg','siraj-horizontal.svg','siraj-app-icon.svg','colors.json','typography.json','design-tokens.css'])
  assert.equal(readFileSync(root+'identity/'+f,'utf8'),readFileSync(root+'assets/identity/'+f,'utf8'),f+' untouched copy');
 const brand=JSON.parse(readFileSync(root+'docs/brand/colors.json','utf8'));
 assert.equal(brand.primary['600'],'#124C3D');assert.equal(brand.dark?.background||brand.themes.dark.background,'#0A2620');
 assert.ok(existsSync(root+'docs/BRAND.md'));assert.ok(existsSync(root+'docs/CONTRAST-REPORT.md'));
 assert.match(readFileSync(root+'docs/CONTRAST-REPORT.md','utf8'),/فاشلة متبقية.*: 0/)});
test('icon system: consistent stroke/size, section icons present',()=>{
 const icons=readFileSync(root+'src/components/icons.js','utf8');
 assert.match(icons,/stroke-width="\$\{stroke\}"/);assert.match(icons,/stroke=1\.8/);
 for(const n of['lamp','arch','star8','quote','pin','feather','scale','graduation','compass','book-open','info','warning','check-circle','swords','mosque','family'])
  assert.ok(icons.includes(n+':')||icons.includes("'"+n+"'"),n)});
test('counting rule: union registry, Ibn Sad seed 27/47, dispute status, no single-number completeness',()=>{
 assert.equal(GHAZAWAT.filter(e=>e.inIbnSadSeed).length,27,'ghazawat seed');
 assert.equal(SARAYA.filter(e=>e.inIbnSadSeed).length,47,'saraya seed');
 assert.equal(GHAZAWAT.length,28,'union ghazawat = seed + Mutah classification dispute');
 assert.ok(SARAYA.length>=50,'union saraya beyond seed');
 for(const e of[...GHAZAWAT,...SARAYA])
  assert.ok(['agreed','classification-disputed','merge-split','pending-research'].includes(e.countStatus),e.id);
 const mutah=GHAZAWAT.find(e=>e.id==='mutah');
 assert.equal(mutah.countStatus,'classification-disputed');assert.equal(mutah.inIbnSadSeed,false);
 assert.equal(SARAYA.find(e=>e.id==='mutah-cross-ref').inIbnSadSeed,true);
 for(const id of['khandaq','banu-qurayza','hunayn','taif','khaybar','wadi-al-qura'])
  assert.equal(GHAZAWAT.find(e=>e.id===id).countStatus,'merge-split',id);
 const rep=coverageReport({ghazawat:GHAZAWAT,saraya:SARAYA,companions:COMPANIONS,sources:SOURCES,locations:LOCATIONS});
 assert.equal(rep.counting.ghazawat.seedPresent,27);assert.equal(rep.counting.ghazawat.seedCoveragePct,100);
 assert.equal(rep.counting.saraya.seedPresent,47);assert.equal(rep.counting.saraya.unionTotal,SARAYA.length);
 assert.ok(rep.counting.saraya.byCountStatus['classification-disputed']>=4);
 const enc=readFileSync(root+'src/pages/encyclopedia.js','utf8');
 assert.match(enc,/COUNT_HEADLINE/);assert.match(enc,/اختلاف العدّ بين المصادر/);
 assert.match(enc,/COUNTS_BY_SOURCE/);
 const data=readFileSync(root+'src/data/encyclopedia.js','utf8');
 for(const t of['زيد بن أرقم','جابر بن عبد الله','سعيد بن المسيب','ابن الجوزي','المسعودي','الحاكم','موسى بن عقبة'])
  assert.ok(data.includes(t),t);
 for(const f of['src/pages/encyclopedia.js','src/pages/admin.js','README.md','docs/PROGRESS.md','docs/KNOWN-ISSUES.md'])
  assert.ok(!readFileSync(root+f,'utf8').includes('اكتملت الموسوعة'),f)});
