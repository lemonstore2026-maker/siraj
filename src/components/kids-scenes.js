// SIRAJ kids illustrated scenes — landscapes, objects, animals, architecture only.
// Never depict Prophet Muhammad ﷺ; no faces or portraits of companions.
export const SCENE_TYPES=['desert','palms','camel','kaaba','cave','ship','madinah','market','stars','well','tent','mountains','birds','cloth','adhan','garden','road','palace','scroll','dates'];
export const PALETTES=[
 {sky:'#E8CBD4',sky2:'#FAF7F3',sun:'#E4D2AE',far:'#B9788D',near:'#701F3D',sand:'#EFDCE3',accent:'#C5A46D'},
 {sky:'#E4D2AE',sky2:'#E4D2AE',sun:'#C5A46D',far:'#C5A46D',near:'#7A5F2E',sand:'#E4D2AE',accent:'#701F3D'},
 {sky:'#481329',sky2:'#701F3D',sun:'#FAF7F3',far:'#913B5C',near:'#481329',sand:'#913B5C',accent:'#E4D2AE'},
 {sky:'#E8CBD4',sky2:'#FAF7F3',sun:'#C5A46D',far:'#B9788D',near:'#701F3D',sand:'#EFDCE3',accent:'#C5A46D'},
];
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function palm(x,y,s,c){return`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 C6 -34 4 -62 -4 -88" stroke="#7A5F2E" stroke-width="9" fill="none" stroke-linecap="round"/><g stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"><path d="M-4 -88 C-38 -108 -58 -100 -72 -84"/><path d="M-4 -88 C-24 -116 -48 -118 -62 -108"/><path d="M-4 -88 C16 -114 40 -116 56 -104"/><path d="M-4 -88 C30 -102 52 -92 64 -74"/><path d="M-4 -88 C-2 -118 12 -130 26 -132"/></g><circle cx="-10" cy="-80" r="7" fill="#C5A46D"/><circle cx="4" cy="-76" r="7" fill="#C5A46D"/></g>`}
function camel(x,y,s,c){return`<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M-58 0 q6-34 34-36 q8-20 26-18 q16 2 20 16 q30-6 40 14 l26-22 q8-6 13 2 l-24 30 q4 16-8 22 l-6 44 h-13 l2-40 h-44 l-4 40 h-13 l-2-42 q-34 6-47-10z"/><path d="M-58-2 q-18 10-14 34" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/></g>`}
function birds(c){return`<g stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"><path d="M120 92 q14-14 28 0 q14-14 28 0"/><path d="M610 70 q12-12 24 0 q12-12 24 0"/><path d="M500 118 q10-10 20 0 q10-10 20 0"/></g>`}
function stars(){let s='';for(let i=0;i<36;i++){const x=(i*97)%780+10,y=(i*53)%210+18;s+=`<circle cx="${x}" cy="${y}" r="${i%3+1.6}" fill="#FAF7F3" opacity=".9"/>`}return s}
function houses(p,y=318){return`<g><rect x="90" y="${y}" width="120" height="82" rx="10" fill="#EFDCE3"/><rect x="240" y="${y+18}" width="96" height="64" rx="10" fill="#EFDCE3"/><rect x="470" y="${y+8}" width="112" height="74" rx="10" fill="#EFDCE3"/><rect x="612" y="${y+26}" width="88" height="56" rx="10" fill="#EFDCE3"/><g fill="${p.near}"><path d="M138 ${y+82} v-38 a12 12 0 0124 0 v38z"/><path d="M512 ${y+82} v-34 a11 11 0 0122 0 v34z"/><rect x="272" y="${y+38}" width="20" height="20" rx="9"/><rect x="640" y="${y+44}" width="18" height="18" rx="8"/></g></g>`}
function kaaba(p){return`<g><rect x="300" y="150" width="200" height="190" rx="8" fill="#261D21"/><rect x="300" y="196" width="200" height="26" fill="#C5A46D"/><rect x="438" y="252" width="34" height="88" rx="14" fill="#7A5F2E"/><ellipse cx="400" cy="352" rx="230" ry="26" fill="none" stroke="${p.accent}" stroke-width="5" stroke-dasharray="10 12"/></g>`}
function ship(p){return`<g><path d="M0 330 Q100 306 200 330 T400 330 T600 330 T800 330 V450 H0Z" fill="#913B5C"/><path d="M0 366 Q100 344 200 366 T400 366 T600 366 T800 366" stroke="#E8CBD4" stroke-width="7" fill="none"/><path d="M250 318 L550 318 L500 372 L300 372Z" fill="#7A5F2E"/><rect x="394" y="150" width="10" height="172" fill="#7A5F2E"/><path d="M404 158 L404 300 L520 300Z" fill="#FFFFFF"/><path d="M394 176 L394 300 L292 300Z" fill="#EFDCE3"/><path d="M404 150 l54 16 -54 16z" fill="${p.accent}"/></g>`}
function cave(p){return`<g><path d="M120 400 L300 110 Q400 40 500 110 L680 400Z" fill="${p.far}"/><path d="M220 400 L360 190 Q400 150 440 190 L580 400Z" fill="${p.near}"/><ellipse cx="400" cy="330" rx="74" ry="86" fill="#481329"/><path d="M120 400 L300 110 L360 190 L220 400Z" fill="#000" opacity=".08"/></g>`}
function tent(p){return`<g><path d="M400 150 L640 392 H160Z" fill="#EFDCE3"/><path d="M400 150 L520 392 H280Z" fill="#EFDCE3"/><path d="M400 252 L462 392 H338Z" fill="${p.near}"/><path d="M400 150 V112" stroke="#7A5F2E" stroke-width="7"/><path d="M400 112 l52 14 -52 14z" fill="${p.accent}"/></g>`}
function well(p){return`<g><rect x="318" y="300" width="164" height="92" rx="16" fill="#B9788D"/><ellipse cx="400" cy="302" rx="82" ry="20" fill="#7A5F2E"/><ellipse cx="400" cy="300" rx="64" ry="14" fill="#913B5C"/><path d="M330 300 V190 M470 300 V190 M318 190 H482" stroke="#7A5F2E" stroke-width="12" stroke-linecap="round"/><path d="M400 190 V262" stroke="#7A5F2E" stroke-width="5"/><path d="M374 262 h52 l-8 42 h-36z" fill="${p.accent}"/></g>`}
function cloth(p){return kaaba(p)+`<path d="M170 386 Q400 340 630 386 L630 420 Q400 376 170 420Z" fill="#FFFFFF" stroke="${p.accent}" stroke-width="5"/><circle cx="400" cy="382" r="24" fill="#261D21"/><circle cx="400" cy="382" r="24" fill="none" stroke="#C5A46D" stroke-width="5"/>`}
function adhan(p){return houses(p,330)+`<g><rect x="366" y="118" width="68" height="252" rx="12" fill="#EFDCE3"/><path d="M352 122 Q400 62 448 122Z" fill="${p.near}"/><rect x="390" y="176" width="20" height="44" rx="10" fill="${p.near}"/><circle cx="400" cy="86" r="10" fill="#C5A46D"/><g stroke="${p.accent}" stroke-width="6" fill="none" stroke-linecap="round"><path d="M300 150 q-34 44 0 92"/><path d="M500 150 q34 44 0 92"/><path d="M262 126 q-52 68 0 140"/><path d="M538 126 q52 68 0 140"/></g></g>`}
function palace(p){return`<g><rect x="180" y="210" width="440" height="180" rx="14" fill="#EFDCE3"/><path d="M150 214 Q400 96 650 214Z" fill="${p.near}"/><g fill="${p.near}"><path d="M368 390 v-86 a32 32 0 0164 0 v86z"/><path d="M232 390 v-58 a22 22 0 0144 0 v58z"/><path d="M524 390 v-58 a22 22 0 0144 0 v58z"/></g><circle cx="400" cy="150" r="16" fill="#C5A46D"/></g>`}
function market(p){return houses(p,300)+`<g><path d="M110 318 l54-44 54 44z" fill="${p.accent}"/><path d="M560 318 l54-44 54 44z" fill="#B85C4A"/><rect x="122" y="318" width="84" height="48" rx="8" fill="#7A5F2E"/><rect x="572" y="318" width="84" height="48" rx="8" fill="#7A5F2E"/><circle cx="146" cy="312" r="15" fill="#C5A46D"/><circle cx="178" cy="312" r="15" fill="#C0392B"/><circle cx="596" cy="312" r="15" fill="#B9788D"/><circle cx="628" cy="312" r="15" fill="#E4D2AE"/></g>`}
function scroll(p){return`<g><rect x="252" y="112" width="296" height="238" rx="22" fill="#FFFFFF"/><rect x="252" y="112" width="296" height="238" rx="22" fill="none" stroke="${p.accent}" stroke-width="6"/><g stroke="${p.far}" stroke-width="9" stroke-linecap="round"><path d="M308 176h184"/><path d="M308 222h184"/><path d="M308 268h120"/></g><circle cx="400" cy="140" r="0" fill="none"/><path d="M400 96 l10 20 22 3 -16 15 4 22 -20-11 -20 11 4-22 -16-15 22-3z" fill="#C5A46D"/></g>`}
function dates(p){return palm(250,404,1.55,p.near)+palm(560,404,1.3,p.near)+`<g><ellipse cx="400" cy="392" rx="96" ry="30" fill="#7A5F2E"/><g fill="#7A5F2E"><circle cx="356" cy="374" r="17"/><circle cx="392" cy="364" r="17"/><circle cx="428" cy="374" r="17"/><circle cx="374" cy="386" r="17"/><circle cx="412" cy="386" r="17"/></g></g>`}
export function sceneSVG(type,palette=0,label=''){
 const p=PALETTES[Math.abs(palette)%PALETTES.length];const night=palette%PALETTES.length===2;
 let mid='';
 if(type==='kaaba')mid=kaaba(p);
 else if(type==='cloth')mid=cloth(p);
 else if(type==='cave')mid=cave(p);
 else if(type==='ship')mid=ship(p);
 else if(type==='tent')mid=tent(p);
 else if(type==='well')mid=well(p);
 else if(type==='adhan')mid=adhan(p);
 else if(type==='palace')mid=palace(p);
 else if(type==='market')mid=market(p);
 else if(type==='scroll')mid=scroll(p);
 else if(type==='dates')mid=dates(p);
 else if(type==='madinah')mid=houses(p)+palm(150,402,1.15,p.near)+palm(672,402,1.25,p.near);
 else if(type==='palms'||type==='garden')mid=palm(190,404,1.5,p.near)+palm(400,412,1.15,p.near)+palm(612,404,1.45,p.near)+(type==='garden'?`<g fill="#E4D2AE"><circle cx="280" cy="392" r="10"/><circle cx="520" cy="398" r="10"/><circle cx="400" cy="408" r="10"/></g>`:'');
 else if(type==='camel'||type==='road')mid=camel(330,330,1.05,'#C5A46D')+(type==='road'?camel(560,352,.72,'#7A5F2E')+`<path d="M60 430 Q300 386 480 414 T760 402" stroke="#B9788D" stroke-width="14" fill="none" stroke-dasharray="4 26" stroke-linecap="round"/>`:'')+palm(668,404,1.05,p.near);
 else if(type==='mountains')mid=`<path d="M-20 400 L190 170 L330 400Z" fill="${p.far}"/><path d="M220 400 L430 110 L640 400Z" fill="${p.near}"/><path d="M500 400 L660 210 L820 400Z" fill="${p.far}"/><path d="M430 110 l-42 58 30-8 18 20 20-24 28 10z" fill="#FFFFFF"/>`;
 else if(type==='birds')mid=birds(p.near)+palm(620,404,1.3,p.near)+camel(250,348,.8,'#C5A46D');
 else if(type==='stars')mid=stars()+`<path d="M648 66 a52 52 0 1028 84 a42 42 0 11-28-84z" fill="#FAF7F3"/>`+palm(180,404,1.25,'#481329');
 else mid=camel(400,338,.95,'#C5A46D')+palm(650,404,1.1,p.near); // desert default
 return`<svg viewBox="0 0 800 450" role="img" aria-label="${esc(label||'رسم توضيحي')}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="ks${palette}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky}"/><stop offset="1" stop-color="${p.sky2}"/></linearGradient></defs><rect width="800" height="450" fill="url(#ks${palette})"/>${night?stars():`<circle cx="672" cy="86" r="44" fill="${p.sun}"/><circle cx="672" cy="86" r="62" fill="${p.sun}" opacity=".22"/>`}${type==='stars'||type==='birds'?'':birds(p.near)}<path d="M0 348 Q180 300 380 342 T800 330 V450 H0Z" fill="${p.sand}"/><path d="M0 398 Q240 356 470 392 T800 386 V450 H0Z" fill="${p.far}" opacity=".45"/>${mid}</svg>`;
}
