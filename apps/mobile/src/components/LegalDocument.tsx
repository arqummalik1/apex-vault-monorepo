import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';

import { Screen } from '@/components/Screen';
import { useThemedStyles } from '@/theme/useThemedStyles';
import type { Palette } from '@/theme/palettes';
import { type } from '@/theme/tokens';

function makeStyles(colors: Palette) {
  return {
    backBtn: {
      minHeight: 44,
      justifyContent: 'center' as const,
      alignSelf: 'flex-start' as const,
    },
    back: {
      ...type.body,
      color: colors.label,
    },
    kicker: {
      ...type.label,
      color: colors.secondaryLabel,
    },
    title: {
      ...type.detailTitle,
      color: colors.label,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      gap: 8,
    },
    section: {
      ...type.headline,
      color: colors.label,
    },
    body: {
      ...type.callout,
      color: colors.label,
    },
  };
}

export function LegalDocument({
  kicker,
  title,
  sections,
}: {
  kicker: string;
  title: string;
  sections: { title: string; body: string }[];
}) {
  const styles = useThemedStyles(makeStyles);
  return (
    <Screen tabbed={false}>
      <Pressable onPress={() => router.back()} style={styles.backBtn}>
        <Text style={styles.back}>Back</Text>
      </Pressable>
      <Text style={styles.kicker}>{kicker}</Text>
      <Text style={styles.title}>{title}</Text>
      {sections.map((section) => (
        <View key={section.title} style={styles.card}>
          <Text style={styles.section}>{section.title}</Text>
          <Text style={styles.body}>{section.body}</Text>
        </View>
      ))}
    </Screen>
  );
}
