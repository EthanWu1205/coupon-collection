import {
defineAction,
finishBackgroundRefresh,
refreshStatus,
refreshStatusSchema,
startBackgroundRefresh,
z,
type ActionsModule,
type Ctx,
} from "@hatch/space-sdk";
import { desc, eq, lt, or } from "drizzle-orm";
import * as schema from "./schema";
import { SEED_ENTRIES } from "./seed";

const REFRESH_KEY = "coupons";
const statusEnum = z.enum(["active", "used", "expired", "unverified"]);
const typeEnum = z.enum([
  "guaranteed_claim",
  "credits",
  "giveaway_chance",
  "certificate",
  "discount_code",
  "wish_request",
]);
const dateStr = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date like 2026-12-31")
  .nullable();

const couponInput = z.object({
  brand: z.string().trim().min(1, "Brand is required").max(80),
  code: z.string().trim().max(80).default(""),
  benefit: z.string().trim().min(1, "Say what it gives").max(200),
  category: z.string().trim().min(1).max(40).default("Other"),
  sourceUrl: z.string().trim().max(500).nullable().default(null),
  terms: z.string().trim().max(500).default(""),
  minSpend: z.string().trim().max(80).default(""),
  expiryDate: dateStr.default(null),
  status: statusEnum.default("unverified"),
  zeroFinal: z.boolean().default(false),
  region: z.string().trim().min(1).max(40).default("Worldwide"),
  entryType: typeEnum.default("discount_code"),
  cardRequired: z.boolean().default(false),
  priority: z.enum(["normal", "low"]).default("normal"),
  section: z.enum(["free", "discounts"]).default("free"),
  savings: z.string().trim().max(40).default(""),
  savingsPct: z.number().int().min(0).max(100).nullable().default(null),
  notes: z.string().trim().max(500).default(""),
});

