-- Ordinary monster drops only. Event/quest groups retain their own settings.
-- The tiers use monster level as the server's measure of difficulty.
BEGIN;
CREATE SCHEMA IF NOT EXISTS mu_plugins;
CREATE TABLE IF NOT EXISTS mu_plugins.no_random_drop (
  item_id uuid PRIMARY KEY
);
INSERT INTO mu_plugins.no_random_drop
SELECT DISTINCT i."Id"
FROM config."ItemDefinition" i
JOIN config."AttributeRequirement" r ON r."ItemDefinitionId" = i."Id"
WHERE i."DropsFromMonsters" AND r."AttributeId" = '560931ad-0901-4342-b7f4-fd2e2fcc0563'::uuid
  AND r."MinimumValue" >= 380
ON CONFLICT DO NOTHING;
UPDATE config."ItemDefinition" SET "DropsFromMonsters" = false
WHERE "Id" IN (SELECT item_id FROM mu_plugins.no_random_drop);

-- Socket equipment is purple in the client. Remove it from the generic pool
-- and use a much rarer explicit pool below.
CREATE TABLE IF NOT EXISTS mu_plugins.socket_random_drop (
  item_id uuid PRIMARY KEY
);
INSERT INTO mu_plugins.socket_random_drop
SELECT "Id" FROM config."ItemDefinition"
WHERE "DropsFromMonsters" AND "MaximumSockets" > 0
ON CONFLICT DO NOTHING;
UPDATE config."ItemDefinition" SET "DropsFromMonsters" = false
WHERE "Id" IN (SELECT item_id FROM mu_plugins.socket_random_drop);

-- Replace the common excellent roll. Keep explicitly configured event drops.
UPDATE config."DropItemGroup" SET "Chance" = 0
WHERE "ItemType" = 2 AND "MonsterId" IS NULL
  AND "Description" = 'The common drop item group for random excellent items (0.01 % drop chance)';

WITH tiers(lo, hi, chance) AS (
  VALUES (0,39,0.00004::double precision), (40,79,0.00008::double precision),
         (80,119,0.00014::double precision), (120,255,0.00022::double precision)
), groups AS (
  SELECT g."Id" AS config_id, t.*, n,
    md5('mdx-excellent:' || g."Id"::text || ':' || t.lo::text || ':' || n::text)::uuid AS id
  FROM config."GameConfiguration" g CROSS JOIN tiers t CROSS JOIN generate_series(0,7) n
)
INSERT INTO config."DropItemGroup"
  ("Id","GameConfigurationId","Description","Chance","MinimumMonsterLevel","MaximumMonsterLevel","ItemLevel","ItemType")
SELECT id,config_id,'MDx excellent +' || n, chance / 8,lo,hi,n,2 FROM groups
ON CONFLICT ("Id") DO UPDATE SET "Chance" = EXCLUDED."Chance";

INSERT INTO config."DropItemGroupItemDefinition" ("DropItemGroupId","ItemDefinitionId")
SELECT g."Id", i."Id" FROM config."DropItemGroup" g
JOIN config."ItemDefinition" i ON i."GameConfigurationId" = g."GameConfigurationId"
WHERE g."Description" LIKE 'MDx excellent +%'
  AND i."DropsFromMonsters" AND i."ItemSlotId" IS NOT NULL
  AND NOT i."IsQuestItem"
  AND EXISTS (
    SELECT 1 FROM config."ItemDefinitionItemOptionDefinition" link
    JOIN config."IncreasableItemOption" o ON o."ItemOptionDefinitionId" = link."ItemOptionDefinitionId"
    WHERE link."ItemDefinitionId" = i."Id"
      AND o."OptionTypeId" = '6487c498-58e0-48e5-b409-35d7598313fc'::uuid
  )
ON CONFLICT DO NOTHING;

INSERT INTO config."DropItemGroup"
  ("Id","GameConfigurationId","Description","Chance","MinimumMonsterLevel","MaximumMonsterLevel","ItemLevel","ItemType")
SELECT md5('mdx-socket:' || g."Id"::text || ':' || n::text)::uuid, g."Id",
  'MDx socket +' || n, 0.000002 / 8, 0, 255, n, 4
FROM config."GameConfiguration" g CROSS JOIN generate_series(0,7) n
ON CONFLICT ("Id") DO UPDATE SET "Chance" = EXCLUDED."Chance";
INSERT INTO config."DropItemGroupItemDefinition" ("DropItemGroupId","ItemDefinitionId")
SELECT g."Id", i."Id" FROM config."DropItemGroup" g
JOIN config."ItemDefinition" i ON i."GameConfigurationId" = g."GameConfigurationId"
JOIN mu_plugins.socket_random_drop s ON s.item_id = i."Id"
WHERE g."Description" LIKE 'MDx socket +%'
  AND NOT EXISTS (SELECT 1 FROM mu_plugins.no_random_drop x WHERE x.item_id = i."Id")
ON CONFLICT DO NOTHING;

-- Native excellent generation always adds one option, then rolls for another.
UPDATE config."ItemOptionDefinition" d SET "MaximumOptionsPerItem" = 2, "AddChance" = 0.5
WHERE EXISTS (SELECT 1 FROM config."IncreasableItemOption" o
  WHERE o."ItemOptionDefinitionId" = d."Id"
    AND o."OptionTypeId" = '6487c498-58e0-48e5-b409-35d7598313fc'::uuid);
COMMIT;
