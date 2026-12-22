// SIRAJ motion — flat-background polish companion (MADAR-style animation).
// Scroll-reveal + staggered cards + animated counters + page-hero bands.
// No libraries; fully disabled under prefers-reduced-motion.
import { PAGE_IMG, bandImg } from './images.js';
// v20: every index/legal page gets a cinematic image header band.
const BAND_ROUTES = new Set(['companions', 'ghazawat', 'saraya', 'sources', 'references', 'locations', 'stories', 'library', 'timeline', 'contact', 'privacy', 'terms', 'disclaimer', 'design-system']);
const REVEAL_SELECTOR = [
  '.hero-grid > *', '.section-head', '.grid > .card', '.grid > a.card',
  '.cta-band', '.kids-hero', '.quran-hero', '.empty-state', '.timeline-item',
  '.surah-card', '.kids-card', '.benefit', '.cat-tile', '.home-action'
].join(',');
let observer = null;
let parallaxCleanup = null;

export function reducedMotion() {
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Wrap breadcrumb + h1 + lead of index pages in a flat emerald band.
export function applyPageHeroBand(root, path) {
  if (!BAND_ROUTES.has(path)) return false;
  const section = root.querySelector('main .section');
  if (!section || section.querySelector(':scope > .page-hero')) return false;
  const crumb = section.querySelector(':scope > .breadcrumb, :scope > nav.breadcrumb');
  const h1 = section.querySelector(':scope > h1');
  if (!h1) return false;
  const band = document.createElement('div');
  band.className = 'page-hero page-hero-photo';
  if (PAGE_IMG[path]) band.insertAdjacentHTML('afterbegin', bandImg(PAGE_IMG[path]));
  section.insertBefore(band, crumb || h1);
  if (crumb) band.appendChild(crumb);
  band.appendChild(h1);
  const lead = band.nextElementSibling;
  if (lead && lead.matches('p.hero-lead, p.text-muted')) band.appendChild(lead);
  return true;
}

function animateCounter(el) {
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target)) return;
  if (reducedMotion()) { el.textContent = String(target); return; }
  const start = performance.now(), dur = 600; // --motion-slow
  const tick = now => {
    const p = Math.min(1, (now - start) / dur);
    el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}


// Cinematic hero parallax: layers shift by data-depth on pointer (fine
// pointers only) and scroll. Transform only, rAF-throttled, fully off under
// prefers-reduced-motion; listeners cleaned up on route change.
export function initParallax() {
  parallaxCleanup?.(); parallaxCleanup = null;
  const hero = document.querySelector('.hero-cinematic');
  const layers = hero ? [...hero.querySelectorAll('.hero-layer')] : [];
  if (!hero || !layers.length || reducedMotion()) return false;
  let px = 0, py = 0, ticking = false;
  const apply = () => {
    ticking = false;
    const rect = hero.getBoundingClientRect();
    const scrollP = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));
    for (const layer of layers) {
      const d = Number(layer.dataset.depth) || 0;
      layer.style.transform = `translate3d(${(-px * d).toFixed(1)}px, ${(-py * d * 0.6 + scrollP * d * 1.6).toFixed(1)}px, 0)`;
    }
  };
  const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(apply); } };
  const fine = typeof matchMedia !== 'undefined' && matchMedia('(pointer: fine)').matches;
  const onPointer = e => {
    const r = hero.getBoundingClientRect();
    px = ((e.clientX - r.left) / r.width - 0.5) * 2;
    py = ((e.clientY - r.top) / r.height - 0.5) * 2;
    queue();
  };
  if (fine) hero.addEventListener('pointermove', onPointer, { passive: true });
  addEventListener('scroll', queue, { passive: true });
  parallaxCleanup = () => {
    if (fine) hero.removeEventListener('pointermove', onPointer);
    removeEventListener('scroll', queue);
    layers.forEach(l => { l.style.transform = ''; });
  };
  apply();
  return true;
}

export function initMotion(path = '') {
  const root = document;
  applyPageHeroBand(root, path);
  initParallax();
  const main = root.getElementById('main');
  if (main && !reducedMotion()) {
    main.classList.remove('page-enter');
    void main.offsetWidth; // restart page transition on route change
    main.classList.add('page-enter');
  }
  const items = [...root.querySelectorAll(`main ${REVEAL_SELECTOR}`)]
    .filter(el => !el.classList.contains('reveal'));
  // Elements already in the viewport show immediately (no empty areas, no
  // hidden headings for screen readers — reveal is opacity/transform only,
  // never visibility/display). Only below-fold items stagger (50ms, max 5).
  const vh = typeof innerHeight !== 'undefined' ? innerHeight : 800;
  const seen = new Map();
  for (const el of items) {
    el.classList.add('reveal');
    const rect = el.getBoundingClientRect?.();
    if (!rect || rect.top < vh) { el.classList.add('in'); continue; }
    const parent = el.parentElement;
    const i = seen.get(parent) || 0;
    seen.set(parent, i + 1);
    el.style.transitionDelay = `${Math.min(i, 4) * 50}ms`;
  }
  const counters = [...root.querySelectorAll('[data-count]')];
  if (reducedMotion() || typeof IntersectionObserver === 'undefined') {
    items.forEach(el => el.classList.add('in'));
    counters.forEach(animateCounter);
    return;
  }
  document.documentElement.classList.add('js-motion');
  observer?.disconnect();
  observer = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      setTimeout(() => { e.target.style.transitionDelay = ''; }, 350);
      if (e.target.dataset.count !== undefined) animateCounter(e.target);
      observer.unobserve(e.target);
    }
  }, { threshold: 0, rootMargin: '0px 0px 40px 0px' });
  items.forEach(el => observer.observe(el));
  counters.forEach(el => { if (!el.classList.contains('reveal')) observer.observe(el); });
}
