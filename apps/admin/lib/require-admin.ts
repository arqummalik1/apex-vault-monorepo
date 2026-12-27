import { cookies } from "next/headers";
import { DEMO_COOKIE, isAdminEmail, isDemoModeAllowed, isSupabaseConfigured } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

export async function requireAdmin(): Promise<
  { ok: true; email: string; demo: boolean } | { ok: false; status: number; error: string }
> {
  if (isDemoModeAllowed()) {
    const cookieStore = await cookies();
    if (cookieStore.get(DEMO_COOKIE)?.value === "1") {
      return { ok: true, email: "demo@apexvault.local", demo: true };
    }
    return { ok: false, status: 401, error: "Admin session required." };
  }

  if (!isSupabaseConfigured()) {
    return { ok: false, status: 503, error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) {
    return { ok: false, status: 401, error: "Admin session required." };
  }
  const email = typeof data.claims.email === "string" ? data.claims.email : "";
  if (!isAdminEmail(email)) {
    return { ok: false, status: 403, error: "Access denied. This console is restricted to authorized administrators." };
  }
  return { ok: true, email, demo: false };
}
