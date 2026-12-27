-- Guest-first auth profiles, invite qualification, karma, and push tokens.
-- Requested as the referrals/auth/push migration. 003 is already tighten_rls.

alter table public.profiles
  add column if not exists invite_code text,
  add column if not exists referred_by text,
  add column if not exists referral_count integer not null default 0,
  add column if not exists vault_karma integer not null default 0,
  add column if not exists unlocked_tier text not null default 'none';

create unique index if not exists profiles_invite_code_uidx
  on public.profiles (invite_code)
  where invite_code is not null;

alter table public.profiles
  drop constraint if exists profiles_unlocked_tier_check;
alter table public.profiles
  add constraint profiles_unlocked_tier_check
  check (unlocked_tier in ('none', 'alerts', 'pro', 'boost', 'black'));

create table if not exists public.user_referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references auth.users (id) on delete cascade,
  referred_id uuid not null references auth.users (id) on delete cascade,
  invite_code text not null,
  qualified_at timestamptz,
  created_at timestamptz not null default now(),
  unique (referred_id)
);

create table if not exists public.push_tokens (
  user_id uuid not null references auth.users (id) on delete cascade,
  token text not null,
  platform text not null check (platform in ('ios', 'android', 'web')),
  updated_at timestamptz not null default now(),
  primary key (user_id, token)
);

create index if not exists user_referrals_referrer_idx
  on public.user_referrals (referrer_id);

alter table public.user_referrals enable row level security;
alter table public.push_tokens enable row level security;

create policy "Users read referrals they belong to"
  on public.user_referrals for select
  using (auth.uid() = referrer_id or auth.uid() = referred_id);

create policy "Users insert their own referral claim"
  on public.user_referrals for insert
  with check (auth.uid() = referred_id and qualified_at is null);

create policy "Users manage their push tokens"
  on public.push_tokens for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create or replace function public.ensure_profile_invite_code()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.invite_code is null then
    new.invite_code := 'APEX-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_invite_code_bi on public.profiles;
create trigger profiles_invite_code_bi
before insert on public.profiles
for each row execute procedure public.ensure_profile_invite_code();

create or replace function public.qualify_own_referral()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  pending text;
  referrer uuid;
  saved integer;
begin
  if uid is null then
    raise exception 'Sign in required';
  end if;

  select referred_by into pending from public.profiles where id = uid;
  if pending is null then
    return;
  end if;

  select count(*) into saved from public.user_perks where user_id = uid;
  if saved < 1 then
    return;
  end if;

  select id into referrer from public.profiles where invite_code = pending;
  if referrer is null or referrer = uid then
    return;
  end if;

  insert into public.user_referrals (referrer_id, referred_id, invite_code, qualified_at)
  values (referrer, uid, pending, now())
  on conflict (referred_id) do update
    set qualified_at = coalesce(public.user_referrals.qualified_at, now());

  update public.profiles
  set
    referral_count = (
      select count(*) from public.user_referrals
      where referrer_id = referrer and qualified_at is not null
    ),
    unlocked_tier = case
      when (select count(*) from public.user_referrals where referrer_id = referrer and qualified_at is not null) >= 10 then 'black'
      when (select count(*) from public.user_referrals where referrer_id = referrer and qualified_at is not null) >= 5 then 'boost'
      when (select count(*) from public.user_referrals where referrer_id = referrer and qualified_at is not null) >= 3 then 'pro'
      when (select count(*) from public.user_referrals where referrer_id = referrer and qualified_at is not null) >= 1 then 'alerts'
      else 'none'
    end,
    updated_at = now()
  where id = referrer;
end;
$$;

revoke all on function public.qualify_own_referral() from public;
grant execute on function public.qualify_own_referral() to authenticated;

create or replace function public.refresh_author_vault_karma()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  author uuid;
begin
  select author_id into author
  from public.community_referrals
  where id = coalesce(new.referral_id, old.referral_id);

  if author is null then
    return coalesce(new, old);
  end if;

  update public.profiles
  set
    vault_karma = greatest(
      0,
      coalesce(
        (
          select sum(upvote_count - downvote_count)
          from public.community_referrals
          where author_id = author
        ),
        0
      )
    ),
    updated_at = now()
  where id = author;

  return coalesce(new, old);
end;
$$;

drop trigger if exists referral_votes_karma_aiud on public.referral_votes;
create trigger referral_votes_karma_aiud
after insert or update or delete on public.referral_votes
for each row execute procedure public.refresh_author_vault_karma();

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

  delete from public.push_tokens where user_id = uid;
  delete from public.user_referrals where referrer_id = uid or referred_id = uid;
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
