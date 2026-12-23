// SIRAJ illustrative place map — schematic SVG, no external tiles (offline-safe).
// Coordinates are approximate for orientation only; captions state this honestly.
import { esc } from './ui.js';
import { icon } from './icons.js';

const W = 720, H = 520;
// Stylised landmasses as [lng, lat] polygons (schematic, not a survey).
const ARABIA = [[34.2,28.4],[35.0,29.6],[36.0,31.8],[38.6,33.2],[42.0,33.6],[46.5,30.4],[48.6,28.6],[50.2,26.4],[54.5,24.6],[58.6,23.6],[59.8,22.4],[57.8,19.0],[55.0,17.0],[52.4,15.6],[48.0,14.0],[45.0,12.7],[43.4,12.7],[42.8,15.0],[41.8,16.9],[40.6,20.0],[39.2,21.5],[38.5,23.6],[37.0,25.6],[35.6,27.6],[34.6,28.3]];
const AFRICA = [[32.0,33.0],[34.2,28.4],[34.6,28.3],[35.6,27.6],[37.0,25.6],[38.5,23.6],[39.2,21.5],[40.6,20.0],[41.8,16.9],[42.8,15.0],[43.4,12.7],[45.0,12.0],[48.0,11.2],[51.0,12.0],[51.0,10.5],[32.0,10.5]];
const MAJOR = new Set(['makkah','madinah','taif','khaybar','tabuk','mutah','abyssinia','yemen','dumat-al-jandal']);

export const osmUrl = l => `https://www.openstreetmap.org/?mlat=${l.lat}&mlon=${l.lng}#map=9/${l.lat}/${l.lng}`;
export const hasCoords = l => l && Number.isFinite(l.lat) && Number.isFinite(l.lng);

