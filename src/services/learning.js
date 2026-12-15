// Learning engine: progress, points ledger, streaks, badges, certificates,
// collections, classes, assignments, parent links — all computed from real
// persisted records. New users see real zeros.
import{load,save,uid,nowISO,audit,notify}from'./store.js';
import{BADGES,CHALLENGES}from'../data/content.js';
import{paths,contentById}from'./repository.js';
import{users,publicUser,requireRole}from'./auth.js';
const day=()=>new Date().toISOString().slice(0,10);
export const progressOf=uidv=>load('progress',{})[uidv]||{};
export function logActivity(userId,type,ref){const a=load('activity',[]);a.unshift({id:uid('act'),userId,type,ref,day:day(),at:nowISO()});save('activity',a.slice(0,2000))}
export function award(userId,points,reason,ref){const p=load('points',[]);if(ref&&p.some(x=>x.userId===userId&&x.ref===ref))return 0;p.unshift({id:uid('pts'),userId,points,reason,ref,at:nowISO()});save('points',p);return points}
export const pointsOf=uidv=>load('points',[]).filter(p=>p.userId===uidv).reduce((s,p)=>s+p.points,0);
export const levelOf=pts=>({level:Math.floor(pts/200)+1,into:pts%200,next:200});
export function streakOf(uidv){const days=[...new Set(load('activity',[]).filter(a=>a.userId===uidv).map(a=>a.day))].sort().reverse();if(!days.length)return 0;let streak=0;const d=new Date();if(days[0]!==day())d.setDate(d.getDate()-1);for(const x of days){if(x===d.toISOString().slice(0,10)){streak++;d.setDate(d.getDate()-1)}else break}return streak}
export function pathProgress(userId,path){const done=progressOf(userId);const total=path.lessonIds.length;const completed=path.lessonIds.filter(id=>done[id]?.completedAt).length;return{completed,total,pct:total?Math.round(completed/total*100):0}}
function checkBadges(user){const earned=load('badgesEarned',{});const mine=new Set(earned[user.id]||[]);const done=Object.values(progressOf(user.id)).filter(p=>p.completedAt).length;const pts=pointsOf(user.id);const bestQuiz=Math.max(0,...load('attempts',[]).filter(a=>a.userId===user.id).map(a=>a.pct));const doneIds=Object.entries(progressOf(user.id)).filter(([,p])=>p.completedAt).map(([id])=>id);
const rules={'badge-first-lesson':done>=1,'badge-hijra':doneIds.some(id=>contentById(id)?.category==='migration'),'badge-storyteller':doneIds.filter(id=>contentById(id)?.type==='story').length>=3,'badge-quiz-master':bestQuiz>=90,'badge-seerah-complete':paths().some(p=>pathProgress(user.id,p).pct===100),'badge-character':doneIds.some(id=>contentById(id)?.category==='character'),'first-lesson':done>=1,'quiz-master':bestQuiz>=90};let changed=false;for(const b of BADGES){if(rules[b.id]&&!mine.has(b.id)){mine.add(b.id);changed=true;notify(user.id,'شارة جديدة: '+b.title,b.description,'achievement')}}if(changed){earned[user.id]=[...mine];save('badgesEarned',earned)}return[...mine]}
export const badgesOf=uidv=>load('badgesEarned',{})[uidv]||[];
export function completeLesson(user,lessonId){const all=load('progress',{});all[user.id]=all[user.id]||{};const already=!!all[user.id][lessonId]?.completedAt;all[user.id][lessonId]={...all[user.id][lessonId],completedAt:all[user.id][lessonId]?.completedAt||nowISO()};save('progress',all);if(!already){logActivity(user.id,'lesson_complete',lessonId);award(user.id,20,'إتمام درس','lesson:'+lessonId);load('parentLinks',[]).filter(l=>l.childId===user.id).forEach(l=>notify(l.parentId,'تقدّم جديد لابنك/ابنتك',user.name+' أتمّ درسًا: '+(contentById(lessonId)?.title||''),'parent'));for(const p of paths()){if(pathProgress(user.id,p).pct===100)issueCertificate(user,p)}checkBadges(user)}return!already}
export function uncompleteLesson(user,lessonId){const all=load('progress',{});if(all[user.id]?.[lessonId])delete all[user.id][lessonId].completedAt;save('progress',all)}
export function savePosition(user,lessonId,scroll){const all=load('lastPosition',{});all[user.id]={lessonId,scroll,at:nowISO()};save('lastPosition',all);const p=load('progress',{});p[user.id]=p[user.id]||{};p[user.id][lessonId]={...p[user.id][lessonId],scroll};save('progress',p)}
export const lastPosition=uidv=>load('lastPosition',{})[uidv]||null;
export function toggleBookmark(user,id){const all=load('bookmarks',{});all[user.id]=all[user.id]||[];const i=all[user.id].indexOf(id);i>=0?all[user.id].splice(i,1):all[user.id].push(id);save('bookmarks',all);return i<0}
export const bookmarksOf=uidv=>load('bookmarks',{})[uidv]||[];
export const collectionsOf=uidv=>load('collections',[]).filter(c=>c.userId===uidv);
export function createCollection(user,title){if(!title?.trim())throw new Error('اسم المجموعة مطلوب');const list=load('collections',[]);const c={id:uid('col'),userId:user.id,title:title.trim(),items:[],at:nowISO()};list.unshift(c);save('collections',list);return c}
export function collectionToggle(user,colId,itemId){const list=load('collections',[]);const c=list.find(x=>x.id===colId&&x.userId===user.id);if(!c)throw new Error('المجموعة غير موجودة');const i=c.items.indexOf(itemId);i>=0?c.items.splice(i,1):c.items.push(itemId);save('collections',list);return c}
export function deleteCollection(user,colId){save('collections',load('collections',[]).filter(c=>!(c.id===colId&&c.userId===user.id)))}
export function recordAttempt(user,quizId,score,total){const pct=total?Math.round(score/total*100):0;const list=load('attempts',[]);list.unshift({id:uid('att'),userId:user.id,quizId,score,total,pct,at:nowISO()});save('attempts',list);logActivity(user.id,'quiz_attempt',quizId);award(user.id,Math.round(pct/5),'نتيجة اختبار','quiz:'+quizId+':'+pct);checkBadges(user);return pct}
export const attemptsOf=uidv=>load('attempts',[]).filter(a=>a.userId===uidv);
export function enroll(user,pathId){const all=load('enrollments',{});all[user.id]=[...new Set([...(all[user.id]||[]),pathId])];save('enrollments',all)}
export const enrollmentsOf=uidv=>load('enrollments',{})[uidv]||[];
export function setWeeklyGoal(user,n){const all=load('weeklyGoals',{});all[user.id]=Math.max(1,Math.min(30,Number(n)||3));save('weeklyGoals',all);return all[user.id]}
export const weeklyGoalOf=uidv=>load('weeklyGoals',{})[uidv]||null;
export function weeklyDone(uidv){const since=Date.now()-7*864e5;return load('activity',[]).filter(a=>a.userId===uidv&&a.type==='lesson_complete'&&new Date(a.at)>since).length}
export const challengesFor=uidv=>CHALLENGES.map(c=>({...c,current:c.unit==='دروس'||c.unit==='lessons'?weeklyDone(uidv):c.unit==='قصص'?Object.entries(progressOf(uidv)).filter(([id,p])=>p.completedAt&&contentById(id)?.type==='story').length:c.unit==='اختبارات'?new Set(attemptsOf(uidv).map(a=>a.quizId)).size:pointsOf(uidv)}));
export function issueCertificate(user,path){const list=load('certificates',[]);if(list.some(c=>c.userId===user.id&&c.pathId===path.id))return null;const cert={id:uid('cert'),code:'SIRAJ-CERT-'+Math.random().toString(36).slice(2,8).toUpperCase(),userId:user.id,userName:user.name,pathId:path.id,pathTitle:path.title,at:nowISO()};list.unshift(cert);save('certificates',list);notify(user.id,'شهادة إتمام جديدة',path.title,'achievement');return cert}
export const certificatesOf=uidv=>load('certificates',[]).filter(c=>c.userId===uidv);
export function setReminder(user,time,text){const all=load('reminders',{});all[user.id]={time,text};save('reminders',all);notify(user.id,'تذكير تعلّم مضبوط',text+' — '+time,'reminder')}
export const reminderOf=uidv=>load('reminders',{})[uidv]||null;
export const notificationsOf=uidv=>load('notifications',[]).filter(n=>n.userId===uidv);
export function markRead(user,id){const list=load('notifications',[]);list.forEach(n=>{if(n.userId===user.id&&(id==='all'||n.id===id))n.read=true});save('notifications',list)}
// Parent
export function linkChild(parent,codeOrEmail){requireRole(parent,['parent','admin']);const child=users().find(u=>u.role==='student'&&(u.linkCode===codeOrEmail.trim().toUpperCase()||u.email===codeOrEmail.trim().toLowerCase()));if(!child)throw new Error('لم نجد طالبًا بهذا الرمز/البريد');const list=load('parentLinks',[]);if(list.some(l=>l.parentId===parent.id&&l.childId===child.id))throw new Error('مرتبط بالفعل');list.push({id:uid('lnk'),parentId:parent.id,childId:child.id,at:nowISO()});save('parentLinks',list);notify(child.id,'تم ربط حساب ولي أمر',parent.name,'parent');return publicUser(child)}
export const childrenOf=pid=>load('parentLinks',[]).filter(l=>l.parentId===pid).map(l=>publicUser(users().find(u=>u.id===l.childId))).filter(Boolean);
export function unlinkChild(parent,childId){save('parentLinks',load('parentLinks',[]).filter(l=>!(l.parentId===parent.id&&l.childId===childId)))}
// Teacher classes & assignments
export function createClass(teacher,name){requireRole(teacher,['teacher','admin']);if(!name?.trim())throw new Error('اسم الفصل مطلوب');const list=load('classes',[]);const c={id:uid('cls'),teacherId:teacher.id,name:name.trim(),joinCode:'CLS-'+Math.random().toString(36).slice(2,7).toUpperCase(),members:[],at:nowISO()};list.unshift(c);save('classes',list);audit(teacher,'class_create',name);return c}
export const classesOf=tid=>load('classes',[]).filter(c=>c.teacherId===tid);
export const myClasses=uidv=>load('classes',[]).filter(c=>c.members.includes(uidv));
export function joinClass(student,code){const list=load('classes',[]);const c=list.find(x=>x.joinCode===code.trim().toUpperCase());if(!c)throw new Error('رمز فصل غير صحيح');if(!c.members.includes(student.id))c.members.push(student.id);save('classes',list);notify(c.teacherId,'طالب جديد في فصلك',student.name+' — '+c.name,'class');return c}
export function createAssignment(teacher,{classId,title,description,due}){requireRole(teacher,['teacher','admin']);if(!title?.trim())throw new Error('عنوان الواجب مطلوب');const cls=load('classes',[]).find(c=>c.id===classId);if(!cls)throw new Error('اختر فصلًا');const list=load('assignments',[]);const a={id:uid('asg'),teacherId:teacher.id,classId,title:title.trim(),description,due,at:nowISO()};list.unshift(a);save('assignments',list);cls.members.forEach(m=>notify(m,'واجب جديد',title,'assignment'));audit(teacher,'assignment_create',title);return a}
export const assignmentsForTeacher=tid=>load('assignments',[]).filter(a=>a.teacherId===tid);
export const assignmentsForStudent=uidv=>{const ids=myClasses(uidv).map(c=>c.id);return load('assignments',[]).filter(a=>ids.includes(a.classId))};
export function submitAssignment(student,assignmentId,text){if(!text?.trim())throw new Error('اكتب إجابتك');const list=load('submissions',[]);const ex=list.find(s=>s.assignmentId===assignmentId&&s.studentId===student.id);if(ex){ex.text=text;ex.at=nowISO()}else list.unshift({id:uid('sub'),assignmentId,studentId:student.id,text,grade:null,feedback:'',at:nowISO()});save('submissions',list);logActivity(student.id,'assignment_submit',assignmentId)}
export const submissionsOf=aid=>load('submissions',[]).filter(s=>s.assignmentId===aid);
export const mySubmission=(uidv,aid)=>load('submissions',[]).find(s=>s.studentId===uidv&&s.assignmentId===aid);
export function gradeSubmission(teacher,subId,grade,feedback){requireRole(teacher,['teacher','admin']);const list=load('submissions',[]);const s=list.find(x=>x.id===subId);if(!s)throw new Error('التسليم غير موجود');s.grade=Number(grade);s.feedback=feedback;save('submissions',list);notify(s.studentId,'تم تقييم واجبك','الدرجة: '+grade+(feedback?' — '+feedback:''),'assignment')}
export const activityOf=uidv=>load('activity',[]).filter(a=>a.userId===uidv);
