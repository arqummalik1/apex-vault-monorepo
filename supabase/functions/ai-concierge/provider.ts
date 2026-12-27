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
  'You are Apex Vault Concierge. Use only the supplied catalog and founder profile. Never invent promo codes or claim a founder qualifies when a published rule is unmet. If they do not qualify, say so and recommend alternatives they can use today. Return JSON: reply, perkIds, totalSavingsUsd, draftAnswers, navigation.';

function providerName(): AiProviderName {
  const value = (Deno.env.get('AI_PROVIDER') ?? 'groq').toLowerCase();
  if (value === 'openai' || value === 'anthropic' || value === 'openrouter') return value;
  return 'groq';
}

function apiKey(provider: AiProviderName): string | null {
  if (provider === 'openai') return Deno.env.get('OPENAI_API_KEY') ?? Deno.env.get('AI_API_KEY') ?? null;
  if (provider === 'anthropic') return Deno.env.get('ANTHROPIC_API_KEY') ?? Deno.env.get('AI_API_KEY') ?? null;
  if (provider === 'openrouter') return Deno.env.get('OPENROUTER_API_KEY') ?? Deno.env.get('AI_API_KEY') ?? null;
  return Deno.env.get('GROQ_API_KEY') ?? Deno.env.get('AI_API_KEY') ?? null;
}

function models(provider: AiProviderName): string[] {
  const configured = Deno.env.get('AI_MODEL') ?? Deno.env.get('GROQ_MODEL');
  if (provider === 'openai') return [configured ?? 'gpt-4o-mini'];
  if (provider === 'anthropic') return [configured ?? 'claude-3-5-haiku-latest'];
  if (provider === 'openrouter') return [configured ?? 'openai/gpt-4o-mini'];
  return [configured ?? 'llama-3.3-70b-versatile', 'openai/gpt-oss-120b'];
}

async function openAiCompatible(
  url: string,
  key: string,
  model: string,
  messages: ChatMessage[],
  extraHeaders: Record<string, string> = {},
): Promise<AiJsonResult | null> {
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
  });
  if (!response.ok) return null;
  const payload = await response.json();
  const content = payload?.choices?.[0]?.message?.content;
  if (!content) return null;
  return JSON.parse(content) as AiJsonResult;
}

async function anthropicChat(key: string, model: string, messages: ChatMessage[]): Promise<AiJsonResult | null> {
  const system = messages.find((message) => message.role === 'system')?.content ?? SYSTEM_PROMPT;
  const user = messages.filter((message) => message.role === 'user').map((message) => message.content).join('\n\n');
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
  });
  if (!response.ok) return null;
  const payload = await response.json();
  const content = payload?.content?.[0]?.text;
  if (!content) return null;
  const jsonStart = content.indexOf('{');
  const jsonEnd = content.lastIndexOf('}');
  if (jsonStart < 0 || jsonEnd < 0) return null;
  return JSON.parse(content.slice(jsonStart, jsonEnd + 1)) as AiJsonResult;
}

export async function completeConciergeJson(userContent: string): Promise<{ result: AiJsonResult; engine: string } | null> {
  const provider = providerName();
  const key = apiKey(provider);
  if (!key) return null;

  const messages: ChatMessage[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: userContent },
  ];

  for (const model of models(provider)) {
    const result =
      provider === 'anthropic'
        ? await anthropicChat(key, model, messages)
        : await openAiCompatible(
            provider === 'groq'
              ? 'https://api.groq.com/openai/v1/chat/completions'
              : provider === 'openrouter'
                ? 'https://openrouter.ai/api/v1/chat/completions'
                : 'https://api.openai.com/v1/chat/completions',
            key,
            model,
            messages,
          );
    if (result?.reply) {
      return { result, engine: `${provider}-edge` };
    }
  }

  return null;
}

export function missingProviderSecret(): string | null {
  const provider = providerName();
  return apiKey(provider) ? null : `${provider} API key is not set`;
}
