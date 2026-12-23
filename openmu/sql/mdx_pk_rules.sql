-- Run against the OpenMU database after a backup and before restarting the game server.
-- Re-running preserves other plugin settings.
BEGIN;
WITH wanted(type_id, active) AS (
  VALUES
    ('90b35404-aade-4f22-b5d2-4cd59b8bb4c8'::uuid, false),
    ('08953be6-dabf-49cc-a500-fdb9dc2c4d80'::uuid, false),
    ('8e0bc92e-96cb-4c91-813a-3a37ae3f5301'::uuid, true),
    ('b3dbf14c-e526-4f86-b502-fb6d29895302'::uuid, true),
    ('7e57f75e-e8a4-4e31-929d-2769c3300120'::uuid, true),
    ('bd86c141-7aa1-44d2-bd79-0d1133f82b60'::uuid, true),
    ('6d54eb60-9aa0-4e67-8c31-adeb6d5b6501'::uuid, true),
    ('a44023ae-a206-48fc-98d4-f10f3844a303'::uuid, true),
    ('a95a8d2f-a0c3-442e-995c-005b5c1b42d2'::uuid, true),
    ('750d2fe9-7fc4-4d47-a0da-6326344dbf06'::uuid, true),
    ('cbba76de-16dc-40fd-97b7-bd0f8aa02507'::uuid, true),
    ('eb97a8f6-f6bd-460a-bcbe-253bf679361a'::uuid, true)
)
UPDATE config."PlugInConfiguration" p SET "IsActive" = w.active
FROM wanted w WHERE p."TypeId" = w.type_id;

WITH wanted(type_id, active) AS (
  VALUES
    ('90b35404-aade-4f22-b5d2-4cd59b8bb4c8'::uuid, false),
    ('08953be6-dabf-49cc-a500-fdb9dc2c4d80'::uuid, false),
    ('8e0bc92e-96cb-4c91-813a-3a37ae3f5301'::uuid, true),
    ('b3dbf14c-e526-4f86-b502-fb6d29895302'::uuid, true),
    ('7e57f75e-e8a4-4e31-929d-2769c3300120'::uuid, true),
    ('bd86c141-7aa1-44d2-bd79-0d1133f82b60'::uuid, true),
    ('6d54eb60-9aa0-4e67-8c31-adeb6d5b6501'::uuid, true),
    ('a44023ae-a206-48fc-98d4-f10f3844a303'::uuid, true),
    ('a95a8d2f-a0c3-442e-995c-005b5c1b42d2'::uuid, true),
    ('750d2fe9-7fc4-4d47-a0da-6326344dbf06'::uuid, true),
    ('cbba76de-16dc-40fd-97b7-bd0f8aa02507'::uuid, true),
    ('eb97a8f6-f6bd-460a-bcbe-253bf679361a'::uuid, true)
)
INSERT INTO config."PlugInConfiguration" ("Id", "GameConfigurationId", "TypeId", "IsActive")
SELECT md5('mdx-pk:' || g."Id"::text || ':' || w.type_id::text)::uuid, g."Id", w.type_id, w.active
FROM config."GameConfiguration" g CROSS JOIN wanted w
WHERE NOT EXISTS (
  SELECT 1 FROM config."PlugInConfiguration" p
  WHERE p."GameConfigurationId" = g."Id" AND p."TypeId" = w.type_id
)
ON CONFLICT ("Id") DO NOTHING;

UPDATE config."PlugInConfiguration"
SET "CustomConfiguration" = (
  COALESCE(NULLIF("CustomConfiguration", '')::jsonb, '{}'::jsonb)
  || '{"ZenCostPerKill":100000000,"AllowRegularPlayers":true}'::jsonb
)::text
WHERE "TypeId" = 'eb97a8f6-f6bd-460a-bcbe-253bf679361a'::uuid;
COMMIT;
