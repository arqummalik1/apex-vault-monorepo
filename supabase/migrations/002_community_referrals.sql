-- Community referrals, invite codes, and Good/Bad votes.

create table if not exists public.community_referrals (
  id uuid primary key default gen_random_uuid(),
  platform text not null check (char_length(platform) between 2 and 80),
  headline text not null check (char_length(headline) between 4 and 160),
  category text not null check (category in ('AI Tools', 'Cloud & Dev', 'SaaS', 'Invite Only', 'Other')),
  code text check (code is null or char_length(code) between 2 and 80),
  url text check (url is null or url ~ '^https://[A-Za-z0-9._~:/?#\[\]@!$&''()*+,;=%-]+$'),
  note text check (note is null or char_length(note) <= 280),
  author_id uuid references auth.users (id) on delete set null,
  author_label text not null default 'Founder',
  is_example boolean not null default false,
  upvote_count integer not null default 0 check (upvote_count >= 0),
  downvote_count integer not null default 0 check (downvote_count >= 0),
  seed_upvote_count integer not null default 0 check (seed_upvote_count >= 0),
  seed_downvote_count integer not null default 0 check (seed_downvote_count >= 0),
  created_at timestamptz not null default now(),
  constraint community_referrals_code_or_url check (
    (code is not null and char_length(trim(code)) > 0)
    or (url is not null and url like 'https://%')
  )
);

create table if not exists public.referral_votes (
  referral_id uuid not null references public.community_referrals (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  vote smallint not null check (vote in (-1, 1)),
  updated_at timestamptz not null default now(),
  primary key (referral_id, user_id)
);

create index if not exists community_referrals_created_idx
  on public.community_referrals (created_at desc);
create index if not exists community_referrals_category_idx
  on public.community_referrals (category);
create index if not exists referral_votes_user_idx
  on public.referral_votes (user_id);

create or replace function public.refresh_referral_vote_counts()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target uuid;
begin
  target := coalesce(new.referral_id, old.referral_id);
  update public.community_referrals
  set
    upvote_count = (
      select count(*) from public.referral_votes
      where referral_id = target and vote = 1
    ),
    downvote_count = (
      select count(*) from public.referral_votes
      where referral_id = target and vote = -1
    )
  where id = target;
  return coalesce(new, old);
end;
$$;

drop trigger if exists referral_votes_count_aiud on public.referral_votes;
create trigger referral_votes_count_aiud
after insert or update or delete on public.referral_votes
for each row execute procedure public.refresh_referral_vote_counts();

alter table public.community_referrals enable row level security;
alter table public.referral_votes enable row level security;

create policy "Public can read community referrals"
  on public.community_referrals for select
  using (true);

create policy "Signed-in users can post referrals"
  on public.community_referrals for insert
  with check (
    auth.uid() = author_id
    and is_example = false
    and (
      (code is not null and char_length(trim(code)) > 0)
      or (url is not null and url like 'https://%')
    )
  );

create policy "Authors can update their referrals"
  on public.community_referrals for update
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id and is_example = false);

create policy "Authors can delete their referrals"
  on public.community_referrals for delete
  using (auth.uid() = author_id);

create policy "Public can read referral votes"
  on public.referral_votes for select
  using (true);

create policy "Users insert their own votes"
  on public.referral_votes for insert
  with check (auth.uid() = user_id and vote in (-1, 1));

create policy "Users update their own votes"
  on public.referral_votes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and vote in (-1, 1));

create policy "Users delete their own votes"
  on public.referral_votes for delete
  using (auth.uid() = user_id);

-- Example community posts for preview. Codes are sample labels, not official promo codes.
insert into public.community_referrals (
  platform, headline, category, code, url, note, author_label, is_example, seed_upvote_count, seed_downvote_count
) values
  (
    'Linear',
    'Example: partner invite for a free Linear workspace period',
    'Invite Only',
    null,
    'https://linear.app/startups',
    'Example community post. Ask your accelerator for their Linear partner path. No public code is published here.',
    'Example founder',
    true,
    12,
    1
  ),
  (
    'OpenRouter',
    'Example: free-model router for $0 prototypes',
    'AI Tools',
    null,
    'https://openrouter.ai/collections/free-models',
    'Example community post pointing at the official free-models page. Rate limits apply.',
    'Example founder',
    true,
    6,
    2
  ),
  (
    'Notion',
    'Example: startup Business plan application',
    'SaaS',
    null,
    'https://www.notion.com/startups',
    'Example community post. Apply with a company email on the official Notion startups page.',
    'Example founder',
    true,
    4,
    4
  ),
  (
    'Cloudflare',
    'Example: bootstrapped startup credit application',
    'Cloud & Dev',
    null,
    'https://www.cloudflare.com/forstartups/',
    'Example community post. Confirm current tiers on the official Cloudflare for Startups page.',
    'Example founder',
    true,
    1,
    3
  );
