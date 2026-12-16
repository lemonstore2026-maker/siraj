import{PROFILE_SECTIONS,companionCompleteness,companionSections}from'../data/companions.js';
// Historical coverage tracker: completeness is COMPUTED from registry data.
// A short article is never "complete": deep status requires every criterion.
export const COMPLETENESS_CRITERIA={
 ghazwa:{minSources:2,minNarrativeChars:1200,required:['name','dateAH','locationId','overview','outcome','lessons'],detailedRequired:['background','causes','narrative','outcome','consequences']},
 sariyya:{minSources:1,minNarrativeChars:500,required:['name','dateAH','purpose','overview','outcome'],detailedRequired:['narrative','outcome']},
 companion:{minSources:2,minNarrativeChars:400,required:['name','biography','conversion','death','lessons','references'],detailedRequired:[]},
};
const textLen=v=>Array.isArray(v)?v.join(' ').length:String(v||'').length;
export function completenessOf(item,kind){
 const c=COMPLETENESS_CRITERIA[kind]||COMPLETENESS_CRITERIA.ghazwa;
 const missing=[];
 for(const f of c.required){const v=item[f]??item.detailed?.[f];if(v==null||v===''||(Array.isArray(v)&&!v.length))missing.push(f)}
 const sources=item.sources||item.references||item.detailed?.bibliography||[];
 if(sources.length<c.minSources)missing.push('sources>='+c.minSources);
 const narrative=kind==='companion'
  ?[item.biography,item.earlyLife,item.conversion,(item.majorEvents||[]).join(' ')].join(' ')
  :item.detailed?[item.detailed.background,item.detailed.context,item.detailed.causes,
     item.detailed.leadUp,...[].concat(item.detailed.narrative||[]),item.detailed.outcome,
     item.detailed.consequences].join(' ')
  :(item.narrative||item.overview||'');
 if(textLen(narrative)<c.minNarrativeChars)missing.push('narrative>='+c.minNarrativeChars+'chars');
 for(const f of c.detailedRequired){const v=item.detailed?.[f]??item[f];if(v==null||v===''||(Array.isArray(v)&&!v.length))missing.push('detailed.'+f)}
 const sectionInfo=kind==='companion'?companionCompleteness(item):null;
 const reviewed=item.verification==='verified'||item.verification?.sourcesChecked===true;
 if(!reviewed)missing.push('verification');
 const declared=item.status||'pending-research';
 const computed=missing.length===0?'deep':(declared==='pending-research'?'pending-research':'partial');
 return{declared,computed,missing,complete:computed==='deep',sectionPercent:sectionInfo?.percent??null,sectionInfo,
  honest:!(declared==='deep'&&computed!=='deep')};
}
export function coverageReport({ghazawat=[],saraya=[],companions=[],sources=[],locations=[]}={}){
 const tally=(list,kind)=>{const t={total:list.length,deep:0,partial:0,'pending-research':0,unverified:0,missingReferences:0,incomplete:[]};
  for(const i of list){const c=completenessOf(i,kind);t[c.computed]++;if(c.missing.includes('verification'))t.unverified++;
   if(c.missing.some(m=>m.startsWith('sources')))t.missingReferences++;
   if(!c.complete)t.incomplete.push({id:i.id,name:i.name,missing:c.missing,countStatus:i.countStatus||'agreed',inIbnSadSeed:!!i.inIbnSadSeed})}return t};
 const dupCheck=list=>{const seen={},dups=[];for(const i of list){const k=(i.name||'')+'|'+(i.dateAH||i.death?.yearAH||'');
   if(seen[k])dups.push({key:k,ids:[seen[k],i.id]});else seen[k]=i.id}return dups};
 const companionIds=new Set(companions.map(c=>c.id));
 const unconnected=[];
 for(const e of[...ghazawat,...saraya])for(const cid of e.companionIds||[])if(!companionIds.has(cid))unconnected.push({event:e.id,missingCompanion:cid});
 for(const c of companions)for(const r of c.related||[])if(!companionIds.has(r))unconnected.push({companion:c.id,missingRelated:r});
 const sorted=[...ghazawat,...saraya].filter(e=>e.dateSort!=null).sort((a,b)=>a.dateSort-b.dateSort);
 const gaps=[];for(let i=1;i<sorted.length;i++){const g=sorted[i].dateSort-sorted[i-1].dateSort;
  if(g>24)gaps.push({from:sorted[i-1].id,to:sorted[i].id,months:g})}
 const byCategory={};for(const c of companions)for(const cat of c.categories||[])byCategory[cat]=(byCategory[cat]||0)+1;
 const byPeriod={};for(const e of[...ghazawat,...saraya]){const y=e.dateSort?Math.floor(e.dateSort/12):'?';byPeriod[y+'هـ']=(byPeriod[y+'هـ']||0)+1}
 const compSections=companions.map(c=>({id:c.id,name:c.name,...companionCompleteness(c)}));
 const bySection={};for(const def of PROFILE_SECTIONS){const rows=companions.map(c=>companionSections(c).find(x=>x.id===def.id));
  bySection[def.id]={ar:def.ar,filled:rows.filter(x=>x.status==='filled').length,
   pending:rows.filter(x=>x.status==='pending').length,na:rows.filter(x=>x.status==='na').length}}
 const sourcesCoverage={byCategory:{},byPriority:{},
  backbone:sources.filter(x=>x.backbone).length,core:sources.filter(x=>x.core).length,
  primary:sources.filter(x=>x.primary).length};
 for(const x of sources){for(const c of x.categories||[])sourcesCoverage.byCategory[c]=(sourcesCoverage.byCategory[c]||0)+1;
  if(x.priority)sourcesCoverage.byPriority[x.priority]=(sourcesCoverage.byPriority[x.priority]||0)+1}
 const countingOf=(list,seedTotal)=>{const byCountStatus={};for(const i of list){const k=i.countStatus||'agreed';byCountStatus[k]=(byCountStatus[k]||0)+1}
  const seedPresent=list.filter(i=>i.inIbnSadSeed).length;
  return{unionTotal:list.length,seedTotal,seedPresent,seedCoveragePct:seedTotal?Math.round(seedPresent/seedTotal*100):0,
   unionBeyondSeed:list.length-seedPresent,byCountStatus}};
 const counting={headline:'27 غزوة و47 سرية عند ابن سعد، مع اختلاف المصادر بين 19 و27 غزوة وبين 36 وأكثر من 56 سرية وبعثًا',
  rule:'المقام سجل الاتحاد، والبذرة قائمة ابن سعد المفصلة؛ لا اكتمال برقم واحد.',
  ghazawat:countingOf(ghazawat,27),saraya:countingOf(saraya,47)};
 return{generatedAt:new Date().toISOString(),counting,
  totals:{ghazawat:ghazawat.length,saraya:saraya.length,biographies:companions.length,sources:sources.length,locations:locations.length,
   events:ghazawat.length+saraya.length},
  ghazawat:tally(ghazawat,'ghazwa'),saraya:tally(saraya,'sariyya'),companions:tally(companions,'companion'),
  companionsSections:{averagePercent:compSections.length?Math.round(compSections.reduce((a,x)=>a+x.percent,0)/compSections.length):0,
   completeFiles:compSections.filter(x=>x.percent===100).length,files:compSections,bySection},
  sourcesCoverage,
  duplicates:[...dupCheck(ghazawat),...dupCheck(saraya),...dupCheck(companions)],
  unconnected,chronologyGaps:gaps,byCompanionCategory:byCategory,byHijriYear:byPeriod,
  criteria:COMPLETENESS_CRITERIA,
  note:'الحالة محسوبة من البيانات: لا يُعدّ مقال مكتملًا إلا باستيفاء كل المعايير والمراجعة، ولا اكتمال للموسوعة برقم واحد؛ المقام سجل الاتحاد وبذرة العدّ ابن سعد 27/47.'};
}
