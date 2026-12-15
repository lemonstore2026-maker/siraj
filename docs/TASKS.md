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
- [x] Tests 26/26, server smoke 200s, identity checksums identical
- [x] Audio stories: 9/9 MP3 narration + premium player (seek/speed/restart/download/resume) + stories audio filter + offline runtime cache
- [x] Companions encyclopedia: 37 profiles, 13 categories, search/filter, network graph, quiz, bookmarks/progress, CMS with verification checklist + revision history
- [x] Ghazawat registry 28 (10 deep/18 partial), Saraya registry 24 (5 deep/19 partial), sources library 12, locations 36, coverage tracker with computed criteria + export
- [x] Encyclopedia schema: companions/categories/relations/revisions, historical_events, participants, locations, sources, article_sources, relations + RLS

## Pending (honest)
- [ ] Create Supabase project, run schema+seed, wire repository to Supabase, email verification/recovery via Supabase Auth
- [x] Deploy publicly (GitHub Pages live) — custom domain pending
- [ ] Publish audio+encyclopedia update to live repo (parent step)
- [ ] Complete partial ghazawat (18) + saraya (19) articles to deep criteria; expand companions beyond 37
- [ ] Lesson audio/video media production (story audio done; no fake media)
- [ ] Real testimonials after beta users (section shows honest invitation state)
- [ ] Full English content translation (UI toggle ready)
- [ ] Content expansion + scholarly review pass by a qualified reviewer
- [ ] Push notifications / email reminders in production
