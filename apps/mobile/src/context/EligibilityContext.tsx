import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { useAuth } from '@/context/AuthContext';
import {
  emptyEligibilityProfile,
  loadClaimChecks,
  loadEligibilityProfile,
  profileIsComplete,
  saveClaimChecks,
  saveEligibilityProfile,
  syncEligibilityProfile,
} from '@/lib/eligibility';
import type { EligibilityProfile } from '@/types/eligibility';

type EligibilityState = {
  profile: EligibilityProfile;
  ready: boolean;
  sheetOpen: boolean;
  openSheet: () => void;
  closeSheet: () => void;
  saveProfile: (profile: EligibilityProfile) => Promise<void>;
  checks: Record<string, Record<number, boolean>>;
  toggleCheck: (perkId: string, index: number) => Promise<void>;
};

const EligibilityContext = createContext<EligibilityState | null>(null);

export function EligibilityProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const [profile, setProfile] = useState<EligibilityProfile>(emptyEligibilityProfile);
  const [ready, setReady] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [checks, setChecks] = useState<Record<string, Record<number, boolean>>>({});

  useEffect(() => {
    void (async () => {
      setProfile(await loadEligibilityProfile());
      setChecks(await loadClaimChecks());
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (!ready || !auth.signedIn || !profile.completed) return;
    void syncEligibilityProfile(profile);
  }, [auth.signedIn, profile, ready]);

  const saveProfile = useCallback(async (next: EligibilityProfile) => {
    const completed = { ...next, completed: profileIsComplete(next) };
    setProfile(completed);
    await saveEligibilityProfile(completed);
    await syncEligibilityProfile(completed);
  }, []);

  const value = useMemo<EligibilityState>(
    () => ({
      profile,
      ready,
      sheetOpen,
      openSheet: () => setSheetOpen(true),
      closeSheet: () => setSheetOpen(false),
      saveProfile,
      checks,
      toggleCheck: async (perkId, index) => {
        const current = checks[perkId] ?? {};
        const next = { ...checks, [perkId]: { ...current, [index]: !current[index] } };
        setChecks(next);
        await saveClaimChecks(next);
      },
    }),
    [checks, profile, ready, saveProfile, sheetOpen],
  );

  return <EligibilityContext.Provider value={value}>{children}</EligibilityContext.Provider>;
}

export function useEligibility() {
  const value = useContext(EligibilityContext);
  if (!value) throw new Error('useEligibility must be used within EligibilityProvider');
  return value;
}
