-- Account deletion and community post reports for store compliance.

create table if not exists public.referral_reports (
  id uuid primary key default gen_random_uuid(),
  referral_id uuid not null references public.community_referrals (id) on delete cascade,
  reporter_id uuid not null references auth.users (id) on delete cascade,
  reason text not null check (reason in ('spam', 'expired', 'misleading', 'offensive', 'other')),
  details text check (details is null or char_length(details) <= 280),
  created_at timestamptz not null default now(),
  unique (referral_id, reporter_id)
);

create index if not exists referral_reports_referral_idx
  on public.referral_reports (referral_id);

alter table public.referral_reports enable row level security;

create policy "Users insert their own reports"
  on public.referral_reports for insert
  with check (auth.uid() = reporter_id);

create policy "Users read their own reports"
  on public.referral_reports for select
  using (auth.uid() = reporter_id);

create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Sign in required';
  end if;

  delete from public.referral_reports where reporter_id = uid;
  delete from public.referral_votes where user_id = uid;
  delete from public.community_referrals where author_id = uid;
  delete from public.user_perks where user_id = uid;
  delete from public.ai_conversations where user_id = uid;
  delete from public.perk_submissions where submitted_by = uid;
  delete from public.profiles where id = uid;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_own_account() from public;
grant execute on function public.delete_own_account() to authenticated;
