import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

import { useVault } from '@/context/AppProviders';
import { useAuth } from '@/context/AuthContext';
import {
  emptyMember,
  loadMember,
  MILESTONES,
  registerPushToken,
  saveMember,
  syncMemberProfile,
  tierForCount,
  TRUSTED_CONTRIBUTOR_KARMA,
  voteScore,
  type MemberProfile,
} from '@/lib/member';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';
import type { VoteValue } from '@/types/referral';

type MemberState = {
  profile: MemberProfile;
  ready: boolean;
  trustedContributor: boolean;
  isTrustedAuthor: (authorLabel: string) => boolean;
  captureInvite: (code: string) => Promise<boolean>;
  applyContributorVote: (authorLabel: string, previous: VoteValue | undefined, next: VoteValue | undefined) => Promise<void>;
  recordDemoInvite: () => Promise<void>;
  claimMilestone: (count: number) => Promise<string | null>;
  enablePush: () => Promise<string | null>;
  resetLocal: () => Promise<void>;
};

const MemberContext = createContext<MemberState | null>(null);

export function MemberProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const vault = useVault();
  const [profile, setProfile] = useState<MemberProfile>(emptyMember);
  const [ready, setReady] = useState(false);

  const persist = useCallback(async (next: MemberProfile) => {
    const withTier = { ...next, unlockedTier: tierForCount(next.referralCount) };
    setProfile(withTier);
    await saveMember(withTier);
    await syncMemberProfile(withTier);
  }, []);

  useEffect(() => {
    void loadMember().then((loaded) => {
      setProfile(loaded);
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (!ready || !auth.signedIn || vault.entries.length === 0) return;
    if (profile.qualified && !profile.pendingInviteCode) return;
    void (async () => {
      await persist({
        ...profile,
        qualified: true,
        referredBy: profile.referredBy ?? profile.pendingInviteCode,
        pendingInviteCode: null,
      });
      const supabase = getSupabase();
      if (supabase && isSupabaseConfigured) await supabase.rpc('qualify_own_referral');
    })();
  }, [auth.signedIn, persist, profile, ready, vault.entries.length]);

  const value = useMemo<MemberState>(() => {
    return {
      profile,
      ready,
      trustedContributor: profile.vaultKarma >= TRUSTED_CONTRIBUTOR_KARMA,
      isTrustedAuthor: (authorLabel) => {
        if (authorLabel === 'You') return profile.vaultKarma >= TRUSTED_CONTRIBUTOR_KARMA;
        return (profile.authorKarma[authorLabel] ?? 0) >= TRUSTED_CONTRIBUTOR_KARMA;
      },
      captureInvite: async (code) => {
        if (!ready) return false;
        const normalized = code.trim().toUpperCase();
        if (!normalized.startsWith('APEX-') || normalized === profile.inviteCode) return false;
        await persist({
          ...profile,
          pendingInviteCode: normalized,
          referredBy: profile.referredBy ?? normalized,
        });
        return true;
      },
      applyContributorVote: async (authorLabel, previous, next) => {
        const delta = voteScore(next) - voteScore(previous);
        if (!delta) return;
        const current =
          authorLabel === 'You' ? profile.vaultKarma : (profile.authorKarma[authorLabel] ?? 0);
        const nextKarma = Math.max(0, current + delta);
        await persist({
          ...profile,
          vaultKarma: authorLabel === 'You' ? nextKarma : profile.vaultKarma,
          authorKarma: { ...profile.authorKarma, [authorLabel]: nextKarma },
        });
      },
      recordDemoInvite: async () => {
        await persist({ ...profile, referralCount: profile.referralCount + 1 });
      },
      claimMilestone: async (count) => {
        if (profile.referralCount < count) return `Need ${count} qualified invites.`;
        if (profile.claimedMilestones.includes(count)) return null;
        await persist({ ...profile, claimedMilestones: [...profile.claimedMilestones, count] });
        return null;
      },
      enablePush: async () => {
        if (profile.referralCount < 1) return 'Invite 1 founder to enable Instant Push Alerts.';
        try {
          if (Platform.OS !== 'web') {
            const Notifications = await import('expo-notifications');
            const permission = await Notifications.requestPermissionsAsync();
            if (permission.status !== 'granted') {
              return 'Notifications permission was not granted.';
            }
            const token = await Notifications.getExpoPushTokenAsync();
            await registerPushToken(token.data, Platform.OS);
          }
        } catch {
          // Web and unsupported devices still keep the local alert preference.
        }
        await persist({ ...profile, pushEnabled: true });
        return null;
      },
      resetLocal: async () => {
        const fresh = emptyMember();
        await persist(fresh);
      },
    };
  }, [persist, profile, ready]);

  return <MemberContext.Provider value={value}>{children}</MemberContext.Provider>;
}

export function useMember() {
  const value = useContext(MemberContext);
  if (!value) throw new Error('useMember must be used within MemberProvider');
  return value;
}

export { MILESTONES };
