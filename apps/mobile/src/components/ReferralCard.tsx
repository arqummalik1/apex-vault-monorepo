import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { SentimentBar } from '@/components/charts';
import { FeedPreviewTile } from '@/components/FeedPreviewTile';
import { formatFreshness } from '@/lib/format';
import { hapticError, hapticSuccess } from '@/lib/haptics';
import { trustLabel } from '@/lib/referrals';
import { feedPostShareMessage, shareOrCopy } from '@/lib/share';
import { useTheme } from '@/theme/ThemeContext';
import { useThemedStyles } from '@/theme/useThemedStyles';
import type { Palette } from '@/theme/palettes';
import { type } from '@/theme/tokens';
import type { CommunityReferral, VoteValue } from '@/types/referral';

function postedLabel(iso: string): string {
  return formatFreshness(iso).replace('Verified', 'Posted');
}

function postKind(post: CommunityReferral): string {
  if (post.code) return 'Invite code';
  if (post.category === 'Invite Only') return 'Referral';
  return 'Link';
}

function makeStyles(colors: Palette) {
  return {
    card: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 16,
      gap: 12,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    top: {
      flexDirection: 'row' as const,
      alignItems: 'flex-start' as const,
      gap: 12,
    },
    copy: { flex: 1, gap: 4 },
    title: { ...type.headline, color: colors.label },
    meta: { ...type.caption, color: colors.inkMuted },
    tag: {
      alignSelf: 'flex-start' as const,
      height: 22,
      paddingHorizontal: 8,
      borderRadius: 999,
      backgroundColor: colors.skySoft,
      justifyContent: 'center' as const,
    },
    tagLabel: { ...type.micro, color: colors.secondaryLabel },
    note: { ...type.body, color: colors.secondaryLabel },
    codeRow: {
      minHeight: 44,
      borderRadius: 12,
      paddingHorizontal: 12,
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.surfaceRaised,
    },
    code: { ...type.value, color: colors.label },
    actions: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 8,
    },
    action: {
      minHeight: 44,
      minWidth: 44,
      borderRadius: 12,
      paddingHorizontal: 10,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
      backgroundColor: colors.surfaceRaised,
    },
    actionLabel: { ...type.caption, color: colors.label, fontVariant: ['tabular-nums'] as ('tabular-nums')[] },
    report: { ...type.caption, color: colors.inkMuted },
  };
}

export function ReferralCard({
  post,
  vote,
  trusted,
  highlighted = false,
  onVote,
  onReport,
}: {
  post: CommunityReferral;
  vote?: VoteValue;
  trusted?: boolean;
  highlighted?: boolean;
  onVote: (next: VoteValue) => Promise<boolean> | boolean;
  onReport: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const trust = trustLabel(post);

  async function tapVote(next: VoteValue) {
    try {
      const ok = await onVote(next);
      if (ok) await hapticSuccess();
      else await hapticError();
    } catch {
      await hapticError();
    }
  }

  async function copyCode() {
    try {
      await Clipboard.setStringAsync(post.code ?? '');
      setCopied(true);
      await hapticSuccess();
      setTimeout(() => setCopied(false), 1500);
    } catch {
      await hapticError();
    }
  }

  async function sharePost() {
    try {
      await shareOrCopy(feedPostShareMessage(post.id, post.headline));
      await hapticSuccess();
    } catch {
      await hapticError();
    }
  }

  return (
    <View
      nativeID={`feed-post-${post.id}`}
      style={[
        styles.card,
        highlighted && { borderColor: colors.accent, backgroundColor: colors.accentSoft },
      ]}>
      <View style={styles.top}>
        <FeedPreviewTile platform={post.platform} url={post.url} />
        <View style={styles.copy}>
          <Text style={styles.title} numberOfLines={2}>
            {post.headline}
          </Text>
          <Text style={styles.meta}>
            {post.authorLabel}
            {trusted ? ' · Trusted' : ''} · {postedLabel(post.createdAt)}
          </Text>
          <View style={styles.tag}>
            <Text style={styles.tagLabel}>{postKind(post)}</Text>
          </View>
        </View>
      </View>
      {post.note ? (
        <Text style={styles.note} numberOfLines={3}>
          {post.note}
        </Text>
      ) : null}
      {post.code ? (
        <Pressable onPress={() => void copyCode()} style={styles.codeRow}>
          <Text style={styles.code}>{copied ? 'Copied' : post.code}</Text>
          <Ionicons name="copy-outline" size={16} color={colors.label} />
        </Pressable>
      ) : null}
      {post.url ? (
        <Pressable onPress={() => void WebBrowser.openBrowserAsync(post.url ?? '')}>
          <Text style={[type.caption, { color: colors.accentText }]}>{post.platform}</Text>
        </Pressable>
      ) : null}
      {trust ? <Text style={[type.caption, { color: colors.secondaryLabel }]}>{trust}</Text> : null}
      <SentimentBar good={post.upvoteCount} bad={post.downvoteCount} />
      <View style={styles.actions}>
        <Pressable
          onPress={() => void tapVote(1)}
          style={({ pressed }) => [styles.action, vote === 1 && { backgroundColor: colors.successSoft }, pressed && { opacity: 0.78 }]}>
          <Ionicons name={vote === 1 ? 'thumbs-up' : 'thumbs-up-outline'} size={16} color={vote === 1 ? colors.success : colors.label} />
          <Text style={[styles.actionLabel, vote === 1 && { color: colors.success }]}>{post.upvoteCount}</Text>
        </Pressable>
        <Pressable
          onPress={() => void tapVote(-1)}
          style={({ pressed }) => [styles.action, vote === -1 && { backgroundColor: colors.dangerSoft }, pressed && { opacity: 0.78 }]}>
          <Ionicons name={vote === -1 ? 'thumbs-down' : 'thumbs-down-outline'} size={16} color={vote === -1 ? colors.danger : colors.label} />
          <Text style={[styles.actionLabel, vote === -1 && { color: colors.danger }]}>{post.downvoteCount}</Text>
        </Pressable>
        <Pressable
          accessibilityLabel={`Share ${post.platform} post`}
          onPress={() => void sharePost()}
          style={({ pressed }) => [styles.action, pressed && { opacity: 0.78 }]}>
          <Ionicons name="share-outline" size={16} color={colors.label} />
          <Text style={styles.actionLabel}>Share</Text>
        </Pressable>
        <Pressable
          onPress={onReport}
          accessibilityRole="button"
          accessibilityLabel="Report"
          style={{ minHeight: 44, minWidth: 44, paddingHorizontal: 8, justifyContent: 'center', alignItems: 'center', marginLeft: 'auto' }}>
          <Text style={styles.report}>Report</Text>
        </Pressable>
      </View>
    </View>
  );
}
