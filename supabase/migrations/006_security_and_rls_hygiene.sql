-- Apex Vault security and RLS performance hygiene
-- Project: wcajtlhtwjwrdfgkvabv
-- 1. Revoke public/anon EXECUTE on SECURITY DEFINER RPCs (WEB-HIGH-06)
-- 2. Wrap auth.uid() in (select auth.uid()) and collapse overlapping permissive policies (WEB-LOW-04)
-- 3. Index previously unindexed foreign keys (WEB-LOW-04)

-- ---------------------------------------------------------------------------
-- Function privileges
-- ---------------------------------------------------------------------------

revoke all on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated, service_role;

revoke all on function public.qualify_own_referral() from public, anon;
grant execute on function public.qualify_own_referral() to authenticated, service_role;

revoke all on function public.ensure_profile_invite_code() from public, anon, authenticated;
grant execute on function public.ensure_profile_invite_code() to postgres, service_role;

revoke all on function public.refresh_author_vault_karma() from public, anon, authenticated;
grant execute on function public.refresh_author_vault_karma() to postgres, service_role;

revoke all on function public.refresh_referral_vote_counts() from public, anon, authenticated;
grant execute on function public.refresh_referral_vote_counts() to postgres, service_role;

-- ---------------------------------------------------------------------------
-- Foreign-key indexes
-- ---------------------------------------------------------------------------

create index if not exists ai_conversations_user_id_idx
  on public.ai_conversations (user_id);
create index if not exists community_referrals_author_id_idx
  on public.community_referrals (author_id);
create index if not exists perk_submissions_submitted_by_idx
  on public.perk_submissions (submitted_by);
create index if not exists referral_reports_reporter_id_idx
  on public.referral_reports (reporter_id);
create index if not exists user_perks_perk_id_idx
  on public.user_perks (perk_id);

-- ---------------------------------------------------------------------------
-- Combined RLS policies: one permissive policy per role + action.
-- Public reads stay on anon. Authenticated policies OR the admin helper so
-- is_apex_admin() is never required for anonymous catalog access.
-- ---------------------------------------------------------------------------

-- perks
drop policy if exists "Public can read verified perks" on public.perks;
drop policy if exists "Apex admin full access" on public.perks;
create policy "Anon read verified perks"
  on public.perks for select to anon
  using (verified = true and is_active = true);
create policy "Authenticated read verified or admin perks"
  on public.perks for select to authenticated
  using ((verified = true and is_active = true) or (select public.is_apex_admin()));
create policy "Admin insert perks"
  on public.perks for insert to authenticated
  with check ((select public.is_apex_admin()));
create policy "Admin update perks"
  on public.perks for update to authenticated
  using ((select public.is_apex_admin()))
  with check ((select public.is_apex_admin()));
create policy "Admin delete perks"
  on public.perks for delete to authenticated
  using ((select public.is_apex_admin()));

-- community_referrals
drop policy if exists "Public can read community referrals" on public.community_referrals;
drop policy if exists "Signed-in users can post referrals" on public.community_referrals;
drop policy if exists "Authors can update their referrals" on public.community_referrals;
drop policy if exists "Authors can delete their referrals" on public.community_referrals;
drop policy if exists "Apex admin full access" on public.community_referrals;
create policy "Anon read visible referrals"
  on public.community_referrals for select to anon
  using (is_hidden = false);
create policy "Authenticated read visible or admin referrals"
  on public.community_referrals for select to authenticated
  using ((is_hidden = false) or (select public.is_apex_admin()));
create policy "Insert own or admin referrals"
  on public.community_referrals for insert to authenticated
  with check (
    (select public.is_apex_admin())
    or (
      (select auth.uid()) = author_id
      and is_example = false
      and (
        (code is not null and char_length(trim(code)) > 0)
        or (url is not null and url like 'https://%')
      )
    )
  );
create policy "Update own or admin referrals"
  on public.community_referrals for update to authenticated
  using ((select auth.uid()) = author_id or (select public.is_apex_admin()))
  with check (
    (select public.is_apex_admin())
    or ((select auth.uid()) = author_id and is_example = false)
  );
