import { Modal, Pressable, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/PrimaryButton';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useThemedStyles } from '@/theme/useThemedStyles';
import type { Palette } from '@/theme/palettes';
import { type } from '@/theme/tokens';

function makeStyles(colors: Palette) {
  return {
    scrim: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.36)',
      justifyContent: 'center' as const,
      alignItems: 'center' as const,
      padding: 20,
    },
    sheet: {
      width: '100%' as const,
      maxWidth: 520,
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 24,
      gap: 12,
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
  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onGuest}>
      <View style={styles.scrim}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Sign in</Text>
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
