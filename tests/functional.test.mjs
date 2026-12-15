// Scripted functional smoke with an in-memory localStorage harness.
// SIRAJ is informational: optional reader account + content-manager admin.
// No student/parent/teacher account types, classes, or gamification.
import test from 'node:test';import assert from 'node:assert/strict';
const mem=new Map();
globalThis.localStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k)};
const auth=await import('../src/services/auth.js');
const repo=await import('../src/services/repository.js');
const L=await import('../src/services/learning.js');
const{PATHS,LESSONS}=await import('../src/data/content.js');
let admin,reader;
test('auth: first account = content-manager admin, rest = readers (role input ignored)',async()=>{
 const a=await auth.register({name:'مدير المحتوى',email:'admin@test.local',password:'password1',role:'student'});admin=a.user;assert.equal(admin.role,'admin');
 await auth.verifyEmail(a.code);assert.equal(auth.session().verified,true);
 for(const role of['student','parent','teacher',undefined]){
   const r=(await auth.register({name:'قارئ',email:`reader-${role||'none'}@test.local`,password:'password1',role})).user;
   assert.equal(r.role,'reader',`role ${role} must become reader`)}
 reader=await auth.login('reader-student@test.local','password1');assert.equal(reader.role,'reader');
 auth.logout();assert.equal(auth.session(),null);
 await assert.rejects(()=>auth.login('reader-student@test.local','wrong-pass'));
 const code=await auth.requestRecovery('reader-student@test.local');await auth.resetPassword('reader-student@test.local',code,'newpassword1');
 reader=await auth.login('reader-student@test.local','newpassword1');
 auth.updateUser(admin,reader.id,{suspended:true});auth.logout();
 await assert.rejects(()=>auth.login('reader-student@test.local','newpassword1'),/موقوف/);
 auth.updateUser(admin,reader.id,{suspended:false});reader=await auth.login('reader-student@test.local','newpassword1')});
test('permissions: reader cannot use CMS/admin services',()=>{
 assert.throws(()=>repo.saveContent(reader,{title:'x',description:'y',category:'meccan',type:'seerah',status:'draft',sources:[]}),/غير مصرّح/);
 assert.throws(()=>repo.messages(reader),/غير مصرّح/);
 assert.throws(()=>auth.updateUser(reader,reader.id,{role:'admin'}),/غير مصرّح/)});
test('content workflow draft->review->publish->archive (admin only)',()=>{
 const item=repo.saveContent(admin,{id:'new',title:'حكاية اختبارية',description:'وصف',body:['نص'],category:'meccan',type:'seerah',age:'family',level:'beginner',durationMin:5,objectives:['معرفة'],sources:[{title:'ابن هشام'}],related:[],status:'draft',attachments:{}});
 assert.equal(item.status,'draft');assert.ok(!repo.published().some(i=>i.id===item.id));
 repo.setContentStatus(admin,item.id,'review');assert.equal(repo.contentById(item.id).status,'review');
 repo.setContentStatus(admin,item.id,'published');assert.ok(repo.published().some(i=>i.id===item.id));
 repo.setContentStatus(admin,item.id,'archived');assert.ok(!repo.published().some(i=>i.id===item.id));
 assert.throws(()=>repo.saveContent(admin,{...item,id:'new',status:'published',sources:[]}),/مصدر/)});
test('reading progress without gamification: no points/badges/certificates issued',()=>{
 assert.equal(L.completeLesson(reader,LESSONS[0].id),true);
 assert.equal(L.completeLesson(reader,LESSONS[0].id),false);
 assert.equal(L.pointsOf(reader.id),0);
 assert.equal(L.badgesOf(reader.id).length,0);
 const pct=L.recordAttempt(reader,'quiz-1',9,10);assert.equal(pct,90);
 assert.equal(L.pointsOf(reader.id),0);
 const path=PATHS[0];path.lessonIds.forEach(id=>L.completeLesson(reader,id));
 assert.equal(L.pathProgress(reader.id,path).pct,100);
 assert.equal(L.certificatesOf(reader.id).length,0);
 assert.equal(L.toggleBookmark(reader,LESSONS[0].id),true);
 assert.ok(L.bookmarksOf(reader.id).includes(LESSONS[0].id))});
test('contact + new-content notification to readers + settings persist',()=>{
 const ref=repo.submitContact({name:'زائر',email:'v@test.local',topic:'عام',message:'رسالة اختبار كافية الطول'});assert.match(ref,/^SIRAJ-/);
 assert.equal(repo.messages(admin).length,1);
 const n=repo.sendNotification(admin,{role:'reader',title:'حكاية جديدة',body:'نص'});assert.ok(n>=1);
 assert.ok(L.notificationsOf(reader.id).some(x=>x.title==='حكاية جديدة'));
 repo.saveSettings(admin,{announcement:'إعلان'});assert.equal(repo.settings().announcement,'إعلان')});
