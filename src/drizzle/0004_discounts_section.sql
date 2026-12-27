ALTER TABLE coupons ADD COLUMN section text NOT NULL DEFAULT 'free';
--> statement-breakpoint
ALTER TABLE coupons ADD COLUMN savings text NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE coupons ADD COLUMN savings_pct integer;
--> statement-breakpoint
UPDATE coupons SET section = 'discounts', category = 'Food delivery', savings = 'Free delivery' WHERE brand = 'Save Mart' AND code = 'SAVEMARTDELIVERY';
