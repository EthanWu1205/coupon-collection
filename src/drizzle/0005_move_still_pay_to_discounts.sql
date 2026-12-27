DELETE FROM coupons WHERE (brand, benefit) IN (
  ('Nike Student', '10% off most items, verified student single-use code'),
  ('Shake Shack', 'Free Chicken Shack/ShackBurger/Bites Sundays'),
  ('Nike', 'Extra 25% off select merchandise'),
  ('McDonald''s App', 'Free medium fries once a week with purchase'),
  ('adidas Student UNiDAYS', '30% off full price (boosted full+sale at check)'),
  ('Panda Express Rewards', 'Welcome gift 25% off first order up to $10 (or free small entree)'),
  ('Jersey Mike''s', '$1/$2 off Regular sub, reported codes may fail'),
  ('McDonald''s Grubhub', '$10 off first McDonald''s Grubhub order, first-time users'),
  ('McDonald''s DoorDash', '$5 off first McDonald''s DoorDash order, new customers'),
  ('DoorDash', '15% off first order up to $10, hit-or-miss'),
  ('McDonald''s Uber Eats', '$5 off first McDonald''s Uber Eats order')
);
--> statement-breakpoint
UPDATE coupons SET section = 'discounts' WHERE section = 'free' AND zero_final = 0 AND card_required = 0 AND entry_type = 'discount_code';
--> statement-breakpoint
UPDATE coupons SET section = 'discounts', category = 'Other', savings = '$49/mo' WHERE brand = 'Google AI Essentials (Coursera)';
--> statement-breakpoint
UPDATE coupons SET category = 'Food delivery' WHERE category IN ('Discounts - Food delivery', 'Food Delivery');
--> statement-breakpoint
UPDATE coupons SET category = 'Fast food' WHERE category = 'Discounts - Fast food';
--> statement-breakpoint
UPDATE coupons SET category = 'Drinks & coffee' WHERE category IN ('Discounts - Drinks & coffee', 'Discounts - Drinks/coffee');
--> statement-breakpoint
UPDATE coupons SET category = 'Clothes & shoes' WHERE category IN ('Discounts - Clothes/shoes', 'Discounts - Clothes & shoes', 'Clothes/shoes');
