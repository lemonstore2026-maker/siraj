import{icon}from'./icons.js';
export const fmtTime=s=>{if(!isFinite(s)||s<0)s=0;const m=Math.floor(s/60),x=Math.floor(s%60);return m+':'+String(x).padStart(2,'0')};
import{CATEGORIES,AGE_GROUPS,LEVELS,CONTENT_TYPES}from'../data/meta.js';
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const catName=id=>CATEGORIES.find(c=>c.id===id)?.ar||id;
export const ageName=id=>AGE_GROUPS.find(c=>c.id===id)?.ar||id;
export const levelName=id=>LEVELS.find(c=>c.id===id)?.ar||id;
export const typeName=id=>CONTENT_TYPES.find(c=>c.id===id)?.ar||id;
// Reading time computed from the body itself (~150 Arabic words/min), not the
// legacy durationMin seed value. Teaser = short description excerpt.
export const readingMinutes=item=>Math.max(1,Math.round((item.body||[]).join(' ').split(/\s+/).filter(Boolean).length/150));
export const teaser=(item,n=110)=>{const t=String(item.description||'').trim();return t.length>n?t.slice(0,n).trim()+'…':t};
// Four category colour families (burgundy/gold/gray only — no green/blue).
const FAMILY={'before-prophethood':1,revelation:1,meccan:1,migration:2,medinan:2,'major-events':2,character:3,companions:3,farewell:4,civilization:4,history:4};
export const catFamily=id=>FAMILY[id]||4;
export const cover=(item,h='')=>`<div class="cover cover-${item.coverPattern||1}" ${h} role="img" aria-label="غلاف هندسي"><img src="assets/identity/siraj-symbol.svg" alt="" aria-hidden="true" loading="lazy" decoding="async"></div>`;
export function contentCard(item){const href=item.type==='story'?`#/story/${item.id}`:`#/lesson/${item.id}`;const audio=item.attachments?.audioUrl;return`<article class="card content-card" data-family="${catFamily(item.category)}">${cover(item)}<div class="card-body"><div class="meta"><span class="badge badge-family">${esc(catName(item.category))}</span><span>${esc(typeName(item.type))}</span><span>${icon('clock',14)} قراءة ~${readingMinutes(item)} دقيقة</span><span>${esc(ageName(item.age))}</span>${audio?`<span class="badge badge-gold">${icon('headphones',14)} ${item.type==='story'?'قصة صوتية':'صوتي'}${item.attachments.audioDurationSec?' — '+fmtTime(item.attachments.audioDurationSec):''}</span>`:''}</div><h3><a href="${href}">${esc(item.title)}</a></h3><p class="text-muted card-teaser">${esc(teaser(item))}</p><p class="card-actions"><a class="btn btn-outline btn-sm" href="${href}">${item.type==='story'?'اقرأ القصة':'اقرأ الحكاية'} ${icon('chevron',16)}</a>${audio?` <a class="btn btn-gold btn-sm" href="${href}">${icon('play',15)} استمع</a>`:''}</p></div></article>`}
export function pathCard(p,prog){return`<article class="card content-card"><div class="cover cover-${(p.id.length%4)+1}"><img src="assets/identity/siraj-symbol.svg" alt="" aria-hidden="true" loading="lazy" decoding="async"></div><div class="card-body"><div class="meta"><span class="badge">رحلة قصصية</span><span>${p.lessonIds.length} حكايات</span><span>${esc(ageName(p.age))}</span><span>${esc(levelName(p.level))}</span></div><h3><a href="#/path/${p.id}">${esc(p.title)}</a></h3><p class="text-muted">${esc(p.description)}</p>${prog?`<div class="progress" role="progressbar" aria-valuenow="${prog.pct}" aria-valuemin="0" aria-valuemax="100"><div class="progress-bar" style="transform:scaleX(${prog.pct/100})"></div></div><p class="meta">${prog.completed}/${prog.total} — ${prog.pct}%</p>`:''}<a class="btn btn-primary btn-sm" href="#/path/${p.id}">ابدأ الرحلة</a></div></article>`}
export const breadcrumb=items=>`<nav class="breadcrumb" aria-label="مسار التنقل">${items.map((i,x)=>x<items.length-1?`<a href="${i.href}">${esc(i.label)}</a><span aria-hidden="true">/</span>`:`<span aria-current="page">${esc(i.label)}</span>`).join('')}</nav>`;
export const empty=(title,body,href,label)=>`<div class="empty-state">${icon('book',40)}<h3>${esc(title)}</h3><p>${esc(body)}</p>${href?`<a class="btn btn-primary" href="${href}">${esc(label)}</a>`:''}</div>`;
export const skeleton=()=>`<div class="grid grid-3" aria-busy="true">${'<div class="skeleton" style="min-height:220px"></div>'.repeat(3)}</div>`;
export const sectionHead=(eyebrow,title,body='')=>`<div class="section-head"><p class="eyebrow">${esc(eyebrow)}</p><h2>${esc(title)}</h2>${body?`<p class="text-muted">${esc(body)}</p>`:''}</div>`;
export function toast(msg,type='success'){const r=document.getElementById('toast-root');const el=document.createElement('div');el.className='toast toast-'+type;el.setAttribute('role','status');el.innerHTML=icon(type==='error'?'warning':'check-circle',18)+'<span>'+esc(msg)+'</span>';r.append(el);setTimeout(()=>el.remove(),4200)}
export function modal(title,bodyHTML){const r=document.getElementById('modal-root');
const opener=document.activeElement;
r.innerHTML=`<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-head"><h3>${esc(title)}</h3><button class="icon-btn" data-close aria-label="إغلاق">${icon('x')}</button></div><div class="modal-body">${bodyHTML}</div></div></div>`;
let closed=false;
const close=()=>{if(closed)return;closed=true;document.removeEventListener('keydown',onKey,true);r.innerHTML='';
 if(opener&&opener.isConnected&&typeof opener.focus==='function')opener.focus()};
const onKey=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}};
document.addEventListener('keydown',onKey,true);
r.querySelector('[data-close]').onclick=close;
r.querySelector('.modal-backdrop').addEventListener('click',e=>{if(e.target.classList.contains('modal-backdrop'))close()});
r.closeModal=close;
r.querySelector('input,select,textarea,button,a')?.focus();return r}
export const statCard=(label,value,ic)=>`<div class="stat-card">${icon(ic||'chart',26)}<strong>${esc(value)}</strong><span>${esc(label)}</span></div>`;
