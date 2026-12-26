# Public codes & verified offers

Checked **2026-12-26** against official brand pages only. No coupon-site codes, no personal/account codes, nothing invented.

## Honest headline
**Starbucks and UNIQLO US have no public typed promo code right now.** Both run account/app coupons instead. If a coupon site lists a code for them, treat it as unverified until the brand's own page says so. Don't force a code.

## Verified offers (still-pay, flagged)

| Brand | Code | Offer | Min spend | Expiry | Terms | Source (checked 2026-12-26) |
|---|---|---|---|---|---|---|
| UNIQLO US | — none, account coupon | $5 off as new App member | $50+ | Not stated on page; coupon in account shows its date | New App member; apply coupon yourself, not automatic | https://www.uniqlo.com/us/en/spl/membership-benefits |
| UNIQLO US | — none, account coupon | $5 off email signup | $50+ online | Not stated on page | Subscribe to emails; online purchase | https://www.uniqlo.com/us/en/spl/membership-benefits |
| UNIQLO US | — none, account coupon | $5 off SMS signup | $75+ online | Not stated on page | SMS opt-in with account creation; online | https://www.uniqlo.com/us/en/spl/membership-benefits |
| UNIQLO US | referral code from a friend (personal, not public) | Both get $10 off online | $100+ excl. shipping/tax | Coupon expires 1 month after sent | Friend new member enters referral code at registration; referrer coupon 30 days after friend's order ships; online only | https://www.uniqlo.com/us/en/spl/app-referral |
| UNIQLO US | — none needed | Free standard shipping | $99+ subtotal after coupons, before tax/shipping | Ongoing per FAQ | Standard delivery free at $99+; in-store pickup free, no minimum | https://faq-us.uniqlo.com/articles/en_US/Knowledge/Which-shipping-options-do-you-offer-and-how-much-do-they-cost |
| Starbucks US | — none, Rewards account | Stars redemption: 25★ customization up to $1 · 60★ $2 off · 100★ brewed coffee/tea/bakery up to $6 · 200★ handcrafted drink/hot breakfast up to $10 · 300★ sandwich/protein box/packaged coffee up to $16 · 400★ merchandise up to $20 | Earn by purchases; Green 1★/$1 | Program terms; check app | Participating cafés; personalized offers in app/email, not public codes | https://www.starbucks.com/rewards |
| Starbucks US | — none needed | 10¢ off with clean personal reusable cup; Rewards members earn double Stars on order | Beverage purchase | Ongoing per Starbucks story | Bring clean reusable cup | https://about.starbucks.com/stories/2026/starbucks-red-cup-day-2026/ |

Machine-readable copy: `data/public-offers.json`. App seed entries: `src/server/src/seed.ts`.

## Structure for adding a real code later
Only add when an official brand page (or the brand's own email/app to everyone) states it:

```json
{
  "brand": "Example Cafe",
  "code": "EXAMPLE20",
  "benefit": "20% off — EXAMPLE ONLY, not a real code",
  "minSpend": "$10",
  "expiryDate": "YYYY-MM-DD or null if brand states none",
  "region": "US",
  "section": "discounts",
  "zeroFinal": false,
  "terms": "Exact official terms, exclusions, one-per-person, online/in-store",
  "sourceUrl": "https://official-brand-page",
  "checkedDate": "YYYY-MM-DD"
}
```

Rules: still-pay goes in Discounts with min spend flagged; Free tab stays $0-final only; expired entries deleted; re-verify before every use, offers change without notice.
