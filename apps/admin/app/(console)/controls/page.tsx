"use client";

import { useEffect, useState } from "react";
import { useAdmin } from "@/components/admin-provider";
import { Badge, Button, EmptyState, Field, Input, PageHeader, Switch, Textarea } from "@/components/ui";
import { formatDateTime, formatNumber } from "@/lib/format";
import type { AppSettings } from "@/lib/types";

type Health = {
  supabase: string;
  edgeFunctions: string;
  adminRls: string;
  scrapeSecret: boolean;
};

export default function ControlsPage() {
  const { data, loading, error, mode, saveSettings, resetDemo } = useAdmin();
  const [health, setHealth] = useState<Health | null>(null);
  const [settings, setSettings] = useState<AppSettings>(data.settings);

  useEffect(() => {
    setSettings(data.settings);
  }, [data.settings]);

  useEffect(() => {
    void fetch("/api/admin/health")
      .then((response) => response.json())
      .then((payload: Health) => setHealth(payload))
      .catch(() => setHealth(null));
  }, []);

  if (loading) return <p className="text-sm text-[var(--muted)]">Loading controls…</p>;
  if (error) return <EmptyState title="Could not load controls" body={error} />;

  const engines = Object.entries(
    data.ai_conversations.reduce<Record<string, number>>((acc, row) => {
      acc[row.engine] = (acc[row.engine] ?? 0) + 1;
      return acc;
    }, {}),
  );
  const platforms = ["ios", "android", "web"].map((platform) => ({
    platform,
    count: data.push_tokens.filter((token) => token.platform === platform).length,
  }));

  return (
    <div>
      <PageHeader
        title="AI concierge and app controls"
        description="Inspect concierge volume, device tokens, backend health, and global product flags."
        actions={
          mode === "demo" ? (
            <Button variant="secondary" onClick={resetDemo}>
              Reset demo data
            </Button>
          ) : null
        }
      />

      <div className="grid gap-3 md:grid-cols-4">
        <HealthCard label="Supabase" value={health?.supabase ?? "checking"} />
        <HealthCard label="Edge Functions" value={health?.edgeFunctions ?? "checking"} />
        <HealthCard label="Admin RLS" value={health?.adminRls ?? "checking"} />
        <HealthCard label="Scrape secret" value={health === null ? "checking" : health.scrapeSecret ? "configured" : "missing"} />
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <h2 className="text-sm font-semibold">AI conversations</h2>
          <p className="tabular mt-2 text-2xl font-semibold">{formatNumber(data.ai_conversations.length)}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {engines.map(([engine, count]) => (
              <Badge key={engine}>
                {engine} · {count}
              </Badge>
            ))}
          </div>
          <div className="mt-4 space-y-3">
            {data.ai_conversations.length === 0 ? (
              <EmptyState title="No conversations yet" body="Concierge queries appear here after founders ask a question." />
            ) : null}
            {data.ai_conversations.slice(0, 6).map((row) => (
              <div key={row.id} className="border-t border-[var(--border)] pt-3 text-sm">
                <p className="font-medium">{row.query}</p>
                <p className="text-[var(--muted)]">{row.reply}</p>
                <p className="mt-1 text-xs text-[var(--muted)]">{formatDateTime(row.created_at)}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <h2 className="text-sm font-semibold">Push tokens</h2>
          <p className="tabular mt-2 text-2xl font-semibold">{formatNumber(data.push_tokens.length)}</p>
          <div className="mt-3 space-y-2 text-sm">
            {platforms.map((row) => (
              <div key={row.platform} className="flex justify-between">
                <span className="capitalize">{row.platform}</span>
                <span className="tabular">{row.count}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h2 className="text-sm font-semibold">Global app controls</h2>
        <div className="mt-4 space-y-4">
          <label className="flex items-center justify-between gap-3 text-sm">
            Maintenance mode
            <Switch
              checked={settings.maintenance_mode}
              label="Maintenance mode"
              onChange={(value) => setSettings({ ...settings, maintenance_mode: value })}
            />
          </label>
          <Field label="Maintenance notice">
            <Textarea value={settings.maintenance_notice} onChange={(event) => setSettings({ ...settings, maintenance_notice: event.target.value })} />
          </Field>
          <label className="flex items-center justify-between gap-3 text-sm">
            AI concierge enabled
            <Switch
              checked={settings.concierge_enabled}
              label="AI concierge enabled"
              onChange={(value) => setSettings({ ...settings, concierge_enabled: value })}
            />
          </label>
          <label className="flex items-center justify-between gap-3 text-sm">
            Community feed enabled
            <Switch
              checked={settings.community_feed_enabled}
              label="Community feed enabled"
              onChange={(value) => setSettings({ ...settings, community_feed_enabled: value })}
            />
          </label>
          <label className="flex items-center justify-between gap-3 text-sm">
            Daily scraper enabled
            <Switch
              checked={settings.scrape_enabled}
              label="Daily scraper enabled"
              onChange={(value) => setSettings({ ...settings, scrape_enabled: value })}
            />
          </label>
          <Field label="Catalog sync status">
            <Input value={settings.catalog_sync_status} onChange={(event) => setSettings({ ...settings, catalog_sync_status: event.target.value })} />
          </Field>
          <Button onClick={() => void saveSettings(settings).catch(() => {})}>Save controls</Button>
        </div>
      </section>
    </div>
  );
}

function HealthCard({ label, value }: { label: string; value: string }) {
  const ok = value === "ok" || value === "reachable" || value === "demo" || value === "configured";
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <p className="text-xs text-[var(--muted)]">{label}</p>
      <p className="mt-2 text-sm font-medium capitalize">{value}</p>
      <div className="mt-2">
        <Badge tone={ok ? "good" : "warn"}>{ok ? "healthy" : "attention"}</Badge>
      </div>
    </div>
  );
}
