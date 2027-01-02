import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, Text, View, type ScrollViewInstance } from 'react-native';

import { FeedEmptyArt } from '@/components/illustrations';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ReferralCard } from '@/components/ReferralCard';
import { ReportReferralModal } from '@/components/ReportReferralModal';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { ShareReferralModal } from '@/components/ShareReferralModal';
import { useAuth } from '@/context/AuthContext';
import { useMember } from '@/context/MemberContext';
import { useReferrals } from '@/context/ReferralsContext';
import { hapticSuccess } from '@/lib/haptics';
import { useTheme } from '@/theme/ThemeContext';
import { useThemedStyles } from '@/theme/useThemedStyles';
import type { Palette } from '@/theme/palettes';
import { type } from '@/theme/tokens';
import type { CommunityReferral } from '@/types/referral';

const FILTERS = ['All', 'Invite codes', 'Referrals', 'Links'] as const;
type FeedFilter = (typeof FILTERS)[number];

function makeStyles(colors: Palette) {
  return {
    headerRow: {
      flexDirection: 'row' as const,
      alignItems: 'flex-end' as const,
      justifyContent: 'space-between' as const,
      gap: 12,
    },
    composeHit: {
      width: 44,
      height: 44,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      marginBottom: 2,
    },
    compose: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.primary,
    },
    segs: {
      flexDirection: 'row' as const,
      backgroundColor: colors.surfaceRaised,
      borderRadius: 999,
      padding: 4,
      gap: 4,
    },
    seg: {
      flex: 1,
      minHeight: 44,
      borderRadius: 999,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    segOn: {
      backgroundColor: colors.surface,
    },
    segLabel: {
      ...type.caption,
      color: colors.secondaryLabel,
    },
    segLabelOn: {
      color: colors.label,
    },
    list: { gap: 12 },
    empty: { alignItems: 'center' as const, gap: 8, paddingVertical: 12 },
    notice: { ...type.caption, color: colors.secondaryLabel },
  };
}

