-- Founderloot admin RLS
-- Project: wcajtlhtwjwrdfgkvabv
-- Apply in the Supabase SQL editor, or with the Supabase CLI.
-- Grants the confirmed admin@audentix.com account full CRUD on every Founderloot table.

alter table public.perks
  add column if not exists is_active boolean not null default true;

alter table public.community_referrals
  add column if not exists is_hidden boolean not null default false;

alter table public.referral_reports
  add column if not exists resolved_at timestamptz;

create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.app_settings enable row level security;

insert into public.app_settings (key, value)
values
  ('maintenance_mode', 'false'::jsonb),
  ('maintenance_notice', '"Founderloot is undergoing scheduled maintenance."'::jsonb),
  ('concierge_enabled', 'true'::jsonb),
  ('community_feed_enabled', 'true'::jsonb),
  ('scrape_enabled', 'true'::jsonb),
  ('catalog_sync_status', '"Catalog is in sync with the last successful scrape."'::jsonb)
on conflict (key) do nothing;

create or replace function public.is_apex_admin()
returns boolean
language plpgsql
stable
security definer
set search_path = public, auth
as $$
declare
  jwt_email text;
begin
  jwt_email := lower(btrim(coalesce(auth.jwt() ->> 'email', '')));
  if jwt_email is distinct from 'admin@audentix.com' then
    return false;
  end if;

  return exists (
    select 1
    from auth.users as u
    where u.id = (select auth.uid())
      and lower(btrim(coalesce(u.email, ''))) = 'admin@audentix.com'
      and u.email_confirmed_at is not null
  );
end;
$$;

comment on function public.is_apex_admin() is
  'True only when the caller JWT email is admin@audentix.com and that email is confirmed.';

revoke all on function public.is_apex_admin() from public;
grant execute on function public.is_apex_admin() to authenticated;

grant select, insert, update, delete on table
  public.profiles,
  public.perks,
  public.user_perks,
  public.perk_submissions,
  public.ai_conversations,
  public.scrape_sources,
  public.scrape_runs,
  public.community_referrals,
  public.referral_votes,
  public.user_referrals,
  public.push_tokens,
  public.referral_reports,
  public.app_settings
to authenticated;

-- Keep consumer catalog reads aligned with admin archive/hide controls.
drop policy if exists "Public can read verified perks" on public.perks;
create policy "Public can read verified perks"
  on public.perks
  for select
  using (verified = true and is_active = true);

drop policy if exists "Public can read community referrals" on public.community_referrals;
create policy "Public can read community referrals"
  on public.community_referrals
  for select
  using (is_hidden = false);

-- Admin CRUD policies. Wrapped in SELECT so the helper is evaluated once per statement.
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles',
    'perks',
    'user_perks',
    'perk_submissions',
    'ai_conversations',
    'scrape_sources',
    'scrape_runs',
    'community_referrals',
    'referral_votes',
    'user_referrals',
    'push_tokens',
    'referral_reports',
    'app_settings'
  ]
  loop
    execute format('drop policy if exists %I on public.%I', 'Apex admin full access', tbl);
    execute format(
      'create policy %I on public.%I for all to authenticated using ((select public.is_apex_admin())) with check ((select public.is_apex_admin()))',
      'Apex admin full access',
      tbl
    );
  end loop;
end;
$$;
