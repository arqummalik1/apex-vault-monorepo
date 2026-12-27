import { EXAMPLE_REFERRALS } from '@/data/referrals';
import { uid } from '@/lib/format';
import { readJson, writeJson } from '@/lib/storage';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';
import type { CommunityReferral, ReferralCategory, ReferralDraft, VoteValue } from '@/types/referral';

const POSTS_KEY = 'apex-vault.referrals.v1';
const VOTES_KEY = 'apex-vault.referral-votes.v1';

type VoteMap = Record<string, VoteValue>;

type ReferralRow = {
  id: string;
  platform: string;
  headline: string;
  category: string;
  code: string | null;
  url: string | null;
  note: string | null;
  author_label: string | null;
  is_example: boolean;
  upvote_count: number;
  downvote_count: number;
  seed_upvote_count?: number;
  seed_downvote_count?: number;
  created_at: string;
};

const CATEGORIES: ReferralCategory[] = ['AI Tools', 'Cloud & Dev', 'SaaS', 'Invite Only', 'Other'];

export function isHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateDraft(draft: ReferralDraft): string | null {
  if (draft.platform.trim().length < 2) return 'Add the tool or platform name.';
  if (draft.headline.trim().length < 4) return 'Add a short benefit headline.';
  const code = draft.code.trim();
  const url = draft.url.trim();
  if (!code && !url) return 'Add an invite code, an https link, or both.';
  if (url && !isHttpsUrl(url)) return 'Links must start with https://';
  return null;
}

function asCategory(value: string): ReferralCategory {
  return CATEGORIES.includes(value as ReferralCategory) ? (value as ReferralCategory) : 'Other';
}

function mapRow(row: ReferralRow): CommunityReferral {
  return {
    id: row.id,
    platform: row.platform,
    headline: row.headline,
    category: asCategory(row.category),
    code: row.code,
    url: row.url,
    note: row.note,
    authorLabel: row.author_label ?? 'Founder',
    isExample: Boolean(row.is_example),
    upvoteCount: Number(row.upvote_count ?? 0) + Number(row.seed_upvote_count ?? 0),
    downvoteCount: Number(row.downvote_count ?? 0) + Number(row.seed_downvote_count ?? 0),
    createdAt: row.created_at,
  };
}

export function trustLabel(post: CommunityReferral): string | null {
  const net = post.upvoteCount - post.downvoteCount;
  const total = post.upvoteCount + post.downvoteCount;
  if (post.upvoteCount >= 8 && net >= 6) return 'Community Verified';
  if (post.upvoteCount >= 5 && net >= 3) return 'Works';
  if (post.downvoteCount >= 5 && post.downvoteCount > post.upvoteCount) return 'May be expired';
  if (total >= 6 && Math.abs(net) <= 2) return 'Needs check';
  if (post.downvoteCount >= 3 && post.downvoteCount > post.upvoteCount) return 'Flagged';
  return null;
}

function applyStoredVotes(posts: CommunityReferral[], votes: VoteMap): CommunityReferral[] {
  let next = posts;
  for (const [referralId, vote] of Object.entries(votes)) {
    const post = next.find((item) => item.id === referralId);
    if (!post?.isExample) continue;
    next = applyLocalVote(next, {}, referralId, vote).posts;
  }
  return next;
}

export async function loadLocalReferrals(): Promise<{ posts: CommunityReferral[]; votes: VoteMap }> {
  const stored = await readJson<CommunityReferral[]>(POSTS_KEY, []);
  const votes = await readJson<VoteMap>(VOTES_KEY, {});
  const extras = stored.filter((post) => !EXAMPLE_REFERRALS.some((example) => example.id === post.id));
  return { posts: applyStoredVotes([...extras, ...EXAMPLE_REFERRALS], votes), votes };
}

export async function saveLocalReferrals(posts: CommunityReferral[], votes: VoteMap): Promise<void> {
  await writeJson(
    POSTS_KEY,
    posts.filter((post) => !post.isExample),
  );
  await writeJson(VOTES_KEY, votes);
}

