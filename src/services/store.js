// Central local-mode store. In production the same repository interfaces are
// backed by Supabase (Postgres + RLS); see docs/ARCHITECTURE.md.
const PREFIX='siraj.';
export const uid=(p='id')=>p+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
export const nowISO=()=>new Date().toISOString();
export function load(key,fallback){try{const v=localStorage.getItem(PREFIX+key);return v?JSON.parse(v):structuredClone(fallback)}catch{return structuredClone(fallback)}}
export function save(key,value){try{localStorage.setItem(PREFIX+key,JSON.stringify(value))}catch(e){console.error('[siraj] storage',e)}}
export const KEYS=['users','session','contentCustom','contentOverrides','contentDeleted','categoriesCustom','pathsCustom','quizzesCustom','progress','bookmarks','collections','attempts','points','notifications','activity','enrollments','weeklyGoals','reminders','certificates','classes','assignments','submissions','parentLinks','messages','audit','settings','media','lastPosition','codes','badgesEarned'];
export function audit(actor,action,detail=''){const log=load('audit',[]);log.unshift({id:uid('log'),actor:actor?actor.email:'system',role:actor?actor.role:'system',action,detail,at:nowISO()});save('audit',log.slice(0,500))}
export function notify(userId,title,body,type='info'){if(!userId)return;const n=load('notifications',[]);n.unshift({id:uid('ntf'),userId,title,body,type,read:false,at:nowISO()});save('notifications',n)}
export function download(filename,text,type='text/plain;charset=utf-8'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
export function toCSV(rows){if(!rows.length)return'';const cols=Object.keys(rows[0]);const q=v=>'"'+String(v??'').replaceAll('"','""')+'"';return cols.join(',')+'\n'+rows.map(r=>cols.map(c=>q(r[c])).join(',')).join('\n')}
