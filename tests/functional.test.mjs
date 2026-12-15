// Scripted functional smoke with an in-memory localStorage harness.
// Test accounts exist only inside this harness, never in production UI.
import test from 'node:test';import assert from 'node:assert/strict';
const mem=new Map();
globalThis.localStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k)};
const auth=await import('../src/services/auth.js');
const repo=await import('../src/services/repository.js');
const L=await import('../src/services/learning.js');
const{PATHS,LESSONS}=await import('../src/data/content.js');
let admin,student,parent,teacher;
test('auth: register first=admin, verify, login/logout, recovery, suspension',async()=>{
 const a=await auth.register({name:'مدير',email:'admin@test.local',password:'password1',role:'student'});admin=a.user;assert.equal(admin.role,'admin');
 await auth.verifyEmail(a.code);assert.equal(auth.session().verified,true);
 const s=await auth.register({name:'طالب',email:'student@test.local',password:'password1',role:'student'});student=s.user;assert.equal(student.role,'student');
 parent=(await auth.register({name:'ولي',email:'parent@test.local',password:'password1',role:'parent'})).user;
 teacher=(await auth.register({name:'معلم',email:'teacher@test.local',password:'password1',role:'teacher'})).user;
 auth.logout();assert.equal(auth.session(),null);
 await assert.rejects(()=>auth.login('student@test.local','wrong-pass'));
 student=await auth.login('student@test.local','password1');assert.equal(student.email,'student@test.local');
 const code=await auth.requestRecovery('student@test.local');await auth.resetPassword('student@test.local',code,'newpassword1');
 student=await auth.login('student@test.local','newpassword1');
 auth.updateUser(admin,student.id,{suspended:true});auth.logout();
 await assert.rejects(()=>auth.login('student@test.local','newpassword1'),/موقوف/);
 auth.updateUser(admin,student.id,{suspended:false});student=await auth.login('student@test.local','newpassword1')});
test('permissions: student cannot use CMS/admin services',()=>{assert.throws(()=>repo.saveContent(student,{title:'x',description:'y',category:'meccan',type:'seerah',status:'draft',sources:[]}),/غير مصرّح/);
assert.throws(()=>repo.messages(student),/غير مصرّح/);assert.throws(()=>auth.updateUser(student,teacher.id,{role:'admin'}),/غير مصرّح/)});
test('content workflow draft->review->publish->archive, teacher cannot publish',()=>{
 const item=repo.saveContent(teacher,{id:'new',title:'درس اختباري',description:'وصف',body:['نص'],category:'meccan',type:'seerah',age:'family',level:'beginner',durationMin:5,objectives:['هدف'],sources:[{title:'ابن هشام'}],related:[],status:'draft',attachments:{}});
 assert.equal(item.status,'draft');assert.ok(!repo.published().some(i=>i.id===item.id));
 assert.throws(()=>repo.saveContent(teacher,{...item,status:'published'}),/النشر للإدارة/);
 repo.setContentStatus(teacher,item.id,'review');assert.equal(repo.contentById(item.id).status,'review');
 repo.setContentStatus(admin,item.id,'published');assert.ok(repo.published().some(i=>i.id===item.id));
 repo.setContentStatus(admin,item.id,'archived');assert.ok(!repo.published().some(i=>i.id===item.id));
 assert.throws(()=>repo.saveContent(admin,{...item,id:'new',status:'published',sources:[]}),/مصدر/)});
test('learning: completion points once, streak, badge, quiz attempt, certificate',()=>{
 assert.equal(L.pointsOf(student.id),0);
 assert.equal(L.completeLesson(student,LESSONS[0].id),true);assert.equal(L.completeLesson(student,LESSONS[0].id),false);
 assert.equal(L.pointsOf(student.id),20);assert.equal(L.streakOf(student.id),1);assert.ok(L.badgesOf(student.id).includes('badge-first-lesson'));
 const pct=L.recordAttempt(student,'quiz-1',9,10);assert.equal(pct,90);assert.ok(L.badgesOf(student.id).includes('badge-quiz-master'));
 const path=PATHS[0];path.lessonIds.forEach(id=>L.completeLesson(student,id));
 assert.equal(L.pathProgress(student.id,path).pct,100);assert.ok(L.certificatesOf(student.id).some(c=>c.pathId===path.id))});
test('parent link + teacher class/assignment/grade flow',()=>{
 const kid=L.linkChild(parent,student.linkCode);assert.equal(kid.id,student.id);assert.equal(L.childrenOf(parent.id).length,1);
 const cls=L.createClass(teacher,'فصل السيرة');L.joinClass(student,cls.joinCode);
 const asg=L.createAssignment(teacher,{classId:cls.id,title:'واجب',description:'اكتب ملخصًا',due:'2026-12-20'});
 assert.equal(L.assignmentsForStudent(student.id).length,1);
 L.submitAssignment(student,asg.id,'إجابتي');const sub=L.submissionsOf(asg.id)[0];assert.ok(sub);
 L.gradeSubmission(teacher,sub.id,95,'أحسنت');assert.equal(L.mySubmission(student.id,asg.id).grade,95);
 assert.ok(L.notificationsOf(student.id).length>=2)});
test('contact + admin notification + settings persist',()=>{
 const ref=repo.submitContact({name:'زائر',email:'v@test.local',topic:'عام',message:'رسالة اختبار كافية الطول'});assert.match(ref,/^SIRAJ-/);
 assert.equal(repo.messages(admin).length,1);
 const n=repo.sendNotification(admin,{role:'student',title:'تنبيه',body:'نص'});assert.ok(n>=1);
 repo.saveSettings(admin,{announcement:'إعلان'});assert.equal(repo.settings().announcement,'إعلان')});
