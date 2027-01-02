import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { EXAMPLE_REFERRALS } from '@/data/referrals';
import {
  loadBlockedAuthors,
  loadLocalReports,
  saveBlockedAuthors,
  saveLocalReports,
  submitRemoteReport,
} from '@/lib/moderation';
import {
  applyLocalVote,
  createReferral,
  loadCommunityFeedEnabled,
  loadLocalReferrals,
  loadRemoteReferrals,
  saveLocalReferrals,
  syncRemoteVote,
  validateDraft,
} from '@/lib/referrals';
import type { CommunityReferral, ReferralDraft, ReferralReport, ReportReason, VoteValue } from '@/types/referral';

type ReferralsState = {
  posts: CommunityReferral[];
  votes: Record<string, VoteValue>;
  reports: ReferralReport[];
  blockedAuthors: string[];
  source: 'local' | 'supabase';
  loading: boolean;
  error: string | null;
  feedEnabled: boolean;
  refresh: () => Promise<void>;
  share: (draft: ReferralDraft) => Promise<string | null>;
  vote: (referralId: string, next: VoteValue) => Promise<void>;
  report: (referralId: string, reason: ReportReason) => Promise<void>;
  blockAuthor: (authorLabel: string) => Promise<void>;
  resetLocal: () => Promise<void>;
};

const ReferralsContext = createContext<ReferralsState | null>(null);

export function ReferralsProvider({ children }: { children: ReactNode }) {
  const [posts, setPosts] = useState<CommunityReferral[]>([]);
  const [votes, setVotes] = useState<Record<string, VoteValue>>({});
  const [reports, setReports] = useState<ReferralReport[]>([]);
  const [blockedAuthors, setBlockedAuthors] = useState<string[]>([]);
  const [source, setSource] = useState<'local' | 'supabase'>('local');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedEnabled, setFeedEnabled] = useState(true);

  const hydrateModeration = useCallback(async () => {
    setReports(await loadLocalReports());
    setBlockedAuthors(await loadBlockedAuthors());
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setFeedEnabled(await loadCommunityFeedEnabled());
      const remote = await loadRemoteReferrals();
      if (remote && !remote.error) {
        setPosts(remote.posts);
        setVotes(remote.votes);
        setSource('supabase');
        await hydrateModeration();
        return;
      }
      const local = await loadLocalReferrals();
      setPosts(local.posts);
      setVotes(local.votes);
      setSource('local');
      setError(remote?.error ?? null);
      await hydrateModeration();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't load the feed");
    } finally {
      setLoading(false);
    }
  }, [hydrateModeration]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        setFeedEnabled(await loadCommunityFeedEnabled());
        const remote = await loadRemoteReferrals();
        if (cancelled) return;
        if (remote && !remote.error) {
          setPosts(remote.posts);
          setVotes(remote.votes);
          setSource('supabase');
          await hydrateModeration();
          return;
        }
        const local = await loadLocalReferrals();
        if (cancelled) return;
        setPosts(local.posts);
        setVotes(local.votes);
        setSource('local');
        setError(remote?.error ?? null);
        await hydrateModeration();
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Couldn't load the feed");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrateModeration]);

  const persistLocal = useCallback(async (nextPosts: CommunityReferral[], nextVotes: Record<string, VoteValue>) => {
    setPosts(nextPosts);
    setVotes(nextVotes);
    await saveLocalReferrals(nextPosts, nextVotes);
  }, []);

  const value = useMemo<ReferralsState>(
    () => ({
      posts,
      votes,
      reports,
      blockedAuthors,
      source,
      loading,
      error,
      feedEnabled,
      refresh,
      share: async (draft) => {
        if (!feedEnabled) return 'The community feed is currently disabled.';
        const error = validateDraft(draft);
        if (error) return error;
        const nextPosts = await createReferral(draft, posts);
        await persistLocal(nextPosts, votes);
        return null;
      },
      vote: async (referralId, next) => {
        if (!feedEnabled) return;
        const current = votes[referralId];
        const removing = current === next;
        const local = applyLocalVote(posts, votes, referralId, next);
        await persistLocal(local.posts, local.votes);
        const synced = await syncRemoteVote(referralId, removing ? null : next);
        if (synced) {
          const remote = await loadRemoteReferrals();
          if (remote) {
            setPosts(remote.posts);
            setVotes(remote.votes);
            setSource('supabase');
          }
        }
      },
      report: async (referralId, reason) => {
        const next = [
          { referralId, reason, createdAt: new Date().toISOString() },
          ...reports.filter((item) => item.referralId !== referralId),
        ];
        setReports(next);
        await saveLocalReports(next);
        await submitRemoteReport(referralId, reason);
      },
      blockAuthor: async (authorLabel) => {
        const next = Array.from(new Set([...blockedAuthors, authorLabel]));
        setBlockedAuthors(next);
        await saveBlockedAuthors(next);
      },
      resetLocal: async () => {
        setPosts(EXAMPLE_REFERRALS);
        setVotes({});
        setReports([]);
        setBlockedAuthors([]);
        setSource('local');
      },
    }),
    [blockedAuthors, error, feedEnabled, loading, persistLocal, posts, refresh, reports, source, votes],
  );

  return <ReferralsContext.Provider value={value}>{children}</ReferralsContext.Provider>;
}

export function useReferrals() {
  const value = useContext(ReferralsContext);
  if (!value) throw new Error('useReferrals must be used within ReferralsProvider');
  return value;
}
