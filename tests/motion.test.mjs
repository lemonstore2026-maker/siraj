import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('motion module: reveal, counters, page-hero band, reduced-motion guard',()=>{
 const m=read('src/components/motion.js');
 assert.match(m,/IntersectionObserver/);assert.match(m,/prefers-reduced-motion/);
 assert.match(m,/applyPageHeroBand/);assert.match(m,/data-count/);assert.match(m,/initMotion/);
 for(const r of['companions','ghazawat','saraya','stories','timeline'])assert.ok(m.includes("'"+r+"'"),r);
 const main=read('src/main.js');
 assert.match(main,/from'\.\/components\/motion\.js'/);assert.match(main,/initMotion\(path\)/);
 assert.match(main,/quran-fab/)}); // floating Qur'an button intact
test('flat backgrounds + hero scene + counters wired on homepage',()=>{
 const pub=read('src/pages/public.js');
 assert.match(pub,/hero-scene/);assert.equal((pub.match(/data-count=/g)||[]).length,4);
 for(const c of['flat-ivory','flat-sand','flat-parchment','flat-emerald'])assert.ok(pub.includes(c),c);
 const css=read('src/design-system/app.css');
 for(const c of['.flat-emerald','.page-hero','.hero-scene','.js-motion .reveal','prefers-reduced-motion','.main-nav .nav-link{background:var(--gradient-brand-soft)'])
  assert.ok(css.includes(c),c)}); // header pills preserved
