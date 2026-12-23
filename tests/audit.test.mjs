import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
const root=new URL('../',import.meta.url).pathname;
const read=p=>fs.readFileSync(root+p,'utf8');
const walk=d=>fs.readdirSync(root+d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+e.name+'/'):[d+e.name]);
test('audit: exact emerald palette tokens, no burgundy left in UI code',()=>{
 const tk=read('src/design-system/tokens.css');
 for(const t of['--emerald-primary: #124C3D','--emerald-deep: #0B2F26','--emerald-medium: #176B50','--emerald-muted: #78AFA0','--emerald-light: #DDE9DC','--ivory: #F7F3E9','--white: #FFFFFF','--gold: #C6A15B','--text-gray: #55615A','--charcoal: #202522'])
  assert.ok(tk.includes(t),t);
 const green=/#(701F3D|481329|913B5C|B9788D|E8CBD4|5C1A33|38101F)\b/i;
 const files=[...walk('src/'),'index.html','manifest.webmanifest','assets/favicon.svg'];
 for(const f of files)assert.ok(!green.test(read(f)),'burgundy in '+f)});
test('audit: contrast AA for text pairs',()=>{
 const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
 const cr=(a,b)=>{const[x,y]=[lum(a),lum(b)];return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 for(const[a,b]of[['#FFFFFF','#124C3D'],['#FFFFFF','#0B2F26'],['#FFFFFF','#176B50'],['#202522','#F7F3E9'],['#55615A','#F7F3E9'],['#124C3D','#F7F3E9'],['#176B50','#F7F3E9'],['#7A5F2E','#F7F3E9'],['#0B2F26','#DDE9DC'],['#F7F3E9','#202522'],['#DDE9DC','#10362B']])
  assert.ok(cr(a,b)>=4.5,`${a} on ${b} = ${cr(a,b).toFixed(2)}`)});
test('audit: skip-link, nav active/aria, drawer, geolocation, cache v15',()=>{
 const main=read('src/main.js');
 assert.match(main,/skip-link/);assert.match(main,/preventDefault\(\)/);
 assert.match(main,/SECTION_OF/);assert.match(main,/aria-current="page"/);
 assert.match(main,/aria-expanded/);assert.match(main,/Escape/);
 assert.match(read('vercel.json'),/geolocation=\(self\)/);
 assert.match(read('sw.js'),/siraj-v33/);assert.match(read('index.html'),/\?v=33/);
 assert.match(read('index.html'),/theme-color" content="#124C3D"/);
 const css=read('src/design-system/app.css');
 assert.match(css,/@media\(max-width:640px\)/);assert.ok(!main.includes('quran-nav-btn')&&!css.includes('quran-nav-btn'),'v30 header quran button removed, FAB only');
 assert.ok(fs.existsSync(root+'docs/AUDIT-2026-12-17.md'))});
