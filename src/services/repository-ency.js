// Encyclopedia registries repository (companions, ghazawat/saraya,
// sources, locations) — split from repository.js in v16 perf so content
// routes don't pull the 347KB companions+encyclopedia data seeds.
import{load,save,uid,nowISO,audit}from'./store.js';
import{requireRole}from'./auth.js';
// ---- Encyclopedia registries: companions, ghazawat/saraya, sources, locations
import{COMPANIONS}from'../data/companions.js';
import{GHAZAWAT,SARAYA,SOURCES,LOCATIONS}from'../data/encyclopedia.js';
function registry(seed,key){const over=load(key+'Overrides',{}),del=load(key+'Deleted',[]);
 return[...seed.map(i=>({...i,...(over[i.id]||{})})),...load(key+'Custom',[])].filter(i=>!del.includes(i.id))}
function saveRegistry(actor,key,seed,item,label){
 requireRole(actor,['admin']);
 
 if(!item.name?.trim()&&!item.title?.trim())throw new Error('الاسم/العنوان مطلوب');
 const prev=registry(seed,key).find(x=>x.id===item.id);
 item={...prev,...item,updatedAt:nowISO(),
  revisions:[...(prev?.revisions||item.revisions||[]),
   {at:nowISO(),editor:actor.email||actor.name,note:item.revisionNote||'تحرير عبر لوحة الإدارة'}]};
 delete item.revisionNote;
 if(!item.id||item.id.startsWith('new')){item.id=uid(key.slice(0,3));const c=load(key+'Custom',[]);c.unshift(item);save(key+'Custom',c)}
 else if(load(key+'Custom',[]).some(x=>x.id===item.id))save(key+'Custom',load(key+'Custom',[]).map(x=>x.id===item.id?item:x));
 else{const o=load(key+'Overrides',{});o[item.id]=item;save(key+'Overrides',o)}
 audit(actor,key+'_save',(item.name||item.title)+' ['+(item.status||'')+']');return item}
function setRegistryStatus(actor,key,seed,id,status,note=''){
 requireRole(actor,['admin']);
 if(['published','archived'].includes(status))requireRole(actor,['admin']);
 const item=registry(seed,key).find(x=>x.id===id);if(!item)throw new Error('العنصر غير موجود');
 if(status==='published'&&!(item.sources?.length||item.references?.length))throw new Error('لا يمكن النشر دون مصدر');
 return saveRegistry(actor,key,seed,{...item,status,revisionNote:note||('تغيير الحالة إلى '+status)},key)}
function deleteRegistry(actor,key,id){requireRole(actor,['admin']);
 save(key+'Custom',load(key+'Custom',[]).filter(x=>x.id!==id));
 const del=load(key+'Deleted',[]);if(!del.includes(id))del.push(id);save(key+'Deleted',del);
 audit(actor,key+'_delete',id)}
export const companions=()=>registry(COMPANIONS,'companions');
export const publishedCompanions=()=>companions().filter(c=>c.status==='published');
export const companionById=id=>companions().find(c=>c.id===id);
export const saveCompanion=(actor,item)=>saveRegistry(actor,'companions',COMPANIONS,item);
export const setCompanionStatus=(actor,id,st,note)=>setRegistryStatus(actor,'companions',COMPANIONS,id,st,note);
export const deleteCompanion=(actor,id)=>deleteRegistry(actor,'companions',id);
export const ghazawat=()=>registry(GHAZAWAT,'ghazawat').map(e=>({...e,registry:'ghazawat'})).sort((a,b)=>(a.dateSort||0)-(b.dateSort||0));
export const saraya=()=>registry(SARAYA,'saraya').map(e=>({...e,registry:'saraya'})).sort((a,b)=>(a.dateSort||0)-(b.dateSort||0));
export const historicalEvents=()=>[...ghazawat(),...saraya()];
export const eventById=id=>historicalEvents().find(e=>e.id===id);
export const saveEvent=(actor,item)=>saveRegistry(actor,item.registry==='saraya'?'saraya':'ghazawat',item.registry==='saraya'?SARAYA:GHAZAWAT,item);
export const setEventStatus=(actor,item,st,note)=>setRegistryStatus(actor,item.registry==='saraya'?'saraya':'ghazawat',item.registry==='saraya'?SARAYA:GHAZAWAT,item.id,st,note);
export const deleteEvent=(actor,item)=>deleteRegistry(actor,item.registry==='saraya'?'saraya':'ghazawat',item.id);
export const sourcesLib=()=>registry(SOURCES,'sources');
export const sourceById=id=>sourcesLib().find(s=>s.id===id);
export const saveSource=(actor,item)=>saveRegistry(actor,'sources',SOURCES,item);
export const deleteSource=(actor,id)=>deleteRegistry(actor,'sources',id);
export const locations=()=>registry(LOCATIONS,'locations');
export const locationById=id=>locations().find(l=>l.id===id);
export const saveLocation=(actor,item)=>saveRegistry(actor,'locations',LOCATIONS,item);
export const deleteLocation=(actor,id)=>deleteRegistry(actor,'locations',id);
