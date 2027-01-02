"use client";

import { useEffect, useState } from "react";
import { Plus, Radar } from "lucide-react";
import { useAdmin } from "@/components/admin-provider";
import { Badge, Button, Drawer, EmptyState, Field, Input, Modal, PageHeader, Select, Switch } from "@/components/ui";
import { durationLabel, formatDateTime, isSafeHttpUrl } from "@/lib/format";
import { PERK_CATEGORIES, type ScrapeSource } from "@/lib/types";

export default function ScrapingPage() {
  const { data, loading, error, saveSource, deleteSource, runScraper } = useAdmin();
  const [editing, setEditing] = useState<ScrapeSource | null>(null);
  const [deleting, setDeleting] = useState<ScrapeSource | null>(null);
  const [running, setRunning] = useState(false);

  if (loading) return <p className="text-sm text-[var(--muted)]">Loading scraper…</p>;
  if (error) return <EmptyState title="Could not load scraping data" body={error} />;

  return (
    <div>
      <PageHeader
        title="Data scraping control center"
        description="Manage source URLs, inspect run logs, and trigger the daily perks scraper."
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() =>
                setEditing({
                  id: crypto.randomUUID(),
                  name: "",
                  url: "https://",
                  category: "Dev Tools",
                  active: true,
                  last_checked_at: null,
                  created_at: new Date().toISOString(),
                })
              }
            >
              <Plus className="size-4" />
              Add source
            </Button>
            <Button
              disabled={running}
              onClick={() => {
                setRunning(true);
                void runScraper()
                  .catch(() => {})
                  .finally(() => setRunning(false));
              }}
            >
              <Radar className="size-4" />
              Run Scraper Now
            </Button>
          </>
        }
      />

      {data.scrape_sources.length === 0 ? (
        <EmptyState title="No scrape sources" body="Add a source URL to start the daily perks scraper." />
      ) : (
      <section className="mb-6 overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-[var(--border)] text-xs text-[var(--muted)]">
            <tr>
              <th className="px-4 py-3 font-medium">Source</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Last checked</th>
              <th className="px-4 py-3 font-medium">Active</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {data.scrape_sources.map((source) => (
              <tr key={source.id} className="border-b border-[var(--border)] last:border-0">
                <td className="px-4 py-3">
                  <p className="font-medium">{source.name}</p>
                  <p className="text-xs text-[var(--muted)]">{source.url}</p>
                </td>
                <td className="px-4 py-3">{source.category}</td>
                <td className="px-4 py-3 text-[var(--muted)]">{formatDateTime(source.last_checked_at)}</td>
                <td className="px-4 py-3">
                  <Switch
                    checked={source.active}
                    label={`Active ${source.name || "source"}`}
                    onChange={(value) => void saveSource({ ...source, active: value }).catch(() => {})}
                  />
                </td>
                <td className="px-4 py-3 text-right">
                  <Button variant="ghost" onClick={() => setEditing(source)}>
                    Edit
                  </Button>
                  <Button variant="ghost" onClick={() => setDeleting(source)}>
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      )}

      {data.scrape_runs.length === 0 ? (
        <EmptyState title="No scrape runs yet" body="Run the scraper to populate this log." />
      ) : (
      <section className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="border-b border-[var(--border)] px-4 py-3 text-sm font-semibold">Scrape run logs</div>
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-[var(--border)] text-xs text-[var(--muted)]">
            <tr>
              <th className="px-4 py-3 font-medium">Started</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Sources</th>
              <th className="px-4 py-3 font-medium">New</th>
              <th className="px-4 py-3 font-medium">Verified</th>
              <th className="px-4 py-3 font-medium">Duration</th>
              <th className="px-4 py-3 font-medium">Notes</th>
            </tr>
          </thead>
          <tbody>
            {data.scrape_runs.map((run) => (
              <tr key={run.id} className="border-b border-[var(--border)] last:border-0">
                <td className="px-4 py-3">{formatDateTime(run.started_at)}</td>
                <td className="px-4 py-3">
                  <Badge tone={run.status === "success" ? "good" : run.status === "failed" ? "bad" : "warn"}>{run.status}</Badge>
                </td>
                <td className="tabular px-4 py-3">{run.sources_checked}</td>
                <td className="tabular px-4 py-3">{run.new_perks}</td>
                <td className="tabular px-4 py-3">{run.verified_perks}</td>
                <td className="tabular px-4 py-3">{durationLabel(run.started_at, run.finished_at)}</td>
                <td className="px-4 py-3 text-[var(--muted)]">{run.notes || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      )}

      <SourceDrawer source={editing} onClose={() => setEditing(null)} onSave={saveSource} />
      <Modal
        open={Boolean(deleting)}
        title="Delete scrape source"
        onClose={() => setDeleting(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (deleting) void deleteSource(deleting.id);
                setDeleting(null);
              }}
            >
              Delete
            </Button>
          </>
        }
      >
        {deleting ? `Remove ${deleting.name} from the scraper source list?` : null}
      </Modal>
    </div>
  );
}

function SourceDrawer({
  source,
  onClose,
  onSave,
}: {
  source: ScrapeSource | null;
  onClose: () => void;
  onSave: (source: ScrapeSource) => Promise<void>;
}) {
  const [draft, setDraft] = useState<ScrapeSource | null>(source);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setDraft(source);
    setErrors({});
  }, [source]);

  const current = draft ?? source;
  if (!source || !current) return null;

  async function save() {
    if (!current) return;
    const nextErrors: Record<string, string> = {};
    if (!current.name.trim()) nextErrors.name = "Name is required.";
    if (!isSafeHttpUrl(current.url)) nextErrors.url = "Enter a valid http(s) source URL.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSaving(true);
    try {
      await onSave({ ...current, name: current.name.trim() });
      onClose();
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : "Could not save source." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer
      open
      title="Scrape source"
      onClose={onClose}
      footer={
        <div className="flex justify-end">
          <Button disabled={saving} onClick={() => void save()}>
            {saving ? "Saving…" : "Save source"}
          </Button>
        </div>
      }
    >
      <div className="space-y-3" key={source.id}>
        {errors.form ? <p className="text-sm text-red-600">{errors.form}</p> : null}
        <Field label="Name" error={errors.name}>
          <Input defaultValue={current.name} onChange={(event) => setDraft({ ...current, name: event.target.value })} />
        </Field>
        <Field label="URL" error={errors.url}>
          <Input defaultValue={current.url} onChange={(event) => setDraft({ ...current, url: event.target.value })} />
        </Field>
        <Field label="Category">
          <Select defaultValue={current.category} onChange={(event) => setDraft({ ...current, category: event.target.value })}>
            {PERK_CATEGORIES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <Switch checked={current.active} label="Active source" onChange={(value) => setDraft({ ...current, active: value })} />
          Active
        </label>
      </div>
    </Drawer>
  );
}
