import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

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

const PRIMARY_MODEL = Deno.env.get('GROQ_MODEL') ?? 'llama-3.3-70b-versatile';
const FALLBACK_MODEL = 'openai/gpt-oss-120b';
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

async function groqParse(model: string, apiKey: string, source: Source, text: string): Promise<ParsedPerk[]> {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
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
  });
  if (!response.ok) return [];
  const payload = await response.json();
  const content = payload?.choices?.[0]?.message?.content;
  if (!content) return [];
  const parsed = JSON.parse(content) as { perks?: ParsedPerk[] };
  return parsed.perks ?? [];
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') {
    return Response.json({ error: 'method not allowed' }, { status: 405, headers: cors });
  }

  const cronSecret = Deno.env.get('SCRAPE_CRON_SECRET')?.trim() ?? '';
  const auth = req.headers.get('Authorization') ?? '';
  if (cronSecret.length < 16 || auth !== `Bearer ${cronSecret}`) {
    return Response.json({ error: 'unauthorized' }, { status: 401, headers: cors });
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  );

  const { data: run, error: runError } = await supabase
    .from('scrape_runs')
    .insert({ status: 'running', model: PRIMARY_MODEL })
    .select('*')
    .single();
  if (runError) {
    return Response.json({ error: runError.message }, { status: 500, headers: cors });
  }

  try {
    const apiKey = Deno.env.get('GROQ_API_KEY');
    if (!apiKey) throw new Error('GROQ_API_KEY is not set');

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
        const page = await fetch(source.url, { headers: { 'User-Agent': 'ApexVaultBot/1.0' } });
        const html = await page.text();
        const text = stripHtml(html);
        let parsed = await groqParse(PRIMARY_MODEL, apiKey, source, text);
        if (parsed.length === 0) parsed = await groqParse(FALLBACK_MODEL, apiKey, source, text);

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
            invite_note: 'Apply on the official page. Apex Vault does not invent promo codes.',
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
        notes: failures.join(' | ') || 'Daily Groq scrape completed',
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
