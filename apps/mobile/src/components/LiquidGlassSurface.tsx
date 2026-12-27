import { BlurView } from 'expo-blur';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { useEffect, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Platform,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/theme/ThemeContext';

function canUseNativeGlass() {
  if (Platform.OS !== 'ios') return false;
  try {
    return isLiquidGlassAvailable() && isGlassEffectAPIAvailable();
  } catch {
    return false;
  }
}

function layoutFromStyle(style: StyleProp<ViewStyle>): ViewStyle {
  const flat = StyleSheet.flatten(style) ?? {};
  return {
    flex: flat.flex,
    flexGrow: flat.flexGrow,
    flexShrink: flat.flexShrink,
    alignSelf: flat.alignSelf,
    width: flat.width,
    height: flat.height,
    minHeight: flat.minHeight,
    maxHeight: flat.maxHeight,
    minWidth: flat.minWidth,
    maxWidth: flat.maxWidth,
  };
}

export function LiquidGlassSurface({
  children,
  radius = 28,
  interactive = false,
  prominent = false,
  opaque = false,
  style,
}: {
  children?: ReactNode;
  radius?: number;
  interactive?: boolean;
  prominent?: boolean;
  opaque?: boolean;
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

  const blur = prominent ? 32 : 24;
  const saturate = prominent ? '180%' : '160%';
  const shadow = {
    shadowColor: colors.shadow,
    shadowOpacity: scheme === 'dark' ? (prominent ? 0.95 : 0.9) : 1,
    shadowRadius: prominent ? (scheme === 'dark' ? 22 : 28) : scheme === 'dark' ? 16 : 24,
    shadowOffset: { width: 0, height: prominent ? (scheme === 'dark' ? 10 : 12) : scheme === 'dark' ? 6 : 8 },
    elevation: prominent ? 14 : 8,
  };

  const clip = [
    styles.clip,
    {
      borderRadius: radius,
      borderColor: colors.glassHairline,
    },
    style,
  ];

  const overlays = (
    <>
      <View pointerEvents="none" style={[styles.rim, { borderRadius: radius, borderColor: colors.glassRim }]} />
      <View
        pointerEvents="none"
        style={[
          styles.sheen,
          {
            backgroundColor: scheme === 'dark' ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.72)',
          },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.depth,
          {
            backgroundColor: scheme === 'dark' ? 'rgba(255, 255, 255, 0.06)' : 'rgba(16, 24, 28, 0.05)',
          },
        ]}
      />
    </>
  );

  let content: ReactNode;
  if (reduceTransparency || opaque) {
    content = (
      <View style={[clip, { backgroundColor: opaque ? colors.surface : colors.glassFallback }]}>
        {overlays}
        {children}
      </View>
    );
  } else if (Platform.OS === 'web') {
    content = (
      <View
        style={[
          clip,
          {
            backgroundColor: colors.glassTint,
            backdropFilter: `blur(${blur}px) saturate(${saturate})`,
            WebkitBackdropFilter: `blur(${blur}px) saturate(${saturate})`,
          } as ViewStyle,
        ]}>
        {overlays}
        {children}
      </View>
    );
  } else if (canUseNativeGlass()) {
    content = (
      <GlassView
        glassEffectStyle={prominent ? 'regular' : 'clear'}
        colorScheme={scheme}
        isInteractive={interactive}
        style={[clip, { overflow: 'hidden' }]}>
        {overlays}
        {children}
      </GlassView>
    );
  } else {
    content = (
      <BlurView
        intensity={prominent ? 92 : 80}
        tint={scheme === 'dark' ? 'dark' : 'light'}
        style={[clip, { overflow: 'hidden', backgroundColor: colors.glassTint }]}>
        {overlays}
        {children}
      </BlurView>
    );
  }

  return (
    <View style={[styles.shell, { borderRadius: radius }, shadow, layoutFromStyle(style)]}>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    overflow: 'visible',
  },
  clip: {
    flexGrow: 1,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  rim: {
    ...StyleSheet.absoluteFill,
    borderWidth: StyleSheet.hairlineWidth,
    borderTopWidth: 1.5,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sheen: {
    position: 'absolute',
    top: 0,
    left: 10,
    right: 10,
    height: StyleSheet.hairlineWidth * 2,
    borderRadius: 1,
  },
  depth: {
    position: 'absolute',
    bottom: 0,
    left: 12,
    right: 12,
    height: StyleSheet.hairlineWidth,
  },
});
