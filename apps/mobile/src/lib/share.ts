import * as Clipboard from 'expo-clipboard';
import { Platform, Share } from 'react-native';

import { getWebOrigin } from '@/lib/webOrigin';

export function feedPostShareLinks(postId: string): { native: string; web: string | null; query: string | null } {
  const id = encodeURIComponent(postId);
  const origin = getWebOrigin();
  return {
    native: `apexvault://feed/${id}`,
    web: origin ? `${origin}/feed/${id}` : null,
    query: origin ? `${origin}/feed?post=${id}` : null,
  };
}

export function feedPostShareMessage(postId: string, headline: string): { title: string; message: string; url: string } {
  const links = feedPostShareLinks(postId);
  const web = links.web ?? links.native;
  const url = Platform.OS === 'web' ? web : links.native;
  return {
    title: 'Founderloot Feed',
    message: links.web ? `${headline}\n${links.web}\n${links.native}` : `${headline}\n${links.native}`,
    url,
  };
}

export async function shareOrCopy(options: {
  title: string;
  message: string;
  url?: string;
}): Promise<'shared' | 'copied'> {
  const payload = options.url ? `${options.message}` : options.message;

  if (Platform.OS === 'web' && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: options.title, text: options.message, url: options.url });
      return 'shared';
    } catch (error) {
      const name = error instanceof Error ? error.name : '';
      if (name === 'AbortError') return 'shared';
    }
  }

  if (Platform.OS !== 'web') {
    try {
      const result = await Share.share({ message: payload, title: options.title });
      if (result.action !== Share.dismissedAction) return 'shared';
    } catch {
      // Fall through to clipboard when the OS share sheet is unavailable.
    }
  }

  await Clipboard.setStringAsync(options.url ? `${options.message}` : options.message);
  return 'copied';
}
