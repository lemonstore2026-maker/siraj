# SIRAJ Architecture

## Decision
Static modular ES-module SPA (hash routing) + Supabase backend for production.
Rationale: matches Mahmoud's proven deployed pattern (al-manssa, AI BOX: static
front-end on Vercel/GitHub Pages + Supabase), zero build step, instant hosting,
and RLS gives real backend authorization. A framework (Next.js) was rejected for
this phase: it adds build/deploy complexity without changing user outcomes;
the service/repository layer keeps a future migration possible.

## Layers
- UI: `src/pages/*`, `src/components/*` (icons, cards, modal, toast, breadcrumb)
- Design system: `src/design-system/tokens.css` (byte-identical copy of the
  supplied identity tokens) + `styles.css` (components, themes, breakpoints)
- Data: `src/data/content.js` seed; UI never hardcodes content
- Services: `repository.js` (content/CMS/settings/media/notifications),
  `auth.js` (PBKDF2 local auth, session expiry, verify/recovery codes),
  `learning.js` (progress, points ledger, streaks, badges, certificates,
  collections, classes, assignments, parent links), `validation.js`,
  `i18n.js` (AR default RTL, EN UI toggle flips dir), `logger.js`, `store.js`
- Backend (production): `supabase/schema.sql` — 36 tables, helper functions
  (is_admin/current_role/is_parent_of/teaches_student), RLS on every table,
  128 policies, indexes, updated_at triggers, storage bucket plan.
  `supabase/seed.sql` — categories, badges, settings.

## Authorization model (enforced in service layer AND RLS)
- student: own progress/bookmarks/collections/attempts/notifications, join classes, submit assignments
- parent: read linked children's progress/attempts only (parent_children)
- teacher: own classes/assignments/roster/submissions, content draft+review (never publish)
- admin: everything, publish/archive, user role/suspension, settings, audit
- public: published content, categories, paths, timeline; contact insert only

## Content engine
Types: seerah, event, story, interactive, video, audio, reading, quiz,
activity, resource. Item schema: title, subtitle, description, body, cover
(geometric pattern), category (11), age group, level, duration, objectives,
sources (required to publish), related, audio/video URL attachments (player
renders only with a real https URL), activity, status draft→review→published→archived.

## Security
XSS escaping (`esc`) on all rendered user/content strings; CSP + security
headers in `vercel.json`; media validation (type/size, ASCII storage paths);
no secrets in repo (`.env.example` only; anon key public by design, service
role never in browser); suspended users cannot log in; session token + 7-day expiry.

## Local mode honesty
Local mode persists in localStorage with PBKDF2-hashed passwords and hashed
expiring codes shown in UI (no email transport). It is a development/demo mode,
NOT production security. Production switches auth/data to Supabase per DEPLOYMENT.md.
