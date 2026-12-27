import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';

import { BrandIcon } from '@/components/BrandIcon';
import { isKnownBrand, monogramFor } from '@/data/brands';
import { useTheme } from '@/theme/ThemeContext';
import { fonts } from '@/theme/tokens';

function hostnameFrom(url: string | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

function previewSources(url: string | null): string[] {
  const host = hostnameFrom(url);
  if (!host) return [];
  return [
    `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`,
    `https://icons.duckduckgo.com/ip3/${encodeURIComponent(host)}.ico`,
  ];
}

export function FeedPreviewTile({
  platform,
  url,
  size = 56,
}: {
  platform: string;
  url: string | null;
  size?: number;
}) {
  const { colors } = useTheme();
  const sources = useMemo(() => previewSources(url), [url]);
  const [sourceIndex, setSourceIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const known = isKnownBrand(platform);
  const showRemote = !known && sources.length > 0 && !failed;
  const monogram = monogramFor(platform);

  if (known) return <BrandIcon provider={platform} size="feed" />;

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={{
        width: size,
        height: size,
        borderRadius: 16,
        borderCurve: 'continuous',
        backgroundColor: colors.brandTileNeutral,
        borderWidth: 1,
        borderColor: colors.glassHairline,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}>
      {showRemote ? (
        <Image
          source={{ uri: sources[sourceIndex] }}
          style={{ width: size - 16, height: size - 16, borderRadius: 8 }}
          contentFit="contain"
          onError={() => {
            if (sourceIndex + 1 < sources.length) setSourceIndex((current) => current + 1);
            else setFailed(true);
          }}
        />
      ) : (
        <Text
          style={{
            color: colors.brandGlyphNeutral,
            fontFamily: fonts.sansSemibold,
            fontSize: 16,
            lineHeight: 18,
          }}>
          {monogram}
        </Text>
      )}
    </View>
  );
}