export default function FeedScreen() {
  const referrals = useReferrals();
  const auth = useAuth();
  const member = useMember();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const params = useLocalSearchParams<{ post?: string }>();
  const highlightedId = typeof params.post === 'string' ? params.post : '';
  const scrollRef = useRef<ScrollViewInstance>(null);
  const listY = useRef(0);
  const offsets = useRef<Record<string, number>>({});
  const [open, setOpen] = useState(false);
  const [reporting, setReporting] = useState<CommunityReferral | null>(null);
  const [notice, setNotice] = useState('');
  const [filter, setFilter] = useState<FeedFilter>('All');
  const [sortNew, setSortNew] = useState(false);
  const [fadedId, setFadedId] = useState('');
  const highlightOn = Boolean(highlightedId) && fadedId !== highlightedId;
  const hiddenIds = useMemo(() => new Set(referrals.reports.map((item) => item.referralId)), [referrals.reports]);
  const blocked = useMemo(() => new Set(referrals.blockedAuthors), [referrals.blockedAuthors]);

  const visible = useMemo(() => {
    let list = referrals.posts.filter((post) => !hiddenIds.has(post.id) && !blocked.has(post.authorLabel));
    if (filter === 'Invite codes') list = list.filter((post) => Boolean(post.code));
    if (filter === 'Referrals') list = list.filter((post) => post.category === 'Invite Only' || Boolean(post.code));
    if (filter === 'Links') list = list.filter((post) => Boolean(post.url) && !post.code);
    list = [...list].sort((a, b) =>
      sortNew
        ? +new Date(b.createdAt) - +new Date(a.createdAt)
        : b.upvoteCount - b.downvoteCount - (a.upvoteCount - a.downvoteCount),
    );
    return list;
  }, [blocked, filter, hiddenIds, referrals.posts, sortNew]);

  useEffect(() => {
    if (!highlightedId) return;
    const fade = setTimeout(() => setFadedId(highlightedId), 1600);
    const timer = setTimeout(() => {
      const y = offsets.current[highlightedId];
      if (typeof y === 'number') scrollRef.current?.scrollTo({ y: Math.max(0, y - 12), animated: true });
    }, 80);
    return () => {
      clearTimeout(timer);
      clearTimeout(fade);
    };
  }, [highlightedId, visible]);

  const missing = Boolean(highlightedId) && !referrals.posts.some((post) => post.id === highlightedId);

  return (
    <Screen scrollRef={scrollRef}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <ScreenHeader title="Feed" />
        </View>
        <Pressable
          accessibilityLabel="Share a code"
          onPress={() => {
            void auth.requireSignIn('Sign in to post in the Feed.').then((ok) => {
              if (ok) setOpen(true);
            });
          }}
          style={styles.composeHit}>
          <View style={styles.compose}>
            <Ionicons name="add" size={20} color={colors.onPrimary} />
          </View>
        </Pressable>
      </View>

      <View style={styles.segs}>
        {FILTERS.map((item) => (
          <Pressable
            key={item}
            onPress={() => setFilter(item)}
            style={({ pressed }) => [styles.seg, filter === item && styles.segOn, pressed && { opacity: 0.78 }]}>
            <Text style={[styles.segLabel, filter === item && styles.segLabelOn]} numberOfLines={1}>
              {item}
            </Text>
          </Pressable>
        ))}
      </View>
      <Pressable
        onPress={() => setSortNew((current) => !current)}
        accessibilityRole="button"
        accessibilityLabel={sortNew ? 'Sort by top' : 'Sort by newest'}
        style={{ minHeight: 44, minWidth: 44, paddingHorizontal: 12, justifyContent: 'center', alignSelf: 'flex-start' }}>
        <Text style={[type.caption, { color: colors.secondaryLabel }]}>{sortNew ? 'New' : 'Top'}</Text>
      </Pressable>

      {!referrals.feedEnabled ? (
        <Text style={styles.notice}>The community feed is currently disabled.</Text>
      ) : null}
      {missing ? <Text style={styles.notice}>This post is no longer available</Text> : null}
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      <View
        style={styles.list}
        onLayout={(event) => {
          listY.current = event.nativeEvent.layout.y;
        }}>
        {referrals.loading ? (
          [0, 1, 2].map((index) => (
            <View key={index} style={{ height: 148, borderRadius: 20, backgroundColor: colors.surface }} />
          ))
        ) : null}
        {referrals.error ? (
          <View style={{ gap: 8 }}>
            <Text style={[type.callout, { color: colors.danger }]}>Couldn’t load the feed. {referrals.error}</Text>
            <Pressable
              onPress={() => {
                void referrals.refresh();
              }}
              style={{ minHeight: 44, justifyContent: 'center' }}>
              <Text style={[type.callout, { color: colors.accentText }]}>Retry</Text>
            </Pressable>
          </View>
        ) : null}
        {referrals.feedEnabled && !referrals.loading && visible.length === 0 ? (
          <View style={styles.empty}>
            <FeedEmptyArt />
            <Text style={[type.sectionTitle, { color: colors.label }]}>No posts yet</Text>
            <Text style={[type.body, { color: colors.secondaryLabel }]}>Share a code or link for other founders.</Text>
            <PrimaryButton
              label="Share a code"
              onPress={() => {
                void auth.requireSignIn('Sign in to post in the Feed.').then((ok) => {
                  if (ok) setOpen(true);
                });
              }}
            />
          </View>
        ) : null}
        {referrals.feedEnabled && !referrals.loading
          ? visible.map((post) => (
          <View
            key={post.id}
            onLayout={(event) => {
              offsets.current[post.id] = listY.current + event.nativeEvent.layout.y;
            }}>
            <ReferralCard
              post={post}
              vote={referrals.votes[post.id]}
              trusted={member.isTrustedAuthor(post.authorLabel)}
              highlighted={highlightOn && highlightedId === post.id}
              onVote={async (next) => {
                const ok = await auth.requireSignIn('Sign in to vote Good or Bad on community posts.');
                if (!ok) return false;
                const previous = referrals.votes[post.id];
                const removing = previous === next;
                await referrals.vote(post.id, next);
                await member.applyContributorVote(post.authorLabel, previous, removing ? undefined : next);
                return true;
              }}
              onReport={() => setReporting(post)}
            />
          </View>
          ))
          : null}
      </View>

      <ShareReferralModal
        visible={open}
        onClose={() => setOpen(false)}
        onSubmit={async (draft) => {
          const error = await referrals.share(draft);
          if (error) return error;
          void hapticSuccess();
          return null;
        }}
      />
      <ReportReferralModal
        post={reporting}
        onClose={() => setReporting(null)}
        onReport={async (reason) => {
          if (!reporting) return;
          await referrals.report(reporting.id, reason);
          setNotice('Post reported and hidden on this device');
          setReporting(null);
        }}
        onBlock={async () => {
          if (!reporting) return;
          await referrals.blockAuthor(reporting.authorLabel);
          setNotice(`Blocked ${reporting.authorLabel}. Their posts are hidden on this device`);
          setReporting(null);
        }}
      />
    </Screen>
  );
}