create policy "Delete own or admin referrals"
  on public.community_referrals for delete to authenticated
  using ((select auth.uid()) = author_id or (select public.is_apex_admin()));

-- referral_votes
drop policy if exists "Public can read referral votes" on public.referral_votes;
drop policy if exists "Users insert their own votes" on public.referral_votes;
drop policy if exists "Users update their own votes" on public.referral_votes;
drop policy if exists "Users delete their own votes" on public.referral_votes;
drop policy if exists "Apex admin full access" on public.referral_votes;
create policy "Read referral votes"
  on public.referral_votes for select
  using (true);
create policy "Insert own or admin votes"
  on public.referral_votes for insert to authenticated
  with check (
    (select public.is_apex_admin())
    or ((select auth.uid()) = user_id and vote in (-1, 1))
  );
create policy "Update own or admin votes"
  on public.referral_votes for update to authenticated
  using ((select auth.uid()) = user_id or (select public.is_apex_admin()))
  with check (
    (select public.is_apex_admin())
    or ((select auth.uid()) = user_id and vote in (-1, 1))
  );
create policy "Delete own or admin votes"
  on public.referral_votes for delete to authenticated
  using ((select auth.uid()) = user_id or (select public.is_apex_admin()));

-- profiles
drop policy if exists "Users manage their profile" on public.profiles;
drop policy if exists "Apex admin full access" on public.profiles;
create policy "Manage own or admin profiles"
  on public.profiles for all to authenticated
  using ((select auth.uid()) = id or (select public.is_apex_admin()))
  with check ((select auth.uid()) = id or (select public.is_apex_admin()));

-- user_perks
drop policy if exists "Users read their vault" on public.user_perks;
drop policy if exists "Users write their vault" on public.user_perks;
drop policy if exists "Users update their vault" on public.user_perks;
drop policy if exists "Users delete their vault" on public.user_perks;
drop policy if exists "Apex admin full access" on public.user_perks;
create policy "Read own or admin vault"
  on public.user_perks for select to authenticated
  using ((select auth.uid()) = user_id or (select public.is_apex_admin()));
create policy "Insert own or admin vault"
  on public.user_perks for insert to authenticated
  with check ((select auth.uid()) = user_id or (select public.is_apex_admin()));
create policy "Update own or admin vault"
  on public.user_perks for update to authenticated
  using ((select auth.uid()) = user_id or (select public.is_apex_admin()))
  with check ((select auth.uid()) = user_id or (select public.is_apex_admin()));
create policy "Delete own or admin vault"
  on public.user_perks for delete to authenticated
  using ((select auth.uid()) = user_id or (select public.is_apex_admin()));

-- perk_submissions
drop policy if exists "Anyone can submit a perk" on public.perk_submissions;
drop policy if exists "Users read their submissions" on public.perk_submissions;
drop policy if exists "Apex admin full access" on public.perk_submissions;
create policy "Anon read unowned submissions"
  on public.perk_submissions for select to anon
  using (submitted_by is null);
create policy "Authenticated read own or admin submissions"
  on public.perk_submissions for select to authenticated
  using (
    submitted_by is null
    or (select auth.uid()) = submitted_by
    or (select public.is_apex_admin())
  );
create policy "Anon insert submissions"
  on public.perk_submissions for insert to anon
  with check (
    char_length(provider) between 2 and 120
    and char_length(title) between 2 and 180
    and url like 'https://%'
  );
create policy "Authenticated insert submissions"
  on public.perk_submissions for insert to authenticated
  with check (
    (select public.is_apex_admin())
    or (
      char_length(provider) between 2 and 120
      and char_length(title) between 2 and 180
      and url like 'https://%'
    )
  );
create policy "Admin update submissions"
  on public.perk_submissions for update to authenticated
  using ((select public.is_apex_admin()))
  with check ((select public.is_apex_admin()));
create policy "Admin delete submissions"
  on public.perk_submissions for delete to authenticated
  using ((select public.is_apex_admin()));

