import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text } from 'react-native';

import { Screen } from '@/components/Screen';
import { completeAuthCallback } from '@/lib/auth';
import { useTheme } from '@/theme/ThemeContext';
import { type } from '@/theme/tokens';

export default function AuthCallbackScreen() {
  const [status, setStatus] = useState('Finishing sign-in…');
  const { colors } = useTheme();

  useEffect(() => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    void completeAuthCallback(url).then((ok) => {
      setStatus(ok ? 'Signed in. Returning to the vault…' : 'Sign-in callback received.');
      router.replace('/vault');
    });
  }, []);

  return (
    <Screen tabbed={false}>
      <Text style={[type.detailTitle, { color: colors.label }]}>Founderloot</Text>
      <Text style={[type.callout, { color: colors.secondaryLabel }]}>{status}</Text>
    </Screen>
  );
}
