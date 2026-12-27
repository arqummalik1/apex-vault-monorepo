import * as AppleAuthentication from 'expo-apple-authentication';
import * as AuthSession from 'expo-auth-session';
import * as Crypto from 'expo-crypto';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

import { readJson, writeJson } from '@/lib/storage';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';

WebBrowser.maybeCompleteAuthSession();

const AUTH_KEY = 'apex-vault.auth.v1';

export type AuthProviderName = 'google' | 'apple';

export type AuthSessionState =
  | { kind: 'guest' }
  | { kind: 'demo'; provider: AuthProviderName; email: string; name: string }
  | { kind: 'supabase'; email: string; userId: string };

export function authRedirectUri(): string {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return `${window.location.origin}/auth/callback`;
  }
  return AuthSession.makeRedirectUri({ scheme: 'apexvault', path: 'auth/callback' });
}

export async function loadAuthSession(): Promise<AuthSessionState> {
  const supabase = getSupabase();
  if (supabase) {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      return {
        kind: 'supabase',
        email: data.user.email ?? 'Signed-in founder',
        userId: data.user.id,
      };
    }
  }
  return readJson<AuthSessionState>(AUTH_KEY, { kind: 'guest' });
}

export async function saveDemoSession(provider: AuthProviderName): Promise<AuthSessionState> {
  const session: AuthSessionState = {
    kind: 'demo',
    provider,
    email: `${provider}.founder@apexvault.demo`,
    name: provider === 'apple' ? 'Apple Founder' : 'Google Founder',
  };
  await writeJson(AUTH_KEY, session);
  return session;
}

export async function clearAuthSession(): Promise<void> {
  const supabase = getSupabase();
  if (supabase) await supabase.auth.signOut();
  await writeJson(AUTH_KEY, { kind: 'guest' });
}

async function createSessionFromUrl(url: string): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;
  const parsed = new URL(url);
  const hash = new URLSearchParams(parsed.hash.replace(/^#/, ''));
  const query = parsed.searchParams;
  const code = query.get('code') ?? hash.get('code');
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    return !error;
  }
  const access_token = hash.get('access_token') ?? query.get('access_token');
  const refresh_token = hash.get('refresh_token') ?? query.get('refresh_token');
  if (!access_token || !refresh_token) return false;
  const { error } = await supabase.auth.setSession({ access_token, refresh_token });
  return !error;
}

export async function completeAuthCallback(url: string): Promise<boolean> {
  if (await createSessionFromUrl(url)) return true;
  const session = await loadAuthSession();
  return session.kind === 'supabase';
}

async function signInWithOAuth(provider: AuthProviderName): Promise<AuthSessionState> {
  const supabase = getSupabase();
  if (!supabase) return saveDemoSession(provider);

  const redirectTo = authRedirectUri();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo,
      skipBrowserRedirect: Platform.OS !== 'web',
    },
  });
  if (error) throw error;

  if (Platform.OS === 'web') {
    return loadAuthSession();
  }

  if (!data.url) throw new Error('Missing OAuth URL');
  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success') throw new Error('Sign-in was cancelled.');
  const ok = await createSessionFromUrl(result.url);
  if (!ok) throw new Error('Could not finish the sign-in callback.');
  return loadAuthSession();
}

export async function signInWithGoogle(): Promise<AuthSessionState> {
  if (!isSupabaseConfigured) return saveDemoSession('google');
  return signInWithOAuth('google');
}

export async function signInWithApple(): Promise<AuthSessionState> {
  if (!isSupabaseConfigured) return saveDemoSession('apple');

  if (Platform.OS === 'ios') {
    const available = await AppleAuthentication.isAvailableAsync();
    if (available) {
      const rawNonce = Crypto.randomUUID();
      const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
        nonce: hashedNonce,
      });
      if (!credential.identityToken) throw new Error('Apple did not return an identity token.');
      const supabase = getSupabase();
      if (!supabase) return saveDemoSession('apple');
      const { error } = await supabase.auth.signInWithIdToken({
        provider: 'apple',
        token: credential.identityToken,
        nonce: rawNonce,
      });
      if (error) throw error;
      return loadAuthSession();
    }
  }

  return signInWithOAuth('apple');
}

export function sessionLabel(session: AuthSessionState): string {
  if (session.kind === 'guest') return 'Guest';
  if (session.kind === 'demo') return session.name;
  return session.email;
}

export function isSignedIn(session: AuthSessionState): boolean {
  return session.kind !== 'guest';
}
