// SIRAJ cinematic intro (v22, Mahmoud approved «ركّبه في الموقع»).
// Splash overlay on homepage, first visit only (re-show after 30 days).
// Content renders behind it first — the splash never blocks loading.
// Reduced-motion / Save-Data visitors skip it entirely (marked seen).
import { icon } from './icons.js';

export const INTRO_KEY = 'siraj.introSeen';
export const INTRO_RESOW_MS = 30 * 24 * 60 * 60 * 1000;
export const INTRO_SRC = 'assets/video/intro.mp4';
export const INTRO_POSTER = 'assets/images/intro-poster.webp';

// Pure decision (unit-tested): homepage only, not seen within 30 days,
// never for reduced-motion or Save-Data.
export function shouldShowIntro({ path, seenAt, now, reducedMotion, saveData }) {
  if (path !== '') return false;
  if (reducedMotion || saveData) return false;
  if (seenAt && now - seenAt < INTRO_RESOW_MS) return false;
  return true;
}

function markSeen() {
  try { localStorage.setItem(INTRO_KEY, String(Date.now())); } catch {}
}
function seenAt() {
  try { return Number(localStorage.getItem(INTRO_KEY)) || 0; } catch { return 0; }
}

let open = false;
export function showIntro({ sound = false } = {}) {
  if (open || typeof document === 'undefined') return false;
  open = true;
  const prevFocus = document.activeElement;
  const wrap = document.createElement('div');
  wrap.className = 'intro-splash';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-label', 'انترو سِراج — حين يضيء العلم الطريق');
  wrap.innerHTML = `
    <video class="intro-video" src="${INTRO_SRC}" poster="${INTRO_POSTER}"
      autoplay ${sound ? '' : 'muted'} playsinline preload="auto"
      aria-label="فيديو انترو سِراج"></video>
    <div class="intro-controls">
      <button type="button" class="intro-btn intro-sound" aria-label="${sound ? 'كتم الصوت' : 'تشغيل الصوت'}">
        ${icon('headphones', 18)}<span>${sound ? 'كتم الصوت' : 'تشغيل الصوت'}</span>
      </button>
      <button type="button" class="intro-btn intro-skip" aria-label="تخطي الانترو">
        <span>تخطي</span>${icon('x', 18)}
      </button>
    </div>`;
  document.body.appendChild(wrap);
  const video = wrap.querySelector('.intro-video');
  const skipBtn = wrap.querySelector('.intro-skip');
  const soundBtn = wrap.querySelector('.intro-sound');
  video.muted = !sound;
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKey, true);
    try { video.pause(); } catch {}
    wrap.classList.add('closing');
    setTimeout(() => {
      wrap.remove();
      open = false;
      if (prevFocus && prevFocus.isConnected) prevFocus.focus?.({ preventScroll: true });
      else document.getElementById('main')?.focus?.({ preventScroll: true });
    }, 480);
  };
  const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
  document.addEventListener('keydown', onKey, true);
  skipBtn.addEventListener('click', close);
  video.addEventListener('ended', close);
  video.addEventListener('error', close, true);
  const setSoundLabel = () => {
    const on = !video.muted;
    soundBtn.querySelector('span').textContent = video.paused && !on ? 'تشغيل الانترو' : (on ? 'كتم الصوت' : 'تشغيل الصوت');
    soundBtn.setAttribute('aria-label', soundBtn.querySelector('span').textContent);
  };
  soundBtn.addEventListener('click', () => {
    if (video.paused) { video.muted = false; video.play().catch(() => {}); }
    else video.muted = !video.muted;
    setSoundLabel();
  });
  // Muted autoplay is allowed; if a browser still refuses, keep the poster
  // and turn the sound button into a play button instead of trapping anyone.
  video.play().then(setSoundLabel).catch(() => { video.muted = true; setSoundLabel(); });
  skipBtn.focus({ preventScroll: true });
  return true;
}

// Called after homepage render. Returns true if splash was shown.
export function maybeIntro(path) {
  if (typeof document === 'undefined') return false;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const saveData = Boolean(navigator.connection?.saveData);
  const seen = seenAt();
  if (path === '' && (reducedMotion || saveData)) { markSeen(); return false; }
  if (!shouldShowIntro({ path, seenAt: seen, now: Date.now(), reducedMotion, saveData })) return false;
  markSeen();
  return showIntro({ sound: false });
}
