-- ═══════════════════════════════════════════════════════════
-- ResuAI Database Schema
-- Run this in: Supabase Dashboard → SQL Editor
-- ═══════════════════════════════════════════════════════════

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── Profiles ─────────────────────────────────────────────
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text,
  avatar_url text,
  plan text default 'free' check (plan in ('free','pro','premium')),
  analyses_used int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── Analyses ─────────────────────────────────────────────
create table if not exists analyses (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  filename text not null,
  job_description text,
  job_title text,
  overall_score int,
  ats_score int,
  match_score int,
  role_fit int,
  readability_score int,
  impact_score int,
  result jsonb not null,
  created_at timestamptz default now()
);

-- ─── Cover Letters ─────────────────────────────────────────
create table if not exists cover_letters (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  role text not null,
  company text not null,
  tone text default 'Professional',
  subject text,
  letter text not null,
  tips jsonb default '[]',
  created_at timestamptz default now()
);

-- ─── Jobs ─────────────────────────────────────────────────
create table if not exists jobs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  company text not null,
  role text not null,
  stage text default 'Saved' check (stage in ('Saved','Applied','Phone Screen','Interview','Offer','Rejected')),
  salary text,
  notes text,
  priority text default 'Medium' check (priority in ('High','Medium','Low')),
  ai_suggestion text,
  applied_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── Interview Sessions ────────────────────────────────────
create table if not exists interview_sessions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  role text not null,
  level text not null,
  type text not null,
  questions jsonb not null default '[]',
  answers jsonb default '[]',
  scores jsonb default '[]',
  avg_score int,
  created_at timestamptz default now()
);

-- ─── Saved Resumes ─────────────────────────────────────────
create table if not exists saved_resumes (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  title text not null,
  data jsonb not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── Row Level Security ────────────────────────────────────
alter table profiles enable row level security;
alter table analyses enable row level security;
alter table cover_letters enable row level security;
alter table jobs enable row level security;
alter table interview_sessions enable row level security;
alter table saved_resumes enable row level security;

-- Profiles: users can only see/edit their own
create policy "profiles_own" on profiles for all using (auth.uid() = id);

-- Analyses
create policy "analyses_own" on analyses for all using (auth.uid() = user_id);

-- Cover letters
create policy "cover_letters_own" on cover_letters for all using (auth.uid() = user_id);

-- Jobs
create policy "jobs_own" on jobs for all using (auth.uid() = user_id);

-- Interview sessions
create policy "interview_sessions_own" on interview_sessions for all using (auth.uid() = user_id);

-- Saved resumes
create policy "saved_resumes_own" on saved_resumes for all using (auth.uid() = user_id);

-- ─── Auto-create profile on signup ────────────────────────
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─── Indexes for performance ───────────────────────────────
create index if not exists analyses_user_id_idx on analyses(user_id);
create index if not exists analyses_created_at_idx on analyses(created_at desc);
create index if not exists jobs_user_id_idx on jobs(user_id);
create index if not exists cover_letters_user_id_idx on cover_letters(user_id);
create index if not exists interview_sessions_user_id_idx on interview_sessions(user_id);

-- ─── RPC: increment analyses_used ─────────────────────────
create or replace function increment_analyses_used(user_id uuid)
returns void as $$
  update profiles set analyses_used = analyses_used + 1 where id = user_id;
$$ language sql security definer;
