"use client";

import Link from "next/link";
import { Gift, Radar, ClipboardCheck } from "lucide-react";
import { useState } from "react";
import { useAdmin } from "@/components/admin-provider";
import { Badge, Button, EmptyState, PageHeader } from "@/components/ui";
import { formatDateTime, formatNumber, formatUsd, percent } from "@/lib/format";

export default function OverviewPage() {
  const { data, loading, error, runScraper } = useAdmin();
  const [running, setRunning] = useState(false);

  if (loading) return <p className="text-sm text-[var(--muted)]">Loading overview…</p>;
  if (error) return <EmptyState title="Could not load overview" body={error} />;

  const verifiedValue = data.perks.filter((perk) => perk.verified && perk.is_active).reduce((sum, perk) => sum + perk.value_usd, 0);
  const qualified = data.user_referrals.filter((row) => row.qualified_at).length;
  const pending = data.perk_submissions.filter((row) => row.status === "pending").length;
  const openReports = data.referral_reports.filter((row) => !row.resolved_at).length;
  const lastRun = data.scrape_runs[0];
  const votes = data.community_referrals.reduce(
    (sum, post) => sum + post.upvote_count + post.downvote_count + post.seed_upvote_count + post.seed_downvote_count,
    0,
  );

  const categories = Object.entries(
    data.perks.reduce<Record<string, number>>((acc, perk) => {
      acc[perk.category] = (acc[perk.category] ?? 0) + 1;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  const tiers = ["none", "alerts", "pro", "boost", "black"].map((tier) => ({
    tier,
    count: data.profiles.filter((profile) => profile.unlocked_tier === tier).length,
  }));

  const activity = [
    ...data.scrape_runs.slice(0, 3).map((run) => ({
      id: run.id,
      label: `Scrape ${run.status}`,
      detail: run.notes || `${run.verified_perks} verified perks`,
      at: run.finished_at || run.started_at,
    })),
    ...data.perk_submissions.slice(0, 3).map((row) => ({
      id: row.id,
      label: `Submission ${row.status}`,
      detail: `${row.provider} · ${row.title}`,
      at: row.created_at,
    })),
    ...data.referral_reports.slice(0, 2).map((row) => ({
      id: row.id,
      label: row.resolved_at ? "Report resolved" : "Open report",
      detail: row.reason,
      at: row.created_at,
    })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 8);

  const kpis = [
    { label: "Total users", value: formatNumber(data.profiles.length) },
    { label: "Active perks", value: formatNumber(data.perks.filter((perk) => perk.is_active).length) },
    { label: "Verified credit value", value: formatUsd(verifiedValue) },
    { label: "Referrals", value: formatNumber(data.user_referrals.length) },
    { label: "Invite conversion", value: percent(qualified, data.user_referrals.length) },
    { label: "Feed posts", value: formatNumber(data.community_referrals.length) },
    { label: "Feed votes", value: formatNumber(votes) },
    { label: "Pending submissions", value: formatNumber(pending) },
    { label: "Open reports", value: formatNumber(openReports) },
    { label: "Last scraper", value: lastRun ? lastRun.status : "—" },
  ];

  return (
    <div>
      <PageHeader
        title="Overview"
        description="Live operating picture of users, catalog value, referrals, moderation, and scraping."
        actions={
          <>
            <Link href="/perks">
              <Button>
                <Gift className="size-4" />
                Add Perk
              </Button>
            </Link>
            <Button
              variant="secondary"
              disabled={running}
              onClick={() => {
                setRunning(true);
                void runScraper()
                  .catch(() => {})
                  .finally(() => setRunning(false));
              }}
            >
              <Radar className="size-4" />
              {running ? "Running…" : "Run Scraper"}
            </Button>
            <Link href="/feed">
              <Button variant="secondary">
                <ClipboardCheck className="size-4" />
                Review Submissions
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="text-xs text-[var(--muted)]">{kpi.label}</p>
            <p className="tabular mt-2 text-2xl font-semibold tracking-tight">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-3">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <h2 className="text-sm font-semibold">Perks by category</h2>
          <div className="mt-4 space-y-3">
            {categories.map(([category, count]) => (
              <div key={category}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{category}</span>
                  <span className="tabular text-[var(--muted)]">{count}</span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--hover)]">
                  <div className="h-1.5 rounded-full bg-[var(--fg)]" style={{ width: `${(count / data.perks.length) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <h2 className="text-sm font-semibold">Referral tier distribution</h2>
          <div className="mt-4 space-y-3">
            {tiers.map((row) => (
              <div key={row.tier} className="flex items-center justify-between text-sm">
                <span className="capitalize">{row.tier}</span>
                <span className="tabular text-[var(--muted)]">
                  {row.count} · {percent(row.count, data.profiles.length)}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <h2 className="text-sm font-semibold">Recent scraper runs</h2>
          <div className="mt-4 space-y-3">
            {data.scrape_runs.length === 0 ? (
              <EmptyState title="No scraper runs" body="Trigger a scrape to see the latest status here." />
            ) : null}
            {data.scrape_runs.slice(0, 4).map((run) => (
              <div key={run.id} className="flex items-start justify-between gap-3 text-sm">
                <div>
                  <p className="font-medium capitalize">{run.status}</p>
                  <p className="text-xs text-[var(--muted)]">{formatDateTime(run.started_at)}</p>
                </div>
                <Badge tone={run.status === "success" ? "good" : run.status === "failed" ? "bad" : "warn"}>{run.verified_perks} verified</Badge>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h2 className="text-sm font-semibold">Recent activity</h2>
        <div className="mt-3 divide-y divide-[var(--border)]">
          {activity.length === 0 ? (
            <EmptyState title="No recent activity" body="Scrape runs, submissions, and reports will show up here." />
          ) : null}
          {activity.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <div>
                <p className="font-medium">{item.label}</p>
                <p className="text-[var(--muted)]">{item.detail}</p>
              </div>
              <span className="tabular text-xs text-[var(--muted)]">{formatDateTime(item.at)}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
