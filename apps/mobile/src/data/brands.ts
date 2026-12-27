import { BRAND_MARKS } from '@/data/brandMarks';

export type BrandSpec = {
  mark?: string[];
  color?: string;
  monogram: string;
  tile: { light: string; dark: string };
  glyph: { light: string; dark: string };
};

const NEUTRAL_TILE = { light: '#E7EEEF', dark: '#243238' };
const NEUTRAL_GLYPH = { light: '#101418', dark: '#F3F6F7' };

function tinted(
  color: string,
  tile: { light: string; dark: string },
  glyph: { light: string; dark: string },
  mark: string[] | undefined,
  monogram: string,
): BrandSpec {
  return { mark, color, monogram, tile, glyph };
}

function neutral(monogram: string, mark?: string[]): BrandSpec {
  return { mark, monogram, tile: NEUTRAL_TILE, glyph: NEUTRAL_GLYPH };
}

export const BRANDS: Record<string, BrandSpec> = {
  Groq: neutral('G'),
  'Google Cloud': tinted(
    '#4285F4',
    { light: '#E8F0FE', dark: '#243149' },
    { light: '#4285F4', dark: '#4285F4' },
    BRAND_MARKS['Google Cloud'],
    'G',
  ),
  'Amazon Web Services': neutral('A'),
  Microsoft: neutral('M'),
  Cloudflare: tinted(
    '#F38020',
    { light: '#FEF0E4', dark: '#47301E' },
    { light: '#D6711C', dark: '#F38020' },
    BRAND_MARKS.Cloudflare,
    'C',
  ),
  Supabase: tinted(
    '#3FCF8E',
    { light: '#E8F9F1', dark: '#234034' },
    { light: '#309D6C', dark: '#3FCF8E' },
    BRAND_MARKS.Supabase,
    'S',
  ),
  Vercel: neutral('V', BRAND_MARKS.Vercel),
  MongoDB: tinted(
    '#47A248',
    { light: '#E9F4E9', dark: '#253726' },
    { light: '#449C45', dark: '#47A248' },
    BRAND_MARKS.MongoDB,
    'M',
  ),
  PostHog: neutral('P', BRAND_MARKS.PostHog),
  Notion: neutral('N', BRAND_MARKS.Notion),
  Linear: tinted(
    '#5E6AD2',
    { light: '#ECEDFA', dark: '#292C42' },
    { light: '#5E6AD2', dark: '#616DD3' },
    BRAND_MARKS.Linear,
    'L',
  ),
  Sentry: tinted(
    '#362D59',
    { light: '#E7E6EB', dark: '#211F2A' },
    { light: '#362D59', dark: '#6E6887' },
    BRAND_MARKS.Sentry,
    'S',
  ),
  ElevenLabs: neutral('E', BRAND_MARKS.ElevenLabs),
  Stripe: tinted(
    '#635BFF',
    { light: '#ECEBFF', dark: '#2A294B' },
    { light: '#635BFF', dark: '#665EFF' },
    BRAND_MARKS.Stripe,
    'S',
  ),
  Retool: neutral('R', BRAND_MARKS.Retool),
  Figma: tinted(
    '#F24E1E',
    { light: '#FDEAE4', dark: '#47261E' },
    { light: '#F24E1E', dark: '#F24E1E' },
    BRAND_MARKS.Figma,
    'F',
  ),
  Mixpanel: tinted(
    '#7856FF',
    { light: '#EFEBFF', dark: '#2E284B' },
    { light: '#7856FF', dark: '#7856FF' },
    BRAND_MARKS.Mixpanel,
    'M',
  ),
  Resend: neutral('R', BRAND_MARKS.Resend),
  'Hugging Face': tinted(
    '#FFD21E',
    { light: '#FFFAE4', dark: '#49401E' },
    { light: '#A88B14', dark: '#FFD21E' },
    BRAND_MARKS['Hugging Face'],
    'H',
  ),
  OpenRouter: tinted(
    '#94A3B8',
    { light: '#F2F4F6', dark: '#34373D' },
    { light: '#7F8C9E', dark: '#94A3B8' },
    BRAND_MARKS.OpenRouter,
    'O',
  ),
  'Together AI': neutral('T'),
  Algolia: tinted(
    '#003DFF',
    { light: '#E0E8FF', dark: '#16234B' },
    { light: '#003DFF', dark: '#2E60FF' },
    BRAND_MARKS.Algolia,
    'A',
  ),
  GitHub: neutral('G', BRAND_MARKS.GitHub),
  Datadog: tinted(
    '#632CA6',
    { light: '#ECE6F4', dark: '#2A1F39' },
    { light: '#632CA6', dark: '#855ABA' },
    BRAND_MARKS.Datadog,
    'D',
  ),
  Auth0: tinted(
    '#EB5424',
    { light: '#FDEAE5', dark: '#45271F' },
    { light: '#EB5424', dark: '#EB5424' },
    BRAND_MARKS.Auth0,
    'A',
  ),
};

function monogramFrom(provider: string): string {
  const parts = provider.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2);
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.slice(0, 2);
}

export function brandFor(provider: string): BrandSpec {
  return BRANDS[provider] ?? neutral(monogramFrom(provider));
}

export function isKnownBrand(provider: string): boolean {
  return Object.prototype.hasOwnProperty.call(BRANDS, provider);
}

export function monogramFor(label: string): string {
  return monogramFrom(label);
}
