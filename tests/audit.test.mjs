import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
const root=new URL('../',import.meta.url).pathname;
const read=p=>fs.readFileSync(root+p,'utf8');
const walk=d=>fs.readdirSync(root+d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+e.name+'/'):[d+e.name]);
test('audit: exact burgundy palette tokens, no green visible in UI code',()=>{
 const tk=read('src/design-system/tokens.css');
 for(const t of['--burgundy-primary: #701F3D','--burgundy-deep: #481329','--burgundy-medium: #913B5C','--burgundy-muted: #B9788D','--burgundy-light: #E8CBD4','--ivory: #FAF7F3','--white: #FFFFFF','--gold: #C5A46D','--text-gray: #625B5E','--charcoal: #261D21'])
  assert.ok(tk.includes(t),t);
 const green=/#(124C3D|0B3028|145747|092F27|78AFA0|6F9B85|4F9690|1E6654|2E7D8C|BFE3D8|101B18|192923|20352D|30463C)\b/i;
 const files=[...walk('src/'),'index.html','manifest.webmanifest','assets/favicon.svg'];
 for(const f of files)assert.ok(!green.test(read(f)),'green in '+f)});
test('audit: contrast AA for text pairs',()=>{
 const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
 const cr=(a,b)=>{const[x,y]=[lum(a),lum(b)];return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 for(const[a,b]of[['#FFFFFF','#701F3D'],['#FFFFFF','#481329'],['#FFFFFF','#913B5C'],['#261D21','#FAF7F3'],['#625B5E','#FAF7F3'],['#701F3D','#FAF7F3'],['#913B5C','#FAF7F3'],['#7A5F2E','#FAF7F3'],['#481329','#E8CBD4'],['#FAF7F3','#261D21'],['#E8CBD4','#38101F']])
  assert.ok(cr(a,b)>=4.5,`${a} on ${b} = ${cr(a,b).toFixed(2)}`)});
test('audit: skip-link, nav active/aria, drawer, geolocation, cache v15',()=>{
 const main=read('src/main.js');
 assert.match(main,/skip-link/);assert.match(main,/preventDefault\(\)/);
 assert.match(main,/SECTION_OF/);assert.match(main,/aria-current="page"/);
 assert.match(main,/aria-expanded/);assert.match(main,/Escape/);
 assert.match(read('vercel.json'),/geolocation=\(self\)/);
 assert.match(read('sw.js'),/siraj-v16/);assert.match(read('index.html'),/\?v=16/);
 assert.match(read('index.html'),/theme-color" content="#701F3D"/);
 const css=read('src/design-system/app.css');
 assert.match(css,/@media\(max-width:640px\)/);assert.match(css,/\.quran-nav-btn.*display:none/s);
 assert.ok(fs.existsSync(root+'docs/AUDIT-2026-12-17.md'))});
