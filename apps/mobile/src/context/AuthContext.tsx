import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { SignInSheet } from '@/components/SignInSheet';
import {
  clearAuthSession,
  isSignedIn,
  loadAuthSession,
  signInWithApple,
  signInWithGoogle,
  type AuthProviderName,
  type AuthSessionState,
} from '@/lib/auth';
import { getSupabase } from '@/lib/supabase';

type AuthState = {
  session: AuthSessionState;
  signedIn: boolean;
  ready: boolean;
  requireSignIn: (reason: string) => Promise<boolean>;
  signIn: (provider: AuthProviderName) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSessionState>({ kind: 'guest' });
  const [ready, setReady] = useState(false);
  const [sheetReason, setSheetReason] = useState<string | null>(null);
  const [pending, setPending] = useState<((ok: boolean) => void) | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    void loadAuthSession().then((next) => {
      if (!cancelled) {
        setSession(next);
        setReady(true);
      }
    });
    const supabase = getSupabase();
    const sub = supabase?.auth.onAuthStateChange(() => {
      void loadAuthSession().then((next) => {
        if (!cancelled) setSession(next);
      });
    });
    return () => {
      cancelled = true;
      sub?.data.subscription.unsubscribe();
    };
  }, []);

  const closeSheet = useCallback((ok: boolean) => {
    setSheetReason(null);
    setError('');
    pending?.(ok);
    setPending(null);
  }, [pending]);

  const signIn = useCallback(async (provider: AuthProviderName) => {
    setBusy(true);
    setError('');
    try {
      const next = provider === 'apple' ? await signInWithApple() : await signInWithGoogle();
      setSession(next);
      closeSheet(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  }, [closeSheet]);

  const value = useMemo<AuthState>(
    () => ({
      session,
      signedIn: isSignedIn(session),
      ready,
      requireSignIn: (reason) => {
        if (isSignedIn(session)) return Promise.resolve(true);
        setSheetReason(reason);
        return new Promise<boolean>((resolve) => setPending(() => resolve));
      },
      signIn,
      signOut: async () => {
        await clearAuthSession();
        setSession({ kind: 'guest' });
      },
    }),
    [ready, session, signIn],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      <SignInSheet
        visible={Boolean(sheetReason)}
        reason={sheetReason ?? ''}
        busy={busy}
        error={error}
        onApple={() => void signIn('apple')}
        onGoogle={() => void signIn('google')}
        onGuest={() => closeSheet(false)}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider');
  return value;
}
