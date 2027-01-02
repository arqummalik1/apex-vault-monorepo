import { router } from 'expo-router';
import { Text } from 'react-native';

import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { useTheme } from '@/theme/ThemeContext';
import { type } from '@/theme/tokens';

export default function NotFoundScreen() {
  const { colors } = useTheme();
  return (
    <Screen tabbed={false}>
      <Text style={[type.detailTitle, { color: colors.label }]}>This page isn’t available</Text>
      <Text style={[type.callout, { color: colors.secondaryLabel }]}>
        The link may be outdated, or the page may have moved. Return to Discover to keep browsing perks.
      </Text>
      <PrimaryButton label="Back to Discover" onPress={() => router.replace('/')} />
    </Screen>
  );
}
