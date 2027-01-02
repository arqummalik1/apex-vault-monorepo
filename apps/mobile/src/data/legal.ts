export const SUPPORT_EMAIL = 'support@apexvault.app';

export const PRIVACY_SECTIONS: { title: string; body: string }[] = [
  {
    title: 'Who we are',
    body: 'Founderloot is a founders’ club for startup credits, free AI tiers, and community invite links. This policy explains what the app stores and why.',
  },
  {
    title: 'Data stored on your device',
    body: 'The vault, notes, reminders, invite code, Match My Perks profile, claim checklist, community votes, reports, blocked authors, and locally posted invite links stay on this device in AsyncStorage. Guest browsing does not create a cloud account.',
  },
  {
    title: 'Account data',
    body: 'If you sign in with Apple, Google, or email, Founderloot stores your email address, vault entries, invite code, community posts, votes, reports, and optional push token so they can sync. Groq concierge answers can use a signed-in session. The Groq API key stays on the server.',
  },
  {
    title: 'Community posts',
    body: 'Invite codes, referral links, headlines, and notes you publish are visible to other members. Do not post secrets you are not allowed to share. You can report a post or block an author from Feed.',
  },
  {
    title: 'What we do not collect',
    body: 'Founderloot does not ask for camera, microphone, location, contacts, photos, or advertising identifiers. The Android build keeps permissions minimal.',
  },
  {
    title: 'Sharing',
    body: 'We do not sell personal data. Optional backend processors are Supabase for sync and Groq for signed-in concierge answers. Official perk pages open in the system browser.',
  },
  {
    title: 'Retention and deletion',
    body: 'You can delete your account from Settings. That removes the signed-in account and associated vault, posts, votes, and reports, and clears local Founderloot data on this device.',
  },
  {
    title: 'Contact',
    body: `Questions about privacy or a reported post: ${SUPPORT_EMAIL}.`,
  },
];

export const TERMS_SECTIONS: { title: string; body: string }[] = [
  {
    title: 'The service',
    body: 'Founderloot helps founders discover public startup programs and share community invite links. Catalog amounts are estimates from public pages and can change. Always confirm eligibility on the official site.',
  },
  {
    title: 'No invented codes',
    body: 'Founderloot does not publish fabricated official promo codes. Community posts are member-submitted. Example posts are labeled and point at official pages.',
  },
  {
    title: 'Your account',
    body: 'You are responsible for the email you use to sign in and for the invite links you post. You may delete your account at any time from Settings.',
  },
  {
    title: 'Community rules',
    body: 'Do not post spam, scams, stolen codes, malware links, or abusive content. Members can vote Good or Bad, report a post, and block an author. We may remove posts that break these rules.',
  },
  {
    title: 'Third-party programs',
    body: 'Perk providers set their own eligibility, credit amounts, and terms. Founderloot is not those companies and does not guarantee approval, credits, or continued availability.',
  },
  {
    title: 'Disclaimer',
    body: 'The app is provided as-is. Concierge answers are suggestions, not legal, tax, or investment advice.',
  },
  {
    title: 'Contact',
    body: `Support: ${SUPPORT_EMAIL}.`,
  },
];
