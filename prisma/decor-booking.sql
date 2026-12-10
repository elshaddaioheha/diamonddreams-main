-- Additive event-booking fields for a previously initialized database.
ALTER TYPE "BookingType" ADD VALUE IF NOT EXISTS 'EVENT_PLANNING';
ALTER TABLE "Booking" ALTER COLUMN "userId" DROP NOT NULL;
ALTER TABLE "Booking" ADD COLUMN IF NOT EXISTS "preferredDate" DATE;
ALTER TABLE "Booking" ADD COLUMN IF NOT EXISTS "contactName" TEXT;
ALTER TABLE "Booking" ADD COLUMN IF NOT EXISTS "contactPhone" TEXT;
ALTER TABLE "Booking" ADD COLUMN IF NOT EXISTS "contactEmail" TEXT;
ALTER TABLE "Booking" ADD COLUMN IF NOT EXISTS "eventType" TEXT;
ALTER TABLE "Booking" ADD COLUMN IF NOT EXISTS "requestToken" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "Booking_requestToken_key" ON "Booking"("requestToken");