-- ai_conversations
drop policy if exists "Users read their conversations" on public.ai_conversations;
drop policy if exists "Users insert their conversations" on public.ai_conversations;
drop policy if exists "Apex admin full access" on public.ai_conversations;
create policy "Read own or admin conversations"
  on public.ai_conversations for select to authenticated
  using ((select auth.uid()) = user_id or (select public.is_apex_admin()));
create policy "Insert own or admin conversations"
  on public.ai_conversations for insert to authenticated
  with check ((select auth.uid()) = user_id or (select public.is_apex_admin()));
create policy "Admin update conversations"
  on public.ai_conversations for update to authenticated
  using ((select public.is_apex_admin()))
  with check ((select public.is_apex_admin()));
create policy "Admin delete conversations"
  on public.ai_conversations for delete to authenticated
  using ((select public.is_apex_admin()));

-- scrape_runs
drop policy if exists "Public can read scrape runs" on public.scrape_runs;
drop policy if exists "Apex admin full access" on public.scrape_runs;
create policy "Read scrape runs"
  on public.scrape_runs for select
  using (true);
create policy "Admin insert scrape runs"
  on public.scrape_runs for insert to authenticated
  with check ((select public.is_apex_admin()));
create policy "Admin update scrape runs"
  on public.scrape_runs for update to authenticated
  using ((select public.is_apex_admin()))
  with check ((select public.is_apex_admin()));
create policy "Admin delete scrape runs"
  on public.scrape_runs for delete to authenticated
  using ((select public.is_apex_admin()));

-- scrape_sources (admin only)
drop policy if exists "Apex admin full access" on public.scrape_sources;
create policy "Admin manage scrape sources"
  on public.scrape_sources for all to authenticated
  using ((select public.is_apex_admin()))
  with check ((select public.is_apex_admin()));

-- user_referrals
drop policy if exists "Users read referrals they belong to" on public.user_referrals;
drop policy if exists "Users insert their own referral claim" on public.user_referrals;
drop policy if exists "Apex admin full access" on public.user_referrals;
create policy "Read own or admin user referrals"
  on public.user_referrals for select to authenticated
  using (
    (select auth.uid()) = referrer_id
    or (select auth.uid()) = referred_id
    or (select public.is_apex_admin())
  );
create policy "Insert own or admin user referrals"
  on public.user_referrals for insert to authenticated
  with check (
    (select public.is_apex_admin())
    or ((select auth.uid()) = referred_id and qualified_at is null)
  );
create policy "Admin update user referrals"
  on public.user_referrals for update to authenticated
  using ((select public.is_apex_admin()))
  with check ((select public.is_apex_admin()));
create policy "Admin delete user referrals"
  on public.user_referrals for delete to authenticated
  using ((select public.is_apex_admin()));

-- push_tokens
drop policy if exists "Users manage their push tokens" on public.push_tokens;
drop policy if exists "Apex admin full access" on public.push_tokens;
create policy "Manage own or admin push tokens"
  on public.push_tokens for all to authenticated
  using ((select auth.uid()) = user_id or (select public.is_apex_admin()))
  with check ((select auth.uid()) = user_id or (select public.is_apex_admin()));

-- referral_reports
drop policy if exists "Users insert their own reports" on public.referral_reports;
drop policy if exists "Users read their own reports" on public.referral_reports;
drop policy if exists "Apex admin full access" on public.referral_reports;
create policy "Read own or admin reports"
  on public.referral_reports for select to authenticated
  using ((select auth.uid()) = reporter_id or (select public.is_apex_admin()));
create policy "Insert own or admin reports"
  on public.referral_reports for insert to authenticated
  with check ((select auth.uid()) = reporter_id or (select public.is_apex_admin()));
create policy "Admin update reports"
  on public.referral_reports for update to authenticated
  using ((select public.is_apex_admin()))
  with check ((select public.is_apex_admin()));
create policy "Admin delete reports"
  on public.referral_reports for delete to authenticated
  using ((select public.is_apex_admin()));

-- app_settings (admin only)
drop policy if exists "Apex admin full access" on public.app_settings;
create policy "Admin manage app settings"
  on public.app_settings for all to authenticated
  using ((select public.is_apex_admin()))
  with check ((select public.is_apex_admin()));

