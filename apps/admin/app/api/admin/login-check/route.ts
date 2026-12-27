import { ADMIN_REJECT_MESSAGE, isAdminEmail, normalizeEmail } from "@/lib/admin";

export async function POST(request: Request) {
  let email = "";
  try {
    const body = (await request.json()) as { email?: string };
    email = typeof body.email === "string" ? body.email : "";
  } catch {
    return Response.json({ error: "Enter the admin email." }, { status: 400 });
  }

  if (!isAdminEmail(email)) {
    return Response.json({ error: ADMIN_REJECT_MESSAGE }, { status: 403 });
  }

  return Response.json({ ok: true, email: normalizeEmail(email) });
}
