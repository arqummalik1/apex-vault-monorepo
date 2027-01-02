export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedScheme = 'light' | 'dark';

export type Palette = {
  background: string;
  bgSky: string;
  bgSkyTop: string;
  surface: string;
  surfaceNested: string;
  surfaceRaised: string;
  label: string;
  secondaryLabel: string;
  tertiaryLabel: string;
  inkMuted: string;
  inkOnSky: string;
  separator: string;
  placeholder: string;
  accent: string;
  accentText: string;
  accentFill: string;
  onAccentFill: string;
  accentSoft: string;
  onAccent: string;
  primary: string;
  onPrimary: string;
  success: string;
  successSoft: string;
  danger: string;
  dangerSoft: string;
  warning: string;
  skySoft: string;
  lilacSoft: string;
  peachSoft: string;
  chartTrack: string;
  chartInk: string;
  chartMuted: string;
  glassTint: string;
  glassFallback: string;
  glassRim: string;
  glassHairline: string;
  lensFill: string;
  shadow: string;
  userBubble: string;
  assistantBubble: string;
  valuePillBg: string;
  valuePillText: string;
  brandTileNeutral: string;
  brandGlyphNeutral: string;
  brandRing: string;
  savedTint: string;
  savedGlyph: string;
  cloud: string;
  grabber: string;
  scrim: string;
  headerChip: string;
  hairlineOnPrimary: string;
};

export const palettes: Record<ResolvedScheme, Palette> = {
  light: {
    background: '#F3F7F8',
    bgSky: '#D7E8EE',
    bgSkyTop: '#E7F2F5',
    surface: '#FFFFFF',
    surfaceNested: '#F7FBFC',
    surfaceRaised: '#F7FBFC',
    label: '#101418',
    secondaryLabel: '#4E5D66',
    tertiaryLabel: '#5C6B73',
    inkMuted: '#5C6B73',
    inkOnSky: '#3E515A',
    separator: 'rgba(16, 24, 28, 0.08)',
    placeholder: '#5C6B73',
    accent: '#0C7A62',
    accentText: '#0B6B56',
    accentFill: '#101418',
    onAccentFill: '#FFFFFF',
    accentSoft: '#DDF5EC',
    onAccent: '#FFFFFF',
    primary: '#101418',
    onPrimary: '#FFFFFF',
    success: '#176B3A',
    successSoft: '#E5F6EC',
    danger: '#B42318',
    dangerSoft: '#FDECEA',
    warning: '#9A3412',
    skySoft: '#DCEEF4',
    lilacSoft: '#EEEAF6',
    peachSoft: '#F8EEE8',
    chartTrack: '#E1EAED',
    chartInk: '#1A2226',
    chartMuted: '#B7C6CC',
    glassTint: 'rgba(255, 255, 255, 0.62)',
    glassFallback: 'rgba(255, 255, 255, 0.94)',
    glassRim: 'rgba(255, 255, 255, 0.78)',
    glassHairline: 'rgba(16, 24, 28, 0.08)',
    lensFill: 'rgba(255, 255, 255, 0.88)',
    shadow: 'rgba(16, 36, 44, 0.10)',
    userBubble: '#101418',
    assistantBubble: '#FFFFFF',
    valuePillBg: '#DDF5EC',
    valuePillText: '#0B6B56',
    brandTileNeutral: '#E7EEEF',
    brandGlyphNeutral: '#101418',
    brandRing: 'rgba(16, 24, 28, 0.10)',
    savedTint: '#DDF5EC',
    savedGlyph: '#0C7A62',
    cloud: 'rgba(255, 255, 255, 0.35)',
    grabber: '#D5DEE2',
    scrim: 'rgba(16, 24, 28, 0.36)',
    headerChip: 'rgba(255, 255, 255, 0.70)',
    hairlineOnPrimary: 'rgba(255, 255, 255, 0.18)',
  },
  dark: {
    background: '#10161A',
    bgSky: '#15242C',
    bgSkyTop: '#1A2C34',
    surface: '#182126',
    surfaceNested: '#1F2B31',
    surfaceRaised: '#1F2B31',
    label: '#F3F6F7',
    secondaryLabel: '#A9BCC4',
    tertiaryLabel: '#8AA0A8',
    inkMuted: '#8AA0A8',
    inkOnSky: '#A9BCC4',
    separator: 'rgba(255, 255, 255, 0.08)',
    placeholder: '#8AA0A8',
    accent: '#3DDCB0',
    accentText: '#5EE0BE',
    accentFill: '#F4F7F8',
    onAccentFill: '#10161A',
    accentSoft: '#16352E',
    onAccent: '#06241C',
    primary: '#F4F7F8',
    onPrimary: '#10161A',
    success: '#6EE7A8',
    successSoft: '#16352E',
    danger: '#FF8A80',
    dangerSoft: '#3A2424',
    warning: '#E07A5F',
    skySoft: '#1A3038',
    lilacSoft: '#262433',
    peachSoft: '#322824',
    chartTrack: '#3A4C54',
    chartInk: '#F3F6F7',
    chartMuted: '#6A8088',
    glassTint: 'rgba(24, 33, 38, 0.62)',
    glassFallback: 'rgba(24, 33, 38, 0.94)',
    glassRim: 'rgba(255, 255, 255, 0.14)',
    glassHairline: 'rgba(255, 255, 255, 0.08)',
    lensFill: 'rgba(255, 255, 255, 0.12)',
    shadow: 'rgba(0, 0, 0, 0.35)',
    userBubble: '#314850',
    assistantBubble: '#182126',
    valuePillBg: '#16352E',
    valuePillText: '#5EE0BE',
    brandTileNeutral: '#243238',
    brandGlyphNeutral: '#F3F6F7',
    brandRing: 'rgba(255, 255, 255, 0.12)',
    savedTint: '#16352E',
    savedGlyph: '#3DDCB0',
    cloud: 'rgba(255, 255, 255, 0.08)',
    grabber: '#2A383E',
    scrim: 'rgba(0, 0, 0, 0.48)',
    headerChip: 'rgba(255, 255, 255, 0.08)',
    hairlineOnPrimary: 'rgba(16, 22, 26, 0.12)',
  },
};

export const membership = {
  fill: '#142026',
  raised: '#1C2A30',
  text: '#F3F6F7',
  textMuted: '#A9BCC4',
  line: 'rgba(255, 255, 255, 0.08)',
  rim: 'rgba(61, 220, 176, 0.10)',
  badgeTile: '#1C2A30',
  badgeRing: 'rgba(255, 255, 255, 0.12)',
  pill: 'rgba(255, 255, 255, 0.10)',
  grid: 'rgba(255, 255, 255, 0.045)',
} as const;
