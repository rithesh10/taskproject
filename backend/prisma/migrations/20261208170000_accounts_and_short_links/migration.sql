ALTER TABLE "User" ADD COLUMN "passwordHash" TEXT;

ALTER TABLE "Contents" ALTER COLUMN "sharable" SET DEFAULT false;

ALTER TABLE "UrlShortner" ADD COLUMN "code" TEXT;
ALTER TABLE "UrlShortner" ADD COLUMN "contentId" INTEGER;
ALTER TABLE "UrlShortner" ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
UPDATE "UrlShortner" SET "code" = 'legacy-' || "id"::TEXT WHERE "code" IS NULL;
ALTER TABLE "UrlShortner" ALTER COLUMN "code" SET NOT NULL;
CREATE UNIQUE INDEX "UrlShortner_code_key" ON "UrlShortner"("code");
CREATE UNIQUE INDEX "UrlShortner_contentId_key" ON "UrlShortner"("contentId");
ALTER TABLE "UrlShortner" ADD CONSTRAINT "UrlShortner_contentId_fkey"
  FOREIGN KEY ("contentId") REFERENCES "Contents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
