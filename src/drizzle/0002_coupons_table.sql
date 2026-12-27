DROP TABLE entry_details;
--> statement-breakpoint
DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE coupons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  brand TEXT NOT NULL,
  code TEXT NOT NULL,
  benefit TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Other',
  source_url TEXT,
  terms TEXT NOT NULL DEFAULT '',
  min_spend TEXT NOT NULL DEFAULT '',
  expiry_date TEXT,
  last_verified_at INTEGER,
  status TEXT NOT NULL DEFAULT 'unverified',
  zero_final INTEGER NOT NULL DEFAULT 0,
  notes TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
