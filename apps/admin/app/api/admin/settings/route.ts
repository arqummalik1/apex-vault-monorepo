import { requireAdmin } from "@/lib/require-admin";
import { loadPublicSettings, saveLiveSettings } from "@/lib/settings-store";
import { getSupabaseAnonKey, getSupabaseUrl, isSupabaseConfigured } from "@/lib/admin";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin.ok) {
    return Response.json({ error: admin.error }, { status: admin.status });
  }

  if (admin.demo) {
    return Response.json({
      demo: true,
      env: envStatus(),
    });
  }

  try {
    const settings = await loadPublicSettings();
    return Response.json({ demo: false, settings, env: envStatus() });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Could not load settings." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  const admin = await requireAdmin();
  if (!admin.ok) {
    return Response.json({ error: admin.error }, { status: admin.status });
  }

  let body: { values?: Record<string, string>; clearSecrets?: string[] };
  try {
    body = (await request.json()) as { values?: Record<string, string>; clearSecrets?: string[] };
  } catch {
    return Response.json({ error: "Invalid settings payload." }, { status: 400 });
  }

  if (admin.demo) {
    return Response.json({ error: "Demo Mode saves locally in the browser." }, { status: 400 });
  }

  try {
    const settings = await saveLiveSettings(body.values ?? {}, admin.email, body.clearSecrets ?? []);
    return Response.json({ ok: true, settings });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Could not save settings." },
      { status: 500 },
    );
  }
}

function envStatus() {
  return {
    supabaseUrl: getSupabaseUrl() || "https://wcajtlhtwjwrdfgkvabv.supabase.co",
    supabaseConfigured: isSupabaseConfigured(),
    anonKeyConfigured: Boolean(getSupabaseAnonKey()),
    serviceRoleConfigured: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()),
    scrapeSecretConfigured: Boolean(process.env.SCRAPE_CRON_SECRET?.trim()),
  };
}
