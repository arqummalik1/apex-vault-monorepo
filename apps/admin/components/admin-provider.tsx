"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { DEMO_STORAGE_KEY, isSupabaseConfigured } from "@/lib/admin";
import { createDemoSnapshot, createEmptySnapshot } from "@/lib/demo-data";
import {
  liveDelete,
  liveInsert,
  liveSaveSettings,
  liveUpdate,
  liveUpsert,
  loadLiveSnapshot,
} from "@/lib/live";
import { slugify } from "@/lib/format";
import type {
  AdminSnapshot,
  AppSettings,
  CommunityReferral,
  Perk,
  PerkSubmission,
  Profile,
  ScrapeSource,
} from "@/lib/types";
import { useToast } from "@/components/toast";

type Mode = "demo" | "live";

type AdminContextValue = {
  mode: Mode;
  loading: boolean;
  error: string | null;
  data: AdminSnapshot;
  refresh: () => Promise<void>;
  savePerk: (perk: Perk, options?: { create?: boolean }) => Promise<void>;
  deletePerk: (id: string) => Promise<void>;
  saveProfile: (profile: Profile) => Promise<void>;
  saveFeedPost: (post: CommunityReferral) => Promise<void>;
  deleteFeedPost: (id: string) => Promise<void>;
  reviewSubmission: (submission: PerkSubmission, decision: "approved" | "rejected") => Promise<void>;
  resolveReport: (id: string, removePost: boolean) => Promise<void>;
  saveSource: (source: ScrapeSource) => Promise<void>;
  deleteSource: (id: string) => Promise<void>;
  runScraper: () => Promise<void>;
  saveSettings: (settings: AppSettings) => Promise<void>;
  resetDemo: () => void;
};

const AdminContext = createContext<AdminContextValue | null>(null);

function persistDemo(snapshot: AdminSnapshot) {
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(snapshot));
}

