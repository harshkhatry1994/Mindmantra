-- MindMintra Database Schema
-- Run this in the Supabase SQL Editor to initialize your production database.

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- USERS TABLE
create table public.users (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  email text unique not null,
  password_hash text not null,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- MOODS TABLE
create table public.moods (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.users(id) on delete cascade not null,
  score integer not null check (score >= 1 and score <= 10),
  label text not null,
  note text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- JOURNALS TABLE
create table public.journals (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.users(id) on delete cascade not null,
  content text not null,
  voice_url text,
  ai_summary text,
  emotion_tags text[] default '{}',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- CONVERSATIONS TABLE
create table public.conversations (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.users(id) on delete cascade not null,
  title text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- MESSAGES TABLE
create table public.messages (
  id uuid primary key default uuid_generate_v4(),
  conversation_id uuid references public.conversations(id) on delete cascade not null,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- WELLNESS REPORTS TABLE
create table public.wellness_reports (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.users(id) on delete cascade not null,
  week_start date not null,
  week_end date not null,
  summary text not null,
  mood_avg numeric(3,1) not null,
  journal_count integer not null default 0,
  key_insights text[] default '{}',
  pdf_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RECOMMENDATION FEEDBACK TABLE
create table public.recommendation_feedback (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.users(id) on delete cascade not null,
  recommendation_id text not null,
  helpful boolean not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- STREAKS TABLE
create table public.streaks (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.users(id) on delete cascade not null unique,
  current_streak integer default 0 not null,
  longest_streak integer default 0 not null,
  last_activity_date date
);

-- -----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS)
-- -----------------------------------------------------------------------------

-- Note: The FastAPI backend currently uses the Service Role key or ignores RLS by default
-- because it connects as the admin, acting as the secure middle layer. 
-- If you plan to connect the frontend directly to Supabase in the future, you should
-- enable RLS policies below. Otherwise, they are optional.

alter table public.users enable row level security;
alter table public.moods enable row level security;
alter table public.journals enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.wellness_reports enable row level security;
alter table public.recommendation_feedback enable row level security;
alter table public.streaks enable row level security;

-- Basic policy: users can only see and modify their own data
create policy "Users can view own data" on public.users for select using (auth.uid() = id);
create policy "Users can update own data" on public.users for update using (auth.uid() = id);

-- Apply similar policies for other tables if connecting frontend directly:
-- create policy "Users can manage own moods" on public.moods for all using (auth.uid() = user_id);
-- create policy "Users can manage own journals" on public.journals for all using (auth.uid() = user_id);
-- ...etc
