import { getSupabaseUrl } from "@/lib/admin";
import { requireAdmin } from "@/lib/require-admin";
import { readLiveSecret } from "@/lib/settings-store";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin.ok) {
    return Response.json({ error: admin.error }, { status: admin.status });
  }
  if (admin.demo) {
    return Response.json({ emails: {} });
  }

  const serviceKey = await readLiveSecret("SUPABASE_SERVICE_ROLE_KEY");
  if (!serviceKey) {
    return Response.json({ emails: {}, note: "Service role key not configured." });
  }

  try {
    const response = await fetch(`${getSupabaseUrl()}/auth/v1/admin/users?per_page=1000`, {
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      return Response.json({ emails: {} }, { status: 200 });
    }

    const payload = (await response.json()) as { users?: Array<{ id: string; email?: string }> };
    const emails: Record<string, string> = {};
    for (const user of payload.users ?? []) {
      if (user.id && user.email) emails[user.id] = user.email;
    }
    return Response.json({ emails });
  } catch (error) {
    return Response.json(
      { emails: {}, error: error instanceof Error ? error.message : "Directory lookup failed." },
      { status: 200 },
    );
  }
}
