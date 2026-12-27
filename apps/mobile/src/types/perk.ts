export const CATEGORIES = [
  'All',
  'AI Models',
  'Cloud',
  'Databases',
  'Dev Tools',
  'Design & Ops',
  'Invite Perks',
] as const;

export type Category = (typeof CATEGORIES)[number];
export type PerkCategory = Exclude<Category, 'All'>;

export const SORTS = ['Highest Value', 'Free Tier', 'Newest', 'Zero-Equity'] as const;
export type SortKey = (typeof SORTS)[number];

export type PerkStatus = 'saved' | 'applied' | 'claimed';

export type Perk = {
  id: string;
  provider: string;
  title: string;
  summary: string;
  category: PerkCategory;
  valueUsd: number;
  valueLabel: string;
  isFreeTier: boolean;
  zeroEquity: boolean;
  verified: boolean;
  featured: boolean;
  officialUrl: string;
  inviteCode: string | null;
  inviteNote: string | null;
  eligibility: string[];
  claimSteps: string[];
  tags: string[];
  scrapedAt: string;
  sourceName: string;
};

export type VaultEntry = {
  perkId: string;
  status: PerkStatus;
  notes: string;
  reminderAt: string | null;
  updatedAt: string;
};

export type PerkSubmission = {
  id: string;
  provider: string;
  title: string;
  url: string;
  notes: string;
  createdAt: string;
};

export type ScrapeRun = {
  id: string;
  startedAt: string;
  finishedAt: string;
  status: 'success' | 'partial' | 'failed';
  sourcesChecked: number;
  newPerks: number;
  verifiedPerks: number;
  model: string;
  notes: string;
};

export type ChatRole = 'user' | 'assistant';

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  perkIds?: string[];
  totalSavingsUsd?: number;
  draftAnswers?: string;
  proHighlight?: boolean;
};
