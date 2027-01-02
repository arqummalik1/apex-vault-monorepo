-- Founderloot initial schema
-- Apply in the Supabase SQL editor or with the Supabase CLI.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  company_name text,
  stage text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.perks (
  id text primary key,
  provider text not null,
  title text not null,
  summary text not null,
  category text not null,
  value_usd numeric not null default 0,
  value_label text not null,
  is_free_tier boolean not null default false,
  zero_equity boolean not null default true,
  verified boolean not null default false,
  featured boolean not null default false,
  official_url text not null,
  invite_code text,
  invite_note text,
  eligibility jsonb not null default '[]'::jsonb,
  claim_steps jsonb not null default '[]'::jsonb,
  tags jsonb not null default '[]'::jsonb,
  scraped_at timestamptz,
  source_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_perks (
  user_id uuid not null references auth.users (id) on delete cascade,
  perk_id text not null references public.perks (id) on delete cascade,
  status text not null check (status in ('saved', 'applied', 'claimed')),
  notes text not null default '',
  reminder_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, perk_id)
);

create table if not exists public.perk_submissions (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  title text not null,
  url text not null,
  notes text not null default '',
  submitted_by uuid references auth.users (id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  query text not null,
  reply text not null,
  perk_ids jsonb not null default '[]'::jsonb,
  engine text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.scrape_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  url text not null unique,
  category text not null,
  active boolean not null default true,
  last_checked_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.scrape_runs (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'running' check (status in ('running', 'success', 'partial', 'failed')),
  sources_checked integer not null default 0,
  new_perks integer not null default 0,
  verified_perks integer not null default 0,
  model text not null default 'llama-3.3-70b-versatile',
  notes text
);

create index if not exists perks_category_idx on public.perks (category);
create index if not exists perks_value_idx on public.perks (value_usd desc);
create index if not exists perks_scraped_idx on public.perks (scraped_at desc);
create index if not exists user_perks_user_idx on public.user_perks (user_id);
create index if not exists perk_submissions_status_idx on public.perk_submissions (status, created_at desc);
create index if not exists scrape_runs_started_idx on public.scrape_runs (started_at desc);

alter table public.profiles enable row level security;
alter table public.perks enable row level security;
alter table public.user_perks enable row level security;
alter table public.perk_submissions enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.scrape_sources enable row level security;
alter table public.scrape_runs enable row level security;

create policy "Public can read verified perks"
  on public.perks for select
  using (verified = true);

create policy "Users manage their profile"
  on public.profiles for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users read their vault"
  on public.user_perks for select
  using (auth.uid() = user_id);

create policy "Users write their vault"
  on public.user_perks for insert
  with check (auth.uid() = user_id);

create policy "Users update their vault"
  on public.user_perks for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users delete their vault"
  on public.user_perks for delete
  using (auth.uid() = user_id);

create policy "Anyone can submit a perk"
  on public.perk_submissions for insert
  with check (
    char_length(provider) between 2 and 120
    and char_length(title) between 2 and 180
    and url like 'https://%'
  );

create policy "Users read their submissions"
  on public.perk_submissions for select
  using (submitted_by is null or auth.uid() = submitted_by);

create policy "Users read their conversations"
  on public.ai_conversations for select
  using (auth.uid() = user_id);

create policy "Users insert their conversations"
  on public.ai_conversations for insert
  with check (auth.uid() = user_id);

create policy "Public can read scrape runs"
  on public.scrape_runs for select
  using (true);

-- scrape_sources stays private to the service role.

-- Daily schedule (enable pg_cron and pg_net in the dashboard first):
-- select cron.schedule(
--   'apex-vault-daily-perks',
--   '0 6 * * *',
--   $$
--   select net.http_post(
--     url := 'https://YOUR_PROJECT.supabase.co/functions/v1/daily-perks-scraper',
--     headers := jsonb_build_object(
--       'Content-Type', 'application/json',
--       'Authorization', 'Bearer YOUR_SCRAPE_CRON_SECRET'
--     ),
--     body := '{}'::jsonb
--   );
--   $$
-- );
