// Cinematic journey route (v28): thin page over the reusable engine.
// New stories are added as data in src/data/journeys.js only.
import { empty } from '../components/ui.js';
import { journeyBySlug } from '../data/journeys.js';
import { renderJourney, mountJourney, validateJourney } from '../components/story-engine.js';
import { sourcesLib } from '../services/repository-ency.js';

export function JourneyPage(ctx) {
  const story = journeyBySlug(ctx.params.id);
  if (!story) return `<section class="section container">${empty(
    'الرحلة غير موجودة', 'ربما تغير الرابط أو لم تضف هذه القصة بعد إلى محرك السرد.',
    '#/history', 'عودة إلى التاريخ الإسلامي')}</section>`;
  const errors = validateJourney(story, new Set(sourcesLib().map(s => s.id)));
  if (errors.length) return `<section class="section container">${empty(
    'الرحلة قيد المراجعة التحريرية', 'بيانات هذه القصة لم تجتز فحص المحرك بعد: ' + errors.join('؛ '),
    '#/history', 'عودة إلى التاريخ الإسلامي')}</section>`;
  return renderJourney(story);
}
JourneyPage.mount = ctx => {
  const story = journeyBySlug(ctx.params.id);
  if (story) mountJourney(story, ctx);
};
