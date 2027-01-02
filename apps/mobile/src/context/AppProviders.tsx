import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { DEMO_SCRAPE_RUN } from '@/data/radar';
import { PERKS } from '@/data/perks';
import { loadCatalog } from '@/lib/catalog';
import { uid } from '@/lib/format';
import { readJson, writeJson } from '@/lib/storage';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';
import type { Perk, PerkStatus, PerkSubmission, ScrapeRun, VaultEntry } from '@/types/perk';

const VAULT_KEY = 'apex-vault.entries.v1';
const SUBMISSIONS_KEY = 'apex-vault.submissions.v1';

type CatalogState = {
  perks: Perk[];
  source: 'local' | 'supabase';
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  getPerk: (id: string) => Perk | undefined;
};

type VaultState = {
  entries: VaultEntry[];
  ready: boolean;
  savePerk: (perkId: string) => Promise<void>;
  setStatus: (perkId: string, status: PerkStatus) => Promise<void>;
  setNotes: (perkId: string, notes: string) => Promise<void>;
  setReminder: (perkId: string, reminderAt: string | null) => Promise<void>;
  removePerk: (perkId: string) => Promise<void>;
  getEntry: (perkId: string) => VaultEntry | undefined;
  resetLocal: () => Promise<void>;
};

type RadarState = {
  run: ScrapeRun;
  submissions: PerkSubmission[];
  submitPerk: (input: Omit<PerkSubmission, 'id' | 'createdAt'>) => Promise<void>;
  resetLocal: () => Promise<void>;
};

const CatalogContext = createContext<CatalogState | null>(null);
const VaultContext = createContext<VaultState | null>(null);
const RadarContext = createContext<RadarState | null>(null);

