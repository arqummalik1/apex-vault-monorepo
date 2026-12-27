"use client";

import { useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useAdmin } from "@/components/admin-provider";
import { Badge, Button, Drawer, EmptyState, Favicon, Field, Input, Modal, PageHeader, Select, Switch, Textarea } from "@/components/ui";
import { faviconUrl, formatUsd, isSafeHttpUrl, slugify } from "@/lib/format";
import { PERK_CATEGORIES, type Perk } from "@/lib/types";

const emptyPerk = (): Perk => ({
  id: "",
  provider: "",
  title: "",
  summary: "",
  category: "Dev Tools",
  value_usd: 0,
  value_label: "",
  is_free_tier: false,
  zero_equity: true,
  verified: false,
  featured: false,
  official_url: "https://",
  invite_code: null,
  invite_note: null,
  eligibility: [],
  claim_steps: [],
  tags: [],
  scraped_at: null,
  source_name: "Admin",
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  is_active: true,
});

export default function PerksPage() {
  const { data, loading, error, savePerk, deletePerk } = useAdmin();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [verified, setVerified] = useState("all");
  const [sort, setSort] = useState<"value" | "title">("value");
  const [editing, setEditing] = useState<Perk | null>(null);
  const [deleting, setDeleting] = useState<Perk | null>(null);

  const rows = useMemo(() => {
    return data.perks
      .filter((perk) => {
        const hay = `${perk.provider} ${perk.title} ${perk.category}`.toLowerCase();
        if (query && !hay.includes(query.toLowerCase())) return false;
        if (category !== "all" && perk.category !== category) return false;
        if (status === "active" && !perk.is_active) return false;
        if (status === "archived" && perk.is_active) return false;
        if (verified === "yes" && !perk.verified) return false;
        if (verified === "no" && perk.verified) return false;
        return true;
      })
      .sort((a, b) => (sort === "value" ? b.value_usd - a.value_usd : a.title.localeCompare(b.title)));
  }, [category, data.perks, query, sort, status, verified]);

  if (loading) return <p className="text-sm text-[var(--muted)]">Loading perks…</p>;
  if (error) return <EmptyState title="Could not load perks" body={error} />;

  return (
    <div>
      <PageHeader
        title="Perks catalog"
        description="Create, verify, archive, and edit every startup perk in the vault."
        actions={
          <Button onClick={() => setEditing(emptyPerk())}>
            <Plus className="size-4" />
            Add Perk
          </Button>
        }
      />

      <div className="mb-4 grid gap-2 md:grid-cols-5">
        <Input placeholder="Search provider or title" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Select value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="all">All categories</option>
          {PERK_CATEGORIES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </Select>
        <Select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="archived">Archived</option>
        </Select>
        <Select value={verified} onChange={(event) => setVerified(event.target.value)}>
          <option value="all">Verified and unverified</option>
          <option value="yes">Verified</option>
          <option value="no">Unverified</option>
        </Select>
        <Select value={sort} onChange={(event) => setSort(event.target.value as "value" | "title")}>
          <option value="value">Sort by credit value</option>
          <option value="title">Sort by title</option>
        </Select>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No perks match" body="Adjust filters or add a perk to the catalog." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-[var(--border)] text-xs text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3 font-medium">Perk</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Value</th>
                <th className="px-4 py-3 font-medium">Verified</th>
                <th className="px-4 py-3 font-medium">Active</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((perk) => (
                <tr key={perk.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Favicon url={faviconUrl(perk.official_url)} alt="" />
                      <div>
                        <p className="font-medium">{perk.title}</p>
                        <p className="text-xs text-[var(--muted)]">{perk.provider}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{perk.category}</td>
                  <td className="tabular px-4 py-3">{formatUsd(perk.value_usd)}</td>
                  <td className="px-4 py-3">
                    <Switch
                      checked={perk.verified}
                      label={`Verified ${perk.title}`}
                      onChange={(value) => void savePerk({ ...perk, verified: value }).catch(() => {})}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Switch
                      checked={perk.is_active}
                      label={`Active ${perk.title}`}
                      onChange={(value) => void savePerk({ ...perk, is_active: value }).catch(() => {})}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        className="rounded-md p-2 hover:bg-[var(--hover)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                        onClick={() => setEditing(perk)}
                        aria-label={`Edit ${perk.title}`}
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        className="rounded-md p-2 hover:bg-[var(--hover)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                        onClick={() => setDeleting(perk)}
                        aria-label={`Delete ${perk.title}`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <PerkDrawer
        perk={editing}
        existingIds={data.perks.map((item) => item.id)}
        onClose={() => setEditing(null)}
        onSave={savePerk}
      />

      <Modal
        open={Boolean(deleting)}
        title="Delete perk"
        onClose={() => setDeleting(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (deleting) void deletePerk(deleting.id);
                setDeleting(null);
              }}
            >
              Delete
            </Button>
          </>
        }
      >
        {deleting ? `Delete ${deleting.title}? Saved vault rows for this perk will also be removed.` : null}
      </Modal>
    </div>
  );
}

function PerkDrawer({
  perk,
  existingIds,
  onClose,
  onSave,
}: {
  perk: Perk | null;
  existingIds: string[];
  onClose: () => void;
  onSave: (perk: Perk, options?: { create?: boolean }) => Promise<void>;
}) {
  const [draft, setDraft] = useState<Perk | null>(perk);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setDraft(perk);
    setErrors({});
  }, [perk]);

  const current = draft ?? perk;
  if (!perk || !current) return null;

  const preview = isSafeHttpUrl(current.official_url) ? faviconUrl(current.official_url) : null;
  const creating = !perk.id;

  async function save() {
    if (!current) return;
    const nextErrors: Record<string, string> = {};
    if (!current.provider.trim()) nextErrors.provider = "Provider is required.";
    if (!current.title.trim()) nextErrors.title = "Title is required.";
    if (!isSafeHttpUrl(current.official_url)) nextErrors.official_url = "Enter a valid http(s) claim URL.";
    if (!Number.isFinite(current.value_usd) || current.value_usd < 0) nextErrors.value_usd = "Credit value must be 0 or greater.";
    const id = current.id || slugify(`${current.provider}-${current.title}`);
    if (!id) nextErrors.title = "Provider and title must produce a slug.";
    if (creating && existingIds.includes(id)) nextErrors.title = "A perk with this slug already exists.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSaving(true);
    try {
      await onSave({ ...current, id, provider: current.provider.trim(), title: current.title.trim() }, { create: creating });
      onClose();
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : "Could not save perk." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer
      open
      title={perk.id ? "Edit perk" : "Add perk"}
      onClose={onClose}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={saving} onClick={() => void save()}>
            {saving ? "Saving…" : "Save perk"}
          </Button>
        </div>
      }
    >
      <div className="space-y-3" key={perk.id || "new"}>
        <div className="flex items-center gap-3 rounded-lg border border-[var(--border)] p-3">
          <Favicon url={preview} alt="" />
          <div>
            <p className="text-sm font-medium">Logo preview</p>
            <p className="text-xs text-[var(--muted)]">Favicon is derived from the claim URL.</p>
          </div>
        </div>
        {errors.form ? <p className="text-sm text-red-600">{errors.form}</p> : null}
        <Field label="Provider" error={errors.provider}>
          <Input defaultValue={current.provider} onChange={(event) => setDraft({ ...current, provider: event.target.value })} />
        </Field>
        <Field label="Title" error={errors.title}>
          <Input defaultValue={current.title} onChange={(event) => setDraft({ ...current, title: event.target.value })} />
        </Field>
        <Field label="Summary">
          <Textarea defaultValue={current.summary} onChange={(event) => setDraft({ ...current, summary: event.target.value })} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Credit value (USD)" error={errors.value_usd}>
            <Input
              type="number"
              min={0}
              defaultValue={current.value_usd}
              onChange={(event) => setDraft({ ...current, value_usd: Number(event.target.value) })}
            />
          </Field>
          <Field label="Value label">
            <Input defaultValue={current.value_label} onChange={(event) => setDraft({ ...current, value_label: event.target.value })} />
          </Field>
        </div>
        <Field label="Category">
          <Select defaultValue={current.category} onChange={(event) => setDraft({ ...current, category: event.target.value })}>
            {PERK_CATEGORIES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
        </Field>
        <Field label="Claim URL" error={errors.official_url}>
          <Input defaultValue={current.official_url} onChange={(event) => setDraft({ ...current, official_url: event.target.value })} />
        </Field>
        <Field label="Invite code">
          <Input
            defaultValue={current.invite_code ?? ""}
            onChange={(event) => setDraft({ ...current, invite_code: event.target.value.trim() ? event.target.value : null })}
          />
        </Field>
        <Field label="Invite note">
          <Textarea
            defaultValue={current.invite_note ?? ""}
            onChange={(event) => setDraft({ ...current, invite_note: event.target.value.trim() ? event.target.value : null })}
          />
        </Field>
        <Field label="Eligibility (one per line)">
          <Textarea
            defaultValue={current.eligibility.join("\n")}
            onChange={(event) => setDraft({ ...current, eligibility: event.target.value.split("\n").map((line) => line.trim()).filter(Boolean) })}
          />
        </Field>
        <Field label="Claim playbook (one step per line)">
          <Textarea
            defaultValue={current.claim_steps.join("\n")}
            onChange={(event) => setDraft({ ...current, claim_steps: event.target.value.split("\n").map((line) => line.trim()).filter(Boolean) })}
          />
        </Field>
        <Field label="Tags (comma separated)">
          <Input
            defaultValue={current.tags.join(", ")}
            onChange={(event) => setDraft({ ...current, tags: event.target.value.split(",").map((item) => item.trim()).filter(Boolean) })}
          />
        </Field>
        <div className="flex flex-wrap gap-4 pt-2">
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={current.verified} label="Verified" onChange={(value) => setDraft({ ...current, verified: value })} />
            Verified
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={current.is_active} label="Active" onChange={(value) => setDraft({ ...current, is_active: value })} />
            Active
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={current.featured} label="Featured" onChange={(value) => setDraft({ ...current, featured: value })} />
            Featured
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={current.is_free_tier} label="Free tier" onChange={(value) => setDraft({ ...current, is_free_tier: value })} />
            Free tier
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={current.zero_equity} label="Zero equity" onChange={(value) => setDraft({ ...current, zero_equity: value })} />
            Zero equity
          </label>
        </div>
        {current.verified ? <Badge tone="good">Visible to founders when active</Badge> : <Badge>Hidden from public catalog until verified</Badge>}
      </div>
    </Drawer>
  );
}
