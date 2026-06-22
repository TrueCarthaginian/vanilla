-- ============================================================
-- Vanilla — Supabase schema
-- Run this in your Supabase project: SQL Editor -> New query -> Run.
-- It creates every table the app uses and locks each row to its
-- owner with Row Level Security (RLS), so users only ever see
-- their own data.
-- ============================================================

-- Helper: all tables reference auth.users(id) and default to the
-- current authenticated user.

-- TASKS -------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text not null,
  done boolean not null default false,
  priority boolean not null default false,
  created_at timestamptz not null default now()
);

-- NOTES -------------------------------------------------------
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text,
  content text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- SCRATCHPAD (one row per user) ------------------------------
create table if not exists public.scratchpad (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  content text,
  updated_at timestamptz not null default now()
);

-- FLASHCARD DECKS + CARDS ------------------------------------
create table if not exists public.flashcard_decks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.flashcards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  deck_id uuid not null references public.flashcard_decks(id) on delete cascade,
  front text not null,
  back text not null,
  created_at timestamptz not null default now()
);

-- GOALS -------------------------------------------------------
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text not null,
  target integer not null default 1,
  progress integer not null default 0,
  unit text,
  created_at timestamptz not null default now()
);

-- HABITS + LOGS ----------------------------------------------
create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  habit_id uuid not null references public.habits(id) on delete cascade,
  date date not null,
  unique (habit_id, date)
);

-- DEADLINES ---------------------------------------------------
create table if not exists public.deadlines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text not null,
  due_date date not null,
  created_at timestamptz not null default now()
);

-- STUDY SESSIONS ---------------------------------------------
create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  subject text not null,
  duration_minutes integer not null default 0,
  created_at timestamptz not null default now()
);

-- PRIORITY MATRIX ITEMS --------------------------------------
create table if not exists public.matrix_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  text text not null,
  quadrant text not null default 'do',
  created_at timestamptz not null default now()
);

-- ============================================================
-- Row Level Security: enable on every table, then add a policy
-- that lets a user do anything to rows where user_id = auth.uid().
-- ============================================================
do $$
declare t text;
begin
  foreach t in array array[
    'tasks','notes','scratchpad','flashcard_decks','flashcards',
    'goals','habits','habit_logs','deadlines','study_sessions','matrix_items'
  ]
  loop
    execute format('alter table public.%I enable row level security;', t);
    execute format('drop policy if exists "owner_all" on public.%I;', t);
    execute format(
      'create policy "owner_all" on public.%I for all
       using (auth.uid() = user_id) with check (auth.uid() = user_id);', t);
  end loop;
end $$;

-- Helpful indexes for the queries the app runs most.
create index if not exists idx_tasks_user on public.tasks(user_id);
create index if not exists idx_notes_user on public.notes(user_id, updated_at desc);
create index if not exists idx_cards_deck on public.flashcards(deck_id);
create index if not exists idx_sessions_user on public.study_sessions(user_id, created_at desc);
create index if not exists idx_habit_logs on public.habit_logs(user_id, date);
