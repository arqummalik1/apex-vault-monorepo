import { requireAdmin } from "@/lib/require-admin";
import {
  chatCompletionsUrl,
  isSafeAiBaseUrl,
  loadLiveSettingValues,
} from "@/lib/settings-store";

type TestBody = {
  baseUrl?: string;
  model?: string;
  apiKey?: string;
  fallback?: boolean;
};

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin.ok) {
    return Response.json({ error: admin.error }, { status: admin.status });
  }

  let body: TestBody = {};
  try {
    body = (await request.json()) as TestBody;
  } catch {
    body = {};
  }

  let baseUrl = (body.baseUrl ?? "").trim();
  let model = (body.model ?? "").trim();
  let apiKey = (body.apiKey ?? "").trim();

  if (!admin.demo) {
    try {
      const { values } = await loadLiveSettingValues();
      if (body.fallback) {
        baseUrl = baseUrl || values.AI_FALLBACK_BASE_URL || "";
        model = model || values.AI_FALLBACK_MODEL || "";
        apiKey = apiKey || values.AI_FALLBACK_API_KEY || "";
      } else {
        baseUrl = baseUrl || values.AI_BASE_URL || "";
        model = model || values.AI_MODEL || "";
        apiKey = apiKey || values.AI_API_KEY || "";
      }
    } catch (error) {
      return Response.json(
        { ok: false, error: error instanceof Error ? error.message : "Could not load AI settings." },
        { status: 500 },
      );
    }
  }

  if (!baseUrl || !model || !apiKey) {
    return Response.json(
      { ok: false, error: "Base URL, model, and API key are required to test the connection." },
      { status: 400 },
    );
  }
  if (!isSafeAiBaseUrl(baseUrl)) {
    return Response.json(
      { ok: false, error: "AI base URL must be a public HTTPS endpoint." },
      { status: 400 },
    );
  }

  const started = Date.now();
  try {
    const response = await fetch(chatCompletionsUrl(baseUrl), {
      method: "POST",
      redirect: "error",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: "ping" }],
        max_tokens: 1,
        max_completion_tokens: 1,
        temperature: 0,
      }),
      signal: AbortSignal.timeout(15000),
    });
    const latencyMs = Date.now() - started;
    const payload = (await response.json().catch(() => ({}))) as {
      error?: { message?: string } | string;
    };
    if (!response.ok) {
      const message =
        typeof payload.error === "string"
          ? payload.error
          : payload.error?.message || `Provider returned HTTP ${response.status}`;
      return Response.json({ ok: false, latencyMs, error: message }, { status: 200 });
    }
    return Response.json({ ok: true, latencyMs, model, status: response.status });
  } catch (error) {
    return Response.json({
      ok: false,
      latencyMs: Date.now() - started,
      error: error instanceof Error ? error.message : "Connection failed.",
    });
  }
}
