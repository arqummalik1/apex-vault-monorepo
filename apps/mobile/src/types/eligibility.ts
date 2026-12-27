export const BUILDING_OPTIONS = ['AI App / Agent', 'SaaS / Web App', 'Mobile App', 'Agency / Indie'] as const;
export const STAGE_OPTIONS = ['Idea / Solo ($0 raised)', 'Live MVP', 'Revenue', 'VC / Accelerator Backed'] as const;
export const SETUP_OPTIONS = ['Personal Email', 'Company Domain Email', 'Incorporated (LLC/Pvt Ltd/C-Corp)'] as const;
export const NEED_OPTIONS = ['AI APIs', 'Cloud & Hosting', 'Database', 'Dev & Design'] as const;

export type BuildingType = (typeof BUILDING_OPTIONS)[number];
export type FounderStage = (typeof STAGE_OPTIONS)[number];
export type SetupFlag = (typeof SETUP_OPTIONS)[number];
export type TopNeed = (typeof NEED_OPTIONS)[number];

export type EligibilityProfile = {
  building: BuildingType | null;
  stage: FounderStage | null;
  setup: SetupFlag[];
  topNeed: TopNeed | null;
  companyName: string;
  pitch: string;
  website: string;
  completed: boolean;
};

export type EligibilityBadge =
  | 'Eligible Now'
  | 'Needs Company Email'
  | 'Needs VC Partner'
  | 'Needs Incorporation'
  | 'Needs Live MVP'
  | 'Check Official Page';

export type EligibilityCheck = {
  ok: boolean;
  label: string;
};

export type PerkMatch = {
  badge: EligibilityBadge;
  qualifiesToday: boolean;
  valueUsd: number;
  valueLabel: string;
  claimMinutes: number;
  checks: EligibilityCheck[];
};
