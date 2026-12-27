import type { ScrapeRun } from '@/types/perk';

export const DEMO_SCRAPE_RUN: ScrapeRun = {
  id: 'demo-run-2026-12-24',
  startedAt: '2026-12-24T06:00:00.000Z',
  finishedAt: '2026-12-24T06:04:12.000Z',
  status: 'success',
  sourcesChecked: 18,
  newPerks: 0,
  verifiedPerks: 24,
  model: 'Catalog verified from official pages · Groq parser ready',
  notes:
    'Demo mode shows the bundled catalog. Deploy the daily-perks-scraper Edge Function to refresh sources with Groq each morning.',
};
