import { asStringArray } from "@/lib/format";
import type {
  AiConversation,
  AppSettings,
  CommunityReferral,
  FeedCategory,
  Perk,
  PerkSubmission,
  Profile,
  PushPlatform,
  PushToken,
  ReferralReport,
  ReferralVote,
  ReportReason,
  ScrapeRun,
  ScrapeRunStatus,
  ScrapeSource,
  SubmissionStatus,
  UnlockedTier,
  UserPerk,
  UserPerkStatus,
  UserReferral,
} from "@/lib/types";
import { DEMO_SETTINGS } from "@/lib/demo-data";

type Row = Record<string, unknown>;

function str(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function strOrNull(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function num(value: unknown, fallback = 0): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function bool(value: unknown, fallback = false): boolean {
  return typeof value === "boolean" ? value : fallback;
}

export function mapPerk(row: Row): Perk {
  return {
    id: str(row.id),
    provider: str(row.provider),
    title: str(row.title),
    summary: str(row.summary),
    category: str(row.category),
    value_usd: num(row.value_usd),
    value_label: str(row.value_label),
    is_free_tier: bool(row.is_free_tier),
    zero_equity: bool(row.zero_equity, true),
    verified: bool(row.verified),
    featured: bool(row.featured),
    official_url: str(row.official_url),
    invite_code: strOrNull(row.invite_code),
    invite_note: strOrNull(row.invite_note),
    eligibility: asStringArray(row.eligibility),
    claim_steps: asStringArray(row.claim_steps),
    tags: asStringArray(row.tags),
    scraped_at: strOrNull(row.scraped_at),
    source_name: strOrNull(row.source_name),
    created_at: str(row.created_at),
    updated_at: str(row.updated_at),
    is_active: row.is_active === undefined ? true : bool(row.is_active, true),
  };
}

export function mapProfile(row: Row, email: string | null = null): Profile {
  const tier = str(row.unlocked_tier, "none") as UnlockedTier;
  return {
    id: str(row.id),
    email,
    display_name: strOrNull(row.display_name),
    company_name: strOrNull(row.company_name),
    stage: strOrNull(row.stage),
    created_at: str(row.created_at),
    updated_at: str(row.updated_at),
    invite_code: strOrNull(row.invite_code),
    referred_by: strOrNull(row.referred_by),
    referral_count: num(row.referral_count),
    vault_karma: num(row.vault_karma),
    unlocked_tier: ["none", "alerts", "pro", "boost", "black"].includes(tier) ? tier : "none",
    building_type: strOrNull(row.building_type),
    setup_flags: asStringArray(row.setup_flags),
    top_need: strOrNull(row.top_need),
    pitch: strOrNull(row.pitch),
    website: strOrNull(row.website),
  };
}

export function mapUserPerk(row: Row): UserPerk {
  const status = str(row.status, "saved") as UserPerkStatus;
  return {
    user_id: str(row.user_id),
    perk_id: str(row.perk_id),
    status: ["saved", "applied", "claimed"].includes(status) ? status : "saved",
    notes: str(row.notes),
    reminder_at: strOrNull(row.reminder_at),
    updated_at: str(row.updated_at),
  };
}

export function mapSubmission(row: Row): PerkSubmission {
  const status = str(row.status, "pending") as SubmissionStatus;
  return {
    id: str(row.id),
    provider: str(row.provider),
    title: str(row.title),
    url: str(row.url),
    notes: str(row.notes),
    submitted_by: strOrNull(row.submitted_by),
    status: ["pending", "approved", "rejected"].includes(status) ? status : "pending",
    created_at: str(row.created_at),
  };
}

export function mapConversation(row: Row): AiConversation {
  return {
    id: str(row.id),
    user_id: strOrNull(row.user_id),
    query: str(row.query),
    reply: str(row.reply),
    perk_ids: asStringArray(row.perk_ids),
    engine: str(row.engine),
    created_at: str(row.created_at),
  };
}

export function mapSource(row: Row): ScrapeSource {
  return {
    id: str(row.id),
    name: str(row.name),
    url: str(row.url),
    category: str(row.category),
    active: bool(row.active, true),
    last_checked_at: strOrNull(row.last_checked_at),
    created_at: str(row.created_at),
  };
}

export function mapRun(row: Row): ScrapeRun {
  const status = str(row.status, "running") as ScrapeRunStatus;
  return {
    id: str(row.id),
    started_at: str(row.started_at),
    finished_at: strOrNull(row.finished_at),
    status: ["running", "success", "partial", "failed"].includes(status) ? status : "running",
    sources_checked: num(row.sources_checked),
    new_perks: num(row.new_perks),
    verified_perks: num(row.verified_perks),
    model: str(row.model),
    notes: strOrNull(row.notes),
  };
}

export function mapFeed(row: Row): CommunityReferral {
  const category = str(row.category, "Other") as FeedCategory;
  return {
    id: str(row.id),
    platform: str(row.platform),
    headline: str(row.headline),
    category: ["AI Tools", "Cloud & Dev", "SaaS", "Invite Only", "Other"].includes(category)
      ? category
      : "Other",
    code: strOrNull(row.code),
    url: strOrNull(row.url),
    note: strOrNull(row.note),
    author_id: strOrNull(row.author_id),
    author_label: str(row.author_label, "Founder"),
    is_example: bool(row.is_example),
    upvote_count: num(row.upvote_count),
    downvote_count: num(row.downvote_count),
    seed_upvote_count: num(row.seed_upvote_count),
    seed_downvote_count: num(row.seed_downvote_count),
    created_at: str(row.created_at),
    is_hidden: bool(row.is_hidden),
  };
}

export function mapVote(row: Row): ReferralVote {
  return {
    referral_id: str(row.referral_id),
    user_id: str(row.user_id),
    vote: num(row.vote) === -1 ? -1 : 1,
    updated_at: str(row.updated_at),
  };
}

export function mapUserReferral(row: Row): UserReferral {
  return {
    id: str(row.id),
    referrer_id: str(row.referrer_id),
    referred_id: str(row.referred_id),
    invite_code: str(row.invite_code),
    qualified_at: strOrNull(row.qualified_at),
    created_at: str(row.created_at),
  };
}

export function mapPush(row: Row): PushToken {
  const platform = str(row.platform, "web") as PushPlatform;
  return {
    user_id: str(row.user_id),
    token: str(row.token),
    platform: ["ios", "android", "web"].includes(platform) ? platform : "web",
    updated_at: str(row.updated_at),
  };
}

export function mapReport(row: Row): ReferralReport {
  const reason = str(row.reason, "other") as ReportReason;
  return {
    id: str(row.id),
    referral_id: str(row.referral_id),
    reporter_id: str(row.reporter_id),
    reason: ["spam", "expired", "misleading", "offensive", "other"].includes(reason) ? reason : "other",
    details: strOrNull(row.details),
    created_at: str(row.created_at),
    resolved_at: strOrNull(row.resolved_at),
  };
}

export function mapSettings(rows: Row[]): AppSettings {
  const next = { ...DEMO_SETTINGS };
  for (const row of rows) {
    const key = str(row.key);
    const value = row.value;
    if (key === "maintenance_mode") next.maintenance_mode = value === true || value === "true";
    if (key === "maintenance_notice" && typeof value === "string") next.maintenance_notice = value;
    if (key === "concierge_enabled") next.concierge_enabled = value !== false && value !== "false";
    if (key === "community_feed_enabled") next.community_feed_enabled = value !== false && value !== "false";
    if (key === "scrape_enabled") next.scrape_enabled = value !== false && value !== "false";
    if (key === "catalog_sync_status" && typeof value === "string") next.catalog_sync_status = value;
  }
  return next;
}
