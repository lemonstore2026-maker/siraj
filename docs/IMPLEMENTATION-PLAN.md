# Implementation Plan (executed)

1. Inspected environment (Node 24, no gh login, vercel = connector wrapper) and identity kit (7 files, logo SVGs only — no icon library, so a consistent line-icon set was authored).
2. Architecture: static modular SPA + Supabase production backend (see ARCHITECTURE.md).
3. Design system from supplied tokens: colors, Cairo/Tajawal/Amiri/Inter, light/dark, components, states, showcase page `#/design-system`.
4. Data layer + seed content with sources; repository pattern.
5. Public site: home, about, library (search/filter), timeline, stories, contact, legal.
6. Learning engine: lesson/story reader, paths, 5 quiz types, progress/points/streaks/badges/challenges/weekly goals/certificates/collections/continue-learning/notifications.
7. Accounts: student/parent/teacher/admin, verification + recovery, parent linking, teacher classes/assignments/grading.
8. Admin: overview with real stats + activity chart, users (bulk, role, suspend, export), content CMS + review queue, categories, paths, quizzes/question bank, certificates, media, notifications, messages, reports CSV/JSON, audit log, settings.
9. Database: full Postgres schema + RLS + seed.
10. QA: 18 automated tests incl. functional harness; local server smoke; docs + zip.

Dependencies/limitations: no email transport in local mode; audio/video lessons need real media URLs (schema + players ready); English is UI-level, content Arabic-first; deployment + Supabase project creation are parent/Mahmoud steps.
