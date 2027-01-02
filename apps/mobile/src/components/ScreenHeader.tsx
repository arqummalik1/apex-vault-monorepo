import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { ApexMark } from '@/components/illustrations';
import { hapticImpact } from '@/lib/haptics';
import { useTheme } from '@/theme/ThemeContext';
import { type } from '@/theme/tokens';

export function ScreenHeader({
  eyebrow,
  title,
  showConcierge = false,
}: {
  eyebrow?: string;
  title: string;
  showConcierge?: boolean;
}) {
  const { colors } = useTheme();

  return (
    <View style={{ gap: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <ApexMark />
          <Text style={[type.wordmark, { color: colors.label }]}>Founderloot</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {showConcierge ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open AI Concierge"
              onPress={() => {
                void hapticImpact('light');
                router.push('/concierge');
              }}
              style={({ pressed }) => ({
                width: 44,
                height: 44,
                borderRadius: 22,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: colors.primary,
                borderWidth: 1,
                borderColor: colors.hairlineOnPrimary,
                opacity: pressed ? 0.84 : 1,
                transform: [{ scale: pressed ? 0.96 : 1 }],
              })}>
              <Ionicons name="sparkles" size={20} color={colors.onPrimary} />
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open settings"
            onPress={() => router.push('/settings')}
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
                backgroundColor: colors.headerChip,
              }}>
              <Ionicons name="person-outline" size={18} color={colors.label} />
            </View>
          </Pressable>
        </View>
      </View>
      <View style={{ gap: 4 }}>
        {eyebrow ? <Text style={[type.eyebrow, { color: colors.inkOnSky }]}>{eyebrow}</Text> : null}
        <Text style={[type.largeTitle, { color: colors.label }]}>{title}</Text>
      </View>
    </View>
  );
}
