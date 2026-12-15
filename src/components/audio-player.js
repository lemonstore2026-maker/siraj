// Premium audio player (stories & any content with attachments.audioUrl).
// Play/pause, seek, speed, restart, download, resume position per item.
import{esc,fmtTime}from'./ui.js';
export{fmtTime};
import{icon}from'./icons.js';
export function audioPlayer(item){
 const att=item.attachments||{};if(!att.audioUrl)return'';
 const isStory=item.type==='story';
 return`<section class="card audio-player mt-6" data-audio-player data-item-id="${esc(item.id)}" aria-label="${isStory?'القصة الصوتية':'الصوت'}">
 <div class="audio-head"><span class="audio-badge">${icon('headphones',18)} ${isStory?'قصة صوتية':'استمع'}</span>
 <div><strong>${esc(item.title)}</strong><p class="meta" data-audio-state>اضغط تشغيل للاستماع${att.audioDurationSec?' — المدة '+fmtTime(att.audioDurationSec):''}</p></div></div>
 <audio preload="metadata" src="${esc(att.audioUrl)}" data-audio-el></audio>
 <div class="audio-controls">
  <button class="btn btn-primary audio-play" data-audio-play aria-label="تشغيل">${icon('play',20)}<span>تشغيل</span></button>
  <button class="icon-btn" data-audio-restart aria-label="إعادة من البداية" title="إعادة من البداية">${icon('restart',20)}</button>
  <div class="audio-seek" dir="ltr"><span data-audio-cur>0:00</span>
   <input type="range" min="0" max="100" step="0.1" value="0" data-audio-seek aria-label="موضع الاستماع">
   <span data-audio-dur>${att.audioDurationSec?fmtTime(att.audioDurationSec):'0:00'}</span></div>
  <button class="btn btn-outline btn-sm" data-audio-speed aria-label="سرعة التشغيل">1×</button>
  <a class="btn btn-ghost btn-sm" href="${esc(att.audioUrl)}" download="${esc(item.id)}.mp3">${icon('download',16)} تنزيل الصوت</a>
 </div></section>`;
}
export function mountAudioPlayer(root=document,{onEnded}={}){
 const box=root.querySelector?.('[data-audio-player]');if(!box)return null;
 const audio=box.querySelector('[data-audio-el]'),playBtn=box.querySelector('[data-audio-play]'),
 seek=box.querySelector('[data-audio-seek]'),cur=box.querySelector('[data-audio-cur]'),
 dur=box.querySelector('[data-audio-dur]'),state=box.querySelector('[data-audio-state]'),
 speedBtn=box.querySelector('[data-audio-speed]');
 const id=box.dataset.itemId,posKey='siraj.audioPos.'+id;
 const speeds=[0.75,1,1.25,1.5];let si=1,seeking=false,lastSave=0;
 const setPlayUI=playing=>{playBtn.innerHTML=icon(playing?'pause':'play',20)+`<span>${playing?'إيقاف':'تشغيل'}</span>`;
  playBtn.setAttribute('aria-label',playing?'إيقاف مؤقت':'تشغيل');
  state.textContent=playing?'يُشغَّل الآن…':'متوقف — أكمل من حيث توقفت'};
 playBtn.onclick=()=>{audio.paused?audio.play().catch(()=>{state.textContent='تعذّر التشغيل، تحقق من الاتصال وحاول مجددًا'}):audio.pause()};
 box.querySelector('[data-audio-restart]').onclick=()=>{audio.currentTime=0;localStorage.removeItem(posKey);audio.play().catch(()=>{})};
 speedBtn.onclick=()=>{si=(si+1)%speeds.length;audio.playbackRate=speeds[si];speedBtn.textContent=speeds[si]+'×'};
 audio.addEventListener('loadedmetadata',()=>{dur.textContent=fmtTime(audio.duration);
  const saved=Number(localStorage.getItem(posKey)||0);
  if(saved>3&&saved<audio.duration-5){audio.currentTime=saved;state.textContent='أكمل من حيث توقفت عند '+fmtTime(saved)}});
 audio.addEventListener('play',()=>setPlayUI(true));
 audio.addEventListener('pause',()=>{setPlayUI(false);
  if(audio.currentTime>3&&!audio.ended)localStorage.setItem(posKey,String(audio.currentTime))});
 audio.addEventListener('timeupdate',()=>{if(!seeking&&audio.duration)seek.value=audio.currentTime/audio.duration*100;
  cur.textContent=fmtTime(audio.currentTime);
  if(Date.now()-lastSave>5000&&audio.currentTime>3){lastSave=Date.now();localStorage.setItem(posKey,String(audio.currentTime))}});
 seek.addEventListener('input',()=>{seeking=true;if(audio.duration)cur.textContent=fmtTime(seek.value/100*audio.duration)});
 seek.addEventListener('change',()=>{if(audio.duration)audio.currentTime=seek.value/100*audio.duration;seeking=false});
 audio.addEventListener('ended',()=>{setPlayUI(false);localStorage.removeItem(posKey);
  state.textContent='انتهى الاستماع — تقبّل الله منك';seek.value=100;onEnded?.(id)});
 audio.addEventListener('error',()=>{state.textContent='تعذّر تحميل الصوت حاليًا'});
 return audio;
}
