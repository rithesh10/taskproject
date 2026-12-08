-- This table now represents frontend share links, not backend URL redirects.
ALTER TABLE "UrlShortner"
  DROP COLUMN "expiresAt",
  DROP COLUMN "viewLimit",
  DROP COLUMN "viewCount";

ALTER TABLE "UrlShortner" RENAME TO "ShareLink";
ALTER TABLE "ShareLink" RENAME CONSTRAINT "UrlShortner_pkey" TO "ShareLink_pkey";
ALTER TABLE "ShareLink" RENAME CONSTRAINT "UrlShortner_contentId_fkey" TO "ShareLink_contentId_fkey";
ALTER INDEX "UrlShortner_code_key" RENAME TO "ShareLink_code_key";
ALTER INDEX "UrlShortner_contentId_key" RENAME TO "ShareLink_contentId_key";
