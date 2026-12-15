# Tasks — completed vs pending

## Completed (implemented + tested)
- [x] Foundation, RTL shell, responsive, light/dark, AR/EN UI toggle
- [x] Design system + showcase page, centralized SVG icons, no emoji UI icons
- [x] Public pages: home/about/library/timeline/stories/contact/legal
- [x] Content engine: 18 lessons, 9 stories, 19 timeline events, 4 paths, 3 quizzes (5 question types), 11 categories, sources on every item
- [x] CMS: create/edit/review/publish/archive, bulk actions, validation, publish requires sources
- [x] Auth: register/login/logout, verification + recovery codes, suspension, session expiry, role permissions in service layer
- [x] Dashboards: student, parent (link children, reports), teacher (classes, join codes, assignments, grading)
- [x] Gamification from real records: points ledger, levels, streaks, badges, challenges, weekly goals, certificates
- [x] Collections, bookmarks, continue learning, notifications center, reminders
- [x] Admin: real stats, activity chart, users/students/parents/teachers, categories, paths, quizzes/questions, certificates, media, notifications, messages, reports export, audit log, settings
- [x] Supabase schema (36 tables, RLS, 128 policies) + seed
- [x] Tests 18/18, server smoke 200s, identity checksums identical

## Pending (honest)
- [ ] Create Supabase project, run schema+seed, wire repository to Supabase, email verification/recovery via Supabase Auth
- [ ] Deploy publicly (GitHub Pages/Vercel) + custom domain
- [ ] Real audio/video lesson media production (players + schema ready; no fake media)
- [ ] Real testimonials after beta users (section shows honest invitation state)
- [ ] Full English content translation (UI toggle ready)
- [ ] Content expansion + scholarly review pass by a qualified reviewer
- [ ] Push notifications / email reminders in production
