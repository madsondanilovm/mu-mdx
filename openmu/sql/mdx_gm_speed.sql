-- Back up first and apply with the game server stopped.
BEGIN;
INSERT INTO config."PlugInConfiguration"
  ("Id", "GameConfigurationId", "TypeId", "IsActive")
SELECT md5('mdx-gm-speed:' || g."Id"::text)::uuid, g."Id",
       '23ed376d-ff24-4542-96fa-f86bc2ad3453'::uuid, true
FROM config."GameConfiguration" g
WHERE NOT EXISTS (
  SELECT 1 FROM config."PlugInConfiguration" p
  WHERE p."GameConfigurationId" = g."Id"
    AND p."TypeId" = '23ed376d-ff24-4542-96fa-f86bc2ad3453'::uuid
)
ON CONFLICT ("Id") DO NOTHING;
UPDATE config."PlugInConfiguration" SET "IsActive" = true
WHERE "TypeId" = '23ed376d-ff24-4542-96fa-f86bc2ad3453'::uuid;
COMMIT;
