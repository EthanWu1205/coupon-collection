// Verified entries handed off 2026-12-21 (checked that day, nothing claimed yet).
// Seeded once by seedVerifiedEntries, deduped by brand + code + benefit, so
// re-running never duplicates or overwrites user edits.
export interface SeedEntry {
  brand: string;
  code: string;
  benefit: string;
  category: string;
  region: string;
  entryType:
    | "guaranteed_claim"
    | "credits"
    | "giveaway_chance"
    | "certificate"
    | "discount_code"
    | "wish_request";
  zeroFinal: boolean;
  cardRequired: boolean;
  priority: "normal" | "low";
  status: "active" | "unverified";
  expiryDate: string | null;
  sourceUrl: string | null;
  terms: string;
  minSpend: string;
  notes: string;
  section: "free" | "discounts";
  savings: string;
  savingsPct: number | null;
}

const CREDITS_NOTE =
  "Also listed: https://aicredits.tech/blog/free-ai-credits-claim-december-2026";

function e(partial: Partial<SeedEntry> & Pick<SeedEntry, "brand" | "benefit">): SeedEntry {
  return {
    code: "",
    category: "Other",
    region: "Worldwide",
    entryType: "discount_code",
    zeroFinal: true,
    cardRequired: false,
    priority: "normal",
    status: "active",
    expiryDate: null,
    sourceUrl: null,
    terms: "",
    minSpend: "",
    notes: "",
    section: "free",
    savings: "",
    savingsPct: null,
    ...partial,
  };
}

export const SEED_ENTRIES: SeedEntry[] = [
  e({brand:"Example Store",benefit:"Free sample item — replace with a verified offer",category:"Example",entryType:"guaranteed_claim",terms:"Example only. Verify official terms, expiry, region and $0-final price before adding real entries.",section:"free"}),
  e({brand:"Example Cafe",benefit:"20% off with code EXAMPLE20",code:"EXAMPLE20",category:"Food",entryType:"discount_code",zeroFinal:false,minSpend:"$10",terms:"Example still-pay discount. Always flag minimum spend.",section:"discounts",savingsPct:20}),
  // Verified official offers checked 2026-12-26. No public typed code for
  // Starbucks / UNIQLO US on that date — account coupons only. See docs/public-codes.md.
  e({brand:"UNIQLO US",benefit:"$5 off as new App member (account coupon, no public code)",category:"Clothes & shoes",region:"US",zeroFinal:false,minSpend:"$50+",sourceUrl:"https://www.uniqlo.com/us/en/spl/membership-benefits",terms:"Checked 2026-12-26. New App member; apply coupon yourself. Expiry on coupon in account.",section:"discounts",savings:"$5"}),
  e({brand:"UNIQLO US",benefit:"$5 off email signup (account coupon, no public code)",category:"Clothes & shoes",region:"US",zeroFinal:false,minSpend:"$50+ online",sourceUrl:"https://www.uniqlo.com/us/en/spl/membership-benefits",terms:"Checked 2026-12-26. Email signup, online purchase.",section:"discounts",savings:"$5"}),
  e({brand:"UNIQLO US",benefit:"$5 off SMS signup (account coupon, no public code)",category:"Clothes & shoes",region:"US",zeroFinal:false,minSpend:"$75+ online",sourceUrl:"https://www.uniqlo.com/us/en/spl/membership-benefits",terms:"Checked 2026-12-26. SMS opt-in with account creation, online.",section:"discounts",savings:"$5"}),
  e({brand:"UNIQLO US",benefit:"Free standard shipping $99+ (no code needed)",category:"Clothes & shoes",region:"US",zeroFinal:false,minSpend:"$99+ subtotal after coupons",sourceUrl:"https://faq-us.uniqlo.com/articles/en_US/Knowledge/Which-shipping-options-do-you-offer-and-how-much-do-they-cost",terms:"Checked 2026-12-26. Before tax/shipping. In-store pickup free, no minimum.",section:"discounts"}),
  e({brand:"Starbucks US",benefit:"Rewards: 60 Stars = $2 off, 100 = coffee/bakery up to $6, 200 = handcrafted drink up to $10 (no public code)",category:"Drinks & coffee",region:"US",zeroFinal:false,minSpend:"Earn Stars on purchases",sourceUrl:"https://www.starbucks.com/rewards",terms:"Checked 2026-12-26. Rewards account, participating cafes. Personalized app offers only.",section:"discounts"}),
];
