import { createClient, type SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

export type RuntimeSettings = {
  AI_PROVIDER: string;
  AI_API_KEY: string;
  AI_BASE_URL: string;
  AI_MODEL: string;
  AI_FALLBACK_BASE_URL: string;
  AI_FALLBACK_MODEL: string;
  AI_FALLBACK_API_KEY: string;
  SCRAPE_CRON_SECRET: string;
  GROQ_API_KEY: string;
  GROQ_MODEL: string;
  OPENAI_API_KEY: string;
  ANTHROPIC_API_KEY: string;
  OPENROUTER_API_KEY: string;
};

export type AppControls = {
  maintenance_mode: boolean;
  maintenance_notice: string;
  concierge_enabled: boolean;
  community_feed_enabled: boolean;
  scrape_enabled: boolean;
  catalog_sync_status: string;
};

const SETTING_KEYS: (keyof RuntimeSettings)[] = [
  'AI_PROVIDER',
  'AI_API_KEY',
  'AI_BASE_URL',
  'AI_MODEL',
  'AI_FALLBACK_BASE_URL',
  'AI_FALLBACK_MODEL',
  'AI_FALLBACK_API_KEY',
  'SCRAPE_CRON_SECRET',
  'GROQ_API_KEY',
  'GROQ_MODEL',
  'OPENAI_API_KEY',
  'ANTHROPIC_API_KEY',
  'OPENROUTER_API_KEY',
];

const DEFAULT_CONTROLS: AppControls = {
  maintenance_mode: false,
  maintenance_notice: 'Founderloot is undergoing scheduled maintenance.',
  concierge_enabled: true,
  community_feed_enabled: true,
  scrape_enabled: true,
  catalog_sync_status: 'Catalog is in sync with the last successful scrape.',
};

function envValue(key: string): string {
  return (Deno.env.get(key) ?? '').trim();
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1') return true;
    if (normalized === 'false' || normalized === '0') return false;
  }
  return fallback;
}

function asString(value: unknown, fallback: string): string {
  if (typeof value === 'string') return value;
  if (value == null) return fallback;
  return String(value);
}

export function serviceClient(): SupabaseClient {
  return createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
}

export async function loadRuntimeSettings(client: SupabaseClient = serviceClient()): Promise<RuntimeSettings> {
  const values = Object.fromEntries(SETTING_KEYS.map((key) => [key, envValue(key)])) as RuntimeSettings;

  try {
    const { data, error } = await client.from('admin_app_settings').select('key, value');
    if (!error) {
      for (const row of data ?? []) {
        const key = String(row.key ?? '') as keyof RuntimeSettings;
        if (!SETTING_KEYS.includes(key)) continue;
        // A stored row wins even when blank, so an admin-cleared secret does not
        // silently fall back to a leftover Edge Function environment value.
        values[key] = typeof row.value === 'string' ? row.value.trim() : '';
      }
    }
  } catch {
    // Keep Deno.env fallbacks when the settings table is unavailable.
  }

  if (!values.AI_API_KEY) {
    const provider = (values.AI_PROVIDER || 'groq').toLowerCase();
    if (provider === 'openai') values.AI_API_KEY = values.OPENAI_API_KEY;
    else if (provider === 'anthropic') values.AI_API_KEY = values.ANTHROPIC_API_KEY;
    else if (provider === 'openrouter') values.AI_API_KEY = values.OPENROUTER_API_KEY;
    else values.AI_API_KEY = values.GROQ_API_KEY;
  }
  if (!values.AI_MODEL && values.GROQ_MODEL) values.AI_MODEL = values.GROQ_MODEL;
  if (!values.AI_PROVIDER) values.AI_PROVIDER = 'groq';
  if (!values.AI_BASE_URL) {
    const provider = values.AI_PROVIDER.toLowerCase();
    values.AI_BASE_URL =
      provider === 'openai'
        ? 'https://api.openai.com/v1'
        : provider === 'openrouter'
          ? 'https://openrouter.ai/api/v1'
          : provider === 'anthropic'
            ? ''
            : 'https://api.groq.com/openai/v1';
  }

  return values;
}

const FAIL_CLOSED_CONTROLS: AppControls = {
  ...DEFAULT_CONTROLS,
  maintenance_mode: true,
  concierge_enabled: false,
  community_feed_enabled: false,
  scrape_enabled: false,
};

export async function loadAppControls(client: SupabaseClient = serviceClient()): Promise<AppControls> {
  const controls = { ...DEFAULT_CONTROLS };
  try {
    const { data, error } = await client.from('app_settings').select('key, value');
    if (error || !data) return { ...FAIL_CLOSED_CONTROLS };
    for (const row of data) {
      const key = String(row.key ?? '') as keyof AppControls;
      if (!(key in controls)) continue;
      if (key === 'maintenance_notice' || key === 'catalog_sync_status') {
        controls[key] = asString(row.value, controls[key]);
      } else {
        controls[key] = asBoolean(row.value, controls[key] as boolean);
      }
    }
  } catch {
    return { ...FAIL_CLOSED_CONTROLS };
  }
  return controls;
}

export function fallbackReady(settings: RuntimeSettings): boolean {
  return Boolean(settings.AI_FALLBACK_BASE_URL && settings.AI_FALLBACK_API_KEY && settings.AI_FALLBACK_MODEL);
}

export function chatCompletionsUrl(baseUrl: string): string {
  return `${baseUrl.replace(/\/$/, '')}/chat/completions`;
}
