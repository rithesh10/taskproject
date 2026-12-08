-- Add anonymous sharing, generated links, and optional expiry to Contents.
ALTER TABLE "Contents" ALTER COLUMN "userId" DROP NOT NULL;
ALTER TABLE "Contents" ALTER COLUMN "title" SET DEFAULT 'Untitled paste';
ALTER TABLE "Contents" ALTER COLUMN "sharable" SET DEFAULT true;

ALTER TABLE "Contents" ADD COLUMN "slug" TEXT;
ALTER TABLE "Contents" ADD COLUMN "expiresAt" TIMESTAMP(3);
ALTER TABLE "Contents" ADD COLUMN "viewLimit" INTEGER;
ALTER TABLE "Contents" ADD COLUMN "viewCount" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Contents" ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

UPDATE "Contents" SET "slug" = 'paste-' || "id"::TEXT WHERE "slug" IS NULL;
ALTER TABLE "Contents" ALTER COLUMN "slug" SET NOT NULL;
CREATE UNIQUE INDEX "Contents_slug_key" ON "Contents"("slug");
