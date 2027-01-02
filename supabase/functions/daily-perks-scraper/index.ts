import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

import {
  chatCompletionsUrl,
  fallbackReady,
  loadAppControls,
  loadRuntimeSettings,
  type RuntimeSettings,
} from '../_shared/settings.ts';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

type Source = { id: string; name: string; url: string; category: string };
type ParsedPerk = {
  id: string;
  provider: string;
  title: string;
  summary: string;
  category: string;
  valueUsd: number;
  valueLabel: string;
  isFreeTier: boolean;
  zeroEquity: boolean;
  officialUrl: string;
  eligibility: string[];
  claimSteps: string[];
  tags: string[];
};

const MAX_SOURCES = 40;

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 12000);
}

function isAllowedSourceUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function primaryModel(settings: RuntimeSettings): string {
  return settings.AI_MODEL || settings.GROQ_MODEL || 'llama-3.3-70b-versatile';
}

function fallbackModel(settings: RuntimeSettings): string {
  return settings.AI_FALLBACK_MODEL || 'openai/gpt-oss-120b';
}

async function parseWithProvider(
  settings: RuntimeSettings,
  source: Source,
  text: string,
): Promise<ParsedPerk[]> {
  const provider = (settings.AI_PROVIDER || 'groq').toLowerCase();
  if (provider === 'anthropic') {
    const anthropicKey = settings.ANTHROPIC_API_KEY || settings.AI_API_KEY;
    if (anthropicKey) {
      const parsed = await anthropicParse(anthropicKey, primaryModel(settings), source, text);
      if (parsed.length > 0) return parsed;
    }
  } else {
    const primaryKey =
      provider === 'openai'
        ? settings.OPENAI_API_KEY || settings.AI_API_KEY
        : provider === 'openrouter'
          ? settings.OPENROUTER_API_KEY || settings.AI_API_KEY
          : settings.AI_API_KEY || settings.GROQ_API_KEY;
    const primaryBase =
      settings.AI_BASE_URL ||
      (provider === 'openai'
        ? 'https://api.openai.com/v1'
        : provider === 'openrouter'
          ? 'https://openrouter.ai/api/v1'
          : 'https://api.groq.com/openai/v1');
    if (primaryKey && primaryBase) {
      const parsed = await openAiCompatibleParse(chatCompletionsUrl(primaryBase), primaryKey, primaryModel(settings), source, text);
      if (parsed.length > 0) return parsed;
      if (!fallbackReady(settings)) {
        const retry = await openAiCompatibleParse(chatCompletionsUrl(primaryBase), primaryKey, fallbackModel(settings), source, text);
        if (retry.length > 0) return retry;
      }
    }
  }

  if (fallbackReady(settings)) {
    const parsed = await openAiCompatibleParse(
      chatCompletionsUrl(settings.AI_FALLBACK_BASE_URL),
      settings.AI_FALLBACK_API_KEY,
      settings.AI_FALLBACK_MODEL,
      source,
      text,
    );
    if (parsed.length > 0) return parsed;
  }
  return [];
}

async function anthropicParse(apiKey: string, model: string, source: Source, text: string): Promise<ParsedPerk[]> {
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        max_tokens: 2000,
        temperature: 0.1,
        messages: [
          {
            role: 'user',
            content:
              `Extract startup credit or free-tier programs from the page text. Never invent promo codes, amounts, or URLs. If the page does not describe a live program, return {"perks":[]}. Return JSON {"perks":[{id,provider,title,summary,category,valueUsd,valueLabel,isFreeTier,zeroEquity,officialUrl,eligibility,claimSteps,tags}]}.\n\nSource: ${source.name}\nURL: ${source.url}\nCategory hint: ${source.category}\n\nPage text:\n${text}`,
          },
        ],
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) return [];
    const payload = await response.json();
    const content = payload?.content?.[0]?.text;
    if (!content) return [];
    const jsonStart = content.indexOf('{');
    const jsonEnd = content.lastIndexOf('}');
    if (jsonStart < 0 || jsonEnd < 0) return [];
    const parsed = JSON.parse(content.slice(jsonStart, jsonEnd + 1)) as { perks?: ParsedPerk[] };
    return parsed.perks ?? [];
  } catch {
    return [];
  }
}

