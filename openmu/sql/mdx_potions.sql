-- Lorencia's potion seller has one stack of 250 of each: large healing, large mana, antidote and large shield potions. Once.
BEGIN;
CREATE SCHEMA IF NOT EXISTS mu_plugins;
CREATE TABLE IF NOT EXISTS mu_plugins.applied_rules (name text PRIMARY KEY);
CREATE TEMP TABLE mdx_todo ON COMMIT DROP AS SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM mu_plugins.applied_rules WHERE name = 'potions-1');
CREATE TEMP TABLE mdx_store ON COMMIT DROP AS
SELECT "MerchantStoreId" AS id FROM config."MonsterDefinition" WHERE "Number" = 253 AND "MerchantStoreId" IS NOT NULL AND EXISTS (SELECT 1 FROM mdx_todo);

-- The most of a stack is the item's own durability.
UPDATE config."ItemDefinition" SET "Durability" = 250 WHERE "Group" = 14 AND "Number" IN (1, 2, 3, 4, 5, 6, 8, 35, 36, 37, 38, 39, 40) AND EXISTS (SELECT 1 FROM mdx_todo);

DELETE FROM data."Item" i USING mdx_store s, config."ItemDefinition" d
WHERE i."ItemStorageId" = s.id AND d."Id" = i."DefinitionId" AND d."Group" = 14 AND d."Number" IN (0, 1, 2, 3, 4, 5, 6, 8, 35, 36, 37, 38, 39, 40);

DO $$
DECLARE store uuid; potion smallint; free_slot int;
BEGIN
  FOR store IN SELECT id FROM mdx_store LOOP
    FOREACH potion IN ARRAY ARRAY[3, 6, 8, 37]::smallint[] LOOP
      SELECT n INTO free_slot FROM generate_series(0, 119) n
      WHERE NOT EXISTS (
        SELECT 1 FROM data."Item" i JOIN config."ItemDefinition" d ON d."Id" = i."DefinitionId"
        WHERE i."ItemStorageId" = store AND n % 8 >= i."ItemSlot" % 8 AND n % 8 < i."ItemSlot" % 8 + d."Width"
          AND n / 8 >= i."ItemSlot" / 8 AND n / 8 < i."ItemSlot" / 8 + d."Height")
      ORDER BY n LIMIT 1;
      INSERT INTO data."Item" ("Id", "DefinitionId", "ItemStorageId", "ItemSlot", "Durability", "Level", "HasSkill", "SocketCount", "PetExperience")
      SELECT md5('mdx-potion-250:' || store || ':' || potion)::uuid, "Id", store, free_slot, 250, 0, false, 0, 0
      FROM config."ItemDefinition" WHERE "Group" = 14 AND "Number" = potion;
    END LOOP;
  END LOOP;
END $$;
INSERT INTO mu_plugins.applied_rules VALUES ('potions-1') ON CONFLICT DO NOTHING;
COMMIT;
