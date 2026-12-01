
-- ==========================================
-- SHOPSPHERE CATALOG INTEGRITY CONSTRAINTS
-- ==========================================

BEGIN;

-- 1. Selling price must not be negative.

ALTER TABLE "products"
ADD CONSTRAINT "products_price_nonnegative"
CHECK ("price" >= 0);


-- 2. Original price must be greater than
-- or equal to the selling price.

ALTER TABLE "products"
ADD CONSTRAINT "products_original_price_valid"
CHECK ("originalPrice" >= "price");


-- 3. Available stock must not be negative.

ALTER TABLE "products"
ADD CONSTRAINT "products_stock_nonnegative"
CHECK ("stockQuantity" >= 0);


-- 4. Product rating must be between 0 and 5.

ALTER TABLE "products"
ADD CONSTRAINT "products_rating_valid"
CHECK ("rating" >= 0 AND "rating" <= 5);


-- 5. Review count must not be negative.

ALTER TABLE "products"
ADD CONSTRAINT "products_review_count_nonnegative"
CHECK ("reviewCount" >= 0);

COMMIT;