const couponOut = z.object({
  id: z.number(),
  brand: z.string(),
  code: z.string(),
  benefit: z.string(),
  category: z.string(),
  sourceUrl: z.string().nullable(),
  terms: z.string(),
  minSpend: z.string(),
  expiryDate: z.string().nullable(),
  lastVerifiedAt: z.string().nullable(),
  status: statusEnum,
  zeroFinal: z.boolean(),
  region: z.string(),
  entryType: typeEnum,
  cardRequired: z.boolean(),
  priority: z.enum(["normal", "low"]),
  section: z.enum(["free", "discounts"]),
  savings: z.string(),
  savingsPct: z.number().nullable(),
  notes: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

type Row = typeof schema.coupons.$inferSelect;
function toOut(r: Row): z.infer<typeof couponOut> {
  return {
    id: r.id,
    brand: r.brand,
    code: r.code,
    benefit: r.benefit,
    category: r.category,
    sourceUrl: r.sourceUrl,
    terms: r.terms,
    minSpend: r.minSpend,
    expiryDate: r.expiryDate,
    lastVerifiedAt: r.lastVerifiedAt ? r.lastVerifiedAt.toISOString() : null,
    status: r.status,
    zeroFinal: r.zeroFinal,
    region: r.region,
    entryType: r.entryType,
    cardRequired: r.cardRequired,
    priority: r.priority,
    section: r.section,
    savings: r.savings,
    savingsPct: r.savingsPct,
    notes: r.notes,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

// Ethan's rule: expired entries get deleted from the list, never kept
// collapsed at the bottom. Expiry dates are calendar dates, so "today" is
// Ethan's day in Los Angeles — a deal ending Dec 21 stays listed through
// Dec 21 his time and is gone on Dec 22, instead of vanishing on UTC's clock.
function todayInLosAngeles(): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function isExpired(status: string, expiryDate: string | null, today = todayInLosAngeles()): boolean {
  return status === "expired" || (expiryDate !== null && expiryDate < today);
}

async function deleteExpired(ctx: Ctx): Promise<number> {
  const db = ctx.db<typeof schema>();
  const deleted = await db
    .delete(schema.coupons)
    .where(or(eq(schema.coupons.status, "expired"), lt(schema.coupons.expiryDate, todayInLosAngeles())))
    .returning({ id: schema.coupons.id });
  return deleted.length;
}

function cleanUrl(u: string | null): string | null {
  if (!u) return null;
  try {
    const url = new URL(u);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export const Actions = {
  listCoupons: defineAction({
    description:
      "Lists all saved coupon codes with the last refresh status. Expired entries are deleted first, so they never show in the list.",
    request: z.object({}),
    response: z.object({ coupons: z.array(couponOut), status: refreshStatusSchema }),
    async handler(ctx) {
      await deleteExpired(ctx);
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.coupons).orderBy(desc(schema.coupons.id));
      return { coupons: rows.map(toOut), status: await refreshStatus(ctx, REFRESH_KEY) };
    },
  }),

  addCoupon: defineAction({
    description: "Adds one coupon code Ethan found, with its terms, expiry, and whether it makes the final total $0.",
    request: couponInput,
    response: z.object({ coupon: couponOut }),
    async handler(ctx, args) {
      if (isExpired(args.status, args.expiryDate)) {
        throw new Error("That one's already expired, so it wasn't saved — expired deals get deleted from the list.");
      }
      const db = ctx.db<typeof schema>();
      const now = new Date();
      const [row] = await db
        .insert(schema.coupons)
        .values({
          ...args,
          sourceUrl: cleanUrl(args.sourceUrl),
          lastVerifiedAt: args.status === "active" ? now : null,
          createdAt: now,
          updatedAt: now,
        })
        .returning();
      if (!row) throw new Error("Couldn't save that code.");
      ctx.invalidateQueries();
      return { coupon: toOut(row) };
    },
  }),

  updateCoupon: defineAction({
    description: "Edits one saved coupon code.",
    request: couponInput.extend({ id: z.number().int().positive() }),
    response: z.object({ coupon: couponOut }),
    async handler(ctx, args) {
      if (isExpired(args.status, args.expiryDate)) {
        throw new Error("That expiry has already passed, so those changes weren't saved — expired deals get deleted from the list.");
      }
      const db = ctx.db<typeof schema>();
      const { id, ...fields } = args;
      const [existing] = await db.select().from(schema.coupons).where(eq(schema.coupons.id, id));
      if (!existing) throw new Error("That code is gone.");
      const [row] = await db
        .update(schema.coupons)
        .set({
          ...fields,
          sourceUrl: cleanUrl(fields.sourceUrl),
          lastVerifiedAt:
            fields.status === "active" && existing.status !== "active"
              ? new Date()
              : existing.lastVerifiedAt,
          updatedAt: new Date(),
        })
        .where(eq(schema.coupons.id, id))
        .returning();
      if (!row) throw new Error("Couldn't save those changes.");
      ctx.invalidateQueries();
      return { coupon: toOut(row) };
    },
  }),

  setStatus: defineAction({
    description:
      "Marks a coupon code used, active, or unverified. Marking it expired deletes it from the list.",
    request: z.object({ id: z.number().int().positive(), status: statusEnum }),
    response: z.object({ coupon: couponOut }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      if (args.status === "expired") {
        const [existing] = await db.select().from(schema.coupons).where(eq(schema.coupons.id, args.id));
        if (!existing) throw new Error("That code is gone.");
        await db.delete(schema.coupons).where(eq(schema.coupons.id, args.id));
        ctx.invalidateQueries();
        return { coupon: toOut({ ...existing, status: "expired" }) };
      }
      const [row] = await db
        .update(schema.coupons)
        .set({
          status: args.status,
          lastVerifiedAt: args.status === "active" ? new Date() : undefined,
          updatedAt: new Date(),
        })
        .where(eq(schema.coupons.id, args.id))
        .returning();
      if (!row) throw new Error("That code is gone.");
      ctx.invalidateQueries();
      return { coupon: toOut(row) };
    },
  }),

  deleteCoupon: defineAction({
    description: "Deletes one saved coupon code.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.coupons).where(eq(schema.coupons.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  refreshCoupons: defineAction({
    description:
      "Starts the daily hunt: re-checks saved codes against their sources and looks for new legitimate, verified discount codes. Nothing unverified gets added.",
    request: z.object({}),
    response: z.object({ status: refreshStatusSchema }),
    async handler(ctx) {
      await deleteExpired(ctx);
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.coupons).orderBy(desc(schema.coupons.id));
      const existing =
        rows.length === 0
          ? "(none saved yet)"
          : rows
              .map(
                (r) =>
                  `- id ${r.id}: [${r.section}] ${r.brand} code "${r.code}" status ${r.status} expiry ${r.expiryDate ?? "unknown"} source ${r.sourceUrl ?? "none"}`,
              )
              .join("\n");
      const today = todayInLosAngeles();
      const message = [
        `You are the daily discount-code hunt for Ethan Wu's Coupon Collection space (slug coupon-collection). Today is ${today}.`,
        ``,
        `Ethan's rule for the Free section: he never pays to get anything. The collection now has two sections: Free (section free, final total $0) and Discounts (section discounts, still pay but cheaper, for when he orders food, fast food, drinks, or clothes). Every entry must say clearly whether it can make the final total $0 (zeroFinal true) or still requires payment (zeroFinal false). Never present a still-pay code as free, and never put a still-pay deal in the Free section.`,
        ``,
        `Two jobs:`,
        `1. Re-check the saved codes below against their source links. For each one you could actually re-confirm on the source page, report it in "checked" with stillActive true and its expiry date if the source states one. If the source shows it ended, stillActive false — Ethan's rule is expired entries get deleted from the list, and reporting stillActive false is what deletes it. Never add a new offer whose expiry has already passed. If you cannot reach or confirm the source, leave it out of "checked" entirely. Never guess.`,
        `2. Look for NEW legitimate offers in BOTH sections. Free: $0-final claims, credits, giveaways, certificates (worldwide first, student low priority). Discounts: still-pay-but-cheaper deals Ethan would use when ordering, in exactly these categories: Food delivery, Fast food, Drinks & coffee, Clothes & shoes, Other. For Discounts, set section discounts, zeroFinal false, savings as the big clear amount (like 25% off, $5 off, Free fries, $0 delivery), savingsPct as the percent number when it is a percent (else null), and minSpend whenever there is one (amount only, like $15, never prose). Student clothing discounts (Nike, adidas, ASOS) and fast-food app deals are high value. Dead discount codes get deleted the same way as free ones: if the source shows it ended, report stillActive false in checked. Look for NEW legitimate discount codes Ethan could use (US, Berkeley student, food, software/AI tools, travel, everyday shopping). Legitimate only: the code text, benefit, terms/minimum spend, and expiry must come from the brand's own page or a reputable published offer you actually opened. No guessed codes, no aggregator-only codes you could not confirm on an official page, no code without a source URL copied verbatim from the page you opened. Prefer offers that make the final total $0; still-pay and card-required/auto-renew offers are allowed only when clearly flagged (zeroFinal false, cardRequired true when a card is required). Scam filter for giveaways and wish/request: only official-channel giveaways with no payment to receive. Fake MrBeast/crypto/celebrity giveaways asking for a fee, deposit, card, wallet connect, or login are scams: never add them. Wish/request entries need Ethan's approval of the exact text before anything is submitted; you only record the opportunity, never submit a wish. Quality over quantity: zero new codes is a fine result.`,
        ``,
        `Saved codes:`,
        existing,
        ``,
        `When done, call the saveRefreshResults action exactly once with: findings (new verified offers only, each with brand, code (empty string if none), benefit, category, region, entryType, sourceUrl, terms, minSpend, expiryDate as YYYY-MM-DD or null, zeroFinal, cardRequired, priority, section, savings, savingsPct), checked (re-confirmed saved codes), and a one-line note saying what you found or that nothing verified turned up. Do not add anything you did not verify on a page you opened.`,
      ].join("\n");
      const status = await startBackgroundRefresh(ctx, REFRESH_KEY, {
        message,
        expectsAction: "saveRefreshResults",
        label: "coupon codes",
      });
      ctx.invalidateQueries();
      return { status };
    },
  }),

  saveRefreshResults: defineAction({
    description:
      "Saves verified findings from the code hunt: adds new codes (deduped by brand and code), updates re-checked codes, and deletes any that have expired or ended. Called by the hunt task.",
    request: z.object({
      findings: z
        .array(
          z.object({
            brand: z.string().trim().min(1).max(80),
            code: z.string().trim().max(80).default(""),
            benefit: z.string().trim().min(1).max(200),
            category: z.string().trim().min(1).max(40).default("Other"),
            sourceUrl: z.string().trim().max(500),
            terms: z.string().trim().max(500).default(""),
            minSpend: z.string().trim().max(80).default(""),
            expiryDate: dateStr.default(null),
            zeroFinal: z.boolean().default(false),
            region: z.string().trim().min(1).max(40).default("Worldwide"),
            entryType: typeEnum.default("discount_code"),
            cardRequired: z.boolean().default(false),
            priority: z.enum(["normal", "low"]).default("normal"),
            section: z.enum(["free", "discounts"]).default("free"),
            savings: z.string().trim().max(40).default(""),
            savingsPct: z.number().int().min(0).max(100).nullable().default(null),
          }),
        )
        .max(30)
        .default([]),
      checked: z
        .array(
          z.object({
            id: z.number().int().positive(),
            stillActive: z.boolean(),
            expiryDate: dateStr.default(null),
          }),
        )
        .max(100)
        .default([]),
      note: z.string().trim().max(300).default(""),
    }),
    response: z.object({ added: z.number(), updated: z.number(), note: z.string() }),
    async handler(ctx, args) {
      await deleteExpired(ctx);
      const db = ctx.db<typeof schema>();
      let added = 0;
      let updated = 0;
      const today = todayInLosAngeles();
      await finishBackgroundRefresh(ctx, REFRESH_KEY, {
        data: args,
        label: "coupon codes",
        isEmpty: () => false,
        save: async (data) => {
          const rows = await db.select().from(schema.coupons);
          const seen = new Set(rows.map((r) => `${r.brand.toLowerCase()}|${r.code.toLowerCase()}`));
          const now = new Date();
          for (const f of data.findings) {
            const key = `${f.brand.toLowerCase()}|${f.code.toLowerCase()}`;
            const url = cleanUrl(f.sourceUrl);
            if (seen.has(key) || !url) continue;
            if (f.expiryDate && f.expiryDate < today) continue;
            await db.insert(schema.coupons).values({
              brand: f.brand,
              code: f.code,
              benefit: f.benefit,
              category: f.category,
              sourceUrl: url,
              terms: f.terms,
              minSpend: f.minSpend,
              expiryDate: f.expiryDate,
              zeroFinal: f.zeroFinal,
              region: f.region,
              entryType: f.entryType,
              cardRequired: f.cardRequired,
              priority: f.priority,
              section: f.section,
              savings: f.savings,
              savingsPct: f.savingsPct,
              status: "active",
              lastVerifiedAt: now,
              notes: "",
              createdAt: now,
              updatedAt: now,
            });
            seen.add(key);
            added += 1;
          }
          for (const c of data.checked) {
            const row = rows.find((r) => r.id === c.id);
            if (!row) continue;
            const expiry = c.expiryDate ?? row.expiryDate;
            const expired = !c.stillActive || (expiry !== null && expiry < today);
            if (expired) {
              // Ethan's rule: expired means deleted from the list.
              await db.delete(schema.coupons).where(eq(schema.coupons.id, c.id));
              updated += 1;
              continue;
            }
            if (row.status === "used") continue;
            await db
              .update(schema.coupons)
              .set({
                status: "active",
                expiryDate: expiry,
                lastVerifiedAt: now,
                updatedAt: now,
              })
              .where(eq(schema.coupons.id, c.id));
            updated += 1;
          }
        },
      });
      ctx.invalidateQueries();
      return { added, updated, note: args.note };
    },
  }),
  seedVerifiedEntries: defineAction({
    description:
      "Adds the verified entries checked 2026-12-21 (worldwide first, student low priority). Idempotent: existing entries are never duplicated or overwritten, and entries that have since expired are never added back.",
    request: z.object({}),
    response: z.object({ added: z.number(), total: z.number() }),
    async handler(ctx) {
      await deleteExpired(ctx);
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.coupons);
      const seen = new Set(
        rows.map((r) => `${r.brand.toLowerCase()}|${r.code.toLowerCase()}|${r.benefit.toLowerCase()}`),
      );
      const verifiedAt = new Date("2026-12-21T20:00:00.000Z");
      let added = 0;
      for (const entry of SEED_ENTRIES) {
        if (isExpired(entry.status, entry.expiryDate)) continue;
        const key = `${entry.brand.toLowerCase()}|${entry.code.toLowerCase()}|${entry.benefit.toLowerCase()}`;
        if (seen.has(key)) continue;
        await db.insert(schema.coupons).values({
          ...entry,
          lastVerifiedAt: entry.status === "active" ? verifiedAt : null,
          createdAt: verifiedAt,
          updatedAt: verifiedAt,
        });
        seen.add(key);
        added += 1;
      }
      ctx.invalidateQueries();
      return { added, total: rows.length + added };
    },
  }),
} satisfies ActionsModule;
