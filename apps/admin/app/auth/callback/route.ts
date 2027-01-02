import { NextResponse } from "next/server";
import { isAdminEmail, isSupabaseConfigured } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const rawNext = url.searchParams.get("next") ?? "/";
  const decodedNext = (() => {
    try {
      return decodeURIComponent(rawNext);
    } catch {
      return "";
    }
  })();
  const next =
    decodedNext.startsWith("/") &&
    !decodedNext.startsWith("//") &&
    !decodedNext.startsWith("/\\") &&
    !decodedNext.includes("\\") &&
    !/[\u0000-\u001F\u007F]/.test(decodedNext)
      ? decodedNext
      : "/";

  if (!isSupabaseConfigured() || !code) {
    return NextResponse.redirect(new URL("/login", url.origin));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(new URL("/login?error=callback", url.origin));
  }

  const { data } = await supabase.auth.getClaims();
  const email = typeof data?.claims?.email === "string" ? data.claims.email : "";
  if (!isAdminEmail(email)) {
    await supabase.auth.signOut();
    return NextResponse.redirect(new URL("/login?error=allowlist", url.origin));
  }

  return NextResponse.redirect(new URL(next, url.origin));
}
