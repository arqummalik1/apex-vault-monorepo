import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

import { useTheme } from '@/theme/ThemeContext';

export function SkyClouds() {
  const { colors } = useTheme();
  return (
    <Svg width="100%" height={180} viewBox="0 0 390 180" preserveAspectRatio="xMidYMin slice">
      <Ellipse cx="70" cy="58" rx="78" ry="28" fill={colors.cloud} />
      <Ellipse cx="128" cy="50" rx="54" ry="24" fill={colors.cloud} />
      <Ellipse cx="300" cy="42" rx="90" ry="30" fill={colors.cloud} />
      <Ellipse cx="250" cy="54" rx="48" ry="20" fill={colors.cloud} />
      <Ellipse cx="190" cy="96" rx="70" ry="22" fill={colors.cloud} />
    </Svg>
  );
}

export function VaultEmptyArt({ width = 160, height = 120 }: { width?: number; height?: number }) {
  const { colors } = useTheme();
  return (
    <Svg width={width} height={height} viewBox="0 0 160 120">
      <Ellipse cx="80" cy="104" rx="52" ry="8" fill={colors.skySoft} />
      <Rect x="28" y="48" width="104" height="48" rx="14" fill={colors.skySoft} stroke={colors.label} strokeWidth={1.7} />
      <Path d="M40 48 V38 a12 12 0 0 1 12 -12 h56 a12 12 0 0 1 12 12 v10" fill={colors.accentSoft} stroke={colors.label} strokeWidth={1.7} />
      <Rect x="46" y="28" width="28" height="28" rx="8" fill={colors.surface} stroke={colors.label} strokeWidth={1.7} />
      <Rect x="86" y="22" width="28" height="28" rx="8" fill={colors.accentSoft} stroke={colors.label} strokeWidth={1.7} />
      <Path d="M108 78 a22 22 0 0 1 -40 8" fill="none" stroke={colors.accent} strokeWidth={3} strokeLinecap="round" />
    </Svg>
  );
}

export function InviteArt() {
  const { colors } = useTheme();
  return (
    <Svg width={200} height={140} viewBox="0 0 200 140">
      <Ellipse cx="100" cy="124" rx="64" ry="8" fill={colors.skySoft} />
      <Rect x="28" y="28" width="58" height="84" rx="14" fill={colors.surface} stroke={colors.label} strokeWidth={1.7} />
      <Rect x="114" y="20" width="58" height="84" rx="14" fill={colors.skySoft} stroke={colors.label} strokeWidth={1.7} />
      <Path d="M78 62 C 96 40, 112 40, 128 58" fill="none" stroke={colors.accent} strokeWidth={2} strokeLinecap="round" />
      <Circle cx="86" cy="52" r="5" fill={colors.accent} />
      <Circle cx="104" cy="44" r="5" fill={colors.chartMuted} />
      <Circle cx="122" cy="52" r="5" fill={colors.surface} stroke={colors.label} strokeWidth={1.2} />
    </Svg>
  );
}

export function ConciergeWelcomeArt() {
  const { colors } = useTheme();
  return (
    <Svg width={160} height={120} viewBox="0 0 160 120">
      <Rect x="12" y="30" width="78" height="60" rx="16" fill={colors.surface} stroke={colors.label} strokeWidth={1.7} />
      <Path d="M28 50 h46 M28 64 h32" stroke={colors.chartMuted} strokeWidth={2} strokeLinecap="round" />
      <Circle cx="124" cy="42" r="18" fill="none" stroke={colors.chartTrack} strokeWidth={7} />
      <Path d="M124 24 a18 18 0 0 1 15 25" fill="none" stroke={colors.accent} strokeWidth={7} strokeLinecap="round" />
      <Rect x="108" y="76" width="32" height="32" rx="10" fill={colors.accentSoft} stroke={colors.label} strokeWidth={1.7} />
    </Svg>
  );
}

export function FeedEmptyArt() {
  const { colors } = useTheme();
  return (
    <Svg width={160} height={120} viewBox="0 0 160 120">
      <Rect x="28" y="28" width="88" height="56" rx="14" fill={colors.skySoft} stroke={colors.label} strokeWidth={1.7} />
      <Rect x="48" y="44" width="88" height="56" rx="14" fill={colors.surface} stroke={colors.label} strokeWidth={1.7} />
      <Rect x="60" y="78" width="64" height="8" rx="4" fill={colors.chartTrack} />
      <Rect x="60" y="78" width="40" height="8" rx="4" fill={colors.success} />
    </Svg>
  );
}

export function ApexMark({ size = 22, color }: { size?: number; color?: string }) {
  const { colors } = useTheme();
  const ink = color ?? colors.label;
  const height = size;
  const width = Math.round(size * (652 / 324));
  return (
    <Svg width={width} height={height} viewBox="186 350 652 324">
      <Path
        d="M 186 512 A 162 162 0 1 0 510 512 A 162 162 0 1 0 186 512 Z M 256 512 A 92 92 0 1 1 440 512 A 92 92 0 1 1 256 512 Z"
        fill={ink}
        fillRule="evenodd"
      />
      <Path
        d="M 514 512 A 162 162 0 1 0 838 512 A 162 162 0 1 0 514 512 Z M 584 512 A 92 92 0 1 1 768 512 A 92 92 0 1 1 584 512 Z"
        fill={ink}
        fillRule="evenodd"
      />
      <Path d="M 332 482 A 52 52 0 1 0 436 482 A 52 52 0 1 0 332 482 Z" fill={ink} />
      <Path d="M 660 482 A 52 52 0 1 0 764 482 A 52 52 0 1 0 660 482 Z" fill={ink} />
    </Svg>
  );
}
