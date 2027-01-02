import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

import { loadAppControls, loadRuntimeSettings, serviceClient } from '../_shared/settings.ts';
import { completeConciergeJson, missingProviderSecret } from './provider.ts';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

type PerkRow = {
  id: string;
  provider: string;
  title: string;
  summary: string;
  category: string;
  value_usd: number;
  value_label: string;
  is_free_tier: boolean;
  official_url: string;
  eligibility: string[] | null;
  claim_steps: string[] | null;
};

const MAX_QUERY_CHARS = 2000;
const MAX_REQUESTS_PER_HOUR = 20;

function bearerToken(header: string | null): string | null {
  if (!header) return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') {
    return Response.json({ error: 'method not allowed' }, { status: 405, headers: cors });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const token = bearerToken(req.headers.get('Authorization'));

    if (!token || token === anonKey) {
      return Response.json({ error: 'unauthorized' }, { status: 401, headers: cors });
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: userData, error: userError } = await userClient.auth.getUser(token);
    const userId = userData.user?.id;
    if (userError || !userId) {
      return Response.json({ error: 'unauthorized' }, { status: 401, headers: cors });
    }

    const raw = await req.text();
    if (raw.length > 8000) {
      return Response.json({ error: 'request too large' }, { status: 413, headers: cors });
    }

    let query = '';
    let perkId: string | null = null;
    let profile: unknown = null;
    try {
      const body = JSON.parse(raw) as { query?: string; perkId?: string | null; profile?: unknown };
      query = String(body.query ?? '').trim();
      perkId = body.perkId ? String(body.perkId) : null;
      profile = body.profile ?? null;
    } catch {
      return Response.json({ error: 'invalid json' }, { status: 400, headers: cors });
    }

    if (query.length < 3 || query.length > MAX_QUERY_CHARS) {
      return Response.json({ error: 'query must be between 3 and 2000 characters' }, { status: 400, headers: cors });
    }

    const supabase = serviceKey ? serviceClient() : createClient(supabaseUrl, serviceKey);
    const [runtimeSettings, controls] = await Promise.all([loadRuntimeSettings(supabase), loadAppControls(supabase)]);
    if (controls.maintenance_mode) {
      return Response.json(
        { error: controls.maintenance_notice || 'Founderloot is undergoing scheduled maintenance.' },
        { status: 503, headers: cors },
      );
    }
    if (!controls.concierge_enabled) {
      return Response.json({ error: 'AI concierge is disabled.' }, { status: 503, headers: cors });
    }

    const missing = await missingProviderSecret(runtimeSettings);
    if (missing) {
      return Response.json({ error: missing }, { status: 500, headers: cors });
    }
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count, error: countError } = await supabase
      .from('ai_conversations')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', since);
    if (countError) throw countError;
    if ((count ?? 0) >= MAX_REQUESTS_PER_HOUR) {
      return Response.json({ error: 'rate limit exceeded' }, { status: 429, headers: cors });
    }

    const { data, error } = await supabase.from('perks').select('*').eq('verified', true).eq('is_active', true);
    if (error) throw error;
    const perks = (data ?? []) as PerkRow[];
    const catalog = perks
      .map(
        (perk) =>
          `${perk.id} | ${perk.provider} | ${perk.title} | ${perk.value_label} | ${perk.summary} | eligibility: ${(perk.eligibility ?? []).join('; ')} | steps: ${(perk.claim_steps ?? []).join(' > ')}`,
      )
      .join('\n')
      .slice(0, 24000);

    const completed = await completeConciergeJson(
      [
        `Founder request:\n${query}`,
        perkId ? `Focus perk id: ${perkId}` : 'No focus perk.',
        `Eligibility profile:\n${JSON.stringify(profile)}`,
        `Catalog:\n${catalog}`,
        'If the founder does not qualify, say so plainly and recommend alternatives they can use today.',
        'Mark draft application answers as a Pro / Founders Circle highlight.',
      ].join('\n\n'),
      runtimeSettings,
    );

    if (!completed?.result.reply) {
      return Response.json({ error: 'AI provider did not return a usable reply' }, { status: 502, headers: cors });
    }

    const known = new Set(perks.map((perk) => perk.id));
    const perkIds = (completed.result.perkIds ?? []).filter((id) => known.has(id)).slice(0, 6);
    const totalSavingsUsd =
      completed.result.totalSavingsUsd ??
      perkIds.reduce((sum, id) => sum + Number(perks.find((perk) => perk.id === id)?.value_usd ?? 0), 0);

    await supabase.from('ai_conversations').insert({
      user_id: userId,
      query,
      reply: completed.result.reply.slice(0, 8000),
      perk_ids: perkIds,
      engine: completed.engine,
    });

    return Response.json(
      {
        reply: completed.result.reply,
        perkIds,
        totalSavingsUsd,
        draftAnswers: completed.result.draftAnswers ?? null,
        navigation: completed.result.navigation ?? [],
        engine: completed.engine,
      },
      { headers: cors },
    );
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'concierge failed' }, { status: 500, headers: cors });
  }
});
