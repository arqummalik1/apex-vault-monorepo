import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/PrimaryButton';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/theme/ThemeContext';
import { useThemedStyles } from '@/theme/useThemedStyles';
import type { Palette } from '@/theme/palettes';
import { type } from '@/theme/tokens';

function makeStyles(colors: Palette) {
  return {
    scrim: {
      flex: 1,
      backgroundColor: colors.scrim,
      justifyContent: 'flex-end' as const,
    },
    sheet: {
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
    demo: {
      ...type.label,
      color: colors.secondaryLabel,
    },
    error: {
      ...type.callout,
      color: colors.danger,
    },
    guestBtn: {
      minHeight: 44,
      justifyContent: 'center' as const,
    },
    guest: {
      ...type.body,
      color: colors.label,
      textAlign: 'center' as const,
    },
  };
}

export function SignInSheet({
  visible,
  reason,
  busy,
  error,
  onApple,
  onGoogle,
  onGuest,
}: {
  visible: boolean;
  reason: string;
  busy: boolean;
  error: string;
  onApple: () => void;
  onGoogle: () => void;
  onGuest: () => void;
}) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onGuest}>
      <View style={styles.scrim}>
        <Pressable style={{ flex: 1 }} onPress={onGuest} accessibilityLabel="Dismiss" />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 12 }]}>
          <View style={styles.grabber} />
          <View style={styles.header}>
            <Text style={styles.title}>Sign in</Text>
            <Pressable onPress={onGuest} style={styles.close} accessibilityLabel="Close">
              <Ionicons name="close" size={20} color={colors.label} />
            </Pressable>
          </View>
          <Text style={styles.copy}>{reason}</Text>
          <Text style={styles.copy}>
            Browse Discover, Feed, My Vault, and Invite as a guest. Sign in only when you want reminders, sync,
            community posts, or referral milestones
          </Text>
          {!isSupabaseConfigured ? (
            <Text style={styles.demo}>Demo mode · Apple and Google complete a local founder session on this device</Text>
          ) : null}
          <PrimaryButton label={busy ? 'Continuing…' : 'Continue with Apple'} onPress={onApple} />
          <PrimaryButton label={busy ? 'Continuing…' : 'Continue with Google'} tone="ghost" onPress={onGoogle} />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Pressable onPress={onGuest} style={styles.guestBtn}>
            <Text style={styles.guest}>Continue as guest</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
