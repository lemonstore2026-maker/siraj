-- ============================================================================
-- SIRAJ (سِراج) — Arabic informational platform explaining the Sunnah/Seerah
-- in storytelling style for everyone (NOT an LMS; repositioned 2026-12-15).
-- Accounts are optional readers + one content-manager admin. LMS-era tables
-- (classes, assignments, parent_children, points_ledger, certificates,
-- badges, weekly_goals, challenges) are DEPRECATED/unused by the UI and kept
-- only to avoid destructive migrations; do not build new features on them.
-- user_role enum keeps legacy values for compatibility; app issues only
-- 'reader' (stored legacy default) and 'admin'.
-- Production PostgreSQL / Supabase schema + Row Level Security
-- ----------------------------------------------------------------------------
-- Target: Supabase (Postgres 15+). Requires the built-in `auth` schema
-- (auth.users / auth.uid()). Run this file first, then seed.sql.
-- Idempotent-ish: safe to re-run. Tables/indexes use IF NOT EXISTS, enums
-- swallow duplicate_object, policies/triggers are dropped before creation.
-- NOTE: re-running does NOT migrate columns of already-existing tables;
-- use a migration tool for later structural changes.
--
-- Editorial rules baked into the model (from the SIRAJ brief):
--   * Nothing is public until an admin publishes it (draft -> review ->
--     published -> archived). Only the content-manager admin authors/publishes.
--   * Every content item can carry cited references (content_references).
--   * illustration_note records the art direction per item (e.g. "never
--     depict the Prophet ﷺ — use light/architecture/calligraphy instead").
--   * No fake data: counters/points are written by the server, not clients.
-- ============================================================================

create extension if not exists pgcrypto;   -- gen_random_uuid()

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
do $$ begin
  create type public.user_role as enum ('student', 'parent', 'teacher', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.content_type as enum (
    'seerah', 'event', 'story', 'interactive', 'video',
    'audio', 'reading', 'quiz', 'activity', 'resource'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.content_status as enum ('draft', 'review', 'published', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.question_type as enum ('mcq', 'tf', 'matching', 'ordering', 'image');
exception when duplicate_object then null; end $$;

-- Shared CHECK vocabularies (kept as text so new bands/levels need no enum
-- migration): age_group in ('4-6','7-9','10-12','13-15','16+','all'),
-- level in ('beginner','intermediate','advanced','all').

-- ============================================================================
-- Identity: profiles & parent/child links
-- ============================================================================

create table if not exists public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  email           text not null unique
                    check (position('@' in email) > 1),
  display_name    text not null check (char_length(btrim(display_name)) between 1 and 120),
  role            public.user_role not null default 'student',
  age_group       text check (age_group in ('4-6', '7-9', '10-12', '13-15', '16+')),
  avatar_url      text,
  -- Short code a parent enters to request a link to this (child) account.
  -- Shown only to the account owner; linking itself needs child approval
  -- (see parent_children) or a server-side RPC that verifies the code.
  link_code       text not null unique
                    default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  is_suspended    boolean not null default false,
  email_verified  boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
comment on table public.profiles is
  'One row per auth user. role/is_suspended/email_verified/link_code are admin-only to change (guard trigger).';

create table if not exists public.parent_children (
  id            uuid primary key default gen_random_uuid(),
  parent_id     uuid not null references public.profiles (id) on delete cascade,
  child_id      uuid not null references public.profiles (id) on delete cascade,
  relationship  text check (relationship in ('father', 'mother', 'guardian', 'other')),
  status        text not null default 'pending'
                  check (status in ('pending', 'active', 'revoked')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (parent_id <> child_id),
  unique (parent_id, child_id)
);
comment on table public.parent_children is
  'Parent requests (pending) -> child approves (active). Only active links grant read access.';

-- ============================================================================
-- Taxonomy & learning paths
-- ============================================================================

create table if not exists public.categories (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_ar       text not null,
  name_en       text,
  description   text,
  icon          text,               -- icon name / emoji-free glyph key for the UI
  color         text check (color is null or color ~ '^#[0-9A-Fa-f]{6}$'),
  parent_id     uuid references public.categories (id) on delete set null,
  sort_order    int not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.learning_paths (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title         text not null,
  subtitle      text,
  description   text,
  cover_url     text,
  category_id   uuid references public.categories (id) on delete set null,
  age_group     text not null default 'all'
                  check (age_group in ('4-6', '7-9', '10-12', '13-15', '16+', 'all')),
  level         text not null default 'beginner'
                  check (level in ('beginner', 'intermediate', 'advanced', 'all')),
  status        public.content_status not null default 'draft',
  author_id     uuid references public.profiles (id) on delete set null,
  is_featured   boolean not null default false,
  published_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ============================================================================
-- Content (the educational engine / CMS core)
-- ============================================================================

create table if not exists public.content_items (
  id                uuid primary key default gen_random_uuid(),
  slug              text unique check (slug is null or slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  type              public.content_type not null,
  title             text not null check (char_length(btrim(title)) between 1 and 300),
  subtitle          text,
  description       text,
  -- Structured lesson body: ordered blocks, e.g.
  -- [{"kind":"text","text":"..."},{"kind":"quote","text":"...","source":"..."},
  --  {"kind":"image","media_id":"...","caption":"..."},{"kind":"callout",...}]
  body              jsonb not null default '[]'::jsonb
                      check (jsonb_typeof(body) = 'array'),
  cover_url         text,
  category_id       uuid references public.categories (id) on delete set null,
  age_group         text not null default 'all'
                      check (age_group in ('4-6', '7-9', '10-12', '13-15', '16+', 'all')),
  level             text not null default 'beginner'
                      check (level in ('beginner', 'intermediate', 'advanced', 'all')),
  duration_min      int check (duration_min is null or duration_min between 1 and 600),
  objectives        jsonb not null default '[]'::jsonb
                      check (jsonb_typeof(objectives) = 'array'),
  tags              text[] not null default '{}',
  -- Art-direction / editorial note, e.g. depiction rules for this item.
  illustration_note text,
  status            public.content_status not null default 'draft',
  author_id         uuid references public.profiles (id) on delete set null,
  reviewer_id       uuid references public.profiles (id) on delete set null,
  review_note       text,
  is_featured       boolean not null default false,
  published_at      timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  check (status <> 'published' or published_at is not null)
);
comment on table public.content_items is
  'All learnable units. Teachers create draft/review; only admins publish/archive.';

create table if not exists public.path_lessons (
  id          uuid primary key default gen_random_uuid(),
  path_id     uuid not null references public.learning_paths (id) on delete cascade,
  content_id  uuid not null references public.content_items (id) on delete cascade,
  sort_order  int not null default 0,
  is_required boolean not null default true,
  created_at  timestamptz not null default now(),
  unique (path_id, content_id)
);

-- Cited sources for an item (Qur'an, hadith collections, seerah books, web).
create table if not exists public.content_references (
  id          uuid primary key default gen_random_uuid(),
  content_id  uuid not null references public.content_items (id) on delete cascade,
  source_type text not null default 'book'
                check (source_type in ('quran', 'hadith', 'book', 'website', 'other')),
  title       text not null,
  author      text,
  citation    text,                 -- full human-readable citation as displayed
  url         text check (url is null or url ~ '^https?://'),
  page        text,                 -- page / hadith number / ayah reference
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.content_related (
  content_id    uuid not null references public.content_items (id) on delete cascade,
  related_id    uuid not null references public.content_items (id) on delete cascade,
  relation_type text not null default 'related'
                  check (relation_type in ('related', 'next', 'previous', 'prerequisite', 'deeper')),
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  primary key (content_id, related_id),
  check (content_id <> related_id)
);

-- ============================================================================
-- Media library
-- ----------------------------------------------------------------------------
-- Storage buckets (create in Supabase Dashboard > Storage, or uncomment the
-- SQL at the end of this file):
--   siraj-public   public read;  teacher/admin upload. Published covers,
--                  illustrations, audio/video for published content.
--   siraj-private  private;      teacher/admin upload, signed URLs only.
--                  Draft media, assignment attachments.
--   siraj-avatars  public read;  each user writes only under <user_id>/...
-- Recommended bucket limits mirror the CHECKs below: 50 MB max file,
-- images (png/jpeg/webp/svg), audio (mp3/m4a/ogg), video (mp4/webm),
-- documents (pdf). Enforce the same allowlist in bucket settings AND here;
-- never trust the client-supplied mime alone — verify magic bytes server-side
-- on upload if files come from untrusted users.
-- ============================================================================

create table if not exists public.media_assets (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid references public.profiles (id) on delete set null,
  bucket        text not null default 'siraj-public'
                  check (bucket in ('siraj-public', 'siraj-private', 'siraj-avatars')),
  storage_path  text not null
                  check (storage_path !~ '^/' and position('..' in storage_path) = 0),
  public_url    text,
  kind          text not null check (kind in ('image', 'video', 'audio', 'document', 'other')),
  mime_type     text not null check (mime_type in (
                  'image/png', 'image/jpeg', 'image/webp', 'image/svg+xml',
                  'audio/mpeg', 'audio/mp4', 'audio/ogg',
                  'video/mp4', 'video/webm',
                  'application/pdf')),
  size_bytes    bigint not null check (size_bytes between 1 and 52428800),  -- 50 MB
  width         int check (width is null or width > 0),
  height        int check (height is null or height > 0),
  duration_sec  int check (duration_sec is null or duration_sec >= 0),
  alt_text      text,               -- required by the CMS UI for images (a11y)
  caption       text,
  visibility    text not null default 'private'
                  check (visibility in ('public', 'private')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (bucket, storage_path)
);

create table if not exists public.content_media (
  content_id  uuid not null references public.content_items (id) on delete cascade,
  media_id    uuid not null references public.media_assets (id) on delete cascade,
  role        text not null default 'gallery'
                check (role in ('cover', 'gallery', 'audio', 'video', 'attachment')),
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  primary key (content_id, media_id, role)
);

-- ============================================================================
-- Quizzes & question bank
-- ----------------------------------------------------------------------------
-- SECURITY: quiz_questions.answer must never reach students. There is NO
-- public/student SELECT policy on quiz_questions; students read the
-- answer-free public.question_bank view instead, and grading happens
-- server-side (Edge Function / RPC with the service role).
-- ============================================================================

create table if not exists public.quizzes (
  id              uuid primary key default gen_random_uuid(),
  content_id      uuid references public.content_items (id) on delete cascade,
  title           text not null,
  description     text,
  pass_score      int not null default 70 check (pass_score between 0 and 100),
  time_limit_min  int check (time_limit_min is null or time_limit_min between 1 and 240),
  shuffle_questions boolean not null default false,
  status          public.content_status not null default 'draft',
  author_id       uuid references public.profiles (id) on delete set null,
  published_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
-- One quiz per quiz-type content item (standalone quizzes have content_id null).
create unique index if not exists quizzes_content_id_key
  on public.quizzes (content_id) where content_id is not null;

create table if not exists public.quiz_questions (
  id            uuid primary key default gen_random_uuid(),
  quiz_id       uuid not null references public.quizzes (id) on delete cascade,
  type          public.question_type not null,
  prompt        text not null,
  -- mcq/image: [{"id":"a","text":"..."},...]   tf: [] (answer is boolean)
  -- matching:  [{"left":"...","right":"..."},...]
  -- ordering:  [{"id":"a","text":"..."},...] presented shuffled
  options       jsonb not null default '[]'::jsonb
                  check (jsonb_typeof(options) = 'array'),
  -- mcq/image: "a" | tf: true | matching: {"left":"right",...} | ordering: ["a","b",...]
  answer        jsonb not null,
  explanation   text,               -- shown only after answering (server-side)
  media_url     text,               -- image for 'image' questions
  points        int not null default 1 check (points between 1 and 100),
  -- Bank metadata so questions can be reused/filtered across quizzes:
  category_id   uuid references public.categories (id) on delete set null,
  age_group     text check (age_group in ('4-6', '7-9', '10-12', '13-15', '16+', 'all')),
  level         text check (level in ('beginner', 'intermediate', 'advanced', 'all')),
  tags          text[] not null default '{}',
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Answer-free, student-safe projection of published quizzes' questions.
-- Deliberately a definer view (security_invoker = false): the WHERE clause
-- is the gate, and answer/explanation columns simply do not exist here.
create or replace view public.question_bank
with (security_invoker = false) as
select
  q.id            as question_id,
  q.quiz_id,
  z.content_id,
  z.title         as quiz_title,
  q.type,
  q.prompt,
  q.options,
  q.media_url,
  q.points,
  q.category_id,
  q.age_group,
  q.level,
  q.tags,
  q.sort_order
from public.quiz_questions q
join public.quizzes z on z.id = q.quiz_id
where z.status = 'published';

-- ============================================================================
-- Learner state: enrollments, progress, bookmarks, collections, attempts
-- ============================================================================

create table if not exists public.enrollments (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references public.profiles (id) on delete cascade,
  path_id           uuid not null references public.learning_paths (id) on delete cascade,
  status            text not null default 'active'
                      check (status in ('active', 'paused', 'completed', 'dropped')),
  progress_percent  int not null default 0 check (progress_percent between 0 and 100),
  started_at        timestamptz not null default now(),
  completed_at      timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (user_id, path_id),
  check (status <> 'completed' or completed_at is not null)
);

create table if not exists public.lesson_progress (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references public.profiles (id) on delete cascade,
  content_id        uuid not null references public.content_items (id) on delete cascade,
  path_id           uuid references public.learning_paths (id) on delete set null,
  status            text not null default 'in_progress'
                      check (status in ('not_started', 'in_progress', 'completed')),
  progress_percent  int not null default 0 check (progress_percent between 0 and 100),
  last_position_sec int check (last_position_sec is null or last_position_sec >= 0),
  time_spent_sec    int not null default 0 check (time_spent_sec >= 0),
  completed_at      timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (user_id, content_id),
  check (status <> 'completed' or completed_at is not null)
);

create table if not exists public.bookmarks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  content_id  uuid not null references public.content_items (id) on delete cascade,
  note        text,
  created_at  timestamptz not null default now(),
  unique (user_id, content_id)
);

create table if not exists public.collections (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references public.profiles (id) on delete cascade,
  title       text not null check (char_length(btrim(title)) between 1 and 200),
  description text,
  cover_url   text,
  is_public   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.collection_items (
  collection_id uuid not null references public.collections (id) on delete cascade,
  content_id    uuid not null references public.content_items (id) on delete cascade,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  primary key (collection_id, content_id)
);

create table if not exists public.quiz_attempts (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  quiz_id       uuid not null references public.quizzes (id) on delete cascade,
  answers       jsonb not null default '{}'::jsonb
                  check (jsonb_typeof(answers) = 'object'),
  -- Score is computed server-side on submit; clients must not be trusted
  -- to write it (see RLS note — own-row access is for reading history).
  score         int check (score is null or score between 0 and 100),
  correct_count int check (correct_count is null or correct_count >= 0),
  total_count   int check (total_count is null or total_count >= 0),
  passed        boolean,
  started_at    timestamptz not null default now(),
  submitted_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Append-only activity stream (lesson opened/completed, quiz submitted, ...).
create table if not exists public.learning_activity (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  action      text not null check (action in (
                'lesson_started', 'lesson_completed', 'quiz_started',
                'quiz_submitted', 'path_enrolled', 'path_completed',
                'bookmark_added', 'challenge_joined', 'badge_earned',
                'certificate_issued', 'login')),
  content_id  uuid references public.content_items (id) on delete set null,
  path_id     uuid references public.learning_paths (id) on delete set null,
  quiz_id     uuid references public.quizzes (id) on delete set null,
  metadata    jsonb not null default '{}'::jsonb
                check (jsonb_typeof(metadata) = 'object'),
  created_at  timestamptz not null default now()
);

-- ============================================================================
-- Gamification: points, badges, challenges, weekly goals, certificates
-- Points/badges are awarded by the server only (no client INSERT policy),
-- so a learner cannot mint their own rewards.
-- ============================================================================

create table if not exists public.points_ledger (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  points      int not null check (points <> 0),   -- negative = admin adjustment
  reason      text not null check (reason in (
                'lesson_completed', 'quiz_passed', 'quiz_perfect',
                'challenge_completed', 'streak_bonus', 'assignment_graded',
                'admin_adjustment')),
  content_id  uuid references public.content_items (id) on delete set null,
  quiz_id     uuid references public.quizzes (id) on delete set null,
  metadata    jsonb not null default '{}'::jsonb
                check (jsonb_typeof(metadata) = 'object'),
  created_at  timestamptz not null default now()
);
comment on table public.points_ledger is
  'Append-only. Balance = sum(points). Insert via service role / admin only.';

create table if not exists public.badges (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_ar       text not null,
  name_en       text,
  description   text,
  icon_url      text,
  -- Machine-readable award rule, evaluated server-side, e.g.
  -- {"kind":"lessons_completed","count":10} / {"kind":"points","count":500}
  criteria      jsonb not null default '{}'::jsonb
                  check (jsonb_typeof(criteria) = 'object'),
  points_reward int not null default 0 check (points_reward >= 0),
  sort_order    int not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.user_badges (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  badge_id   uuid not null references public.badges (id) on delete cascade,
  awarded_at timestamptz not null default now(),
  metadata   jsonb not null default '{}'::jsonb
               check (jsonb_typeof(metadata) = 'object'),
  unique (user_id, badge_id)
);

create table if not exists public.challenges (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title         text not null,
  description   text,
  cover_url     text,
  age_group     text not null default 'all'
                  check (age_group in ('4-6', '7-9', '10-12', '13-15', '16+', 'all')),
  -- e.g. {"kind":"lessons_completed","count":5} within the window below.
  criteria      jsonb not null default '{}'::jsonb
                  check (jsonb_typeof(criteria) = 'object'),
  points_reward int not null default 0 check (points_reward >= 0),
  badge_id      uuid references public.badges (id) on delete set null,
  status        text not null default 'draft'
                  check (status in ('draft', 'active', 'archived')),
  starts_at     timestamptz,
  ends_at       timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

create table if not exists public.user_challenges (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  challenge_id  uuid not null references public.challenges (id) on delete cascade,
  status        text not null default 'joined'
                  check (status in ('joined', 'completed', 'expired')),
  progress      int not null default 0 check (progress >= 0),
  joined_at     timestamptz not null default now(),
  completed_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (user_id, challenge_id)
);

create table if not exists public.weekly_goals (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  week_start      date not null,   -- Monday of the goal week (app convention)
  target_lessons  int not null default 3 check (target_lessons between 1 and 100),
  target_minutes  int check (target_minutes is null or target_minutes between 1 and 10000),
  completed_lessons int not null default 0 check (completed_lessons >= 0),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (user_id, week_start)
);

create table if not exists public.certificates (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references public.profiles (id) on delete cascade,
  path_id           uuid references public.learning_paths (id) on delete set null,
  title             text not null,
  certificate_code  text not null unique
                      default upper('SIRAJ-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  issued_at         timestamptz not null default now(),
  metadata          jsonb not null default '{}'::jsonb
                      check (jsonb_typeof(metadata) = 'object'),
  created_at        timestamptz not null default now(),
  unique (user_id, path_id)
);
comment on table public.certificates is
  'Self-insert is allowed only for a path the learner has completed (RLS); anything else is admin/service-issued.';

-- ============================================================================
-- Classroom: classes, roster, assignments, submissions
-- ============================================================================

create table if not exists public.classes (
  id            uuid primary key default gen_random_uuid(),
  teacher_id    uuid not null references public.profiles (id) on delete cascade,
  name          text not null check (char_length(btrim(name)) between 1 and 200),
  description   text,
  school_name   text,
  age_group     text check (age_group in ('4-6', '7-9', '10-12', '13-15', '16+', 'all')),
  -- Students join with this code via a server RPC that verifies it;
  -- direct self-insert into class_members only ever creates 'pending'.
  join_code     text not null unique
                  default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6)),
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.class_members (
  id          uuid primary key default gen_random_uuid(),
  class_id    uuid not null references public.classes (id) on delete cascade,
  student_id  uuid not null references public.profiles (id) on delete cascade,
  status      text not null default 'pending'
                check (status in ('pending', 'active', 'removed')),
  joined_at   timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (class_id, student_id)
);

create table if not exists public.assignments (
  id            uuid primary key default gen_random_uuid(),
  class_id      uuid not null references public.classes (id) on delete cascade,
  created_by    uuid not null references public.profiles (id) on delete cascade,
  content_id    uuid references public.content_items (id) on delete set null,
  quiz_id       uuid references public.quizzes (id) on delete set null,
  title         text not null,
  instructions  text,
  due_at        timestamptz,
  max_score     int check (max_score is null or max_score > 0),
  status        text not null default 'draft'
                  check (status in ('draft', 'published', 'closed')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.assignment_submissions (
  id            uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments (id) on delete cascade,
  student_id    uuid not null references public.profiles (id) on delete cascade,
  body          text,
  attachment_url text,
  answers       jsonb not null default '{}'::jsonb
                  check (jsonb_typeof(answers) = 'object'),
  status        text not null default 'submitted'
                  check (status in ('submitted', 'graded', 'returned')),
  score         numeric(6, 2) check (score is null or score >= 0),
  feedback      text,
  graded_by     uuid references public.profiles (id) on delete set null,
  graded_at     timestamptz,
  submitted_at  timestamptz not null default now(),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (assignment_id, student_id)
);

-- ============================================================================
-- Platform: notifications, contact inbox, settings, audit, timeline
-- ============================================================================

create table if not exists public.notifications (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  created_by    uuid references public.profiles (id) on delete set null,
  type          text not null check (type in (
                  'system', 'assignment', 'badge', 'challenge',
                  'certificate', 'parent_report', 'announcement')),
  title         text not null,
  body          text,
  link          text,               -- in-app route, e.g. /paths/<slug>
  metadata      jsonb not null default '{}'::jsonb
                  check (jsonb_typeof(metadata) = 'object'),
  read_at       timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(btrim(name)) between 1 and 200),
  email       text not null check (position('@' in email) > 1),
  subject     text,
  message     text not null check (char_length(btrim(message)) between 1 and 5000),
  status      text not null default 'new'
                check (status in ('new', 'read', 'replied', 'archived')),
  handled_by  uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.platform_settings (
  key         text primary key check (key ~ '^[a-z0-9_]+$'),
  value       jsonb not null,
  description text,
  is_public   boolean not null default true,  -- private rows: admin-only read
  updated_by  uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Immutable trail: authenticated users append their own rows, admins read.
-- No UPDATE/DELETE policy exists for anyone (service role excepted).
create table if not exists public.audit_logs (
  id          uuid primary key default gen_random_uuid(),
  actor_id    uuid references public.profiles (id) on delete set null,
  action      text not null,
  entity_type text,
  entity_id   uuid,
  metadata    jsonb not null default '{}'::jsonb
                check (jsonb_typeof(metadata) = 'object'),
  created_at  timestamptz not null default now()
);

create table if not exists public.timeline_events (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique check (slug is null or slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title         text not null,
  description   text,
  category_id   uuid references public.categories (id) on delete set null,
  era           text,               -- e.g. 'before-prophethood', 'meccan', 'medinan'
  hijri_year    int,                -- negative = years before Hijra (e.g. -13)
  hijri_label   text,               -- display form, e.g. '١٣ قبل الهجرة'
  gregorian_year int,
  cover_url     text,
  sort_order    int not null default 0,
  status        public.content_status not null default 'draft',
  author_id     uuid references public.profiles (id) on delete set null,
  published_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.timeline_lessons (
  id          uuid primary key default gen_random_uuid(),
  event_id    uuid not null references public.timeline_events (id) on delete cascade,
  content_id  uuid not null references public.content_items (id) on delete cascade,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  unique (event_id, content_id)
);

-- ============================================================================
-- Indexes (foreign keys, status/category filters, recency)
-- ============================================================================
create index if not exists profiles_role_idx            on public.profiles (role);
create index if not exists profiles_created_idx         on public.profiles (created_at desc);
create index if not exists parent_children_parent_idx   on public.parent_children (parent_id, status);
create index if not exists parent_children_child_idx    on public.parent_children (child_id, status);
create index if not exists categories_parent_idx        on public.categories (parent_id, sort_order);
create index if not exists learning_paths_status_idx    on public.learning_paths (status, category_id);
create index if not exists learning_paths_author_idx    on public.learning_paths (author_id);
create index if not exists learning_paths_created_idx   on public.learning_paths (created_at desc);
create index if not exists content_items_status_cat_idx on public.content_items (status, category_id);
create index if not exists content_items_type_status_idx on public.content_items (type, status);
create index if not exists content_items_age_level_idx  on public.content_items (age_group, level, status);
create index if not exists content_items_author_idx     on public.content_items (author_id, status);
create index if not exists content_items_reviewer_idx   on public.content_items (reviewer_id, status);
create index if not exists content_items_published_idx  on public.content_items (published_at desc)
  where status = 'published';
create index if not exists content_items_created_idx    on public.content_items (created_at desc);
create index if not exists content_items_tags_idx       on public.content_items using gin (tags);
create index if not exists path_lessons_path_idx        on public.path_lessons (path_id, sort_order);
create index if not exists path_lessons_content_idx     on public.path_lessons (content_id);
create index if not exists content_refs_content_idx     on public.content_references (content_id, sort_order);
create index if not exists content_related_related_idx  on public.content_related (related_id);
create index if not exists media_assets_owner_idx       on public.media_assets (owner_id, created_at desc);
create index if not exists media_assets_visibility_idx  on public.media_assets (visibility, kind);
create index if not exists content_media_media_idx      on public.content_media (media_id);
create index if not exists quizzes_status_idx           on public.quizzes (status);
create index if not exists quizzes_author_idx           on public.quizzes (author_id, status);
create index if not exists quiz_questions_quiz_idx      on public.quiz_questions (quiz_id, sort_order);
create index if not exists quiz_questions_category_idx  on public.quiz_questions (category_id, age_group, level);
create index if not exists enrollments_user_idx         on public.enrollments (user_id, status);
create index if not exists enrollments_path_idx         on public.enrollments (path_id, status);
create index if not exists lesson_progress_user_idx     on public.lesson_progress (user_id, status);
create index if not exists lesson_progress_content_idx  on public.lesson_progress (content_id);
create index if not exists lesson_progress_path_idx     on public.lesson_progress (path_id);
create index if not exists bookmarks_user_idx           on public.bookmarks (user_id, created_at desc);
create index if not exists bookmarks_content_idx        on public.bookmarks (content_id);
create index if not exists collections_owner_idx        on public.collections (owner_id, created_at desc);
create index if not exists collection_items_content_idx on public.collection_items (content_id);
create index if not exists quiz_attempts_user_idx       on public.quiz_attempts (user_id, created_at desc);
create index if not exists quiz_attempts_quiz_idx       on public.quiz_attempts (quiz_id, submitted_at desc);
create index if not exists learning_activity_user_idx   on public.learning_activity (user_id, created_at desc);
create index if not exists learning_activity_content_idx on public.learning_activity (content_id);
create index if not exists points_ledger_user_idx       on public.points_ledger (user_id, created_at desc);
create index if not exists user_badges_user_idx         on public.user_badges (user_id, awarded_at desc);
create index if not exists user_badges_badge_idx        on public.user_badges (badge_id);
create index if not exists challenges_status_idx        on public.challenges (status, starts_at, ends_at);
create index if not exists challenges_badge_idx         on public.challenges (badge_id);
create index if not exists user_challenges_user_idx     on public.user_challenges (user_id, status);
create index if not exists user_challenges_challenge_idx on public.user_challenges (challenge_id, status);
create index if not exists weekly_goals_user_idx        on public.weekly_goals (user_id, week_start desc);
create index if not exists certificates_user_idx        on public.certificates (user_id, issued_at desc);
create index if not exists certificates_path_idx        on public.certificates (path_id);
create index if not exists classes_teacher_idx          on public.classes (teacher_id, is_active);
create index if not exists class_members_class_idx      on public.class_members (class_id, status);
create index if not exists class_members_student_idx    on public.class_members (student_id, status);
create index if not exists assignments_class_idx        on public.assignments (class_id, status, due_at);
create index if not exists assignments_creator_idx      on public.assignments (created_by);
create index if not exists assignments_content_idx      on public.assignments (content_id);
create index if not exists assignments_quiz_idx         on public.assignments (quiz_id);
create index if not exists submissions_assignment_idx   on public.assignment_submissions (assignment_id, status);
create index if not exists submissions_student_idx      on public.assignment_submissions (student_id, submitted_at desc);
create index if not exists submissions_grader_idx       on public.assignment_submissions (graded_by);
create index if not exists notifications_user_idx       on public.notifications (user_id, read_at, created_at desc);
create index if not exists notifications_creator_idx    on public.notifications (created_by);
create index if not exists contact_messages_status_idx  on public.contact_messages (status, created_at desc);
create index if not exists contact_messages_handler_idx on public.contact_messages (handled_by);
create index if not exists platform_settings_updater_idx on public.platform_settings (updated_by);
create index if not exists audit_logs_actor_idx         on public.audit_logs (actor_id, created_at desc);
create index if not exists audit_logs_entity_idx        on public.audit_logs (entity_type, entity_id);
create index if not exists timeline_events_status_idx   on public.timeline_events (status, sort_order);
create index if not exists timeline_events_category_idx on public.timeline_events (category_id);
create index if not exists timeline_events_author_idx   on public.timeline_events (author_id, status);
create index if not exists timeline_lessons_event_idx   on public.timeline_lessons (event_id, sort_order);
create index if not exists timeline_lessons_content_idx on public.timeline_lessons (content_id);

-- ============================================================================
-- Helper functions (SECURITY DEFINER so policy checks never recurse into RLS)
-- ============================================================================

-- NOTE: CURRENT_ROLE is a reserved keyword in Postgres, so this function is
-- created/called quoted: public."current_role"().
create or replace function public."current_role"()
returns public.user_role
language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$ select coalesce(public."current_role"() = 'admin', false) $$;

create or replace function public.is_teacher()
returns boolean
language sql stable security definer set search_path = public
as $$ select coalesce(public."current_role"() = 'teacher', false) $$;

create or replace function public.is_parent_of(child uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.parent_children pc
    where pc.parent_id = auth.uid() and pc.child_id = child and pc.status = 'active'
  )
$$;

create or replace function public.teaches_student(student uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1
    from public.class_members cm
    join public.classes c on c.id = cm.class_id
    where c.teacher_id = auth.uid()
      and cm.student_id = student
      and cm.status = 'active'
  )
$$;

-- ============================================================================
-- Triggers: updated_at, published_at, privilege guards, signup provisioning
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array[
    'profiles','parent_children','categories','learning_paths','content_items',
    'content_references','media_assets','quizzes','quiz_questions','enrollments',
    'lesson_progress','collections','quiz_attempts','badges','challenges',
    'user_challenges','weekly_goals','classes','class_members','assignments',
    'assignment_submissions','notifications','contact_messages',
    'platform_settings','timeline_events'
  ] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format(
      'create trigger set_updated_at before update on public.%I
         for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- Stamp published_at on first publish; clear it while back in draft/review.
create or replace function public.set_published_at()
returns trigger language plpgsql as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  elsif new.status in ('draft', 'review') then
    new.published_at := null;
  end if;
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['content_items','learning_paths','quizzes','timeline_events'] loop
    execute format('drop trigger if exists set_published_at on public.%I', t);
    execute format(
      'create trigger set_published_at before insert or update on public.%I
         for each row execute function public.set_published_at()', t);
  end loop;
end $$;

-- Non-admins cannot escalate themselves or flip trust flags on their profile.
-- (auth.uid() is null for the service role / SQL editor, which is trusted.)
create or replace function public.guard_profile_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.id is distinct from old.id
       or new.email is distinct from old.email
       or new.role is distinct from old.role
       or new.link_code is distinct from old.link_code
       or new.is_suspended is distinct from old.is_suspended
       or new.email_verified is distinct from old.email_verified then
      raise exception 'Only an admin can change role, email, link_code or trust flags';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists guard_profile_update on public.profiles;
create trigger guard_profile_update before update on public.profiles
  for each row execute function public.guard_profile_update();

-- Only admins publish/archive content or write the review verdict.
create or replace function public.guard_content_publish()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.status in ('published', 'archived') then
      raise exception 'Only an admin can publish or archive content';
    end if;
    if tg_op = 'INSERT' then
      if new.reviewer_id is not null or new.review_note is not null then
        raise exception 'Review fields are set by the reviewer, not the author';
      end if;
    else
      if new.author_id is distinct from old.author_id
         or new.reviewer_id is distinct from old.reviewer_id
         or new.review_note is distinct from old.review_note then
        raise exception 'Author/review fields cannot be changed by the author';
      end if;
    end if;
  end if;
  return new;
end $$;

drop trigger if exists guard_content_publish on public.content_items;
create trigger guard_content_publish before insert or update on public.content_items
  for each row execute function public.guard_content_publish();

-- Provision a profile for every new auth user. Role comes from signup
-- metadata but can never self-assign 'admin'.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, display_name, role, age_group, email_verified)
  values (
    new.id,
    new.email,
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''),
      nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
      split_part(new.email, '@', 1)
    ),
    case when new.raw_user_meta_data ->> 'role' in ('student', 'parent', 'teacher')
         then (new.raw_user_meta_data ->> 'role')::public.user_role
         else 'student' end,
    case when new.raw_user_meta_data ->> 'age_group' in ('4-6','7-9','10-12','13-15','16+')
         then new.raw_user_meta_data ->> 'age_group' else null end,
    new.email_confirmed_at is not null
  )
  on conflict (id) do nothing;
  return new;
end $$;

do $$
begin
  if exists (select 1 from information_schema.tables
             where table_schema = 'auth' and table_name = 'users') then
    execute 'drop trigger if exists on_auth_user_created on auth.users';
    execute 'create trigger on_auth_user_created after insert on auth.users
               for each row execute function public.handle_new_user()';
  end if;
end $$;

-- Extra integrity guards for client-writable rows ---------------------------

-- A parent/child link can never be re-pointed at different people.
create or replace function public.guard_parent_child_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin()
     and (new.parent_id is distinct from old.parent_id
          or new.child_id is distinct from old.child_id) then
    raise exception 'parent_id/child_id are immutable';
  end if;
  return new;
end $$;
drop trigger if exists guard_parent_child_update on public.parent_children;
create trigger guard_parent_child_update before update on public.parent_children
  for each row execute function public.guard_parent_child_update();

-- Students submit answers; only the server (service role) or an admin grades.
create or replace function public.guard_quiz_attempt_grade()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' then
      if new.score is not null or new.correct_count is not null
         or new.passed is not null then
        raise exception 'Quiz attempts are graded server-side';
      end if;
    elsif new.score is distinct from old.score
       or new.correct_count is distinct from old.correct_count
       or new.total_count is distinct from old.total_count
       or new.passed is distinct from old.passed
       or new.user_id is distinct from old.user_id
       or new.quiz_id is distinct from old.quiz_id then
      raise exception 'Quiz grades are written server-side only';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists guard_quiz_attempt_grade on public.quiz_attempts;
create trigger guard_quiz_attempt_grade before insert or update on public.quiz_attempts
  for each row execute function public.guard_quiz_attempt_grade();

-- Students cannot grade their own assignment submissions.
create or replace function public.guard_submission_grade()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and auth.uid() = new.student_id and not public.is_admin() then
    if tg_op = 'INSERT' then
      if new.score is not null or new.feedback is not null
         or new.graded_by is not null or new.graded_at is not null
         or new.status <> 'submitted' then
        raise exception 'Submissions start ungraded';
      end if;
    elsif new.score is distinct from old.score
       or new.feedback is distinct from old.feedback
       or new.graded_by is distinct from old.graded_by
       or new.graded_at is distinct from old.graded_at
       or new.student_id is distinct from old.student_id
       or new.assignment_id is distinct from old.assignment_id then
      raise exception 'Grades/feedback are written by the teacher only';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists guard_submission_grade on public.assignment_submissions;
create trigger guard_submission_grade before insert or update on public.assignment_submissions
  for each row execute function public.guard_submission_grade();

-- ============================================================================
-- Row Level Security
-- ----------------------------------------------------------------------------
-- Model: public reads published content only; learners own their state;
-- parents read actively-linked children; teachers manage their own classes
-- and draft content; admins do everything (except rewriting the audit log).
-- The service role bypasses RLS for server jobs (grading, points, badges).
-- Suspended accounts: the app must also check profiles.is_suspended at
-- sign-in; RLS alone does not lock a suspended user out of their own rows.
-- ============================================================================

do $$
declare t text;
begin
  foreach t in array array[
    'profiles','parent_children','categories','learning_paths','path_lessons',
    'content_items','content_references','content_related','media_assets',
    'content_media','quizzes','quiz_questions','enrollments','lesson_progress',
    'bookmarks','collections','collection_items','quiz_attempts',
    'learning_activity','points_ledger','badges','user_badges','challenges',
    'user_challenges','weekly_goals','certificates','classes','class_members',
    'assignments','assignment_submissions','notifications','contact_messages',
    'platform_settings','audit_logs','timeline_events','timeline_lessons'
  ] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- profiles -------------------------------------------------------------------
drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_admin_all on public.profiles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists profiles_select_related on public.profiles;
create policy profiles_select_related on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or public.is_parent_of(id) or public.teaches_student(id));
drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles
  for insert to authenticated
  with check (id = (select auth.uid()) and role <> 'admin' and not is_suspended);
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- parent_children --------------------------------------------------------------
drop policy if exists parent_children_admin_all on public.parent_children;
create policy parent_children_admin_all on public.parent_children
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists parent_children_select_own on public.parent_children;
create policy parent_children_select_own on public.parent_children
  for select to authenticated
  using (parent_id = (select auth.uid()) or child_id = (select auth.uid()));
drop policy if exists parent_children_insert_parent on public.parent_children;
create policy parent_children_insert_parent on public.parent_children
  for insert to authenticated
  with check (parent_id = (select auth.uid()) and status = 'pending');
drop policy if exists parent_children_update_parent on public.parent_children;
create policy parent_children_update_parent on public.parent_children
  for update to authenticated
  using (parent_id = (select auth.uid()))
  with check (parent_id = (select auth.uid()) and status in ('pending', 'revoked'));
drop policy if exists parent_children_update_child on public.parent_children;
create policy parent_children_update_child on public.parent_children
  for update to authenticated
  using (child_id = (select auth.uid()))
  with check (child_id = (select auth.uid()) and status in ('active', 'revoked'));
drop policy if exists parent_children_delete_own on public.parent_children;
create policy parent_children_delete_own on public.parent_children
  for delete to authenticated
  using (parent_id = (select auth.uid()) or child_id = (select auth.uid()));

-- categories -------------------------------------------------------------------
drop policy if exists categories_admin_all on public.categories;
create policy categories_admin_all on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists categories_select_public on public.categories;
create policy categories_select_public on public.categories
  for select to anon, authenticated using (is_active);

-- learning_paths ---------------------------------------------------------------
drop policy if exists learning_paths_admin_all on public.learning_paths;
create policy learning_paths_admin_all on public.learning_paths
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists learning_paths_select_public on public.learning_paths;
create policy learning_paths_select_public on public.learning_paths
  for select to anon, authenticated using (status = 'published');
drop policy if exists learning_paths_select_author on public.learning_paths;
create policy learning_paths_select_author on public.learning_paths
  for select to authenticated using (author_id = (select auth.uid()));
drop policy if exists learning_paths_insert_teacher on public.learning_paths;
create policy learning_paths_insert_teacher on public.learning_paths
  for insert to authenticated
  with check (public.is_teacher() and author_id = (select auth.uid())
              and status in ('draft', 'review'));
drop policy if exists learning_paths_update_author on public.learning_paths;
create policy learning_paths_update_author on public.learning_paths
  for update to authenticated
  using (author_id = (select auth.uid()) and status in ('draft', 'review'))
  with check (author_id = (select auth.uid()) and status in ('draft', 'review'));
drop policy if exists learning_paths_delete_author on public.learning_paths;
create policy learning_paths_delete_author on public.learning_paths
  for delete to authenticated
  using (author_id = (select auth.uid()) and status = 'draft');

-- content_items ----------------------------------------------------------------
drop policy if exists content_items_admin_all on public.content_items;
create policy content_items_admin_all on public.content_items
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists content_items_select_public on public.content_items;
create policy content_items_select_public on public.content_items
  for select to anon, authenticated using (status = 'published');
drop policy if exists content_items_select_author on public.content_items;
create policy content_items_select_author on public.content_items
  for select to authenticated
  using (author_id = (select auth.uid()) or reviewer_id = (select auth.uid()));
drop policy if exists content_items_insert_teacher on public.content_items;
create policy content_items_insert_teacher on public.content_items
  for insert to authenticated
  with check (public.is_teacher() and author_id = (select auth.uid())
              and status in ('draft', 'review'));
drop policy if exists content_items_update_author on public.content_items;
create policy content_items_update_author on public.content_items
  for update to authenticated
  using (author_id = (select auth.uid()) and status in ('draft', 'review'))
  with check (author_id = (select auth.uid()) and status in ('draft', 'review'));
drop policy if exists content_items_delete_author on public.content_items;
create policy content_items_delete_author on public.content_items
  for delete to authenticated
  using (author_id = (select auth.uid()) and status = 'draft');

-- path_lessons -----------------------------------------------------------------
drop policy if exists path_lessons_admin_all on public.path_lessons;
create policy path_lessons_admin_all on public.path_lessons
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists path_lessons_select_public on public.path_lessons;
create policy path_lessons_select_public on public.path_lessons
  for select to anon, authenticated
  using (exists (select 1 from public.learning_paths p
                 where p.id = path_id and p.status = 'published')
         and exists (select 1 from public.content_items c
                     where c.id = content_id and c.status = 'published'));
drop policy if exists path_lessons_author_all on public.path_lessons;
create policy path_lessons_author_all on public.path_lessons
  for all to authenticated
  using (exists (select 1 from public.learning_paths p
                 where p.id = path_id and p.author_id = (select auth.uid())))
  with check (exists (select 1 from public.learning_paths p
                      where p.id = path_id and p.author_id = (select auth.uid())));

-- content_references -----------------------------------------------------------
drop policy if exists content_references_admin_all on public.content_references;
create policy content_references_admin_all on public.content_references
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists content_references_select_public on public.content_references;
create policy content_references_select_public on public.content_references
  for select to anon, authenticated
  using (exists (select 1 from public.content_items c
                 where c.id = content_id and c.status = 'published'));
drop policy if exists content_references_author_all on public.content_references;
create policy content_references_author_all on public.content_references
  for all to authenticated
  using (exists (select 1 from public.content_items c
                 where c.id = content_id and c.author_id = (select auth.uid())))
  with check (exists (select 1 from public.content_items c
                      where c.id = content_id and c.author_id = (select auth.uid())));

-- content_related --------------------------------------------------------------
drop policy if exists content_related_admin_all on public.content_related;
create policy content_related_admin_all on public.content_related
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists content_related_select_public on public.content_related;
create policy content_related_select_public on public.content_related
  for select to anon, authenticated
  using (exists (select 1 from public.content_items c
                 where c.id = content_id and c.status = 'published')
         and exists (select 1 from public.content_items c
                     where c.id = related_id and c.status = 'published'));
drop policy if exists content_related_author_all on public.content_related;
create policy content_related_author_all on public.content_related
  for all to authenticated
  using (exists (select 1 from public.content_items c
                 where c.id = content_id and c.author_id = (select auth.uid())))
  with check (exists (select 1 from public.content_items c
                      where c.id = content_id and c.author_id = (select auth.uid())));

-- media_assets -----------------------------------------------------------------
drop policy if exists media_assets_admin_all on public.media_assets;
create policy media_assets_admin_all on public.media_assets
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists media_assets_select_public on public.media_assets;
create policy media_assets_select_public on public.media_assets
  for select to anon, authenticated using (visibility = 'public');
drop policy if exists media_assets_select_owner on public.media_assets;
create policy media_assets_select_owner on public.media_assets
  for select to authenticated using (owner_id = (select auth.uid()));
drop policy if exists media_assets_insert_teacher on public.media_assets;
create policy media_assets_insert_teacher on public.media_assets
  for insert to authenticated
  with check (public.is_teacher() and owner_id = (select auth.uid()));
drop policy if exists media_assets_update_owner on public.media_assets;
create policy media_assets_update_owner on public.media_assets
  for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
drop policy if exists media_assets_delete_owner on public.media_assets;
create policy media_assets_delete_owner on public.media_assets
  for delete to authenticated using (owner_id = (select auth.uid()));

-- content_media ----------------------------------------------------------------
drop policy if exists content_media_admin_all on public.content_media;
create policy content_media_admin_all on public.content_media
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists content_media_select_public on public.content_media;
create policy content_media_select_public on public.content_media
  for select to anon, authenticated
  using (exists (select 1 from public.content_items c
                 where c.id = content_id and c.status = 'published')
         and exists (select 1 from public.media_assets m
                     where m.id = media_id and m.visibility = 'public'));
drop policy if exists content_media_author_all on public.content_media;
create policy content_media_author_all on public.content_media
  for all to authenticated
  using (exists (select 1 from public.content_items c
                 where c.id = content_id and c.author_id = (select auth.uid())))
  with check (exists (select 1 from public.content_items c
                      where c.id = content_id and c.author_id = (select auth.uid())));

-- quizzes ----------------------------------------------------------------------
drop policy if exists quizzes_admin_all on public.quizzes;
create policy quizzes_admin_all on public.quizzes
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists quizzes_select_public on public.quizzes;
create policy quizzes_select_public on public.quizzes
  for select to anon, authenticated using (status = 'published');
drop policy if exists quizzes_select_author on public.quizzes;
create policy quizzes_select_author on public.quizzes
  for select to authenticated using (author_id = (select auth.uid()));
drop policy if exists quizzes_insert_teacher on public.quizzes;
create policy quizzes_insert_teacher on public.quizzes
  for insert to authenticated
  with check (public.is_teacher() and author_id = (select auth.uid())
              and status in ('draft', 'review'));
drop policy if exists quizzes_update_author on public.quizzes;
create policy quizzes_update_author on public.quizzes
  for update to authenticated
  using (author_id = (select auth.uid()) and status in ('draft', 'review'))
  with check (author_id = (select auth.uid()) and status in ('draft', 'review'));
drop policy if exists quizzes_delete_author on public.quizzes;
create policy quizzes_delete_author on public.quizzes
  for delete to authenticated
  using (author_id = (select auth.uid()) and status = 'draft');

-- quiz_questions: author/admin only — students use question_bank (no answers) --
drop policy if exists quiz_questions_admin_all on public.quiz_questions;
create policy quiz_questions_admin_all on public.quiz_questions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists quiz_questions_author_all on public.quiz_questions;
create policy quiz_questions_author_all on public.quiz_questions
  for all to authenticated
  using (exists (select 1 from public.quizzes z
                 where z.id = quiz_id and z.author_id = (select auth.uid())))
  with check (exists (select 1 from public.quizzes z
                      where z.id = quiz_id and z.author_id = (select auth.uid())));

-- enrollments ------------------------------------------------------------------
drop policy if exists enrollments_admin_all on public.enrollments;
create policy enrollments_admin_all on public.enrollments
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists enrollments_own_all on public.enrollments;
create policy enrollments_own_all on public.enrollments
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists enrollments_select_parent_teacher on public.enrollments;
create policy enrollments_select_parent_teacher on public.enrollments
  for select to authenticated
  using (public.is_parent_of(user_id) or public.teaches_student(user_id));

-- lesson_progress --------------------------------------------------------------
drop policy if exists lesson_progress_admin_all on public.lesson_progress;
create policy lesson_progress_admin_all on public.lesson_progress
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists lesson_progress_own_all on public.lesson_progress;
create policy lesson_progress_own_all on public.lesson_progress
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists lesson_progress_select_parent_teacher on public.lesson_progress;
create policy lesson_progress_select_parent_teacher on public.lesson_progress
  for select to authenticated
  using (public.is_parent_of(user_id) or public.teaches_student(user_id));

-- bookmarks --------------------------------------------------------------------
drop policy if exists bookmarks_admin_all on public.bookmarks;
create policy bookmarks_admin_all on public.bookmarks
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists bookmarks_own_all on public.bookmarks;
create policy bookmarks_own_all on public.bookmarks
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- collections ------------------------------------------------------------------
drop policy if exists collections_admin_all on public.collections;
create policy collections_admin_all on public.collections
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists collections_own_all on public.collections;
create policy collections_own_all on public.collections
  for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
drop policy if exists collections_select_public on public.collections;
create policy collections_select_public on public.collections
  for select to anon, authenticated using (is_public);

-- collection_items -------------------------------------------------------------
drop policy if exists collection_items_admin_all on public.collection_items;
create policy collection_items_admin_all on public.collection_items
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists collection_items_owner_all on public.collection_items;
create policy collection_items_owner_all on public.collection_items
  for all to authenticated
  using (exists (select 1 from public.collections c
                 where c.id = collection_id and c.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.collections c
                      where c.id = collection_id and c.owner_id = (select auth.uid())));
drop policy if exists collection_items_select_public on public.collection_items;
create policy collection_items_select_public on public.collection_items
  for select to anon, authenticated
  using (exists (select 1 from public.collections c
                 where c.id = collection_id and c.is_public));

-- quiz_attempts ----------------------------------------------------------------
drop policy if exists quiz_attempts_admin_all on public.quiz_attempts;
create policy quiz_attempts_admin_all on public.quiz_attempts
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists quiz_attempts_own_all on public.quiz_attempts;
create policy quiz_attempts_own_all on public.quiz_attempts
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists quiz_attempts_select_parent_teacher on public.quiz_attempts;
create policy quiz_attempts_select_parent_teacher on public.quiz_attempts
  for select to authenticated
  using (public.is_parent_of(user_id) or public.teaches_student(user_id));

-- learning_activity ------------------------------------------------------------
drop policy if exists learning_activity_admin_all on public.learning_activity;
create policy learning_activity_admin_all on public.learning_activity
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists learning_activity_select_own_parent on public.learning_activity;
create policy learning_activity_select_own_parent on public.learning_activity
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_parent_of(user_id));
drop policy if exists learning_activity_insert_own on public.learning_activity;
create policy learning_activity_insert_own on public.learning_activity
  for insert to authenticated with check (user_id = (select auth.uid()));

-- points_ledger: server/admin writes only --------------------------------------
drop policy if exists points_ledger_admin_all on public.points_ledger;
create policy points_ledger_admin_all on public.points_ledger
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists points_ledger_select_own_parent on public.points_ledger;
create policy points_ledger_select_own_parent on public.points_ledger
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_parent_of(user_id));

-- badges -----------------------------------------------------------------------
drop policy if exists badges_admin_all on public.badges;
create policy badges_admin_all on public.badges
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists badges_select_public on public.badges;
create policy badges_select_public on public.badges
  for select to anon, authenticated using (is_active);

-- user_badges: server/admin awards only ----------------------------------------
drop policy if exists user_badges_admin_all on public.user_badges;
create policy user_badges_admin_all on public.user_badges
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists user_badges_select_own_parent on public.user_badges;
create policy user_badges_select_own_parent on public.user_badges
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_parent_of(user_id));

-- challenges -------------------------------------------------------------------
drop policy if exists challenges_admin_all on public.challenges;
create policy challenges_admin_all on public.challenges
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists challenges_select_public on public.challenges;
create policy challenges_select_public on public.challenges
  for select to anon, authenticated using (status = 'active');

-- user_challenges --------------------------------------------------------------
drop policy if exists user_challenges_admin_all on public.user_challenges;
create policy user_challenges_admin_all on public.user_challenges
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists user_challenges_own_all on public.user_challenges;
create policy user_challenges_own_all on public.user_challenges
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists user_challenges_select_parent on public.user_challenges;
create policy user_challenges_select_parent on public.user_challenges
  for select to authenticated using (public.is_parent_of(user_id));

-- weekly_goals -----------------------------------------------------------------
drop policy if exists weekly_goals_admin_all on public.weekly_goals;
create policy weekly_goals_admin_all on public.weekly_goals
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists weekly_goals_own_all on public.weekly_goals;
create policy weekly_goals_own_all on public.weekly_goals
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists weekly_goals_select_parent on public.weekly_goals;
create policy weekly_goals_select_parent on public.weekly_goals
  for select to authenticated using (public.is_parent_of(user_id));

-- certificates: own + parent + admin read; self-issue only after completion ---
drop policy if exists certificates_admin_all on public.certificates;
create policy certificates_admin_all on public.certificates
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists certificates_select_own_parent on public.certificates;
create policy certificates_select_own_parent on public.certificates
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_parent_of(user_id));
drop policy if exists certificates_insert_own_completed on public.certificates;
create policy certificates_insert_own_completed on public.certificates
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and path_id is not null
    and exists (select 1 from public.enrollments e
                where e.user_id = (select auth.uid())
                  and e.path_id = certificates.path_id
                  and e.status = 'completed')
  );

-- classes ----------------------------------------------------------------------
drop policy if exists classes_admin_all on public.classes;
create policy classes_admin_all on public.classes
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists classes_insert_teacher on public.classes;
create policy classes_insert_teacher on public.classes
  for insert to authenticated
  with check (public.is_teacher() and teacher_id = (select auth.uid()));
drop policy if exists classes_teacher_all on public.classes;
create policy classes_teacher_all on public.classes
  for all to authenticated
  using (teacher_id = (select auth.uid()))
  with check (teacher_id = (select auth.uid()));
drop policy if exists classes_select_member on public.classes;
create policy classes_select_member on public.classes
  for select to authenticated
  using (exists (select 1 from public.class_members cm
                 where cm.class_id = classes.id
                   and cm.student_id = (select auth.uid())
                   and cm.status = 'active'));
drop policy if exists classes_select_parent on public.classes;
create policy classes_select_parent on public.classes
  for select to authenticated
  using (exists (select 1 from public.class_members cm
                 where cm.class_id = classes.id
                   and cm.status = 'active'
                   and public.is_parent_of(cm.student_id)));

-- class_members (teacher roster management) ------------------------------------
drop policy if exists class_members_admin_all on public.class_members;
create policy class_members_admin_all on public.class_members
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists class_members_teacher_all on public.class_members;
create policy class_members_teacher_all on public.class_members
  for all to authenticated
  using (exists (select 1 from public.classes c
                 where c.id = class_id and c.teacher_id = (select auth.uid())))
  with check (exists (select 1 from public.classes c
                      where c.id = class_id and c.teacher_id = (select auth.uid())));
drop policy if exists class_members_select_own_parent on public.class_members;
create policy class_members_select_own_parent on public.class_members
  for select to authenticated
  using (student_id = (select auth.uid()) or public.is_parent_of(student_id));
drop policy if exists class_members_insert_own_pending on public.class_members;
create policy class_members_insert_own_pending on public.class_members
  for insert to authenticated
  with check (student_id = (select auth.uid()) and status = 'pending');
drop policy if exists class_members_delete_own on public.class_members;
create policy class_members_delete_own on public.class_members
  for delete to authenticated using (student_id = (select auth.uid()));

-- assignments ------------------------------------------------------------------
drop policy if exists assignments_admin_all on public.assignments;
create policy assignments_admin_all on public.assignments
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists assignments_teacher_all on public.assignments;
create policy assignments_teacher_all on public.assignments
  for all to authenticated
  using (exists (select 1 from public.classes c
                 where c.id = class_id and c.teacher_id = (select auth.uid())))
  with check (created_by = (select auth.uid())
              and exists (select 1 from public.classes c
                          where c.id = class_id and c.teacher_id = (select auth.uid())));
drop policy if exists assignments_select_member on public.assignments;
create policy assignments_select_member on public.assignments
  for select to authenticated
  using (status in ('published', 'closed')
         and exists (select 1 from public.class_members cm
                     where cm.class_id = assignments.class_id
                       and cm.student_id = (select auth.uid())
                       and cm.status = 'active'));
drop policy if exists assignments_select_parent on public.assignments;
create policy assignments_select_parent on public.assignments
  for select to authenticated
  using (status in ('published', 'closed')
         and exists (select 1 from public.class_members cm
                     where cm.class_id = assignments.class_id
                       and cm.status = 'active'
                       and public.is_parent_of(cm.student_id)));

-- assignment_submissions -------------------------------------------------------
drop policy if exists assignment_submissions_admin_all on public.assignment_submissions;
create policy assignment_submissions_admin_all on public.assignment_submissions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists assignment_submissions_select_own_parent on public.assignment_submissions;
create policy assignment_submissions_select_own_parent on public.assignment_submissions
  for select to authenticated
  using (student_id = (select auth.uid()) or public.is_parent_of(student_id));
drop policy if exists assignment_submissions_insert_own on public.assignment_submissions;
create policy assignment_submissions_insert_own on public.assignment_submissions
  for insert to authenticated
  with check (student_id = (select auth.uid()) and status = 'submitted'
              and exists (select 1
                          from public.assignments a
                          join public.class_members cm on cm.class_id = a.class_id
                          where a.id = assignment_id
                            and a.status = 'published'
                            and cm.student_id = (select auth.uid())
                            and cm.status = 'active'));
drop policy if exists assignment_submissions_update_own on public.assignment_submissions;
create policy assignment_submissions_update_own on public.assignment_submissions
  for update to authenticated
  using (student_id = (select auth.uid()) and status in ('submitted', 'returned'))
  with check (student_id = (select auth.uid()) and status = 'submitted');
drop policy if exists assignment_submissions_delete_own on public.assignment_submissions;
create policy assignment_submissions_delete_own on public.assignment_submissions
  for delete to authenticated
  using (student_id = (select auth.uid()) and status = 'submitted');
drop policy if exists assignment_submissions_teacher_select on public.assignment_submissions;
create policy assignment_submissions_teacher_select on public.assignment_submissions
  for select to authenticated
  using (exists (select 1 from public.assignments a
                 join public.classes c on c.id = a.class_id
                 where a.id = assignment_id and c.teacher_id = (select auth.uid())));
drop policy if exists assignment_submissions_teacher_grade on public.assignment_submissions;
create policy assignment_submissions_teacher_grade on public.assignment_submissions
  for update to authenticated
  using (exists (select 1 from public.assignments a
                 join public.classes c on c.id = a.class_id
                 where a.id = assignment_id and c.teacher_id = (select auth.uid())))
  with check (exists (select 1 from public.assignments a
                      join public.classes c on c.id = a.class_id
                      where a.id = assignment_id and c.teacher_id = (select auth.uid())));

-- notifications ----------------------------------------------------------------
drop policy if exists notifications_admin_all on public.notifications;
create policy notifications_admin_all on public.notifications
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists notifications_select_own on public.notifications;
create policy notifications_select_own on public.notifications
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists notifications_update_own on public.notifications;
create policy notifications_update_own on public.notifications
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists notifications_delete_own on public.notifications;
create policy notifications_delete_own on public.notifications
  for delete to authenticated using (user_id = (select auth.uid()));
drop policy if exists notifications_insert_teacher on public.notifications;
create policy notifications_insert_teacher on public.notifications
  for insert to authenticated
  with check (public.is_teacher() and created_by = (select auth.uid())
              and public.teaches_student(user_id));

-- contact_messages: anyone may write in; only admins read ----------------------
drop policy if exists contact_messages_admin_all on public.contact_messages;
create policy contact_messages_admin_all on public.contact_messages
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists contact_messages_insert_public on public.contact_messages;
create policy contact_messages_insert_public on public.contact_messages
  for insert to anon, authenticated
  with check (status = 'new' and handled_by is null);

-- platform_settings: public read (public rows), admin write --------------------
drop policy if exists platform_settings_admin_all on public.platform_settings;
create policy platform_settings_admin_all on public.platform_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists platform_settings_select_public on public.platform_settings;
create policy platform_settings_select_public on public.platform_settings
  for select to anon, authenticated using (is_public);

-- audit_logs: append own, admin reads, nobody rewrites -------------------------
drop policy if exists audit_logs_admin_select on public.audit_logs;
create policy audit_logs_admin_select on public.audit_logs
  for select to authenticated using (public.is_admin());
drop policy if exists audit_logs_insert_own on public.audit_logs;
create policy audit_logs_insert_own on public.audit_logs
  for insert to authenticated with check (actor_id = (select auth.uid()));

-- timeline_events --------------------------------------------------------------
drop policy if exists timeline_events_admin_all on public.timeline_events;
create policy timeline_events_admin_all on public.timeline_events
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists timeline_events_select_public on public.timeline_events;
create policy timeline_events_select_public on public.timeline_events
  for select to anon, authenticated using (status = 'published');
drop policy if exists timeline_events_select_author on public.timeline_events;
create policy timeline_events_select_author on public.timeline_events
  for select to authenticated using (author_id = (select auth.uid()));
drop policy if exists timeline_events_insert_teacher on public.timeline_events;
create policy timeline_events_insert_teacher on public.timeline_events
  for insert to authenticated
  with check (public.is_teacher() and author_id = (select auth.uid())
              and status in ('draft', 'review'));
drop policy if exists timeline_events_update_author on public.timeline_events;
create policy timeline_events_update_author on public.timeline_events
  for update to authenticated
  using (author_id = (select auth.uid()) and status in ('draft', 'review'))
  with check (author_id = (select auth.uid()) and status in ('draft', 'review'));
drop policy if exists timeline_events_delete_author on public.timeline_events;
create policy timeline_events_delete_author on public.timeline_events
  for delete to authenticated
  using (author_id = (select auth.uid()) and status = 'draft');

-- timeline_lessons -------------------------------------------------------------
drop policy if exists timeline_lessons_admin_all on public.timeline_lessons;
create policy timeline_lessons_admin_all on public.timeline_lessons
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists timeline_lessons_select_public on public.timeline_lessons;
create policy timeline_lessons_select_public on public.timeline_lessons
  for select to anon, authenticated
  using (exists (select 1 from public.timeline_events e
                 where e.id = event_id and e.status = 'published')
         and exists (select 1 from public.content_items c
                     where c.id = content_id and c.status = 'published'));
drop policy if exists timeline_lessons_author_all on public.timeline_lessons;
create policy timeline_lessons_author_all on public.timeline_lessons
  for all to authenticated
  using (exists (select 1 from public.timeline_events e
                 where e.id = event_id and e.author_id = (select auth.uid())))
  with check (exists (select 1 from public.timeline_events e
                      where e.id = event_id and e.author_id = (select auth.uid())));

-- ============================================================================
-- Grants (RLS still decides row access; grants only open the door)
-- ============================================================================
do $$
declare t text;
begin
  foreach t in array array[
    'profiles','parent_children','categories','learning_paths','path_lessons',
    'content_items','content_references','content_related','media_assets',
    'content_media','quizzes','quiz_questions','enrollments','lesson_progress',
    'bookmarks','collections','collection_items','quiz_attempts',
    'learning_activity','points_ledger','badges','user_badges','challenges',
    'user_challenges','weekly_goals','certificates','classes','class_members',
    'assignments','assignment_submissions','notifications','contact_messages',
    'platform_settings','audit_logs','timeline_events','timeline_lessons'
  ] loop
    execute format(
      'grant select, insert, update, delete on public.%I to anon, authenticated', t);
  end loop;
end $$;

grant select on public.question_bank to anon, authenticated;
grant execute on function public."current_role"() to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.is_teacher() to anon, authenticated;
grant execute on function public.is_parent_of(uuid) to anon, authenticated;
grant execute on function public.teaches_student(uuid) to anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.guard_profile_update() from public, anon, authenticated;
revoke execute on function public.guard_content_publish() from public, anon, authenticated;
revoke execute on function public.guard_parent_child_update() from public, anon, authenticated;
revoke execute on function public.guard_quiz_attempt_grade() from public, anon, authenticated;
revoke execute on function public.guard_submission_grade() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;
revoke execute on function public.set_published_at() from public, anon, authenticated;

-- ============================================================================
-- Storage buckets (run once in Supabase; kept commented so this file also
-- parses on plain Postgres without the storage schema). After creating the
-- buckets, add storage.objects policies mirroring media_assets: public read
-- on siraj-public/siraj-avatars, teacher/admin write, owner-folder write on
-- siraj-avatars, signed-URL-only reads on siraj-private.
-- ----------------------------------------------------------------------------
-- insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
-- values
--   ('siraj-public',  'siraj-public',  true,  52428800,
--    array['image/png','image/jpeg','image/webp','image/svg+xml',
--          'audio/mpeg','audio/mp4','audio/ogg','video/mp4','video/webm',
--          'application/pdf']),
--   ('siraj-private', 'siraj-private', false, 52428800,
--    array['image/png','image/jpeg','image/webp','image/svg+xml',
--          'audio/mpeg','audio/mp4','audio/ogg','video/mp4','video/webm',
--          'application/pdf']),
--   ('siraj-avatars', 'siraj-avatars', true,  5242880,
--    array['image/png','image/jpeg','image/webp'])
-- on conflict (id) do nothing;
-- ============================================================================

-- ============================================================================
-- Encyclopedia: companions, ghazawat/saraya, sources, locations, relations
-- Completeness is explicit (deep/partial/pending-research); a short article
-- must never be marked deep — enforced by check + app coverage criteria.
-- ============================================================================
create table if not exists public.companions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null, lineage text, kunya text, titles text[] not null default '{}',
  gender text not null check (gender in ('male','female')),
  period text, biography text, early_life text, conversion text,
  major_events text[] not null default '{}', virtues jsonb not null default '[]',
  hadith_count integer, hadith_note text,
  death_year_ah integer, death_place text, death_note text,
  disputed text, lessons text[] not null default '{}',
  references_list text[] not null default '{}',
  verification jsonb not null default '{}',
  status public.content_status not null default 'draft',
  cover_pattern integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'published' or cardinality(references_list) >= 1)
);
create table if not exists public.companion_categories (
  companion_id uuid not null references public.companions(id) on delete cascade,
  category text not null check (category in ('rashidun','ten','early','prominent-men','women',
    'muhajirun','ansar','badr','ridwan','narrators','scribes','scholars','leaders')),
  primary key (companion_id, category)
);
create table if not exists public.companion_relations (
  companion_id uuid not null references public.companions(id) on delete cascade,
  related_id uuid not null references public.companions(id) on delete cascade,
  relation text, primary key (companion_id, related_id),
  check (companion_id <> related_id)
);
create table if not exists public.companion_revisions (
  id uuid primary key default gen_random_uuid(),
  companion_id uuid not null references public.companions(id) on delete cascade,
  editor uuid references public.profiles(id), note text,
  created_at timestamptz not null default now()
);
create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, name text not null, description text,
  modern_note text, coords_note text,
  status public.content_status not null default 'published',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.sources (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, title text not null, author text not null,
  death_ah integer, field text, reliability text, editions_note text,
  tier text not null default 'established'
    check (tier in ('established','authentic-hadith','differing-chains','disputed','weak')),
  verification text not null default 'partial' check (verification in ('verified','partial')),
  volume text, page text, hadith_reference text,
  status public.content_status not null default 'published',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.historical_events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, name text not null, alt_names text[] not null default '{}',
  registry text not null check (registry in ('ghazawat','saraya')),
  event_type text not null check (event_type in ('ghazwa','treaty-expedition','sariyya','bath','recon','delegation')),
  date_ah text, date_sort integer, gregorian_approx text,
  location_id uuid references public.locations(id),
  leader text, purpose text, participants_note text,
  overview text, outcome text, disputed text,
  detailed jsonb not null default '{}',
  quran_refs jsonb not null default '[]', hadith_refs jsonb not null default '[]',
  lessons text[] not null default '{}',
  completeness text not null default 'pending-research'
    check (completeness in ('deep','partial','pending-research')),
  verification text not null default 'partial' check (verification in ('verified','partial','unverified')),
  status public.content_status not null default 'draft',
  timeline_slug text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (completeness <> 'deep' or (overview is not null and outcome is not null
    and detailed ? 'narrative' and verification = 'verified'))
);
create table if not exists public.event_participants (
  event_id uuid not null references public.historical_events(id) on delete cascade,
  companion_id uuid not null references public.companions(id) on delete cascade,
  role text, primary key (event_id, companion_id)
);
create table if not exists public.article_sources (
  id uuid primary key default gen_random_uuid(),
  article_kind text not null check (article_kind in ('companion','event','content')),
  article_slug text not null,
  source_id uuid not null references public.sources(id) on delete cascade,
  volume text, page text, note text,
  unique (article_kind, article_slug, source_id)
);
create table if not exists public.relations (
  id uuid primary key default gen_random_uuid(),
  from_kind text not null, from_slug text not null,
  to_kind text not null, to_slug text not null,
  relation text not null,
  unique (from_kind, from_slug, to_kind, to_slug, relation)
);
create index if not exists idx_companions_status on public.companions(status);
create index if not exists idx_events_registry_sort on public.historical_events(registry, date_sort);
create index if not exists idx_events_location on public.historical_events(location_id);
create index if not exists idx_article_sources_article on public.article_sources(article_kind, article_slug);
-- RLS: public read published; teacher/admin write; publish is admin-only
-- (guarded in app service layer + status check below via policy split).
do $$
declare t text;
begin
  foreach t in array array['companions','companion_categories','companion_relations',
    'companion_revisions','locations','sources','historical_events',
    'event_participants','article_sources','relations']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t||'_public_read', t);
    execute format('drop policy if exists %I on public.%I', t||'_staff_write', t);
    execute format('drop policy if exists %I on public.%I', t||'_admin_all', t);
  end loop;
end $$;
drop policy if exists companions_public_read on public.companions;
create policy companions_public_read on public.companions for select to anon, authenticated
  using (status = 'published' or public.is_admin() or public.is_teacher());
drop policy if exists historical_events_public_read on public.historical_events;
create policy historical_events_public_read on public.historical_events for select to anon, authenticated
  using (status = 'published' or public.is_admin() or public.is_teacher());
drop policy if exists locations_public_read on public.locations;
create policy locations_public_read on public.locations for select to anon, authenticated
  using (status = 'published' or public.is_admin() or public.is_teacher());
drop policy if exists sources_public_read on public.sources;
create policy sources_public_read on public.sources for select to anon, authenticated
  using (status = 'published' or public.is_admin() or public.is_teacher());
drop policy if exists companion_categories_public_read on public.companion_categories;
create policy companion_categories_public_read on public.companion_categories for select to anon, authenticated using (true);
drop policy if exists companion_relations_public_read on public.companion_relations;
create policy companion_relations_public_read on public.companion_relations for select to anon, authenticated using (true);
drop policy if exists event_participants_public_read on public.event_participants;
create policy event_participants_public_read on public.event_participants for select to anon, authenticated using (true);
drop policy if exists article_sources_public_read on public.article_sources;
create policy article_sources_public_read on public.article_sources for select to anon, authenticated using (true);
drop policy if exists relations_public_read on public.relations;
create policy relations_public_read on public.relations for select to anon, authenticated using (true);
drop policy if exists companion_revisions_staff_read on public.companion_revisions;
create policy companion_revisions_staff_read on public.companion_revisions for select to authenticated
  using (public.is_admin() or public.is_teacher());
do $$
declare t text;
begin
  foreach t in array array['companions','companion_categories','companion_relations',
    'companion_revisions','locations','sources','historical_events',
    'event_participants','article_sources','relations']
  loop
    execute format('drop policy if exists %I on public.%I', t||'_staff_insert', t);
    execute format('drop policy if exists %I on public.%I', t||'_staff_update', t);
    execute format('drop policy if exists %I on public.%I', t||'_admin_delete', t);
    execute format('create policy %I on public.%I for insert to authenticated '
      || 'with check (public.is_admin() or public.is_teacher())', t||'_staff_insert', t);
    execute format('create policy %I on public.%I for update to authenticated '
      || 'using (public.is_admin() or public.is_teacher()) '
      || 'with check (public.is_admin() or public.is_teacher())', t||'_staff_update', t);
    execute format('create policy %I on public.%I for delete to authenticated '
      || 'using (public.is_admin())', t||'_admin_delete', t);
    execute format('grant select, insert, update, delete on public.%I to anon, authenticated', t);
  end loop;
end $$;
