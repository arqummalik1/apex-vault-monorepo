import { BlurView } from 'expo-blur';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeContext';

function canUseNativeGlass() {
  if (Platform.OS !== 'ios') return false;
  try {
    return isLiquidGlassAvailable() && isGlassEffectAPIAvailable();
  } catch {
    return false;
  }
}

export function LiquidGlassSurface({
  children,
  radius = 28,
  interactive = false,
  style,
}: {
  children?: ReactNode;
  radius?: number;
  interactive?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { scheme, colors } = useTheme();
  const [reduceTransparency, setReduceTransparency] = useState(false);

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceTransparencyEnabled?.().then((value) => {
      if (mounted) setReduceTransparency(Boolean(value));
    });
    const subscription = AccessibilityInfo.addEventListener?.('reduceTransparencyChanged', setReduceTransparency);
    return () => {
      mounted = false;
      subscription?.remove?.();
    };
  }, []);

  const shell = [
    styles.shell,
    {
      borderRadius: radius,
      borderColor: colors.glassHairline,
      shadowColor: colors.shadow,
      shadowOpacity: scheme === 'dark' ? 0.9 : 1,
      shadowRadius: scheme === 'dark' ? 16 : 24,
      shadowOffset: { width: 0, height: scheme === 'dark' ? 6 : 8 },
    },
    style,
  ];

  if (reduceTransparency) {
    return <View style={[shell, { backgroundColor: colors.glassFallback }]}>{children}</View>;
  }

  if (Platform.OS === 'web') {
    return (
      <View
        style={[
          shell,
          {
            backgroundColor: colors.glassTint,
            backdropFilter: 'blur(24px) saturate(180%)',
            WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          } as ViewStyle,
        ]}>
        <View pointerEvents="none" style={[styles.rim, { borderRadius: radius, borderColor: colors.glassRim }]} />
        {children}
      </View>
    );
  }

  if (canUseNativeGlass()) {
    return (
      <GlassView
        glassEffectStyle="regular"
        colorScheme={scheme}
        isInteractive={interactive}
        style={[shell, { overflow: 'hidden' }]}>
        {children}
      </GlassView>
    );
  }

  return (
    <BlurView intensity={80} tint={scheme === 'dark' ? 'dark' : 'light'} style={[shell, { overflow: 'hidden', backgroundColor: colors.glassTint }]}>
      <View pointerEvents="none" style={[styles.rim, { borderRadius: radius, borderColor: colors.glassRim }]} />
      {children}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  shell: {
    borderWidth: StyleSheet.hairlineWidth,
    shadowOpacity: 1,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
    overflow: 'hidden',
  },
  rim: {
    ...StyleSheet.absoluteFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderTopWidth: 1,
  },
});
