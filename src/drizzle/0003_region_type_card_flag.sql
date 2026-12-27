ALTER TABLE coupons ADD COLUMN region TEXT NOT NULL DEFAULT 'Worldwide';
--> statement-breakpoint
ALTER TABLE coupons ADD COLUMN entry_type TEXT NOT NULL DEFAULT 'discount_code';
--> statement-breakpoint
ALTER TABLE coupons ADD COLUMN card_required INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE coupons ADD COLUMN priority TEXT NOT NULL DEFAULT 'normal';
