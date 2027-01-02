import { LinearGradient } from 'expo-linear-gradient';
import { type ReactNode, type RefObject } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SkyClouds } from '@/components/illustrations';
import { useTheme } from '@/theme/ThemeContext';
import { chrome, layout, spacing, tabBarReserved } from '@/theme/tokens';

export function Screen({
  children,
  scroll = true,
  tabbed = true,
  extraBottom = 0,
  gap = spacing.xxl,
  scrollRef,
}: {
  children: ReactNode;
  scroll?: boolean;
  tabbed?: boolean;
  extraBottom?: number;
  gap?: number;
  scrollRef?: RefObject<ScrollViewInstance | null>;
}) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const desktop = width >= layout.desktopBreakpoint;
  const paddingTop = Math.max(insets.top, desktop ? 24 : 8);
  const paddingBottom =
    (tabbed ? tabBarReserved(insets.bottom) + chrome.scrollClearance : Math.max(insets.bottom, 16) + 16) + extraBottom;
  const paddingHorizontal = desktop ? 32 : layout.inset;
  const maxWidth = layout.tabletMaxContent;

  const atmosphere = (
    <View pointerEvents="none" style={styles.sky}>
      <LinearGradient colors={[colors.bgSkyTop, colors.bgSky, colors.background]} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />
      <SkyClouds />
    </View>
  );

  const body = scroll ? (
    <ScrollView
      ref={scrollRef}
      style={styles.root}
      contentContainerStyle={{ paddingTop, paddingBottom, alignItems: 'center' }}
      keyboardShouldPersistTaps="handled">
      <View style={[styles.inner, { maxWidth, paddingHorizontal, gap }]}>{children}</View>
    </ScrollView>
  ) : (
    <View style={[styles.root, { paddingTop, alignItems: 'center' }]}>
      <View style={[styles.inner, styles.fill, { maxWidth, paddingHorizontal, paddingBottom, gap }]}>
        {children}
      </View>
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {atmosphere}
      {body}
      {tabbed ? (
        <LinearGradient pointerEvents="none" colors={['transparent', colors.background]} style={styles.fade} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  inner: {
    width: '100%',
    maxWidth: layout.tabletMaxContent,
    alignSelf: 'center',
    gap: spacing.xxl,
  },
  fill: {
    flex: 1,
  },
  sky: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 360,
  },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 120,
  },
});
