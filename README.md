<div align="center">

# Coupon Collection

### Free means $0-final. Everything else gets flagged. No invented codes, ever.

Truly free stuff in one tab. Still-pay discounts in a separate, clearly flagged tab with minimum spend and expiry. The two never mix, and if a brand has no public code, this says so instead of forcing one.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![$0 first](https://img.shields.io/badge/%240--first-1F7A3A?style=for-the-badge)
![Verified terms](https://img.shields.io/badge/Official_terms_only-111111?style=for-the-badge)

**Checked against official brand pages, with source + date on every offer. Expired entries are deleted, not archived.**

</div>


![Coupon app demo](samples/coupon-app-demo.webp)

Demo screen made for this repo. Store names and the EXAMPLE20 code are placeholders.

---

## Rules that make it work
- **Free tab = $0-final only.** No purchase, deposit, shipping fee, or card. Card-required trials are a separate flagged tier.
- **Discounts tab = still-pay**, always flagged with minimum spend + expiry.
- Verified official terms only: source, expiry, region, minimum spend. No coupon-site guesses. If a brand has no public code (e.g. account-only offers), say so, don't force one.
- Expired entries are deleted, not archived.
- Claim-all-the-way only when $0-final, existing/no account, terms allow, no card/purchase/shipping/face/new personal data, with proof. Automation-banned giveaways are manual-only, even with permission.
## Features
Search + quick chips, Free/Discounts tabs, region/type/card flags, dedupe by brand+code+benefit, expiry handling. App source in `src/` (TypeScript/React, server actions, SQLite schema).
## Data
Personal watchlist, account offers, and live deal database are excluded. `src/server/src/seed.ts` contains generic examples only, add your own verified entries.
## How to use it
Run the app, seed examples, then add entries only after checking official terms. Re-verify before every claim; deals expire fast.
## Status
Built Dec 2026. License: see `LICENSE-NOTE.md`.
## Privacy
No credentials, emails, personal photos, account data, or databases are included. Sample media is AI-generated or placeholder. Verify rights before using third-party characters, brands, music, or photos.

## Code
Full app source included: `src/client/src/` (App.tsx, main.tsx, api.ts, plain.ts), `src/server/src/` (actions.ts, schema.ts, seed.ts), `client/index.html`, `package.json`, tsconfig.
## Public codes
`docs/public-codes.md` + `data/public-offers.json`: verified official offers checked 2026-12-26. Starbucks + UNIQLO US had **no public typed code**, account/app coupons only ($5 off $50+ UNIQLO new-member offers, free shipping $99+, Starbucks Stars tiers). No invented or coupon-site codes; EXAMPLE20 is a labeled template only.

## What each file is

| Path | What it is |
|---|---|
| `src/client/src/App.tsx` | Main app UI: Free/Discounts tabs, search, flags. Code provided. |
| `src/client/src/plain.ts` | Plain-language deal logic/helpers. |
| `src/client/src/api.ts` / `main.tsx` / `theme.css` | API client, app entry, styling. |
| `src/server/src/actions.ts` / `schema.ts` / `seed.ts` | Server actions, database schema, generic seed examples only. |
| `src/drizzle/` | Database migration SQL + journal. Database itself excluded. |
| `data/public-offers.json` | Verified public offers data. |
| `docs/public-codes.md` | Public-codes research notes, checked against official brand pages. |
| `client/index.html` | Client entry page. |
| `package.json` / `bunfig.toml` / `tsconfig.base.json` | Package and TypeScript/Bun config. |
| `samples/` | Sample notes/media, public codes only. |
| `LICENSE-NOTE.md` / `.gitignore` | License note; keeps env/db/build files out of git. |

Code status: full source provided as reference; needs its original runtime/deps to run end to end. Personal watchlist, account offers, and live database excluded.
