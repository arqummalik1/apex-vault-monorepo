import { getSupabaseAnonKey, getSupabaseUrl, isSupabaseConfigured } from "@/lib/admin";
import { requireAdmin } from "@/lib/require-admin";
import { readLiveSecret } from "@/lib/settings-store";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin.ok) {
    return Response.json({ error: admin.error }, { status: admin.status });
  }

  if (admin.demo || !isSupabaseConfigured()) {
    return Response.json({
      supabase: "demo",
      edgeFunctions: "demo",
      adminRls: "demo",
      scrapeSecret: Boolean(process.env.SCRAPE_CRON_SECRET),
    });
  }

  let supabaseStatus = "error";
  let rlsStatus = "error";
  let edgeStatus = "error";

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("perks").select("id").limit(1);
    supabaseStatus = error ? error.message : "ok";
    const rpc = await supabase.rpc("is_apex_admin");
    rlsStatus = rpc.error ? rpc.error.message : rpc.data === true ? "ok" : "not admin";
  } catch (error) {
    supabaseStatus = error instanceof Error ? error.message : "error";
  }

  try {
    const response = await fetch(`${getSupabaseUrl()}/functions/v1/daily-perks-scraper`, {
      method: "OPTIONS",
      headers: { apikey: getSupabaseAnonKey() },
      signal: AbortSignal.timeout(30000),
    });
    edgeStatus = response.ok || response.status === 405 || response.status === 401 ? "reachable" : `http ${response.status}`;
  } catch {
    edgeStatus = "unreachable";
  }

  return Response.json({
    supabase: supabaseStatus,
    edgeFunctions: edgeStatus,
    adminRls: rlsStatus,
    scrapeSecret: Boolean(await readLiveSecret("SCRAPE_CRON_SECRET")),
  });
}
