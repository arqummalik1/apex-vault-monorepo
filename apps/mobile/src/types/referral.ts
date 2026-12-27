export const REFERRAL_CATEGORIES = ['AI Tools', 'Cloud & Dev', 'SaaS', 'Invite Only', 'Other'] as const;
export type ReferralCategory = (typeof REFERRAL_CATEGORIES)[number];

export const REFERRAL_SORTS = ['Top Rated', 'Newest', 'Controversial / Needs Check'] as const;
export type ReferralSort = (typeof REFERRAL_SORTS)[number];

export const REPORT_REASONS = [
  { id: 'spam', label: 'Spam or scam' },
  { id: 'expired', label: 'Expired or broken' },
  { id: 'misleading', label: 'Misleading benefit' },
  { id: 'offensive', label: 'Offensive or abusive' },
  { id: 'other', label: 'Other' },
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number]['id'];

export type VoteValue = -1 | 1;

export type CommunityReferral = {
  id: string;
  platform: string;
  headline: string;
  category: ReferralCategory;
  code: string | null;
  url: string | null;
  note: string | null;
  authorLabel: string;
  isExample: boolean;
  upvoteCount: number;
  downvoteCount: number;
  createdAt: string;
};

export type ReferralDraft = {
  platform: string;
  headline: string;
  category: ReferralCategory;
  code: string;
  url: string;
  note: string;
};

export type ReferralReport = {
  referralId: string;
  reason: ReportReason;
  createdAt: string;
};
