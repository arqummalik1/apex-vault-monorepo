import { createClient } from "@/lib/supabase/server";
import {
  SETTING_DEFINITIONS,
  defaultSettingsMap,
  isMaskedPlaceholder,
  toPublicRecords,
  type SettingRecord,
} from "@/lib/settings-catalog";

type SettingRow = {
  key: string;
  value: string | null;
  updated_at: string | null;
  updated_by: string | null;
};

export async function loadLiveSettingValues(): Promise<{
  values: Record<string, string>;
  meta: Record<string, { updatedAt: string | null; updatedBy: string | null }>;
}> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("admin_app_settings").select("key, value, updated_at, updated_by");
  if (error) throw new Error(error.message);

  const values = defaultSettingsMap();
  const meta: Record<string, { updatedAt: string | null; updatedBy: string | null }> = {};
  for (const row of (data ?? []) as SettingRow[]) {
    if (!(row.key in values) && !SETTING_DEFINITIONS.some((item) => item.key === row.key)) continue;
    values[row.key] = row.value ?? "";
    meta[row.key] = { updatedAt: row.updated_at, updatedBy: row.updated_by };
  }
  return { values, meta };
}

export async function loadPublicSettings(): Promise<SettingRecord[]> {
  const { values, meta } = await loadLiveSettingValues();
  return toPublicRecords(values, meta);
}

export const CLEAR_SECRET = "__CLEAR__";

export async function saveLiveSettings(
  incoming: Record<string, string>,
  updatedBy: string,
  clearSecrets: string[] = [],
): Promise<SettingRecord[]> {
  const { values } = await loadLiveSettingValues();
  const supabase = await createClient();
  const now = new Date().toISOString();
  const clear = new Set(clearSecrets);
  const rows = [];

  for (const definition of SETTING_DEFINITIONS) {
    const previous = values[definition.key] ?? definition.defaultValue;
    const next = incoming[definition.key];
    let value = previous;
    let changed = false;

    if (definition.isSecret && (clear.has(definition.key) || next === CLEAR_SECRET)) {
      value = "";
      changed = previous.trim() !== "";
    } else if (typeof next === "string") {
      if (definition.isSecret) {
        if (next.trim() && !isMaskedPlaceholder(next) && next !== CLEAR_SECRET) {
          value = next.trim();
          changed = value !== previous;
        }
      } else if (next !== previous) {
        value = next;
        changed = true;
      }
    }

    if (!changed) continue;
    rows.push({
      key: definition.key,
      value: value.trim() ? value : null,
      is_secret: definition.isSecret,
      category: definition.category,
      label: definition.label,
      description: definition.description,
      updated_at: now,
      updated_by: updatedBy,
    });
  }

  if (rows.length > 0) {
    const { error } = await supabase.from("admin_app_settings").upsert(rows, { onConflict: "key" });
    if (error) throw new Error(error.message);
  }
  return loadPublicSettings();
}

export async function readLiveSecret(key: string): Promise<string> {
  const envValue = process.env[key]?.trim() ?? "";
  try {
    const { values } = await loadLiveSettingValues();
    return (values[key] ?? "").trim() || envValue;
  } catch {
    return envValue;
  }
}

export function isSafeAiBaseUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return false;
    const host = url.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host.endsWith(".localhost") ||
      host.endsWith(".local") ||
      host === "127.0.0.1" ||
      host === "0.0.0.0" ||
      host === "::1" ||
      host === "metadata.google.internal"
    ) {
      return false;
    }
    if (/^(10\.|192\.168\.|169\.254\.|127\.)/.test(host)) return false;
    if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(host)) return false;
    return true;
  } catch {
    return false;
  }
}

export function chatCompletionsUrl(baseUrl: string): string {
  return `${baseUrl.replace(/\/$/, "")}/chat/completions`;
}