// locations: all points to plot; highlightId: gold pulsing marker; zoom: crop around highlight.
export function placeMap(locations, { highlightId = null, zoom = false, title = 'خريطة توضيحية للمكان' } = {}) {
  const pts = (locations || []).filter(hasCoords);
  const hi = pts.find(l => l.id === highlightId) || null;
  let minLng = 29, maxLng = 56, minLat = 10.5, maxLat = 38.5;
  if (zoom && hi) {
    const spanLat = 7, spanLng = 9;
    minLat = Math.max(10.5, Math.min(hi.lat - spanLat / 2, 38.5 - spanLat));
    maxLat = minLat + spanLat;
    minLng = Math.max(29, Math.min(hi.lng - spanLng / 2, 56 - spanLng));
    maxLng = minLng + spanLng;
  }
  const x = lng => ((lng - minLng) / (maxLng - minLng)) * W;
  const y = lat => H - ((lat - minLat) / (maxLat - minLat)) * H;
  const poly = coords => coords.map(([lng, lat]) => `${x(lng).toFixed(1)},${y(lat).toFixed(1)}`).join(' ');
  const inView = l => l.lng >= minLng - .3 && l.lng <= maxLng + .3 && l.lat >= minLat - .3 && l.lat <= maxLat + .3;
  const visible = pts.filter(inView);
  const makkah = pts.find(l => l.id === 'makkah'), madinah = pts.find(l => l.id === 'madinah');
  const route = makkah && madinah && (inView(makkah) || inView(madinah))
    ? `<path class="map-route-glow" d="M${x(makkah.lng)} ${y(makkah.lat)} Q${(x(makkah.lng)+x(madinah.lng))/2-46} ${(y(makkah.lat)+y(madinah.lat))/2} ${x(madinah.lng)} ${y(madinah.lat)}" fill="none"/><path class="map-route" pathLength="100" d="M${x(makkah.lng)} ${y(makkah.lat)} Q${(x(makkah.lng)+x(madinah.lng))/2-46} ${(y(makkah.lat)+y(madinah.lat))/2} ${x(madinah.lng)} ${y(madinah.lat)}" fill="none"><title>طريق الهجرة بين مكة والمدينة (توضيحي)</title></path>` : '';
  const label = (l, cls) => `<text class="map-label ${cls}" x="${x(l.lng) + 9}" y="${y(l.lat) + 4}">${esc(l.name.replace(/\s*\(.*\)/, ''))}</text>`;
  const point = l => {
    const isHi = hi && l.id === hi.id;
    const showLabel = isHi || MAJOR.has(l.id) || (zoom && visible.length <= 14);
    return `<a href="#/locations?l=${l.id}" class="map-point${isHi ? ' is-highlight' : ''}" aria-label="${esc(l.name)}">
      <title>${esc(l.name)} — ${esc(l.coordsNote || 'تقريبي')}</title>
      ${isHi ? `<circle class="map-pulse" cx="${x(l.lng)}" cy="${y(l.lat)}" r="10"/>` : ''}
      <circle class="map-dot" cx="${x(l.lng)}" cy="${y(l.lat)}" r="${isHi ? 7 : 4.5}"/>
      ${showLabel ? label(l, isHi ? 'is-highlight' : '') : ''}</a>`;
  };
  // Sea labels only when their area is in view.
  const sea = (lng, lat, text, rotate = 0) =>
    (lng > minLng && lng < maxLng && lat > minLat && lat < maxLat)
      ? `<text class="map-sea" x="${x(lng)}" y="${y(lat)}" text-anchor="middle" transform="rotate(${rotate} ${x(lng)} ${y(lat)})">${text}</text>` : '';
  return `<div class="place-map" role="group" aria-label="${esc(title)}">
  <svg viewBox="0 0 ${W} ${H}" class="place-map-svg" role="img" aria-label="${esc(title)}${hi ? ' — ' + esc(hi.name) : ''}">
    <rect class="map-sea-bg" width="${W}" height="${H}"/>
    <polygon class="map-land map-land-africa" points="${poly(AFRICA)}"/>
    <polygon class="map-land" points="${poly(ARABIA)}"/>
    ${sea(38.2, 21.5, 'البحر الأحمر', -52)}${sea(50.5, 26.5, 'الخليج العربي')}${sea(47, 13.2, 'بحر العرب')}
    ${sea(36.5, 15.5, 'الحبشة')}${sea(45.5, 20.5, 'جزيرة العرب')}
    ${route}
    ${visible.filter(l => !hi || l.id !== hi.id).map(point).join('')}
    ${hi && inView(hi) ? point(hi) : ''}
    <g class="map-compass" transform="translate(${W - 44},44)" aria-hidden="true">
      <circle r="20"/><path d="M0 -16 L5 4 L0 0 L-5 4 Z"/><text y="-24" text-anchor="middle">شمال</text></g>
    <text class="map-scale" x="14" y="${H - 14}">رسم توضيحي — مقياس تقريبي، والمواضع ليست مسحًا أثريًا</text>
  </svg></div>`;
}

export function placeMapCard(loc, locations, { zoom = true } = {}) {
  if (!hasCoords(loc)) return '';
  return `<section class="card benefit mt-6 place-map-card"><h2>${icon('compass')} خريطة توضيحية للمكان</h2>
  ${placeMap(locations, { highlightId: loc.id, zoom, title: 'خريطة توضيحية لمكان ' + loc.name })}
  <p class="meta">خريطة توضيحية تقريبية لموضع ${esc(loc.name)}، ليست مسحًا أثريًا. ${esc(loc.coordsNote || '')}${loc.modernNote ? ' — ' + esc(loc.modernNote) : ''}</p>
  <p><a class="btn btn-outline btn-sm" href="${osmUrl(loc)}" target="_blank" rel="noopener noreferrer">${icon('pin',15)} افتح في خرائط OpenStreetMap</a>
  <a class="btn btn-ghost btn-sm" href="#/locations?l=${loc.id}">كل أماكن السيرة</a></p></section>`;
}
