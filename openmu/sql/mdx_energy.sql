-- Back up the database and deploy EnergyDrinkConsumeHandler before restarting OpenMU.
-- Creates a single non-dropping drink in Potion Girl Amy's existing store.
BEGIN;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM config."ItemDefinition" WHERE "Group"=15 AND "Number"=120
             AND "Id" <> md5('mdx-energy-item-v1')::uuid) THEN
    RAISE EXCEPTION 'Item 15/120 already belongs to another definition';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM config."MonsterDefinition" WHERE "Number"=253 AND "MerchantStoreId" IS NOT NULL) THEN
    RAISE EXCEPTION 'Potion Girl store not found';
  END IF;
END $$;
INSERT INTO config."ItemDefinition"
SELECT (jsonb_populate_record(NULL::config."ItemDefinition", to_jsonb(i) ||
  jsonb_build_object('Id', md5('mdx-energy-item-v1')::uuid, 'Number', 120, 'Name', 'Energético',
    'Value', 500000000, 'Width', 1, 'Height', 1, 'DropLevel', 0, 'DropsFromMonsters', false,
    'SkillId', NULL, 'ConsumeEffectId', NULL, 'ItemSlotId', NULL))).*
FROM config."ItemDefinition" i WHERE i."Group"=15 AND i."Number"=0
ON CONFLICT ("Id") DO NOTHING;
DO $$
DECLARE store_id uuid; free_slot integer; item_id uuid := md5('mdx-energy-store-v1')::uuid;
BEGIN
  SELECT "MerchantStoreId" INTO store_id FROM config."MonsterDefinition" WHERE "Number"=253 LIMIT 1;
  IF EXISTS (SELECT 1 FROM data."Item" WHERE "Id"=item_id) THEN RETURN; END IF;
  SELECT n INTO free_slot FROM generate_series(0,63) n
  WHERE NOT EXISTS (
    SELECT 1 FROM data."Item" i JOIN config."ItemDefinition" d ON d."Id"=i."DefinitionId"
    WHERE i."ItemStorageId"=store_id
      AND n%8 >= i."ItemSlot"%8 AND n%8 < i."ItemSlot"%8+d."Width"
      AND n/8 >= i."ItemSlot"/8 AND n/8 < i."ItemSlot"/8+d."Height")
  ORDER BY n DESC LIMIT 1;
  IF free_slot IS NULL THEN RAISE EXCEPTION 'No free slot in potion store'; END IF;
  INSERT INTO data."Item" ("Id","DefinitionId","ItemStorageId","ItemSlot","Durability","Level","HasSkill","SocketCount","PetExperience")
  VALUES (item_id, md5('mdx-energy-item-v1')::uuid, store_id, free_slot, 1, 0, false, 0, 0);
END $$;
COMMIT;
