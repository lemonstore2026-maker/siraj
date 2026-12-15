// Repository / API adapter layer. UI never touches storage directly.
// Local mode: seed data + persisted overrides. Supabase mode: same methods
// map to PostgREST queries guarded by RLS (see supabase/schema.sql).
import{CATEGORIES,LESSONS,STORIES,PATHS,QUIZZES,TIMELINE}from'../data/content.js';
import{load,save,uid,nowISO,audit,notify}from'./store.js';
import{validateContent}from'./validation.js';
import{requireRole,users,publicUser}from'./auth.js';
export const settings=()=>({siteName:'سِراج',announcement:'',supportEmail:'',...load('settings',{})});
export function saveSettings(actor,patch){requireRole(actor,['admin']);save('settings',{...settings(),...patch});audit(actor,'settings_update',JSON.stringify(patch))}
export const categories=()=>[...CATEGORIES,...load('categoriesCustom',[])];
export function saveCategory(actor,c){requireRole(actor,['admin']);if(!c.ar?.trim())throw new Error('اسم التصنيف مطلوب');const list=load('categoriesCustom',[]);c.id=c.id||uid('cat');const i=list.findIndex(x=>x.id===c.id);i>=0?list[i]=c:list.push(c);save('categoriesCustom',list);audit(actor,'category_save',c.ar);return c}
export function deleteCategory(actor,id){requireRole(actor,['admin']);save('categoriesCustom',load('categoriesCustom',[]).filter(x=>x.id!==id));audit(actor,'category_delete',id)}
export function allContent(){const over=load('contentOverrides',{}),del=load('contentDeleted',[]);const seed=[...LESSONS,...STORIES].map(i=>({...i,...(over[i.id]||{})}));return[...seed,...load('contentCustom',[])].filter(i=>!del.includes(i.id))}
export const published=()=>allContent().filter(i=>i.status==='published');
export const contentById=id=>allContent().find(i=>i.id===id);
export function saveContent(actor,item){requireRole(actor,['admin','teacher']);const errs=validateContent(item);if(errs.length)throw new Error(errs.join('، '));if(actor.role==='teacher'&&item.status==='published')throw new Error('النشر للإدارة فقط — أرسل للمراجعة');item={...item,updatedAt:nowISO()};if(!item.id||item.id.startsWith('new')){item.id=uid('cnt');item.addedAt=nowISO().slice(0,10);const c=load('contentCustom',[]);c.unshift(item);save('contentCustom',c)}else if(load('contentCustom',[]).some(x=>x.id===item.id)){save('contentCustom',load('contentCustom',[]).map(x=>x.id===item.id?item:x))}else{const o=load('contentOverrides',{});o[item.id]=item;save('contentOverrides',o)}audit(actor,'content_save',item.title+' ['+item.status+']');return item}
export function setContentStatus(actor,id,status,note=''){requireRole(actor,['admin','teacher']);if(['published','archived'].includes(status))requireRole(actor,['admin']);const item=contentById(id);if(!item)throw new Error('المحتوى غير موجود');const saved=saveContent(actor.role==='admin'?actor:{...actor,role:'teacher'},{...item,status,reviewNote:note});if(status==='published')users().forEach(u=>notify(u.id,'محتوى جديد في سِراج',item.title,'content'));audit(actor,'content_'+status,item.title+(note?' — '+note:''));return saved}
export function deleteContent(actor,id){requireRole(actor,['admin']);save('contentCustom',load('contentCustom',[]).filter(x=>x.id!==id));const del=load('contentDeleted',[]);if(!del.includes(id))del.push(id);save('contentDeleted',del);audit(actor,'content_delete',id)}
export const paths=()=>[...PATHS,...load('pathsCustom',[])];
export function savePath(actor,p){requireRole(actor,['admin','teacher']);if(!p.title?.trim())throw new Error('عنوان المسار مطلوب');p.id=p.id&&!p.id.startsWith('new')?p.id:uid('path');const list=load('pathsCustom',[]);const i=list.findIndex(x=>x.id===p.id);i>=0?list[i]=p:list.push(p);save('pathsCustom',list);audit(actor,'path_save',p.title);return p}
export function deletePath(actor,id){requireRole(actor,['admin']);save('pathsCustom',load('pathsCustom',[]).filter(x=>x.id!==id));audit(actor,'path_delete',id)}
export const quizzes=()=>[...QUIZZES,...load('quizzesCustom',[])];
export function saveQuiz(actor,q){requireRole(actor,['admin','teacher']);if(!q.title?.trim()||!q.questions?.length)throw new Error('الاختبار يحتاج عنوانًا وأسئلة');q.id=q.id&&!q.id.startsWith('new')?q.id:uid('quiz');const list=load('quizzesCustom',[]);const i=list.findIndex(x=>x.id===q.id);i>=0?list[i]=q:list.push(q);save('quizzesCustom',list);audit(actor,'quiz_save',q.title);return q}
export function deleteQuiz(actor,id){requireRole(actor,['admin']);save('quizzesCustom',load('quizzesCustom',[]).filter(x=>x.id!==id));audit(actor,'quiz_delete',id)}
export const timeline=()=>[...TIMELINE].sort((a,b)=>a.sort-b.sort);
export function submitContact(data){if(!data.name?.trim()||!data.message?.trim())throw new Error('الاسم والرسالة مطلوبان');const ref='SIRAJ-'+Math.random().toString(36).slice(2,8).toUpperCase();const list=load('messages',[]);list.unshift({id:uid('msg'),ref,...data,at:nowISO(),status:'new'});save('messages',list);return ref}
export const messages=actor=>{requireRole(actor,['admin']);return load('messages',[])};
export function sendNotification(actor,{role,title,body}){requireRole(actor,['admin']);if(!title?.trim())throw new Error('عنوان الإشعار مطلوب');const targets=users().filter(u=>role==='all'||u.role===role);targets.forEach(u=>notify(u.id,title,body,'admin'));audit(actor,'notification_send',role+': '+title);return targets.length}
export function registerMedia(actor,m){requireRole(actor,['admin','teacher']);if(!m.title?.trim()||!/^https:\/\//.test(m.url||''))throw new Error('عنوان ورابط https صحيح مطلوبان');m={id:uid('med'),...m,at:nowISO(),by:actor.email};const list=load('media',[]);list.unshift(m);save('media',list);audit(actor,'media_register',m.title);return m}
export const mediaList=()=>load('media',[]);
export function deleteMedia(actor,id){requireRole(actor,['admin']);save('media',load('media',[]).filter(x=>x.id!==id));audit(actor,'media_delete',id)}
export const allUsers=actor=>{requireRole(actor,['admin','teacher','parent']);return users().map(publicUser)};
// ---- Encyclopedia registries: companions, ghazawat/saraya, sources, locations
import{COMPANIONS}from'../data/companions.js';
import{GHAZAWAT,SARAYA,SOURCES,LOCATIONS}from'../data/encyclopedia.js';
function registry(seed,key){const over=load(key+'Overrides',{}),del=load(key+'Deleted',[]);
 return[...seed.map(i=>({...i,...(over[i.id]||{})})),...load(key+'Custom',[])].filter(i=>!del.includes(i.id))}
function saveRegistry(actor,key,seed,item,label){
 requireRole(actor,['admin','teacher']);
 if(actor.role==='teacher'&&item.status==='published')throw new Error('النشر للإدارة فقط — أرسل للمراجعة');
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
 requireRole(actor,['admin','teacher']);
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
