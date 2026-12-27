import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { useAuth } from '@/context/AuthContext';
import { sessionLabel } from '@/lib/auth';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/theme/ThemeContext';
import { useThemedStyles } from '@/theme/useThemedStyles';
import type { Palette } from '@/theme/palettes';
import { radii, type } from '@/theme/tokens';

function makeStyles(colors: Palette) {
  return {
    card: {
      backgroundColor: colors.surface,
      borderRadius: radii.md,
      padding: 16,
      gap: 8,
    },
    label: {
      ...type.headline,
      color: colors.label,
    },
    copy: {
      ...type.callout,
      color: colors.secondaryLabel,
    },
    input: {
      ...type.body,
      minHeight: 44,
      backgroundColor: colors.surfaceNested,
      borderRadius: radii.sm,
      color: colors.label,
      paddingHorizontal: 12,
    },
    button: {
      alignSelf: 'flex-start' as const,
      minHeight: 44,
      backgroundColor: colors.surfaceNested,
      borderRadius: radii.sm,
      paddingHorizontal: 16,
      justifyContent: 'center' as const,
    },
    buttonLabel: {
      ...type.button,
      color: colors.label,
    },
    textBtn: {
      minHeight: 44,
      justifyContent: 'center' as const,
      alignSelf: 'flex-start' as const,
    },
    action: {
      ...type.body,
      color: colors.label,
    },
  };
}

export function VaultSync() {
  const auth = useAuth();
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');

  async function sendLink() {
    const supabase = getSupabase();
    if (!supabase || !email.trim()) {
      setStatus('Enter the email for your vault');
      return;
    }
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim() });
    setStatus(error ? error.message : 'Check your email for the sign-in link');
  }

  return (
    <View style={styles.card}>
      <Text style={styles.label}>Vault sync</Text>
      {auth.signedIn ? (
        <>
          <Text style={styles.copy}>
            Signed in as {sessionLabel(auth.session)}. Cloud sync is available when Supabase is configured
          </Text>
          <Pressable onPress={() => void auth.signOut()} style={styles.textBtn}>
            <Text style={styles.action}>Sign out</Text>
          </Pressable>
        </>
      ) : (
        <>
          <Text style={styles.copy}>Stay a guest, or sign in to sync My Vault across sessions</Text>
          <Pressable
            onPress={() => void auth.requireSignIn('Sign in to sync My Vault.')}
            style={styles.button}>
            <Text style={styles.buttonLabel}>Sync My Vault</Text>
          </Pressable>
          {isSupabaseConfigured ? (
            <>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Optional email magic link"
                placeholderTextColor={colors.placeholder}
                autoCapitalize="none"
                keyboardType="email-address"
                style={styles.input}
              />
              <Pressable onPress={() => void sendLink()} style={styles.textBtn}>
                <Text style={styles.action}>Send sign-in link</Text>
              </Pressable>
            </>
          ) : null}
        </>
      )}
      {status ? <Text style={styles.copy}>{status}</Text> : null}
    </View>
  );
}
