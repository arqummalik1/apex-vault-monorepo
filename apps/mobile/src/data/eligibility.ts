import type { Perk } from '@/types/perk';

export type PerkRules = {
  claimMinutes: number;
  soloValueUsd: number;
  soloValueLabel: string;
  fundedValueUsd?: number;
  fundedValueLabel?: string;
  openToAnyone?: boolean;
  needsCompanyEmail?: boolean;
  needsIncorporation?: boolean;
  needsMvp?: boolean;
  needsVcOrAccelerator?: boolean;
  excludesAgencies?: boolean;
  selectionBased?: boolean;
};

export const PERK_RULES: Record<string, PerkRules> = {
  'groq-free-tier': {
    claimMinutes: 2,
    soloValueUsd: 0,
    soloValueLabel: 'Free tier · no card',
    openToAnyone: true,
  },
  'google-cloud-startups': {
    claimMinutes: 15,
    soloValueUsd: 2000,
    soloValueLabel: 'Up to $2,000 Start tier',
    fundedValueUsd: 2000,
    fundedValueLabel: 'Start $2,000 · Scale needs funding review',
    needsCompanyEmail: true,
    needsMvp: true,
  },
  'aws-activate': {
    claimMinutes: 15,
    soloValueUsd: 1000,
    soloValueLabel: 'Founders from $1,000',
    fundedValueUsd: 5000,
    fundedValueLabel: 'Founders up to $5,000 · Portfolio needs a provider',
    needsCompanyEmail: true,
  },
  'microsoft-startups': {
    claimMinutes: 10,
    soloValueUsd: 200,
    soloValueLabel: '$200 starter after verification',
    fundedValueUsd: 1000,
    fundedValueLabel: '$200 starter · $1,000 with investor referral',
    needsCompanyEmail: true,
  },
  'cloudflare-startups': {
    claimMinutes: 10,
    soloValueUsd: 10000,
    soloValueLabel: '$10,000 bootstrapped tier',
    fundedValueUsd: 10000,
    fundedValueLabel: '$10,000+ depending on funding',
    needsIncorporation: true,
  },
  'supabase-free': {
    claimMinutes: 2,
    soloValueUsd: 0,
    soloValueLabel: 'Free plan · partner credits are VC-only',
    openToAnyone: true,
  },
  'vercel-startups': {
    claimMinutes: 15,
    soloValueUsd: 0,
    soloValueLabel: 'Hobby plan today · $30,000 needs partner review',
    fundedValueUsd: 30000,
    fundedValueLabel: 'Up to $30,000 after partner review',
    needsVcOrAccelerator: true,
  },
  'mongodb-startups': {
    claimMinutes: 10,
    soloValueUsd: 500,
    soloValueLabel: 'From $500 after review',
    fundedValueUsd: 500,
    fundedValueLabel: 'From $500 · up to $15,000 with a partner',
    excludesAgencies: true,
    needsCompanyEmail: true,
  },
  'posthog-startups': {
    claimMinutes: 10,
    soloValueUsd: 50000,
    soloValueLabel: '$50,000 for 12 months',
    needsCompanyEmail: true,
  },
  'notion-startups': {
    claimMinutes: 10,
    soloValueUsd: 0,
    soloValueLabel: '1–3 months Business with company email',
    needsCompanyEmail: true,
  },
  'linear-startups': {
    claimMinutes: 5,
    soloValueUsd: 0,
    soloValueLabel: 'Partner referral only',
    needsVcOrAccelerator: true,
  },
  'sentry-startups': {
    claimMinutes: 10,
    soloValueUsd: 5000,
    soloValueLabel: 'Up to $5,000 · 12 months',
  },
  'elevenlabs-grants': {
    claimMinutes: 10,
    soloValueUsd: 5500,
    soloValueLabel: '33M characters · over $5,500',
    needsCompanyEmail: true,
  },
  'stripe-atlas': {
    claimMinutes: 20,
    soloValueUsd: 0,
    soloValueLabel: 'Paid Atlas setup · $2,500 credits after incorporation',
    needsIncorporation: true,
  },
  'retool-startups': {
    claimMinutes: 15,
    soloValueUsd: 60000,
    soloValueLabel: 'Year one free · value up to $60,000',
    needsCompanyEmail: true,
  },
  'figma-starter': {
    claimMinutes: 2,
    soloValueUsd: 0,
    soloValueLabel: 'Free Starter plan',
    openToAnyone: true,
  },
  'mixpanel-startups': {
    claimMinutes: 10,
    soloValueUsd: 0,
    soloValueLabel: 'One year free · 1B events',
    needsIncorporation: true,
  },
  'resend-free': {
    claimMinutes: 2,
    soloValueUsd: 0,
    soloValueLabel: '3,000 emails / month free',
    openToAnyone: true,
  },
  'huggingface-hub': {
    claimMinutes: 2,
    soloValueUsd: 0,
    soloValueLabel: 'Free Hub · inference is pay-as-you-go',
    openToAnyone: true,
  },
  'openrouter-free': {
    claimMinutes: 2,
    soloValueUsd: 0,
    soloValueLabel: 'Free models · 50 requests / day',
    openToAnyone: true,
  },
  'together-accelerator': {
    claimMinutes: 15,
    soloValueUsd: 0,
    soloValueLabel: 'Selection-based · not automatic credits',
    fundedValueUsd: 15000,
    fundedValueLabel: 'Up to $15,000 if selected',
    selectionBased: true,
  },
  'algolia-startups': {
    claimMinutes: 10,
    soloValueUsd: 10000,
    soloValueLabel: '$10,000 · 12 months',
  },
  'github-startups': {
    claimMinutes: 5,
    soloValueUsd: 0,
    soloValueLabel: 'Partner referral only',
    needsVcOrAccelerator: true,
  },
  'datadog-startups': {
    claimMinutes: 5,
    soloValueUsd: 0,
    soloValueLabel: 'Partner referral only',
    needsVcOrAccelerator: true,
  },
  'auth0-startups': {
    claimMinutes: 10,
    soloValueUsd: 0,
    soloValueLabel: 'Free Auth0 tier today · startup year needs VC',
    fundedValueUsd: 0,
    fundedValueLabel: 'One year B2B Professional if approved',
    needsVcOrAccelerator: true,
  },
};

export function rulesForPerk(perk: Perk): PerkRules {
  return (
    PERK_RULES[perk.id] ?? {
      claimMinutes: perk.isFreeTier ? 2 : 10,
      soloValueUsd: perk.isFreeTier ? 0 : perk.valueUsd,
      soloValueLabel: perk.isFreeTier ? perk.valueLabel : `Conservative ${perk.valueLabel}`,
      openToAnyone: perk.isFreeTier,
    }
  );
}
