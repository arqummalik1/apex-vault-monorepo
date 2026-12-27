export const SETTINGS_STORAGE_KEY = "apex-vault-admin-settings-v1";

export type SettingCategory = "ai" | "supabase" | "oauth";

export type SettingDefinition = {
  key: string;
  isSecret: boolean;
  category: SettingCategory;
  label: string;
  description: string;
  defaultValue: string;
};

export type SettingRecord = SettingDefinition & {
  value: string;
  configured: boolean;
  masked: string;
  updatedAt: string | null;
  updatedBy: string | null;
};

export const AI_PRESETS = {
  groq: {
    label: "Groq",
    baseUrl: "https://api.groq.com/openai/v1",
    model: "llama-3.3-70b-versatile",
  },
  openai: {
    label: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
  },
  openrouter: {
    label: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    model: "openai/gpt-4o-mini",
  },
  together: {
    label: "Together AI",
    baseUrl: "https://api.together.xyz/v1",
    model: "meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo",
  },
  deepseek: {
    label: "DeepSeek",
    baseUrl: "https://api.deepseek.com/v1",
    model: "deepseek-chat",
  },
  custom: {
    label: "Custom OpenAI-Compatible",
    baseUrl: "",
    model: "",
  },
} as const;

export type AiPresetId = keyof typeof AI_PRESETS;

export const SETTING_DEFINITIONS: SettingDefinition[] = [
  { key: "AI_PROVIDER", isSecret: false, category: "ai", label: "AI provider", description: "Primary OpenAI-compatible provider preset.", defaultValue: "groq" },
  { key: "AI_API_KEY", isSecret: true, category: "ai", label: "AI API key", description: "Secret key for the primary AI provider.", defaultValue: "" },
  { key: "AI_BASE_URL", isSecret: false, category: "ai", label: "AI base URL", description: "OpenAI-compatible base URL for the primary provider.", defaultValue: AI_PRESETS.groq.baseUrl },
  { key: "AI_MODEL", isSecret: false, category: "ai", label: "AI model", description: "Model ID used by concierge and scraper parsing.", defaultValue: AI_PRESETS.groq.model },
  { key: "AI_FALLBACK_BASE_URL", isSecret: false, category: "ai", label: "Fallback base URL", description: "Optional fallback OpenAI-compatible base URL.", defaultValue: "" },
  { key: "AI_FALLBACK_MODEL", isSecret: false, category: "ai", label: "Fallback model", description: "Optional fallback model ID.", defaultValue: "" },
  { key: "AI_FALLBACK_API_KEY", isSecret: true, category: "ai", label: "Fallback API key", description: "Optional fallback provider API key.", defaultValue: "" },
  { key: "NEXT_PUBLIC_SUPABASE_URL", isSecret: false, category: "supabase", label: "Supabase URL", description: "Public Supabase project URL for the admin dashboard.", defaultValue: "https://wcajtlhtwjwrdfgkvabv.supabase.co" },
  { key: "NEXT_PUBLIC_SUPABASE_ANON_KEY", isSecret: false, category: "supabase", label: "Supabase anon key", description: "Public anon or publishable key for browser clients.", defaultValue: "" },
  { key: "SUPABASE_SERVICE_ROLE_KEY", isSecret: true, category: "supabase", label: "Service role key", description: "Optional server-only key used to look up founder emails.", defaultValue: "" },
  { key: "SCRAPE_CRON_SECRET", isSecret: true, category: "supabase", label: "Scrape cron secret", description: "Bearer secret required by the daily-perks-scraper Edge Function.", defaultValue: "" },
  { key: "EXPO_PUBLIC_SUPABASE_URL", isSecret: false, category: "supabase", label: "Expo Supabase URL", description: "Public Supabase URL copied into the Expo/EAS env.", defaultValue: "https://wcajtlhtwjwrdfgkvabv.supabase.co" },
  { key: "EXPO_PUBLIC_SUPABASE_ANON_KEY", isSecret: false, category: "supabase", label: "Expo anon key", description: "Public anon key copied into the Expo/EAS env.", defaultValue: "" },
  { key: "GOOGLE_OAUTH_CLIENT_ID", isSecret: false, category: "oauth", label: "Google OAuth client ID", description: "Google OAuth client ID used by the consumer app.", defaultValue: "" },
  { key: "APPLE_BUNDLE_ID", isSecret: false, category: "oauth", label: "Apple bundle ID", description: "iOS bundle identifier for Sign in with Apple.", defaultValue: "com.apexvault.app" },
  { key: "OAUTH_REDIRECT_URLS", isSecret: false, category: "oauth", label: "OAuth redirect URLs", description: "One redirect URL per line.", defaultValue: "" },
];

export function maskSecret(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (trimmed.length <= 4) return "••••••••";
  return `••••••••${trimmed.slice(-4)}`;
}

export function isMaskedPlaceholder(value: string): boolean {
  return /^•{4,}/.test(value.trim());
}

export function defaultSettingsMap(): Record<string, string> {
  return Object.fromEntries(SETTING_DEFINITIONS.map((item) => [item.key, item.defaultValue]));
}

export function toPublicRecords(
  values: Record<string, string>,
  meta: Record<string, { updatedAt?: string | null; updatedBy?: string | null }> = {},
): SettingRecord[] {
  return SETTING_DEFINITIONS.map((definition) => {
    const value = values[definition.key] ?? definition.defaultValue;
    const configured = Boolean(value.trim());
    return {
      ...definition,
      value: definition.isSecret ? "" : value,
      configured,
      masked: definition.isSecret ? maskSecret(value) : value,
      updatedAt: meta[definition.key]?.updatedAt ?? null,
      updatedBy: meta[definition.key]?.updatedBy ?? null,
    };
  });
}
