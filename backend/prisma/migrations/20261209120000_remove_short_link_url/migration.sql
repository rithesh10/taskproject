-- Short links resolve their frontend destination from PUBLIC_FRONTEND_ORIGIN.
-- Keep each code and its content relation; the stored URL was environment-specific.
ALTER TABLE "UrlShortner" DROP COLUMN "url";
