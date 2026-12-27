import { createClient } from "@/lib/supabase/client";
import { createDemoSnapshot } from "@/lib/demo-data";
import {
  mapConversation,
  mapFeed,
  mapPerk,
  mapProfile,
  mapPush,
  mapReport,
  mapRun,
  mapSettings,
  mapSource,
  mapSubmission,
  mapUserPerk,
  mapUserReferral,
  mapVote,
} from "@/lib/map";
import type { AdminSnapshot, AppSettings } from "@/lib/types";

async function selectAll(table: string) {
  const supabase = createClient();
  const { data, error } = await supabase.from(table).select("*");
  if (error) throw new Error(`${table}: ${error.message}`);
  return (data ?? []) as Record<string, unknown>[];
}

export async function loadLiveSnapshot(emailById: Record<string, string> = {}): Promise<AdminSnapshot> {
  const [
    perks,
    profiles,
    userPerks,
    submissions,
    conversations,
    sources,
    runs,
    feed,
    votes,
    referrals,
    tokens,
    reports,
    settingsRows,
  ] = await Promise.all([
    selectAll("perks"),
    selectAll("profiles"),
    selectAll("user_perks"),
    selectAll("perk_submissions"),
    selectAll("ai_conversations"),
    selectAll("scrape_sources"),
    selectAll("scrape_runs"),
    selectAll("community_referrals"),
    selectAll("referral_votes"),
    selectAll("user_referrals"),
    selectAll("push_tokens"),
    selectAll("referral_reports"),
    selectAll("app_settings").catch(() => []),
  ]);

  return {
    perks: perks.map(mapPerk),
    profiles: profiles.map((row) => mapProfile(row, emailById[String(row.id)] ?? null)),
    user_perks: userPerks.map(mapUserPerk),
    perk_submissions: submissions.map(mapSubmission),
    ai_conversations: conversations.map(mapConversation),
    scrape_sources: sources.map(mapSource),
    scrape_runs: runs.map(mapRun).sort((a, b) => b.started_at.localeCompare(a.started_at)),
    community_referrals: feed.map(mapFeed),
    referral_votes: votes.map(mapVote),
    user_referrals: referrals.map(mapUserReferral),
    push_tokens: tokens.map(mapPush),
    referral_reports: reports.map(mapReport),
    settings: settingsRows.length ? mapSettings(settingsRows) : createDemoSnapshot().settings,
  };
}

export async function liveUpsert(table: string, row: Record<string, unknown>, onConflict?: string) {
  const supabase = createClient();
  const query = supabase.from(table).upsert(row, onConflict ? { onConflict } : undefined);
  const { error } = await query;
  if (error) throw new Error(error.message);
}

export async function liveUpdate(table: string, match: Record<string, string>, patch: Record<string, unknown>) {
  const supabase = createClient();
  let query = supabase.from(table).update(patch);
  for (const [key, value] of Object.entries(match)) {
    query = query.eq(key, value);
  }
  const { error } = await query;
  if (error) throw new Error(error.message);
}

export async function liveDelete(table: string, match: Record<string, string>) {
  const supabase = createClient();
  let query = supabase.from(table).delete();
  for (const [key, value] of Object.entries(match)) {
    query = query.eq(key, value);
  }
  const { error } = await query;
  if (error) throw new Error(error.message);
}

export async function liveInsert(table: string, row: Record<string, unknown>) {
  const supabase = createClient();
  const { error } = await supabase.from(table).insert(row);
  if (error) throw new Error(error.message);
}

export async function liveSaveSettings(settings: AppSettings) {
  const supabase = createClient();
  const rows = Object.entries(settings).map(([key, value]) => ({
    key,
    value,
    updated_at: new Date().toISOString(),
  }));
  const { error } = await supabase.from("app_settings").upsert(rows);
  if (error) throw new Error(error.message);
}
