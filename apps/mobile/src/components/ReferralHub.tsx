import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useState, useSyncExternalStore } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';

import { MilestoneLadder } from '@/components/charts';
import { PrimaryButton } from '@/components/PrimaryButton';
import { InviteArt } from '@/components/illustrations';
import { useAuth } from '@/context/AuthContext';
import { MILESTONES, useMember } from '@/context/MemberContext';
import { hapticError, hapticSuccess } from '@/lib/haptics';
import { isSupabaseConfigured } from '@/lib/supabase';
import { getConfiguredWebOrigin, inviteLink } from '@/lib/webOrigin';
import { shareOrCopy } from '@/lib/share';
import { useThemedStyles } from '@/theme/useThemedStyles';
import type { Palette } from '@/theme/palettes';
import { type } from '@/theme/tokens';

function makeStyles(colors: Palette) {
  return {
    wrap: { gap: 16 },
    center: { alignItems: 'center' as const, gap: 8 },
    title: { ...type.sectionTitle, color: colors.label, textAlign: 'center' as const },
    copy: { ...type.body, color: colors.secondaryLabel, textAlign: 'center' as const },
    pass: {
      backgroundColor: colors.surface,
      borderRadius: 24,
      padding: 20,
      gap: 12,
    },
    caption: { ...type.caption, color: colors.secondaryLabel },
    code: {
      ...type.detailTitle,
      color: colors.label,
      letterSpacing: 2.2,
      flex: 1,
      fontVariant: ['tabular-nums'] as ('tabular-nums')[],
    },
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const, gap: 8 },
    iconBtn: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.surfaceRaised,
    },
    link: { ...type.caption, color: colors.secondaryLabel, flex: 1 },
    ladder: {
      backgroundColor: colors.surface,
      borderRadius: 24,
      padding: 20,
    },
  };
}

function subscribeClientReady() {
  return () => {};
}

export function ReferralHub() {
  const auth = useAuth();
  const member = useMember();
  const styles = useThemedStyles(makeStyles);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState('');
  const { width } = useWindowDimensions();
  // Static HTML has no window size or location. Keep the hydration pass on the
  // same values, then apply the live viewport and origin after mount.
  const clientReady = useSyncExternalStore(subscribeClientReady, () => true, () => false);
  const link = inviteLink(
    member.profile.inviteCode,
    clientReady ? undefined : getConfiguredWebOrigin(),
  );
  const shareMessage = link
    ? `Join Founderloot with ${member.profile.inviteCode}\n${link}`
    : `Join Founderloot with invite code ${member.profile.inviteCode}`;
  const showDemoInvite = typeof __DEV__ !== 'undefined' && __DEV__ && !isSupabaseConfigured;

  async function copyInvite() {
    try {
      await Clipboard.setStringAsync(link ? `${member.profile.inviteCode} ${link}` : member.profile.inviteCode);
      setCopied(true);
      void hapticSuccess();
      setTimeout(() => setCopied(false), 1800);
    } catch {
      void hapticError();
    }
  }

  async function shareInvite() {
    try {
      await shareOrCopy({ title: 'Founderloot invite', message: shareMessage, url: link ?? undefined });
      void hapticSuccess();
    } catch {
      void hapticError();
    }
  }

  async function claim(count: number) {
    const ok = await auth.requireSignIn('Sign in to claim referral milestones.');
    if (!ok) {
      void hapticError();
      return;
    }
    const error = await member.claimMilestone(count);
    if (error) void hapticError();
    else void hapticSuccess();
    setStatus(error ?? 'Milestone claimed');
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.center}>
        <InviteArt />
        <Text style={styles.title}>Invite friends to Founderloot</Text>
        <Text style={styles.copy}>Share your invite. Milestones unlock as friends join.</Text>
      </View>

      <View style={styles.pass}>
        <Text style={styles.caption}>Your invite code</Text>
        <View style={styles.row}>
          <Text
            style={[styles.code, clientReady && width < 360 ? { letterSpacing: 0.6, fontSize: 22 } : null]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}>
            {member.ready ? member.profile.inviteCode : 'APEX-······'}
          </Text>
          <Pressable accessibilityLabel="Copy invite code" onPress={() => void copyInvite()} style={styles.iconBtn}>
            <Ionicons name={copied ? 'checkmark' : 'copy-outline'} size={18} color={styles.code.color} />
          </Pressable>
        </View>
        {link ? (
          <View style={styles.row}>
            <Text style={styles.link} numberOfLines={1}>
              {member.ready ? link : 'Invite link'}
            </Text>
            <Pressable accessibilityLabel="Copy invite link" onPress={() => void copyInvite()} style={styles.iconBtn}>
              <Ionicons name="copy-outline" size={18} color={styles.code.color} />
            </Pressable>
          </View>
        ) : (
          <Text style={styles.copy}>Share the invite code. A public web link appears after EXPO_PUBLIC_WEB_ORIGIN is set.</Text>
        )}
        <PrimaryButton label="Share invite" onPress={() => void shareInvite()} />
      </View>

      <View style={styles.ladder}>
        <MilestoneLadder
          count={member.profile.referralCount}
          nodes={MILESTONES.map((item) => ({
            count: item.count,
            label: member.profile.claimedMilestones.includes(item.count)
              ? 'Claimed'
              : item.count === 1
                ? 'Push alerts'
                : item.count === 3
                  ? 'Circle Pro'
                  : item.count === 5
                    ? 'Boosted slot'
                    : 'Founding',
          }))}
          onPressNode={(count) => void claim(count)}
        />
      </View>

      {showDemoInvite ? (
        <PrimaryButton
          label="Record a qualified invite (demo)"
          tone="ghost"
          onPress={() => void member.recordDemoInvite()}
        />
      ) : null}
      {status ? <Text style={styles.copy}>{status}</Text> : null}
    </View>
  );
}