export async function loadCommunityFeedEnabled(): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase || !isSupabaseConfigured) return true;
  const { data, error } = await supabase.from('app_settings').select('value').eq('key', 'community_feed_enabled').maybeSingle();
  if (error || !data) return true;
  const value = data.value;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') return value.trim().toLowerCase() !== 'false';
  return true;
}

export async function loadRemoteReferrals(): Promise<
  { posts: CommunityReferral[]; votes: VoteMap; error: string | null } | null
> {
  const supabase = getSupabase();
  if (!supabase || !isSupabaseConfigured) return null;

  const { data, error } = await supabase
    .from('community_referrals')
    .select('*')
    .order('created_at', { ascending: false });
  if (error || !data) return { posts: [], votes: {}, error: error?.message || "Couldn't load the feed" };

  const posts = (data as ReferralRow[]).map(mapRow);
  const votes: VoteMap = {};
  const { data: userData } = await supabase.auth.getUser();
  if (userData.user) {
    const { data: voteRows } = await supabase.from('referral_votes').select('referral_id, vote').eq('user_id', userData.user.id);
    for (const row of voteRows ?? []) {
      if (row.vote === 1 || row.vote === -1) votes[row.referral_id as string] = row.vote;
    }
  }

  return { posts, votes, error: null };
}

export async function createReferral(draft: ReferralDraft, current: CommunityReferral[]): Promise<CommunityReferral[]> {
  const post: CommunityReferral = {
    id: uid('ref'),
    platform: draft.platform.trim(),
    headline: draft.headline.trim(),
    category: draft.category,
    code: draft.code.trim() || null,
    url: draft.url.trim() || null,
    note: draft.note.trim() || null,
    authorLabel: 'You',
    isExample: false,
    upvoteCount: 0,
    downvoteCount: 0,
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabase();
  if (supabase && isSupabaseConfigured) {
    const { data: userData } = await supabase.auth.getUser();
    if (userData.user) {
      const { data, error } = await supabase
        .from('community_referrals')
        .insert({
          platform: post.platform,
          headline: post.headline,
          category: post.category,
          code: post.code,
          url: post.url,
          note: post.note,
          author_id: userData.user.id,
          author_label: userData.user.email ?? 'Founder',
          is_example: false,
        })
        .select('*')
        .single();
      if (!error && data) {
        return [mapRow(data as ReferralRow), ...current.filter((item) => item.id !== post.id)];
      }
    }
  }

  return [post, ...current];
}

export function applyLocalVote(
  posts: CommunityReferral[],
  votes: VoteMap,
  referralId: string,
  next: VoteValue,
): { posts: CommunityReferral[]; votes: VoteMap } {
  const current = votes[referralId];
  const updatedVotes = { ...votes };
  const removing = current === next;
  if (removing) delete updatedVotes[referralId];
  else updatedVotes[referralId] = next;

  const updatedPosts = posts.map((post) => {
    if (post.id !== referralId) return post;
    let upvoteCount = post.upvoteCount;
    let downvoteCount = post.downvoteCount;
    if (current === 1) upvoteCount = Math.max(0, upvoteCount - 1);
    if (current === -1) downvoteCount = Math.max(0, downvoteCount - 1);
    if (!removing && next === 1) upvoteCount += 1;
    if (!removing && next === -1) downvoteCount += 1;
    return { ...post, upvoteCount, downvoteCount };
  });

  return { posts: updatedPosts, votes: updatedVotes };
}

export async function syncRemoteVote(referralId: string, next: VoteValue | null): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase || !isSupabaseConfigured) return false;
  if (referralId.startsWith('example-') || referralId.startsWith('ref_')) return false;
  const { data } = await supabase.auth.getUser();
  const userId = data.user?.id;
  if (!userId) return false;

  if (next === null) {
    const { error } = await supabase.from('referral_votes').delete().eq('referral_id', referralId).eq('user_id', userId);
    return !error;
  }

  const { error } = await supabase.from('referral_votes').upsert({
    referral_id: referralId,
    user_id: userId,
    vote: next,
    updated_at: new Date().toISOString(),
  });
  return !error;
}
