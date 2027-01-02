import { Platform } from 'react-native';

export function getConfiguredWebOrigin(): string | null {
  const configured = process.env.EXPO_PUBLIC_WEB_ORIGIN?.trim().replace(/\/$/, '') ?? '';
  if (configured.startsWith('https://') || configured.startsWith('http://localhost') || configured.startsWith('http://127.0.0.1')) {
    return configured;
  }
  return null;
}

export function getWebOrigin(): string | null {
  const configured = getConfiguredWebOrigin();
  if (configured) return configured;
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return null;
}

export function inviteLink(code: string, origin = getWebOrigin()): string | null {
  if (!origin) return null;
  return `${origin}/i/${encodeURIComponent(code)}`;
}