async function openAiCompatibleParse(
  url: string,
  apiKey: string,
  model: string,
  source: Source,
  text: string,
): Promise<ParsedPerk[]> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'Extract startup credit or free-tier programs from the page text. Never invent promo codes, amounts, or URLs. If the page does not describe a live program, return {"perks":[]}. Return JSON {"perks":[{id,provider,title,summary,category,valueUsd,valueLabel,isFreeTier,zeroEquity,officialUrl,eligibility,claimSteps,tags}]}. Use kebab-case ids. officialUrl must be the source URL unless the page names a more specific official application URL.',
          },
          {
            role: 'user',
            content: `Source: ${source.name}\nURL: ${source.url}\nCategory hint: ${source.category}\n\nPage text:\n${text}`,
          },
        ],
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) return [];
    const payload = await response.json();
    const content = payload?.choices?.[0]?.message?.content;
    if (!content) return [];
    const parsed = JSON.parse(content) as { perks?: ParsedPerk[] };
    return parsed.perks ?? [];
  } catch {
    return [];
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') {
    return Response.json({ error: 'method not allowed' }, { status: 405, headers: cors });
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  );
  const [settings, controls] = await Promise.all([loadRuntimeSettings(supabase), loadAppControls(supabase)]);

  const cronSecret = settings.SCRAPE_CRON_SECRET.trim();
  const auth = req.headers.get('Authorization') ?? '';
  if (cronSecret.length < 16 || auth !== `Bearer ${cronSecret}`) {
    return Response.json({ error: 'unauthorized' }, { status: 401, headers: cors });
  }

  if (controls.maintenance_mode) {
    return Response.json(
      { error: controls.maintenance_notice || 'Founderloot is undergoing scheduled maintenance.' },
      { status: 503, headers: cors },
    );
  }
  if (!controls.scrape_enabled) {
    return Response.json({ error: 'Daily scraper is disabled.' }, { status: 503, headers: cors });
  }

  const model = primaryModel(settings);
  const { data: run, error: runError } = await supabase
    .from('scrape_runs')
    .insert({ status: 'running', model })
    .select('*')
    .single();
  if (runError) {
    return Response.json({ error: runError.message }, { status: 500, headers: cors });
  }

  try {
    if (!(settings.AI_API_KEY || settings.GROQ_API_KEY || settings.OPENAI_API_KEY || settings.ANTHROPIC_API_KEY || settings.OPENROUTER_API_KEY || settings.AI_FALLBACK_API_KEY)) {
      throw new Error('AI API key is not set');
    }

    const { data: sources, error } = await supabase.from('scrape_sources').select('*').eq('active', true).limit(MAX_SOURCES);
    if (error) throw error;

    let sourcesChecked = 0;
    let newPerks = 0;
    let verifiedPerks = 0;
    const failures: string[] = [];

    for (const source of (sources ?? []) as Source[]) {
      sourcesChecked += 1;
      try {
        if (!isAllowedSourceUrl(source.url)) {
          throw new Error('source url must be https');
        }
        const page = await fetch(source.url, { headers: { 'User-Agent': 'FounderlootBot/1.0' } });
        const html = await page.text();
        const text = stripHtml(html);
        const parsed = await parseWithProvider(settings, source, text);

        for (const perk of parsed.slice(0, 8)) {
          if (!perk.id || !perk.officialUrl?.startsWith('https://')) continue;
          const { data: existing } = await supabase.from('perks').select('id').eq('id', perk.id).maybeSingle();
          const row = {
            id: perk.id.slice(0, 80),
            provider: String(perk.provider ?? '').slice(0, 120),
            title: String(perk.title ?? '').slice(0, 180),
            summary: String(perk.summary ?? '').slice(0, 1200),
            category: perk.category || source.category,
            value_usd: Number(perk.valueUsd ?? 0),
            value_label: perk.valueLabel || 'See official page',
            is_free_tier: Boolean(perk.isFreeTier),
            zero_equity: perk.zeroEquity !== false,
            verified: true,
            featured: false,
            official_url: perk.officialUrl,
            invite_code: null,
            invite_note: 'Apply on the official page. Founderloot does not invent promo codes.',
            eligibility: perk.eligibility ?? [],
            claim_steps: perk.claimSteps ?? [],
            tags: perk.tags ?? [],
            scraped_at: new Date().toISOString(),
            source_name: source.name,
            updated_at: new Date().toISOString(),
          };
          const { error: upsertError } = await supabase.from('perks').upsert(row);
          if (upsertError) throw upsertError;
          verifiedPerks += 1;
          if (!existing) newPerks += 1;
        }

        await supabase.from('scrape_sources').update({ last_checked_at: new Date().toISOString() }).eq('id', source.id);
      } catch (sourceError) {
        failures.push(`${source.name}: ${sourceError instanceof Error ? sourceError.message : 'failed'}`);
      }
    }

    const status = failures.length === 0 ? 'success' : verifiedPerks > 0 ? 'partial' : 'failed';
    await supabase
      .from('scrape_runs')
      .update({
        finished_at: new Date().toISOString(),
        status,
        sources_checked: sourcesChecked,
        new_perks: newPerks,
        verified_perks: verifiedPerks,
        notes: failures.join(' | ') || 'Daily scrape completed',
      })
      .eq('id', run.id);

    return Response.json({ status, sourcesChecked, newPerks, verifiedPerks, failures }, { headers: cors });
  } catch (error) {
    await supabase
      .from('scrape_runs')
      .update({
        finished_at: new Date().toISOString(),
        status: 'failed',
        notes: error instanceof Error ? error.message : 'scrape failed',
      })
      .eq('id', run.id);
    return Response.json({ error: error instanceof Error ? error.message : 'scrape failed' }, { status: 500, headers: cors });
  }
});
