import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Text } from 'react-native';

import { Screen } from '@/components/Screen';
import { EXAMPLE_REFERRALS } from '@/data/referrals';
import { useTheme } from '@/theme/ThemeContext';
import { type } from '@/theme/tokens';

export function generateStaticParams(): Record<string, string>[] {
  return EXAMPLE_REFERRALS.map((post) => ({ id: post.id }));
}

export default function FeedPostLinkScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();

  useEffect(() => {
    if (typeof id !== 'string' || !id) {
      router.replace('/feed');
      return;
    }
    router.replace({ pathname: '/feed', params: { post: id } });
  }, [id]);

  return (
    <Screen tabbed={false}>
      <Text style={[type.detailTitle, { color: colors.label }]}>Opening post</Text>
      <Text style={[type.callout, { color: colors.secondaryLabel }]}>Taking you to this Feed post in Founderloot</Text>
    </Screen>
  );
}
