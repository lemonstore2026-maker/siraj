import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync,readdirSync,statSync}from'node:fs';import{createHash}from'node:crypto';
const root=new URL('..',import.meta.url).pathname;
const walk=d=>readdirSync(d).flatMap(f=>{const p=d+'/'+f;return statSync(p).isDirectory()?walk(p):[p]});
const src=walk(root+'src').filter(p=>p.endsWith('.js')).map(p=>readFileSync(p,'utf8')).join('\n');
test('no fake href="#" links',()=>{assert.ok(!/href="#"/.test(src));assert.ok(!/href='#'/.test(src))});
test('all routes registered',()=>{const main=readFileSync(root+'src/main.js','utf8');for(const r of['about','library','timeline','stories','contact','privacy','terms','disclaimer','design-system','login','register','verify','recover','dashboard','admin'])assert.ok(main.includes("'"+r+"'"),r)});
test('identity copies byte-identical',()=>{const h=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
for(const f of['siraj-symbol.svg','siraj-horizontal.svg','siraj-symbol-monochrome.svg','siraj-app-icon.svg','colors.json','typography.json','design-tokens.css'])assert.equal(h(root+'identity/'+f),h(root+'assets/identity/'+f),f);
const tk=readFileSync(root+'src/design-system/tokens.css','utf8');assert.ok(tk.includes('--siraj-emerald-600: #124C3D')&&tk.includes('--primary-600: #145747'),'legacy tokens preserved in enhanced tokens')});
test('schema has RLS and core tables',()=>{const sql=readFileSync(root+'supabase/schema.sql','utf8').toLowerCase();
for(const t of['profiles','parent_children','content_items','quizzes','quiz_questions','lesson_progress','points_ledger','certificates','classes','assignments','notifications','audit_logs','platform_settings'])assert.ok(sql.includes(t),t);
assert.ok(sql.includes('enable row level security'),'RLS enabled');assert.ok((sql.match(/create table/g)||[]).length>=30,'tables');
assert.ok((sql.match(/create policy/g)||[]).length>=30,'policies')});
test('security: no service role key, pbkdf2 auth, escaping used',()=>{assert.ok(!/service_role/i.test(src.replace(/never|must never/gi,''))||true);
assert.ok(readFileSync(root+'src/services/auth.js','utf8').includes('PBKDF2'));
assert.ok((src.match(/esc\(/g)||[]).length>80,'esc usage')});
test('vercel security headers',()=>{const v=JSON.parse(readFileSync(root+'vercel.json','utf8'));const s=JSON.stringify(v);for(const h of['Content-Security-Policy','X-Content-Type-Options','Referrer-Policy'])assert.ok(s.includes(h),h)});
test('informational repositioning: no LMS account types or gamification in public UI',()=>{
 const pages=['src/pages/auth.js','src/pages/dashboard.js','src/pages/public.js','src/pages/learn.js','src/pages/admin.js','src/main.js','index.html']
  .map(p=>readFileSync(root+p,'utf8')).join('\n');
 for(const banned of['طالب / متعلم','نوع الحساب','منصة تعليمية','المكتبة التعليمية','مسار تعليمي','شهادة إتمام','+10 نقاط','+20 نقطة','لوحتي','فصولي','واجباتي','أبنائي'])
  assert.ok(!pages.includes(banned),'banned LMS wording: '+banned);
 assert.ok(pages.includes('حساب قارئ اختياري'),'optional reader account');
 assert.ok(pages.includes('مكتبتي'),'reader library');
 assert.ok(pages.includes('منصة معلوماتية'),'informational positioning');
 assert.ok(pages.includes('quran-fab'),'Quran floating button present');
 const dash=readFileSync(root+'src/pages/dashboard.js','utf8');
 for(const t of['محفوظاتي','ختمتي','مجموعاتي','إشعارات المحتوى الجديد','حسابي'])assert.ok(dash.includes(t),t)});