function readDemo(): AdminSnapshot {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return createDemoSnapshot();
    return { ...createDemoSnapshot(), ...(JSON.parse(raw) as AdminSnapshot) };
  } catch {
    return createDemoSnapshot();
  }
}

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const { push } = useToast();
  const mode: Mode = isSupabaseConfigured() ? "live" : "demo";
  const [data, setData] = useState<AdminSnapshot>(() =>
    isSupabaseConfigured() ? createEmptySnapshot() : createDemoSnapshot(),
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (mode === "demo") {
        setData(readDemo());
      } else {
        let emails: Record<string, string> = {};
        try {
          const response = await fetch("/api/admin/directory");
          if (response.ok) {
            const payload = (await response.json()) as { emails?: Record<string, string> };
            emails = payload.emails ?? {};
          }
        } catch {
          emails = {};
        }
        setData(await loadLiveSnapshot(emails));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const commitDemo = useCallback((updater: (current: AdminSnapshot) => AdminSnapshot) => {
    setData((current) => {
      const next = updater(current);
      persistDemo(next);
      return next;
    });
  }, []);

  const run = useCallback(
    async (work: () => Promise<void>, success: string) => {
      try {
        await work();
        push(success);
      } catch (err) {
        push(err instanceof Error ? err.message : "Action failed", "error");
        throw err;
      }
    },
    [push],
  );

  const value = useMemo<AdminContextValue>(
    () => ({
      mode,
      loading,
      error,
      data,
      refresh,
      savePerk: async (perk, options) => {
        await run(async () => {
          const row = { ...perk, updated_at: new Date().toISOString() };
          const creating = Boolean(options?.create) || !data.perks.some((item) => item.id === perk.id);
          if (creating && data.perks.some((item) => item.id === perk.id)) {
            throw new Error("A perk with this slug already exists. Edit the existing perk instead.");
          }
          if (mode === "demo") {
            commitDemo((current) => {
              const exists = current.perks.some((item) => item.id === perk.id);
              if (creating && exists) {
                throw new Error("A perk with this slug already exists. Edit the existing perk instead.");
              }
              return {
                ...current,
                perks: exists
                  ? current.perks.map((item) => (item.id === perk.id ? row : item))
                  : [row, ...current.perks],
              };
            });
          } else if (creating) {
            await liveInsert("perks", row);
            await refresh();
          } else {
            await liveUpdate("perks", { id: perk.id }, row);
            await refresh();
          }
        }, "Perk saved");
      },
      deletePerk: async (id) => {
        await run(async () => {
          if (mode === "demo") {
            commitDemo((current) => ({
              ...current,
              perks: current.perks.filter((item) => item.id !== id),
              user_perks: current.user_perks.filter((item) => item.perk_id !== id),
            }));
          } else {
            await liveDelete("user_perks", { perk_id: id });
            await liveDelete("perks", { id });
            await refresh();
          }
        }, "Perk deleted");
      },
      saveProfile: async (profile) => {
        await run(async () => {
          const row = { ...profile, updated_at: new Date().toISOString() };
          if (mode === "demo") {
            commitDemo((current) => ({
              ...current,
              profiles: current.profiles.map((item) => (item.id === profile.id ? row : item)),
            }));
          } else {
            const dbRow = {
              display_name: row.display_name,
              company_name: row.company_name,
              stage: row.stage,
              invite_code: row.invite_code,
              referred_by: row.referred_by,
              referral_count: row.referral_count,
              vault_karma: row.vault_karma,
              unlocked_tier: row.unlocked_tier,
              building_type: row.building_type,
              setup_flags: row.setup_flags,
              top_need: row.top_need,
              pitch: row.pitch,
              website: row.website,
              updated_at: row.updated_at,
            };
            await liveUpdate("profiles", { id: profile.id }, dbRow);
            await refresh();
          }
        }, "User updated");
      },
      saveFeedPost: async (post) => {
        await run(async () => {
          if (mode === "demo") {
            commitDemo((current) => {
              const exists = current.community_referrals.some((item) => item.id === post.id);
              return {
                ...current,
                community_referrals: exists
                  ? current.community_referrals.map((item) => (item.id === post.id ? post : item))
                  : [post, ...current.community_referrals],
              };
            });
          } else if (data.community_referrals.some((item) => item.id === post.id)) {
            await liveUpdate("community_referrals", { id: post.id }, post);
            await refresh();
          } else {
            await liveInsert("community_referrals", post);
            await refresh();
          }
        }, "Feed post saved");
      },
      deleteFeedPost: async (id) => {
        await run(async () => {
          if (mode === "demo") {
            commitDemo((current) => ({
              ...current,
              community_referrals: current.community_referrals.filter((item) => item.id !== id),
              referral_votes: current.referral_votes.filter((item) => item.referral_id !== id),
              referral_reports: current.referral_reports.filter((item) => item.referral_id !== id),
            }));
          } else {
            await liveDelete("referral_votes", { referral_id: id });
            await liveDelete("referral_reports", { referral_id: id });
            await liveDelete("community_referrals", { id });
            await refresh();
          }
        }, "Feed post deleted");
      },
      reviewSubmission: async (submission, decision) => {
        await run(async () => {
          if (decision === "approved") {
            const perk: Perk = {
              id: slugify(`${submission.provider}-${submission.title}`) || crypto.randomUUID(),
              provider: submission.provider,
              title: submission.title,
              summary: submission.notes || `${submission.title} submitted by a founder.`,
              category: "Invite Perks",
              value_usd: 0,
              value_label: "See official page",
              is_free_tier: false,
              zero_equity: true,
              verified: true,
              featured: false,
              official_url: submission.url,
              invite_code: null,
              invite_note: "Approved from a founder submission. Confirm terms on the official page.",
              eligibility: [],
              claim_steps: ["Open the official page", "Confirm current eligibility before applying"],
              tags: ["community"],
              scraped_at: null,
              source_name: "Founder submission",
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              is_active: true,
            };
            if (mode === "demo") {
              commitDemo((current) => ({
                ...current,
                perks: [perk, ...current.perks.filter((item) => item.id !== perk.id)],
                perk_submissions: current.perk_submissions.map((item) =>
                  item.id === submission.id ? { ...item, status: "approved" } : item,
                ),
              }));
            } else {
              await liveUpsert("perks", perk, "id");
              await liveUpdate("perk_submissions", { id: submission.id }, { status: "approved" });
              await refresh();
            }
          } else if (mode === "demo") {
            commitDemo((current) => ({
              ...current,
              perk_submissions: current.perk_submissions.map((item) =>
                item.id === submission.id ? { ...item, status: "rejected" } : item,
              ),
            }));
          } else {
            await liveUpdate("perk_submissions", { id: submission.id }, { status: "rejected" });
            await refresh();
          }
        }, decision === "approved" ? "Submission published to perks" : "Submission rejected");
      },
      resolveReport: async (id, removePost) => {
        await run(async () => {
          const report = data.referral_reports.find((item) => item.id === id);
          if (!report) throw new Error("Report not found");
          if (mode === "demo") {
            commitDemo((current) => ({
              ...current,
              referral_reports: current.referral_reports.map((item) =>
                item.id === id ? { ...item, resolved_at: new Date().toISOString() } : item,
              ),
              community_referrals: removePost
                ? current.community_referrals.map((item) =>
                    item.id === report.referral_id ? { ...item, is_hidden: true } : item,
                  )
                : current.community_referrals,
            }));
          } else {
            await liveUpdate("referral_reports", { id }, { resolved_at: new Date().toISOString() });
            if (removePost) {
              await liveUpdate("community_referrals", { id: report.referral_id }, { is_hidden: true });
            }
            await refresh();
          }
        }, removePost ? "Report resolved and post hidden" : "Report resolved");
      },
      saveSource: async (source) => {
        await run(async () => {
          if (mode === "demo") {
            commitDemo((current) => {
              const exists = current.scrape_sources.some((item) => item.id === source.id);
              return {
                ...current,
                scrape_sources: exists
                  ? current.scrape_sources.map((item) => (item.id === source.id ? source : item))
                  : [source, ...current.scrape_sources],
              };
            });
          } else {
            await liveUpsert("scrape_sources", source, "id");
            await refresh();
          }
        }, "Scrape source saved");
      },
      deleteSource: async (id) => {
        await run(async () => {
          if (mode === "demo") {
            commitDemo((current) => ({
              ...current,
              scrape_sources: current.scrape_sources.filter((item) => item.id !== id),
            }));
          } else {
            await liveDelete("scrape_sources", { id });
            await refresh();
          }
        }, "Scrape source deleted");
      },
      runScraper: async () => {
        await run(async () => {
          const response = await fetch("/api/admin/trigger-scrape", { method: "POST" });
          const payload = (await response.json()) as { error?: string; demo?: boolean };
          if (!response.ok) throw new Error(payload.error || "Scraper failed");
          if (mode === "demo") {
            commitDemo((current) => ({
              ...current,
              scrape_runs: [
                {
                  id: crypto.randomUUID(),
                  started_at: new Date(Date.now() - 4000).toISOString(),
                  finished_at: new Date().toISOString(),
                  status: "success",
                  sources_checked: current.scrape_sources.filter((item) => item.active).length,
                  new_perks: 0,
                  verified_perks: current.perks.filter((item) => item.verified).length,
                  model: "demo",
                  notes: "Demo scrape completed against sample sources",
                },
                ...current.scrape_runs,
              ],
            }));
          } else {
            await refresh();
          }
        }, "Scraper run finished");
      },
      saveSettings: async (settings) => {
        await run(async () => {
          if (mode === "demo") {
            commitDemo((current) => ({ ...current, settings }));
          } else {
            await liveSaveSettings(settings);
            await refresh();
          }
        }, "App controls saved");
      },
      resetDemo: () => {
        const snapshot = createDemoSnapshot();
        persistDemo(snapshot);
        setData(snapshot);
        push("Demo data reset");
      },
    }),
    [commitDemo, data, loading, error, mode, push, refresh, run],
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used within AdminProvider");
  return ctx;
}
