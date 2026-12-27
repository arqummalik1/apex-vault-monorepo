export type UnlockedTier = "none" | "alerts" | "pro" | "boost" | "black";
export type UserPerkStatus = "saved" | "applied" | "claimed";
export type SubmissionStatus = "pending" | "approved" | "rejected";
export type ScrapeRunStatus = "running" | "success" | "partial" | "failed";
export type FeedCategory = "AI Tools" | "Cloud & Dev" | "SaaS" | "Invite Only" | "Other";
export type ReportReason = "spam" | "expired" | "misleading" | "offensive" | "other";
export type PushPlatform = "ios" | "android" | "web";

export type Perk = {
  id: string;
  provider: string;
  title: string;
  summary: string;
  category: string;
  value_usd: number;
  value_label: string;
  is_free_tier: boolean;
  zero_equity: boolean;
  verified: boolean;
  featured: boolean;
  official_url: string;
  invite_code: string | null;
  invite_note: string | null;
  eligibility: string[];
  claim_steps: string[];
  tags: string[];
  scraped_at: string | null;
  source_name: string | null;
  created_at: string;
  updated_at: string;
  is_active: boolean;
};

export type Profile = {
  id: string;
  email: string | null;
  display_name: string | null;
  company_name: string | null;
  stage: string | null;
  created_at: string;
  updated_at: string;
  invite_code: string | null;
  referred_by: string | null;
  referral_count: number;
  vault_karma: number;
  unlocked_tier: UnlockedTier;
  building_type: string | null;
  setup_flags: string[];
  top_need: string | null;
  pitch: string | null;
  website: string | null;
};

export type UserPerk = {
  user_id: string;
  perk_id: string;
  status: UserPerkStatus;
  notes: string;
  reminder_at: string | null;
  updated_at: string;
};

export type PerkSubmission = {
  id: string;
  provider: string;
  title: string;
  url: string;
  notes: string;
  submitted_by: string | null;
  status: SubmissionStatus;
  created_at: string;
};

export type AiConversation = {
  id: string;
  user_id: string | null;
  query: string;
  reply: string;
  perk_ids: string[];
  engine: string;
  created_at: string;
};

export type ScrapeSource = {
  id: string;
  name: string;
  url: string;
  category: string;
  active: boolean;
  last_checked_at: string | null;
  created_at: string;
};

export type ScrapeRun = {
  id: string;
  started_at: string;
  finished_at: string | null;
  status: ScrapeRunStatus;
  sources_checked: number;
  new_perks: number;
  verified_perks: number;
  model: string;
  notes: string | null;
};

export type CommunityReferral = {
  id: string;
  platform: string;
  headline: string;
  category: FeedCategory;
  code: string | null;
  url: string | null;
  note: string | null;
  author_id: string | null;
  author_label: string;
  is_example: boolean;
  upvote_count: number;
  downvote_count: number;
  seed_upvote_count: number;
  seed_downvote_count: number;
  created_at: string;
  is_hidden: boolean;
};

export type ReferralVote = {
  referral_id: string;
  user_id: string;
  vote: 1 | -1;
  updated_at: string;
};

export type UserReferral = {
  id: string;
  referrer_id: string;
  referred_id: string;
  invite_code: string;
  qualified_at: string | null;
  created_at: string;
};

export type PushToken = {
  user_id: string;
  token: string;
  platform: PushPlatform;
  updated_at: string;
};

export type ReferralReport = {
  id: string;
  referral_id: string;
  reporter_id: string;
  reason: ReportReason;
  details: string | null;
  created_at: string;
  resolved_at: string | null;
};

export type AppSettings = {
  maintenance_mode: boolean;
  maintenance_notice: string;
  concierge_enabled: boolean;
  community_feed_enabled: boolean;
  scrape_enabled: boolean;
  catalog_sync_status: string;
};

export type AdminSnapshot = {
  perks: Perk[];
  profiles: Profile[];
  user_perks: UserPerk[];
  perk_submissions: PerkSubmission[];
  ai_conversations: AiConversation[];
  scrape_sources: ScrapeSource[];
  scrape_runs: ScrapeRun[];
  community_referrals: CommunityReferral[];
  referral_votes: ReferralVote[];
  user_referrals: UserReferral[];
  push_tokens: PushToken[];
  referral_reports: ReferralReport[];
  settings: AppSettings;
};

export const PERK_CATEGORIES = [
  "AI Models",
  "Cloud",
  "Databases",
  "Design & Ops",
  "Dev Tools",
  "Invite Perks",
] as const;

export const TIERS: UnlockedTier[] = ["none", "alerts", "pro", "boost", "black"];

export const FEED_CATEGORIES: FeedCategory[] = [
  "AI Tools",
  "Cloud & Dev",
  "SaaS",
  "Invite Only",
  "Other",
];
