import { getSupabaseUrl, isSupabaseConfigured } from "@/lib/admin";
import { requireAdmin } from "@/lib/require-admin";
import { readLiveSecret } from "@/lib/settings-store";

export async function POST() {
  const admin = await requireAdmin();
  if (!admin.ok) {
    return Response.json({ error: admin.error }, { status: admin.status });
  }

  if (admin.demo || !isSupabaseConfigured()) {
    return Response.json({ ok: true, demo: true, status: "success" });
  }

  const secret = await readLiveSecret("SCRAPE_CRON_SECRET");
  if (secret.length < 16) {
    return Response.json(
      { error: "SCRAPE_CRON_SECRET is not configured on the server." },
      { status: 503 },
    );
  }

  const url = `${getSupabaseUrl().replace(/\/$/, "")}/functions/v1/daily-perks-scraper`;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(120000),
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      return Response.json(
        { error: typeof payload.error === "string" ? payload.error : "Scraper request failed." },
        { status: response.status },
      );
    }

    return Response.json(payload);
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Scraper request failed." },
      { status: 504 },
    );
  }
}
