import {
  chatCompletionsUrl,
  fallbackReady,
  loadRuntimeSettings,
  type RuntimeSettings,
} from '../_shared/settings.ts';

export type AiProviderName = 'groq' | 'openai' | 'anthropic' | 'openrouter';

export type AiJsonResult = {
  reply?: string;
  perkIds?: string[];
  totalSavingsUsd?: number;
  draftAnswers?: string;
  navigation?: string[];
};

type ChatMessage = { role: 'system' | 'user'; content: string };

const SYSTEM_PROMPT =
  'You are Founderloot Concierge. Use only the supplied catalog and founder profile. Never invent promo codes or claim a founder qualifies when a published rule is unmet. If they do not qualify, say so and recommend alternatives they can use today. Return JSON: reply, perkIds, totalSavingsUsd, draftAnswers, navigation.';

function providerName(settings: RuntimeSettings): AiProviderName {
  const value = (settings.AI_PROVIDER || 'groq').toLowerCase();
  if (value === 'openai' || value === 'anthropic' || value === 'openrouter') return value;
  return 'groq';
}

function apiKey(settings: RuntimeSettings, provider: AiProviderName): string | null {
  if (provider === 'openai') return settings.OPENAI_API_KEY || settings.AI_API_KEY || null;
  if (provider === 'anthropic') return settings.ANTHROPIC_API_KEY || settings.AI_API_KEY || null;
  if (provider === 'openrouter') return settings.OPENROUTER_API_KEY || settings.AI_API_KEY || null;
  return settings.AI_API_KEY || settings.GROQ_API_KEY || null;
}

function models(settings: RuntimeSettings, provider: AiProviderName): string[] {
  const configured = settings.AI_MODEL || settings.GROQ_MODEL;
  if (provider === 'openai') return [configured || 'gpt-4o-mini'];
  if (provider === 'anthropic') return [configured || 'claude-3-5-haiku-latest'];
  if (provider === 'openrouter') return [configured || 'openai/gpt-4o-mini'];
  return [configured || 'llama-3.3-70b-versatile', 'openai/gpt-oss-120b'];
}

function primaryUrl(settings: RuntimeSettings, provider: AiProviderName): string {
  if (settings.AI_BASE_URL) return chatCompletionsUrl(settings.AI_BASE_URL);
  if (provider === 'openrouter') return 'https://openrouter.ai/api/v1/chat/completions';
  if (provider === 'openai') return 'https://api.openai.com/v1/chat/completions';
  return 'https://api.groq.com/openai/v1/chat/completions';
}

async function openAiCompatible(
  url: string,
  key: string,
  model: string,
  messages: ChatMessage[],
  extraHeaders: Record<string, string> = {},
): Promise<AiJsonResult | null> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        ...extraHeaders,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages,
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) return null;
    const payload = await response.json();
    const content = payload?.choices?.[0]?.message?.content;
    if (!content) return null;
    return JSON.parse(content) as AiJsonResult;
  } catch {
    return null;
  }
}

async function anthropicChat(key: string, model: string, messages: ChatMessage[]): Promise<AiJsonResult | null> {
  const system = messages.find((message) => message.role === 'system')?.content ?? SYSTEM_PROMPT;
  const user = messages.filter((message) => message.role === 'user').map((message) => message.content).join('\n\n');
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        max_tokens: 1200,
        temperature: 0.2,
        system,
        messages: [{ role: 'user', content: `${user}\n\nReturn only JSON.` }],
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) return null;
    const payload = await response.json();
    const content = payload?.content?.[0]?.text;
    if (!content) return null;
    const jsonStart = content.indexOf('{');
    const jsonEnd = content.lastIndexOf('}');
    if (jsonStart < 0 || jsonEnd < 0) return null;
    return JSON.parse(content.slice(jsonStart, jsonEnd + 1)) as AiJsonResult;
  } catch {
    return null;
  }
}

async function completeWithEndpoint(
  provider: AiProviderName,
  url: string,
  key: string,
  modelList: string[],
  messages: ChatMessage[],
): Promise<AiJsonResult | null> {
  for (const model of modelList) {
    const result =
      provider === 'anthropic'
        ? await anthropicChat(key, model, messages)
        : await openAiCompatible(url, key, model, messages);
    if (result?.reply) return result;
  }
  return null;
}

export async function completeConciergeJson(
  userContent: string,
  settings?: RuntimeSettings,
): Promise<{ result: AiJsonResult; engine: string } | null> {
  const runtime = settings ?? (await loadRuntimeSettings());
  const provider = providerName(runtime);
  const key = apiKey(runtime, provider);
  const messages: ChatMessage[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: userContent },
  ];

  if (key) {
    try {
      const primary = await completeWithEndpoint(provider, primaryUrl(runtime, provider), key, models(runtime, provider), messages);
      if (primary?.reply) return { result: primary, engine: `${provider}-edge` };
    } catch {
      // Continue to the fallback provider when the primary request throws.
    }
  }

  if (fallbackReady(runtime)) {
    const fallback = await openAiCompatible(
      chatCompletionsUrl(runtime.AI_FALLBACK_BASE_URL),
      runtime.AI_FALLBACK_API_KEY,
      runtime.AI_FALLBACK_MODEL,
      messages,
    );
    if (fallback?.reply) return { result: fallback, engine: 'fallback-edge' };
  }

  return null;
}

export async function missingProviderSecret(settings?: RuntimeSettings): Promise<string | null> {
  const runtime = settings ?? (await loadRuntimeSettings());
  const provider = providerName(runtime);
  if (apiKey(runtime, provider)) return null;
  if (fallbackReady(runtime)) return null;
  return `${provider} API key is not set`;
}
