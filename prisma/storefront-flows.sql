-- Apply after commerce-checkout.sql and decor-booking.sql.
ALTER TYPE "BookingType" ADD VALUE IF NOT EXISTS 'GARDEN_VISIT';
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "phone" TEXT;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "sizeLabel" TEXT;
ALTER TABLE "OrderItem" ADD COLUMN IF NOT EXISTS "sizeLabel" TEXT;
ALTER TABLE "OrderItem" ADD COLUMN IF NOT EXISTS "weddingDate" DATE;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "paystackCheckoutUrl" TEXT;
CREATE INDEX IF NOT EXISTS "Order_userId_createdAt_idx" ON "Order"("userId", "createdAt");
CREATE TABLE IF NOT EXISTS "WishlistItem" (
  "userId" TEXT NOT NULL REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "productId" TEXT NOT NULL REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("userId", "productId")
);
CREATE INDEX IF NOT EXISTS "WishlistItem_productId_idx" ON "WishlistItem"("productId");
