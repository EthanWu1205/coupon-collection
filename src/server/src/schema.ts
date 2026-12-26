import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const coupons = sqliteTable("coupons", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  brand: text("brand").notNull(),
  code: text("code").notNull(),
  benefit: text("benefit").notNull(),
  category: text("category").notNull().default("Other"),
  sourceUrl: text("source_url"),
  terms: text("terms").notNull().default(""),
  minSpend: text("min_spend").notNull().default(""),
  expiryDate: text("expiry_date"),
  lastVerifiedAt: integer("last_verified_at", { mode: "timestamp_ms" }),
  status: text("status", { enum: ["active", "used", "expired", "unverified"] })
    .notNull()
    .default("unverified"),
  zeroFinal: integer("zero_final", { mode: "boolean" }).notNull().default(false),
  region: text("region").notNull().default("Worldwide"),
  entryType: text("entry_type", {
    enum: [
      "guaranteed_claim",
      "credits",
      "giveaway_chance",
      "certificate",
      "discount_code",
      "wish_request",
    ],
  })
    .notNull()
    .default("discount_code"),
  cardRequired: integer("card_required", { mode: "boolean" }).notNull().default(false),
  priority: text("priority", { enum: ["normal", "low"] }).notNull().default("normal"),
  section: text("section", { enum: ["free", "discounts"] }).notNull().default("free"),
  savings: text("savings").notNull().default(""),
  savingsPct: integer("savings_pct"),
  notes: text("notes").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
