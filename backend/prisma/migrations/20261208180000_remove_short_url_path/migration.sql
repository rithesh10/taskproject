-- Keep the destination URL and normalize old paste paths to the frontend route.
WITH link_matches AS (
  SELECT
    short_link."id" AS link_id,
    content."id" AS content_id,
    ROW_NUMBER() OVER (PARTITION BY content."id" ORDER BY short_link."id") AS match_number
  FROM "UrlShortner" AS short_link
  JOIN "Contents" AS content ON short_link."url" = '/p/' || content."slug"
  WHERE short_link."contentId" IS NULL
    AND NOT EXISTS (
      SELECT 1 FROM "UrlShortner" AS existing_link
      WHERE existing_link."contentId" = content."id"
    )
)
UPDATE "UrlShortner" AS short_link
SET "contentId" = link_matches.content_id
FROM link_matches
WHERE link_matches.link_id = short_link."id" AND link_matches.match_number = 1;

UPDATE "UrlShortner"
SET "url" = '/files/' || "code"
WHERE "contentId" IS NOT NULL AND "url" LIKE '/p/%';