async function syncVaultRow(entry: VaultEntry | null, perkId: string) {
  const supabase = getSupabase();
  if (!supabase) return;
  const { data } = await supabase.auth.getUser();
  const userId = data.user?.id;
  if (!userId) return;

  if (!entry) {
    await supabase.from('user_perks').delete().eq('user_id', userId).eq('perk_id', perkId);
    return;
  }

  await supabase.from('user_perks').upsert({
    user_id: userId,
    perk_id: entry.perkId,
    status: entry.status,
    notes: entry.notes,
    reminder_at: entry.reminderAt,
    updated_at: entry.updatedAt,
  });
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [perks, setPerks] = useState<Perk[]>(PERKS);
  const [source, setSource] = useState<'local' | 'supabase'>('local');
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [entries, setEntries] = useState<VaultEntry[]>([]);
  const [vaultReady, setVaultReady] = useState(false);
  const [submissions, setSubmissions] = useState<PerkSubmission[]>([]);
  const [run, setRun] = useState<ScrapeRun>(DEMO_SCRAPE_RUN);

  const refresh = useCallback(async () => {
    const result = await loadCatalog();
    setPerks(result.perks);
    setSource(result.source);
    setCatalogError(result.error);
    setCatalogLoading(false);

    const supabase = getSupabase();
    if (!supabase) {
      setRun(DEMO_SCRAPE_RUN);
      return;
    }
    const { data } = await supabase.from('scrape_runs').select('*').order('started_at', { ascending: false }).limit(1);
    const latest = data?.[0] as
      | {
          id: string;
          started_at: string;
          finished_at: string | null;
          status: ScrapeRun['status'];
          sources_checked: number;
          new_perks: number;
          verified_perks: number;
          model: string;
          notes: string | null;
        }
      | undefined;
    if (latest) {
      setRun({
        id: latest.id,
        startedAt: latest.started_at,
        finishedAt: latest.finished_at ?? latest.started_at,
        status: latest.status,
        sourcesChecked: latest.sources_checked,
        newPerks: latest.new_perks,
        verifiedPerks: latest.verified_perks,
        model: latest.model,
        notes: latest.notes ?? '',
      });
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const result = await loadCatalog();
      if (cancelled) return;
      setPerks(result.perks);
      setSource(result.source);
      setCatalogError(result.error);
      setCatalogLoading(false);

      const supabase = getSupabase();
      if (!supabase) {
        setRun(DEMO_SCRAPE_RUN);
        return;
      }
      const { data } = await supabase.from('scrape_runs').select('*').order('started_at', { ascending: false }).limit(1);
      if (cancelled) return;
      const latest = data?.[0] as
        | {
            id: string;
            started_at: string;
            finished_at: string | null;
            status: ScrapeRun['status'];
            sources_checked: number;
            new_perks: number;
            verified_perks: number;
            model: string;
            notes: string | null;
          }
        | undefined;
      if (latest) {
        setRun({
          id: latest.id,
          startedAt: latest.started_at,
          finishedAt: latest.finished_at ?? latest.started_at,
          status: latest.status,
          sourcesChecked: latest.sources_checked,
          newPerks: latest.new_perks,
          verifiedPerks: latest.verified_perks,
          model: latest.model,
          notes: latest.notes ?? '',
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    void (async () => {
      const stored = await readJson<VaultEntry[]>(VAULT_KEY, []);
      setEntries(stored);
      setVaultReady(true);
      const storedSubmissions = await readJson<PerkSubmission[]>(SUBMISSIONS_KEY, []);
      setSubmissions(storedSubmissions);

      const supabase = getSupabase();
      if (!supabase) return;
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) return;
      const { data } = await supabase.from('user_perks').select('*').eq('user_id', userId);
      if (!data) return;
      const remote: VaultEntry[] = data.map((row) => ({
        perkId: row.perk_id as string,
        status: row.status as PerkStatus,
        notes: (row.notes as string) ?? '',
        reminderAt: (row.reminder_at as string | null) ?? null,
        updatedAt: (row.updated_at as string) ?? new Date().toISOString(),
      }));
      if (remote.length > 0) {
        setEntries(remote);
        await writeJson(VAULT_KEY, remote);
      }
    })();
  }, []);

  const persist = useCallback(async (next: VaultEntry[]) => {
    setEntries(next);
    await writeJson(VAULT_KEY, next);
  }, []);

  const vault = useMemo<VaultState>(
    () => ({
      entries,
      ready: vaultReady,
      getEntry: (perkId) => entries.find((entry) => entry.perkId === perkId),
      savePerk: async (perkId) => {
        if (entries.some((entry) => entry.perkId === perkId)) return;
        const entry: VaultEntry = {
          perkId,
          status: 'saved',
          notes: '',
          reminderAt: null,
          updatedAt: new Date().toISOString(),
        };
        await persist([entry, ...entries]);
        await syncVaultRow(entry, perkId);
      },
      setStatus: async (perkId, status) => {
        const next = entries.map((entry) =>
          entry.perkId === perkId ? { ...entry, status, updatedAt: new Date().toISOString() } : entry,
        );
        await persist(next);
        const updated = next.find((entry) => entry.perkId === perkId) ?? null;
        await syncVaultRow(updated, perkId);
      },
      setNotes: async (perkId, notes) => {
        const next = entries.map((entry) =>
          entry.perkId === perkId ? { ...entry, notes, updatedAt: new Date().toISOString() } : entry,
        );
        await persist(next);
        const updated = next.find((entry) => entry.perkId === perkId) ?? null;
        await syncVaultRow(updated, perkId);
      },
      setReminder: async (perkId, reminderAt) => {
        const next = entries.map((entry) =>
          entry.perkId === perkId ? { ...entry, reminderAt, updatedAt: new Date().toISOString() } : entry,
        );
        await persist(next);
        const updated = next.find((entry) => entry.perkId === perkId) ?? null;
        await syncVaultRow(updated, perkId);
      },
      removePerk: async (perkId) => {
        await persist(entries.filter((entry) => entry.perkId !== perkId));
        await syncVaultRow(null, perkId);
      },
      resetLocal: async () => {
        await persist([]);
      },
    }),
    [entries, persist, vaultReady],
  );

  const catalog = useMemo<CatalogState>(
    () => ({
      perks,
      source,
      loading: catalogLoading,
      error: catalogError,
      refresh,
      getPerk: (id) => perks.find((perk) => perk.id === id),
    }),
    [catalogError, catalogLoading, perks, refresh, source],
  );

  const radar = useMemo<RadarState>(
    () => ({
      run: {
        ...run,
        verifiedPerks: source === 'local' ? perks.length : run.verifiedPerks,
      },
      submissions,
      submitPerk: async (input) => {
        const submission: PerkSubmission = {
          ...input,
          id: uid('sub'),
          createdAt: new Date().toISOString(),
        };
        const next = [submission, ...submissions];
        setSubmissions(next);
        await writeJson(SUBMISSIONS_KEY, next);

        const supabase = getSupabase();
        if (!supabase || !isSupabaseConfigured) return;
        const { data } = await supabase.auth.getUser();
        await supabase.from('perk_submissions').insert({
          provider: input.provider,
          title: input.title,
          url: input.url,
          notes: input.notes,
          submitted_by: data.user?.id ?? null,
        });
      },
      resetLocal: async () => {
        setSubmissions([]);
      },
    }),
    [perks.length, run, source, submissions],
  );

  return (
    <CatalogContext.Provider value={catalog}>
      <VaultContext.Provider value={vault}>
        <RadarContext.Provider value={radar}>{children}</RadarContext.Provider>
      </VaultContext.Provider>
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const value = useContext(CatalogContext);
  if (!value) throw new Error('useCatalog must be used within AppProviders');
  return value;
}

export function useVault() {
  const value = useContext(VaultContext);
  if (!value) throw new Error('useVault must be used within AppProviders');
  return value;
}

export function useRadar() {
  const value = useContext(RadarContext);
  if (!value) throw new Error('useRadar must be used within AppProviders');
  return value;
}
