export const ADMIN_EMAIL = "admin@audentix.com";
export const DEMO_COOKIE = "apex_vault_admin_demo";
export const DEMO_STORAGE_KEY = "apex-vault-admin-demo-v1";
export const THEME_STORAGE_KEY = "apex-vault-admin-theme";

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return normalizeEmail(email) === ADMIN_EMAIL;
}

export function getSupabaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
}

export function getSupabaseAnonKey(): string {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    ""
  ).trim();
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseAnonKey());
}

export function isDemoModeAllowed(): boolean {
  return !isSupabaseConfigured();
}

export const ADMIN_REJECT_MESSAGE = "Access denied. This console is restricted to authorized administrators.";
