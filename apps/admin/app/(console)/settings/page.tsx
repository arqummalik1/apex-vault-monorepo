"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Copy, Eye, EyeOff, KeyRound, RefreshCw, Shield } from "lucide-react";
import { useAdmin } from "@/components/admin-provider";
import { useToast } from "@/components/toast";
import { Badge, Button, Field, Input, PageHeader, Select, Textarea } from "@/components/ui";
import {
  AI_PRESETS,
  SETTINGS_STORAGE_KEY,
  defaultSettingsMap,
  isMaskedPlaceholder,
  maskSecret,
  type AiPresetId,
  type SettingRecord,
} from "@/lib/settings-catalog";

type EnvStatus = {
  supabaseUrl: string;
  supabaseConfigured: boolean;
  anonKeyConfigured: boolean;
  serviceRoleConfigured: boolean;
  scrapeSecretConfigured: boolean;
};

type TestResult = { ok: boolean; latencyMs?: number; error?: string; model?: string } | null;

export default function SettingsPage() {
  const { mode } = useAdmin();
  const { push } = useToast();
  const [values, setValues] = useState<Record<string, string>>(defaultSettingsMap);
  const [savedSecrets, setSavedSecrets] = useState<Record<string, boolean>>({});
  const [maskedSecrets, setMaskedSecrets] = useState<Record<string, string>>({});
  const [demoSecrets, setDemoSecrets] = useState<Record<string, string>>({});
  const [draftSecrets, setDraftSecrets] = useState<Record<string, string>>({});
  const [reveal, setReveal] = useState<Record<string, boolean>>({});
  const [env, setEnv] = useState<EnvStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState<"primary" | "fallback" | null>(null);
  const [primaryResult, setPrimaryResult] = useState<TestResult>(null);
  const [fallbackResult, setFallbackResult] = useState<TestResult>(null);
  const [generatedSecret, setGeneratedSecret] = useState<string | null>(null);
  const [clearedSecrets, setClearedSecrets] = useState<Record<string, boolean>>({});

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  async function load() {
    setLoading(true);
    try {
      if (mode === "demo") {
        const stored = readDemoSettings();
        setValues(stripSecretValues(stored.values));
        setSavedSecrets(stored.savedSecrets);
        setDemoSecrets(stored.secrets);
        setMaskedSecrets(maskSavedSecrets(stored.secrets, stored.savedSecrets));
        setEnv({
          supabaseUrl: stored.values.NEXT_PUBLIC_SUPABASE_URL || "https://wcajtlhtwjwrdfgkvabv.supabase.co",
          supabaseConfigured: false,
          anonKeyConfigured: Boolean(stored.values.NEXT_PUBLIC_SUPABASE_ANON_KEY),
          serviceRoleConfigured: stored.savedSecrets.SUPABASE_SERVICE_ROLE_KEY,
          scrapeSecretConfigured: stored.savedSecrets.SCRAPE_CRON_SECRET,
        });
      } else {
        const response = await fetch("/api/admin/settings");
        const payload = (await response.json()) as {
          error?: string;
          settings?: SettingRecord[];
          env?: EnvStatus;
        };
        if (!response.ok) throw new Error(payload.error || "Could not load settings");
        const next = defaultSettingsMap();
        const secrets: Record<string, boolean> = {};
        const masks: Record<string, string> = {};
        for (const row of payload.settings ?? []) {
          next[row.key] = row.isSecret ? "" : row.value || row.masked;
          if (row.isSecret) {
            secrets[row.key] = row.configured;
            masks[row.key] = row.masked;
          }
        }
        setValues(next);
        setSavedSecrets(secrets);
        setMaskedSecrets(masks);
        setEnv(payload.env ?? null);
      }
    } catch (error) {
      push(error instanceof Error ? error.message : "Could not load settings", "error");
    } finally {
      setLoading(false);
    }
  }

  const preset = (values.AI_PROVIDER in AI_PRESETS ? values.AI_PROVIDER : "custom") as AiPresetId;

  function update(key: string, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function applyPreset(id: AiPresetId) {
    const next = AI_PRESETS[id];
    setValues((current) => ({
      ...current,
      AI_PROVIDER: id,
      AI_BASE_URL: id === "custom" ? current.AI_BASE_URL : next.baseUrl,
      AI_MODEL: id === "custom" ? current.AI_MODEL : next.model,
    }));
  }

  async function save() {
    setSaving(true);
    try {
      const payload = { ...values, ...draftSecrets };
      if (mode === "demo") {
        const nextSecrets = { ...savedSecrets };
        const nextDemoSecrets = { ...demoSecrets };
        for (const [key, value] of Object.entries(draftSecrets)) {
          if (value.trim() && !isMaskedPlaceholder(value)) {
            nextSecrets[key] = true;
            nextDemoSecrets[key] = value.trim();
          }
        }
        for (const [key, cleared] of Object.entries(clearedSecrets)) {
          if (!cleared) continue;
          if ((draftSecrets[key] ?? "").trim()) continue;
          nextSecrets[key] = false;
          delete nextDemoSecrets[key];
        }
        persistDemoSettings(stripSecretValues(values), nextSecrets, nextDemoSecrets);
        setSavedSecrets(nextSecrets);
        setDemoSecrets(nextDemoSecrets);
        setMaskedSecrets(maskSavedSecrets(nextDemoSecrets, nextSecrets));
        setDraftSecrets({});
        setClearedSecrets({});
        setGeneratedSecret(null);
        push("Settings saved in Demo Mode");
      } else {
        const response = await fetch("/api/admin/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            values: payload,
            clearSecrets: Object.entries(clearedSecrets)
              .filter(([key, cleared]) => cleared && !(draftSecrets[key] ?? "").trim())
              .map(([key]) => key),
          }),
        });
        const result = (await response.json()) as { error?: string; settings?: SettingRecord[] };
        if (!response.ok) throw new Error(result.error || "Could not save settings");
        const secrets: Record<string, boolean> = {};
        const masks: Record<string, string> = {};
        for (const row of result.settings ?? []) {
          if (row.isSecret) {
            secrets[row.key] = row.configured;
            masks[row.key] = row.masked;
          }
        }
        setSavedSecrets(secrets);
        setMaskedSecrets(masks);
        setDraftSecrets({});
        setClearedSecrets({});
        setGeneratedSecret(null);
        push("Settings saved");
      }
    } catch (error) {
      push(error instanceof Error ? error.message : "Could not save settings", "error");
    } finally {
      setSaving(false);
    }
  }

  async function testConnection(kind: "primary" | "fallback") {
    setTesting(kind);
    try {
      const response = await fetch("/api/admin/test-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          kind === "fallback"
            ? {
                fallback: true,
                baseUrl: values.AI_FALLBACK_BASE_URL,
                model: values.AI_FALLBACK_MODEL,
                apiKey: draftSecrets.AI_FALLBACK_API_KEY || demoSecrets.AI_FALLBACK_API_KEY,
              }
            : {
                baseUrl: values.AI_BASE_URL,
                model: values.AI_MODEL,
                apiKey: draftSecrets.AI_API_KEY || demoSecrets.AI_API_KEY,
              },
        ),
      });
      const result = (await response.json()) as { ok?: boolean; latencyMs?: number; error?: string; model?: string };
      const next = {
        ok: Boolean(result.ok),
        latencyMs: result.latencyMs,
        error: result.error,
        model: result.model,
      };
      if (kind === "fallback") setFallbackResult(next);
      else setPrimaryResult(next);
      push(
        next.ok
          ? `AI connection passed in ${next.latencyMs ?? 0} ms`
          : next.error || "AI connection failed",
        next.ok ? "success" : "error",
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "AI connection failed";
      if (kind === "fallback") setFallbackResult({ ok: false, error: message });
      else setPrimaryResult({ ok: false, error: message });
      push(message, "error");
    } finally {
      setTesting(null);
    }
  }

  async function generateSecret() {
    try {
      const response = await fetch("/api/admin/settings/generate-secret", { method: "POST" });
      const payload = (await response.json()) as { secret?: string; error?: string };
      if (!response.ok || !payload.secret) throw new Error(payload.error || "Could not generate secret");
      setGeneratedSecret(payload.secret);
      setDraftSecrets((current) => ({ ...current, SCRAPE_CRON_SECRET: payload.secret! }));
      setSavedSecrets((current) => ({ ...current, SCRAPE_CRON_SECRET: true }));
      if (mode === "demo") {
        const nextSecrets = { ...savedSecrets, SCRAPE_CRON_SECRET: true };
        const nextDemoSecrets = { ...demoSecrets, SCRAPE_CRON_SECRET: payload.secret };
        persistDemoSettings(stripSecretValues(values), nextSecrets, nextDemoSecrets);
        setDemoSecrets(nextDemoSecrets);
        setMaskedSecrets(maskSavedSecrets(nextDemoSecrets, nextSecrets));
      }
      push("Generated a 32-character scrape secret");
    } catch (error) {
      push(error instanceof Error ? error.message : "Could not generate secret", "error");
    }
  }

  const expoSnippet = useMemo(() => {
    const url = values.EXPO_PUBLIC_SUPABASE_URL || values.NEXT_PUBLIC_SUPABASE_URL || "https://wcajtlhtwjwrdfgkvabv.supabase.co";
    const anon = values.EXPO_PUBLIC_SUPABASE_ANON_KEY || values.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
    return `EXPO_PUBLIC_SUPABASE_URL=${url}\nEXPO_PUBLIC_SUPABASE_ANON_KEY=${anon}`;
  }, [values]);

  if (loading) return <p className="text-sm text-[var(--muted)]">Loading settings…</p>;

  return (
    <div className="pb-24">
      <PageHeader
        title="Settings & API Keys"
        description="Manage Groq and OpenAI-compatible providers, backend secrets, and mobile OAuth config from one place."
        actions={
          <Button onClick={() => void save()} disabled={saving}>
            <KeyRound className="size-4" />
            Save settings
          </Button>
        }
      />

      {mode === "demo" ? (
        <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm">
          {"Demo Mode — changes won't hit live Supabase until connected."}
        </div>
      ) : null}

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">AI Providers</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">Groq, OpenAI, OpenRouter, Together AI, DeepSeek, or any OpenAI-compatible endpoint.</p>
          </div>
          <Badge tone="info">{AI_PRESETS[preset]?.label ?? "Custom"}</Badge>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Provider preset">
            <Select value={preset} onChange={(event) => applyPreset(event.target.value as AiPresetId)}>
              {Object.entries(AI_PRESETS).map(([id, item]) => (
                <option key={id} value={id}>
                  {item.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="AI_PROVIDER">
            <Input value={values.AI_PROVIDER} onChange={(event) => update("AI_PROVIDER", event.target.value)} />
          </Field>
          <Field label="AI_MODEL">
            <Input value={values.AI_MODEL} onChange={(event) => update("AI_MODEL", event.target.value)} placeholder="openai/gpt-oss-20b or llama-3.3-70b-versatile" />
          </Field>
          <Field label="AI_BASE_URL">
            <Input value={values.AI_BASE_URL} onChange={(event) => update("AI_BASE_URL", event.target.value)} placeholder="https://api.groq.com/openai/v1" />
          </Field>
          <SecretField
            label="AI_API_KEY"
            saved={savedSecrets.AI_API_KEY}
            masked={maskedSecrets.AI_API_KEY}
            value={draftSecrets.AI_API_KEY ?? ""}
            reveal={Boolean(reveal.AI_API_KEY)}
            onReveal={() => setReveal((current) => ({ ...current, AI_API_KEY: !current.AI_API_KEY }))}
            onChange={(value) => setDraftSecrets((current) => ({ ...current, AI_API_KEY: value }))}
            cleared={Boolean(clearedSecrets.AI_API_KEY)}
            onClear={() => {
              setClearedSecrets((current) => ({ ...current, AI_API_KEY: true }));
              setDraftSecrets((current) => ({ ...current, AI_API_KEY: "" }));
            }}
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button variant="secondary" disabled={testing !== null} onClick={() => void testConnection("primary")}>
            <RefreshCw className="size-4" />
            Test AI Connection
          </Button>
          <TestBadge result={primaryResult} />
        </div>

        <div className="mt-6 border-t border-[var(--border)] pt-5">
          <h3 className="text-sm font-semibold">Optional fallback provider</h3>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <Field label="AI_FALLBACK_BASE_URL">
              <Input value={values.AI_FALLBACK_BASE_URL} onChange={(event) => update("AI_FALLBACK_BASE_URL", event.target.value)} />
            </Field>
            <Field label="AI_FALLBACK_MODEL">
              <Input value={values.AI_FALLBACK_MODEL} onChange={(event) => update("AI_FALLBACK_MODEL", event.target.value)} />
            </Field>
            <SecretField
              label="AI_FALLBACK_API_KEY"
              saved={savedSecrets.AI_FALLBACK_API_KEY}
              masked={maskedSecrets.AI_FALLBACK_API_KEY}
              value={draftSecrets.AI_FALLBACK_API_KEY ?? ""}
              reveal={Boolean(reveal.AI_FALLBACK_API_KEY)}
              onReveal={() => setReveal((current) => ({ ...current, AI_FALLBACK_API_KEY: !current.AI_FALLBACK_API_KEY }))}
              onChange={(value) => setDraftSecrets((current) => ({ ...current, AI_FALLBACK_API_KEY: value }))}
              cleared={Boolean(clearedSecrets.AI_FALLBACK_API_KEY)}
              onClear={() => {
                setClearedSecrets((current) => ({ ...current, AI_FALLBACK_API_KEY: true }));
                setDraftSecrets((current) => ({ ...current, AI_FALLBACK_API_KEY: "" }));
              }}
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button variant="secondary" disabled={testing !== null} onClick={() => void testConnection("fallback")}>
              Test fallback connection
            </Button>
            <TestBadge result={fallbackResult} />
          </div>
        </div>
      </section>

      <section className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-semibold">Supabase & backend variables</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <StatusRow label="NEXT_PUBLIC_SUPABASE_URL" value={env?.supabaseUrl || values.NEXT_PUBLIC_SUPABASE_URL} ok={Boolean(env?.supabaseConfigured || values.NEXT_PUBLIC_SUPABASE_URL)} />
          <StatusRow label="NEXT_PUBLIC_SUPABASE_ANON_KEY" value={env?.anonKeyConfigured || values.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "Configured" : "Not set"} ok={Boolean(env?.anonKeyConfigured || values.NEXT_PUBLIC_SUPABASE_ANON_KEY)} />
          <StatusRow label="SUPABASE_SERVICE_ROLE_KEY" value={savedSecrets.SUPABASE_SERVICE_ROLE_KEY || env?.serviceRoleConfigured ? "Saved" : "Optional · not set"} ok={Boolean(savedSecrets.SUPABASE_SERVICE_ROLE_KEY || env?.serviceRoleConfigured)} />
          <StatusRow label="SCRAPE_CRON_SECRET" value={savedSecrets.SCRAPE_CRON_SECRET || env?.scrapeSecretConfigured ? "Saved" : "Not set"} ok={Boolean(savedSecrets.SCRAPE_CRON_SECRET || env?.scrapeSecretConfigured)} />
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <Field label="NEXT_PUBLIC_SUPABASE_URL">
            <Input value={values.NEXT_PUBLIC_SUPABASE_URL} onChange={(event) => update("NEXT_PUBLIC_SUPABASE_URL", event.target.value)} />
          </Field>
          <Field label="NEXT_PUBLIC_SUPABASE_ANON_KEY">
            <Input value={values.NEXT_PUBLIC_SUPABASE_ANON_KEY} onChange={(event) => update("NEXT_PUBLIC_SUPABASE_ANON_KEY", event.target.value)} />
          </Field>
          <SecretField
            label="SUPABASE_SERVICE_ROLE_KEY"
            saved={savedSecrets.SUPABASE_SERVICE_ROLE_KEY}
            masked={maskedSecrets.SUPABASE_SERVICE_ROLE_KEY}
            value={draftSecrets.SUPABASE_SERVICE_ROLE_KEY ?? ""}
            reveal={Boolean(reveal.SUPABASE_SERVICE_ROLE_KEY)}
            onReveal={() => setReveal((current) => ({ ...current, SUPABASE_SERVICE_ROLE_KEY: !current.SUPABASE_SERVICE_ROLE_KEY }))}
            onChange={(value) => setDraftSecrets((current) => ({ ...current, SUPABASE_SERVICE_ROLE_KEY: value }))}
            cleared={Boolean(clearedSecrets.SUPABASE_SERVICE_ROLE_KEY)}
            onClear={() => {
              setClearedSecrets((current) => ({ ...current, SUPABASE_SERVICE_ROLE_KEY: true }));
              setDraftSecrets((current) => ({ ...current, SUPABASE_SERVICE_ROLE_KEY: "" }));
            }}
          />
          <SecretField
            label="SCRAPE_CRON_SECRET"
            saved={savedSecrets.SCRAPE_CRON_SECRET}
            masked={maskedSecrets.SCRAPE_CRON_SECRET}
            value={draftSecrets.SCRAPE_CRON_SECRET ?? ""}
            reveal={Boolean(reveal.SCRAPE_CRON_SECRET)}
            onReveal={() => setReveal((current) => ({ ...current, SCRAPE_CRON_SECRET: !current.SCRAPE_CRON_SECRET }))}
            onChange={(value) => setDraftSecrets((current) => ({ ...current, SCRAPE_CRON_SECRET: value }))}
            cleared={Boolean(clearedSecrets.SCRAPE_CRON_SECRET)}
            onClear={() => {
              setClearedSecrets((current) => ({ ...current, SCRAPE_CRON_SECRET: true }));
              setDraftSecrets((current) => ({ ...current, SCRAPE_CRON_SECRET: "" }));
            }}
          />
          <Field label="EXPO_PUBLIC_SUPABASE_URL">
            <Input value={values.EXPO_PUBLIC_SUPABASE_URL} onChange={(event) => update("EXPO_PUBLIC_SUPABASE_URL", event.target.value)} />
          </Field>
          <Field label="EXPO_PUBLIC_SUPABASE_ANON_KEY">
            <Input value={values.EXPO_PUBLIC_SUPABASE_ANON_KEY} onChange={(event) => update("EXPO_PUBLIC_SUPABASE_ANON_KEY", event.target.value)} />
          </Field>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => void generateSecret()}>
            Generate 32-char Secret
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              void navigator.clipboard
                .writeText(expoSnippet)
                .then(() => push("Copied Expo .env snippet"))
                .catch(() => push("Could not copy the Expo snippet.", "error"));
            }}
          >
            <Copy className="size-4" />
            Copy .env snippet
          </Button>
        </div>
        {generatedSecret ? (
          <p className="mt-3 rounded-md bg-[var(--hover)] px-3 py-2 font-mono text-xs">
            New scrape secret: {generatedSecret}. Copy it into the Edge Function secret as well.
          </p>
        ) : null}
      </section>

      <section className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="flex items-center gap-2">
          <Shield className="size-4" />
          <h2 className="text-sm font-semibold">OAuth & mobile app config</h2>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <Field label="Google OAuth Client ID">
            <Input value={values.GOOGLE_OAUTH_CLIENT_ID} onChange={(event) => update("GOOGLE_OAUTH_CLIENT_ID", event.target.value)} />
          </Field>
          <Field label="Apple Bundle ID">
            <Input value={values.APPLE_BUNDLE_ID} onChange={(event) => update("APPLE_BUNDLE_ID", event.target.value)} />
          </Field>
        </div>
        <div className="mt-3">
          <Field label="Redirect URLs">
            <Textarea
              value={values.OAUTH_REDIRECT_URLS}
              onChange={(event) => update("OAUTH_REDIRECT_URLS", event.target.value)}
              placeholder={"https://wcajtlhtwjwrdfgkvabv.supabase.co/auth/v1/callback\napexvault://auth/callback"}
            />
          </Field>
        </div>
        <ul className="mt-4 space-y-2 text-sm text-[var(--muted)]">
          <ChecklistItem done={Boolean(values.GOOGLE_OAUTH_CLIENT_ID)} label="Google OAuth client ID saved" />
          <ChecklistItem done={values.APPLE_BUNDLE_ID === "com.apexvault.app" || Boolean(values.APPLE_BUNDLE_ID)} label="Apple bundle ID set" />
          <ChecklistItem done={Boolean(values.OAUTH_REDIRECT_URLS.trim())} label="Redirect URLs documented" />
        </ul>
      </section>

      <div className="fixed right-0 bottom-0 left-0 z-20 border-t border-[var(--border)] bg-[var(--surface)]/95 px-4 py-3 backdrop-blur lg:left-60">
        <div className="flex justify-end">
          <Button onClick={() => void save()} disabled={saving}>
            <KeyRound className="size-4" />
            {saving ? "Saving…" : "Save settings"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function SecretField({
  label,
  saved,
  masked,
  value,
  reveal,
  onReveal,
  onChange,
  cleared,
  onClear,
}: {
  label: string;
  saved?: boolean;
  masked?: string;
  value: string;
  reveal: boolean;
  onReveal: () => void;
  onChange: (value: string) => void;
  cleared?: boolean;
  onClear?: () => void;
}) {
  return (
    <Field label={label}>
      <div className="flex gap-2">
        <Input
          type={reveal ? "text" : "password"}
          value={value}
          placeholder={cleared ? "Secret will be cleared on save" : saved ? masked || "••••••••" : "Paste a new value to save"}
          onChange={(event) => onChange(event.target.value)}
          autoComplete="off"
        />
          <Button
            variant="secondary"
            onClick={onReveal}
            className="px-2"
            aria-label={reveal ? `Hide ${label}` : `Show ${label}`}
          >
            {reveal ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </Button>
      </div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-[var(--muted)]">
          {cleared
            ? "This secret will be removed when you save."
            : saved
              ? "Saved. Leave blank to keep the current secret, or type a replacement."
              : "Not saved yet."}
        </p>
        {saved && !cleared && onClear ? (
          <button type="button" className="text-xs text-red-600 underline" onClick={onClear}>
            Clear secret
          </button>
        ) : null}
      </div>
    </Field>
  );
}

function StatusRow({ label, value, ok }: { label: string; value: string; ok: boolean }) {
  return (
    <div className="rounded-lg border border-[var(--border)] px-3 py-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-[var(--muted)]">{label}</p>
        <Badge tone={ok ? "good" : "warn"}>{ok ? "ready" : "missing"}</Badge>
      </div>
      <p className="mt-1 truncate text-sm">{value}</p>
    </div>
  );
}

function TestBadge({ result }: { result: TestResult }) {
  if (!result) return null;
  return (
    <span className="tabular text-sm text-[var(--muted)]">
      {result.ok ? `Pass · ${result.latencyMs ?? 0} ms` : `Fail · ${result.error}`}
    </span>
  );
}

function ChecklistItem({ done, label }: { done: boolean; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <CheckCircle2 className={`size-4 ${done ? "text-emerald-600" : "text-[var(--muted)]"}`} />
      {label}
    </li>
  );
}

function readDemoSettings(): {
  values: Record<string, string>;
  savedSecrets: Record<string, boolean>;
  secrets: Record<string, string>;
} {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { values: defaultSettingsMap(), savedSecrets: {}, secrets: {} };
    const parsed = JSON.parse(raw) as {
      values?: Record<string, string>;
      savedSecrets?: Record<string, boolean>;
      secrets?: Record<string, string>;
    };
    return {
      values: { ...defaultSettingsMap(), ...(parsed.values ?? {}) },
      savedSecrets: parsed.savedSecrets ?? {},
      secrets: parsed.secrets ?? {},
    };
  } catch {
    return { values: defaultSettingsMap(), savedSecrets: {}, secrets: {} };
  }
}

function stripSecretValues(values: Record<string, string>): Record<string, string> {
  const next = { ...values };
  for (const key of ["AI_API_KEY", "AI_FALLBACK_API_KEY", "SUPABASE_SERVICE_ROLE_KEY", "SCRAPE_CRON_SECRET"]) {
    next[key] = "";
  }
  return next;
}

function maskSavedSecrets(
  secrets: Record<string, string>,
  savedSecrets: Record<string, boolean>,
): Record<string, string> {
  const masks: Record<string, string> = {};
  for (const [key, saved] of Object.entries(savedSecrets)) {
    if (!saved) continue;
    const value = secrets[key] ?? "";
    masks[key] = maskSecret(value) || "••••••••";
  }
  return masks;
}

function persistDemoSettings(
  values: Record<string, string>,
  savedSecrets: Record<string, boolean>,
  secrets: Record<string, string>,
) {
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify({ values, savedSecrets, secrets }));
}
