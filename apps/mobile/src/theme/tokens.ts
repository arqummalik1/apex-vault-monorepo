import { Platform } from 'react-native';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radii = {
  sm: 14,
  md: 20,
  lg: 24,
  xl: 28,
  sheet: 32,
  pill: 999,
} as const;

const fallbackSans = Platform.select({
  web: '"Plus Jakarta Sans", "Avenir Next", "Segoe UI", sans-serif',
  default: undefined,
});

function stack(family: string, fallback: string | undefined) {
  return fallback ? `${family}, ${fallback}` : family;
}

export const fonts = {
  display: stack('PlusJakartaSans_600SemiBold', fallbackSans),
  displayMedium: stack('PlusJakartaSans_500Medium', fallbackSans),
  displayBold: stack('PlusJakartaSans_600SemiBold', fallbackSans),
  sans: stack('PlusJakartaSans_400Regular', fallbackSans),
  sansMedium: stack('PlusJakartaSans_500Medium', fallbackSans),
  sansSemibold: stack('PlusJakartaSans_600SemiBold', fallbackSans),
  fallbackSans,
  fallbackSerif: fallbackSans,
} as const;

export const fontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

export const type = {
  heroValue: { fontFamily: fonts.sansSemibold, fontSize: 36, lineHeight: 40, letterSpacing: -0.72, fontVariant: ['tabular-nums'] as ('tabular-nums')[] },
  largeTitle: { fontFamily: fonts.sansSemibold, fontSize: 32, lineHeight: 38, letterSpacing: -0.64 },
  wordmark: { fontFamily: fonts.sansSemibold, fontSize: 15, lineHeight: 20, letterSpacing: 0 },
  detailTitle: { fontFamily: fonts.sansSemibold, fontSize: 28, lineHeight: 34, letterSpacing: -0.56 },
  valueFigure: { fontFamily: fonts.sansSemibold, fontSize: 36, lineHeight: 40, letterSpacing: -0.72, fontVariant: ['tabular-nums'] as ('tabular-nums')[] },
  sectionTitle: { fontFamily: fonts.sansSemibold, fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  headline: { fontFamily: fonts.sansSemibold, fontSize: 17, lineHeight: 22, letterSpacing: 0 },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, letterSpacing: 0 },
  callout: { fontFamily: fonts.sansMedium, fontSize: 15, lineHeight: 20, letterSpacing: 0 },
  button: { fontFamily: fonts.sansMedium, fontSize: 15, lineHeight: 20, letterSpacing: 0 },
  label: { fontFamily: fonts.sansMedium, fontSize: 13, lineHeight: 18, letterSpacing: 0 },
  caption: { fontFamily: fonts.sansMedium, fontSize: 12, lineHeight: 16, letterSpacing: 0.12 },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0,
  },
  value: {
    fontFamily: fonts.sansSemibold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0,
    fontVariant: ['tabular-nums'] as ('tabular-nums')[],
  },
  tabLabel: { fontFamily: fonts.sansMedium, fontSize: 11, lineHeight: 14, letterSpacing: 0.22 },
  micro: { fontFamily: fonts.sansMedium, fontSize: 11, lineHeight: 14, letterSpacing: 0.22 },
} as const;

export const layout = {
  maxContent: 1120,
  desktopBreakpoint: 900,
  tabletBreakpoint: 700,
  tabletMaxContent: 700,
  inset: 20,
} as const;

export const chrome = {
  tabBarHeight: 64,
  tabBarInset: 16,
  composerGap: 8,
  scrollClearance: 12,
} as const;

export function contentMaxWidth(viewportWidth: number) {
  if (viewportWidth >= layout.desktopBreakpoint) return layout.maxContent;
  if (viewportWidth >= layout.tabletBreakpoint) return layout.tabletMaxContent;
  return layout.maxContent;
}

export function tabBarReserved(bottomInset: number) {
  return chrome.tabBarHeight + Math.max(bottomInset, 10);
}
