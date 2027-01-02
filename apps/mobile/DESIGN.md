# Founderloot — Zenvest-inspired mobile design

Consumer app visual language: calm fintech, cool sky atmosphere, deep teal in Light and mint in Dark. No gold, champagne, or lacquer.

Admin dashboard is out of scope.

## Navigation

- Four tabs only: Discover, Feed, My Vault, Invite.
- Round AI Concierge button in the Discover header beside the profile button. AI is not a tab.
- Liquid Glass press-and-slide tab bar.
- Radar and scraping stay admin-only.

## Colour

Tokens live in `src/theme/palettes.ts`. No raw hex in screen components.

- Light accent `#0C7A62`, Dark accent `#3DDCB0`.
- Primary buttons: near-black pills in Light, porcelain pills in Dark.
- Membership card: graphite `#142026` with a thin geometric grid. No foil.

Forbidden: `#C6A15B`, `#7A5B16`, `#D4AF37`, `#C9A227`, `#E8D5A3`, `#B8956A`, `#F5E6C8`, and any token named gold, champagne, or lacquer gold.

## Type

One family: Plus Jakarta Sans. Tabular figures on money, counts, and percentages. Sentence case.

## Infographics

Every consumer screen carries a chart, illustration, or brand imagery:

- Discover: frosted catalog-value card, stacked credit bar, progress ring.
- Feed: preview tiles, sentiment ratio bars.
- My Vault: donut pipeline, graphite membership card, empty-state illustration.
- Invite: phone-link illustration, referral pass, milestone ladder.
- Perk Detail: provider banner, match ring, claim timeline.
- Concierge: welcome illustration, recommendation cards, zero-gap composer.

Charts bind to the same catalog, vault, and vote data as the labels.
