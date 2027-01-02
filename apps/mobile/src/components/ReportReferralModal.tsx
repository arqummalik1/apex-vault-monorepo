import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/PrimaryButton';
import { useTheme } from '@/theme/ThemeContext';
import { useThemedStyles } from '@/theme/useThemedStyles';
import type { Palette } from '@/theme/palettes';
import { type } from '@/theme/tokens';
import { REPORT_REASONS, type CommunityReferral, type ReportReason } from '@/types/referral';

function makeStyles(colors: Palette) {
  return {
    scrim: {
      flex: 1,
      backgroundColor: colors.scrim,
      justifyContent: 'flex-end' as const,
    },
    modal: {
      width: '100%' as const,
      maxWidth: 520,
      alignSelf: 'center' as const,
      backgroundColor: colors.surface,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 28,
      gap: 12,
    },
    grabber: {
      alignSelf: 'center' as const,
      width: 36,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.grabber,
    },
    header: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    close: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: colors.surfaceRaised,
      borderWidth: 1,
      borderColor: colors.separator,
    },
    title: {
      ...type.sectionTitle,
      color: colors.label,
    },
    copy: {
      ...type.callout,
      color: colors.secondaryLabel,
    },
    reasons: {
      gap: 8,
    },
    reason: {
      minHeight: 44,
      justifyContent: 'center' as const,
      borderRadius: 12,
      paddingHorizontal: 12,
      backgroundColor: colors.surfaceNested,
    },
    reasonOn: {
      backgroundColor: colors.accentSoft,
    },
    reasonLabel: {
      ...type.callout,
      color: colors.label,
    },
    reasonLabelOn: {
      fontFamily: type.headline.fontFamily,
      color: colors.label,
    },
    blockBtn: {
      minHeight: 44,
      justifyContent: 'center' as const,
    },
    block: {
      ...type.body,
      color: colors.danger,
      textAlign: 'center' as const,
    },
    cancelBtn: {
      minHeight: 44,
      justifyContent: 'center' as const,
    },
    cancel: {
      ...type.body,
      color: colors.secondaryLabel,
      textAlign: 'center' as const,
    },
  };
}

export function ReportReferralModal({
  post,
  onClose,
  onReport,
  onBlock,
}: {
  post: CommunityReferral | null;
  onClose: () => void;
  onReport: (reason: ReportReason) => Promise<void>;
  onBlock: () => Promise<void>;
}) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [reason, setReason] = useState<ReportReason>('spam');
  const [busy, setBusy] = useState(false);

  if (!post) return null;

  return (
    <Modal visible animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.scrim}>
        <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Dismiss" />
        <View style={[styles.modal, { paddingBottom: Math.max(insets.bottom, 16) + 12 }]}>
          <View style={styles.grabber} />
          <View style={styles.header}>
            <Text style={styles.title}>Report post</Text>
            <Pressable onPress={onClose} style={styles.close} accessibilityLabel="Close">
              <Ionicons name="close" size={20} color={colors.label} />
            </Pressable>
          </View>
          <Text style={styles.copy}>
            Flag {post.platform} if the invite is spam, expired, misleading, or abusive. Reported posts hide on this
            device
          </Text>
          <View style={styles.reasons}>
            {REPORT_REASONS.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => setReason(item.id)}
                style={({ pressed }) => [styles.reason, reason === item.id && styles.reasonOn, pressed && { opacity: 0.78 }]}>
                <Text style={[styles.reasonLabel, reason === item.id && styles.reasonLabelOn]}>{item.label}</Text>
              </Pressable>
            ))}
          </View>
          <PrimaryButton
            label={busy ? 'Sending…' : 'Submit report'}
            onPress={() => {
              if (busy) return;
              setBusy(true);
              void onReport(reason).finally(() => setBusy(false));
            }}
          />
          <Pressable
            onPress={() => {
              if (busy) return;
              setBusy(true);
              void onBlock().finally(() => setBusy(false));
            }}
            style={styles.blockBtn}>
            <Text style={styles.block}>Block {post.authorLabel}</Text>
          </Pressable>
          <Pressable onPress={onClose} style={styles.cancelBtn}>
            <Text style={styles.cancel}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
