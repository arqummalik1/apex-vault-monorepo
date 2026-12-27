import { readJson, writeJson } from '@/lib/storage';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';
import type { VoteValue } from '@/types/referral';

const MEMBER_KEY = 'apex-vault.member.v1';

export type UnlockedTier = 'none' | 'alerts' | 'pro' | 'boost' | 'black';

export type MemberProfile = {
  inviteCode: string;
  referredBy: string | null;
  pendingInviteCode: string | null;
  referralCount: number;
  vaultKarma: number;
  unlockedTier: UnlockedTier;
  claimedMilestones: number[];
  pushEnabled: boolean;
  qualified: boolean;
  authorKarma: Record<string, number>;
};

export const TRUSTED_CONTRIBUTOR_KARMA = 5;
export const SEEDED_AUTHOR_KARMA: Record<string, number> = {
  'Example founder': 13,
};

export const MILESTONES = [
  { count: 1, title: 'Instant Push Alerts', detail: 'Limited-seat AI credit drops' },
  { count: 3, title: 'Founders Circle Pro', detail: '1 month plus Verified Founder badge' },
  { count: 5, title: 'Boosted Referral Slot', detail: 'Pins your community invite links' },
  { count: 10, title: 'Founding Member', detail: 'Lifetime Pro' },
] as const;

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function createInviteCode(): string {
  let suffix = '';
  for (let i = 0; i < 6; i += 1) suffix += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return `APEX-${suffix}`;
}

export function inviteLink(code: string): string {
  return `https://apexvault.app/i/${code}`;
}

export function tierForCount(count: number): UnlockedTier {
  if (count >= 10) return 'black';
  if (count >= 5) return 'boost';
  if (count >= 3) return 'pro';
  if (count >= 1) return 'alerts';
  return 'none';
}

export function emptyMember(): MemberProfile {
  return {
    inviteCode: createInviteCode(),
    referredBy: null,
    pendingInviteCode: null,
    referralCount: 0,
    vaultKarma: 0,
    unlockedTier: 'none',
    claimedMilestones: [],
    pushEnabled: false,
    qualified: false,
    authorKarma: { ...SEEDED_AUTHOR_KARMA },
  };
}

export function voteScore(vote?: VoteValue | null): number {
  if (vote === 1) return 1;
  if (vote === -1) return -1;
  return 0;
}

export async function loadMember(): Promise<MemberProfile> {
  const stored = await readJson<MemberProfile | null>(MEMBER_KEY, null);
  if (stored?.inviteCode) {
    return {
      ...emptyMember(),
      ...stored,
      authorKarma: { ...SEEDED_AUTHOR_KARMA, ...(stored.authorKarma ?? {}) },
    };
  }
  const created = emptyMember();
  await writeJson(MEMBER_KEY, created);
  return created;
}

export async function saveMember(profile: MemberProfile): Promise<void> {
  await writeJson(MEMBER_KEY, profile);
}

export async function syncMemberProfile(profile: MemberProfile): Promise<void> {
  const supabase = getSupabase();
  if (!supabase || !isSupabaseConfigured) return;
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  await supabase.from('profiles').upsert({
    id: data.user.id,
    invite_code: profile.inviteCode,
    referred_by: profile.referredBy,
    referral_count: profile.referralCount,
    vault_karma: profile.vaultKarma,
    unlocked_tier: profile.unlockedTier,
    updated_at: new Date().toISOString(),
  });
}

export async function registerPushToken(token: string, platform: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase || !isSupabaseConfigured) return;
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  await supabase.from('push_tokens').upsert({
    user_id: data.user.id,
    token,
    platform,
    updated_at: new Date().toISOString(),
  });
}
