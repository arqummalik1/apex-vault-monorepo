import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { ApexMark } from '@/components/illustrations';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/theme/ThemeContext';
import { type } from '@/theme/tokens';

export function ScreenHeader({
  eyebrow,
  title,
}: {
  eyebrow?: string;
  title: string;
}) {
  const { colors, scheme } = useTheme();
  const auth = useAuth();

  return (
    <View style={{ gap: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <ApexMark />
          <Text style={[type.wordmark, { color: colors.label }]}>Apex Vault</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={auth.signedIn ? 'Open settings' : 'Sign in or open settings'}
          onPress={() =>
            auth.signedIn
              ? router.push('/settings')
              : void auth.requireSignIn('Sign in to sync My Vault and claim referral milestones.')
          }
          hitSlop={4}
          style={{
            width: 44,
            height: 44,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: scheme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.70)',
            }}>
            <Ionicons name="person-outline" size={18} color={colors.label} />
          </View>
        </Pressable>
      </View>
      <View style={{ gap: 4 }}>
        {eyebrow ? <Text style={[type.eyebrow, { color: colors.inkOnSky }]}>{eyebrow}</Text> : null}
        <Text style={[type.largeTitle, { color: colors.label }]}>{title}</Text>
      </View>
    </View>
  );
}
