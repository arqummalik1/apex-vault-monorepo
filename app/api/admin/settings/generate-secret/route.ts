import { randomBytes } from "crypto";
import { requireAdmin } from "@/lib/require-admin";
import { saveLiveSettings } from "@/lib/settings-store";

export async function POST() {
  const admin = await requireAdmin();
  if (!admin.ok) {
    return Response.json({ error: admin.error }, { status: admin.status });
  }

  const secret = randomBytes(24).toString("base64url").slice(0, 32);

  if (admin.demo) {
    return Response.json({ secret, demo: true });
  }

  try {
    await saveLiveSettings({ SCRAPE_CRON_SECRET: secret }, admin.email);
    return Response.json({ secret, demo: false });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Could not save generated secret." },
      { status: 500 },
    );
  }
}
