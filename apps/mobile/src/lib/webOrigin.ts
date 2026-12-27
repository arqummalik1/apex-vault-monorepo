import { Platform } from 'react-native';

export function getWebOrigin(): string | null {
  const configured = process.env.EXPO_PUBLIC_WEB_ORIGIN?.trim().replace(/\/$/, '') ?? '';
  if (configured.startsWith('https://') || configured.startsWith('http://localhost') || configured.startsWith('http://127.0.0.1')) {
    return configured;
  }
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return null;
}

export function inviteLink(code: string): string | null {
  const origin = getWebOrigin();
  if (!origin) return null;
  return `${origin}/i/${encodeURIComponent(code)}`;
}
