-- One-off, with the game stopped.
\set ON_ERROR_STOP on
BEGIN;
CREATE FUNCTION pg_temp.free_slot(storage uuid, w int, h int, first int, rows int) RETURNS int LANGUAGE sql AS $f$
  SELECT first + n FROM generate_series(0, rows * 8 - 1) n
  WHERE n % 8 + w <= 8 AND n / 8 + h <= rows AND NOT EXISTS (
    SELECT 1 FROM data."Item" i JOIN config."ItemDefinition" d ON d."Id" = i."DefinitionId"
    WHERE i."ItemStorageId" = storage AND i."ItemSlot" >= first AND i."ItemSlot" < first + rows * 8
      AND n % 8 < (i."ItemSlot" - first) % 8 + d."Width" AND (i."ItemSlot" - first) % 8 < n % 8 + w
      AND n / 8 < (i."ItemSlot" - first) / 8 + d."Height" AND (i."ItemSlot" - first) / 8 < n / 8 + h)
  ORDER BY n LIMIT 1 $f$;
-- slot: a worn slot, or -1 for the bag, -2 for the vault.
CREATE FUNCTION pg_temp.put(who text, slot int, g int, n int) RETURNS void LANGUAGE plpgsql AS $f$
DECLARE d config."ItemDefinition"; st uuid; it uuid := gen_random_uuid(); lv int; s int := slot; exc bool;
BEGIN
  SELECT * INTO STRICT d FROM config."ItemDefinition" x WHERE x."Group" = g AND x."Number" = n;
  SELECT CASE WHEN slot = -2 THEN a."VaultId" ELSE c."InventoryId" END INTO STRICT st
    FROM data."Character" c JOIN data."Account" a ON a."Id" = c."AccountId" WHERE c."Name" = who;
  IF st IS NULL THEN RAISE EXCEPTION 'No storage for %', who; END IF;
  IF slot < 0 THEN s := pg_temp.free_slot(st, d."Width", d."Height", CASE slot WHEN -2 THEN 0 ELSE 12 END, CASE slot WHEN -2 THEN 15 ELSE 8 END); END IF;
  IF s IS NULL THEN RAISE EXCEPTION 'No room for % % (%)', g, n, who; END IF;
  lv := least(15, d."MaximumItemLevel");
  INSERT INTO data."Item" ("Id","DefinitionId","ItemStorageId","ItemSlot","Durability","Level","HasSkill","SocketCount","PetExperience")
  VALUES (it, d."Id", st, s, least(255, d."Durability" + CASE WHEN lv = 15 THEN 47 ELSE lv END + CASE WHEN g = 12 THEN 0 ELSE 15 END), lv, d."SkillId" IS NOT NULL, 0, 0);
  INSERT INTO data."ItemOptionLink" ("Id","ItemOptionId","ItemId","Level","Index")
  SELECT gen_random_uuid(), o.id, it, o.lv, 0 FROM (
    SELECT o."Id" id, t."Name"::text t, o."Number" nr, coalesce((SELECT max(l."Level") FROM config."ItemOptionOfLevel" l WHERE l."IncreasableItemOptionId" = o."Id"), 0) lv,
      row_number() OVER (PARTITION BY t."Id" ORDER BY o."Number" DESC) r
    FROM config."ItemDefinitionItemOptionDefinition" x
    JOIN config."IncreasableItemOption" o ON o."ItemOptionDefinitionId" = x."ItemOptionDefinitionId"
    JOIN config."ItemOptionType" t ON t."Id" = o."OptionTypeId" WHERE x."ItemDefinitionId" = d."Id") o
  WHERE o.t IN ('Excellent Option', 'Wing Option', 'Guardian Option') OR o.t LIKE 'Luck%' OR (o.t = 'Option' AND o.r = 1)
     OR (o.t LIKE '%Harmony%' AND o.nr = CASE WHEN g = 5 THEN 4 ELSE 7 END);
END $f$;

DO $$
DECLARE me uuid; bag uuid; r record; s int; horn uuid; nid uuid := gen_random_uuid();
BEGIN
  SELECT "Id", "InventoryId" INTO STRICT me, bag FROM data."Character" WHERE "Name" = 'Pesadelow';
  -- What he wears goes to the bag.
  FOR r IN SELECT i."Id", d."Width" w, d."Height" h FROM data."Item" i JOIN config."ItemDefinition" d ON d."Id" = i."DefinitionId" WHERE i."ItemStorageId" = bag AND i."ItemSlot" < 12 LOOP
    s := pg_temp.free_slot(bag, r.w, r.h, 12, 8);
    IF s IS NULL THEN RAISE EXCEPTION 'His bag is full'; END IF;
    UPDATE data."Item" SET "ItemSlot" = s WHERE "Id" = r."Id";
  END LOOP;
  UPDATE data."Character" SET "CharacterStatus" = 32, "LevelUpPoints" = 0,
    "CharacterClassId" = (SELECT "Id" FROM config."CharacterClass" WHERE "Number" = 3) WHERE "Id" = me;
  UPDATE data."Account" SET "State" = 2 WHERE "Id" = (SELECT "AccountId" FROM data."Character" WHERE "Id" = me);
  INSERT INTO data."StatAttribute" ("Id", "DefinitionId", "CharacterId", "Value")
  SELECT gen_random_uuid(), sd."AttributeId", me, sd."BaseValue" FROM config."StatAttributeDefinition" sd JOIN config."CharacterClass" c ON c."Id" = sd."CharacterClassId"
  WHERE c."Number" = 3 AND NOT EXISTS (SELECT 1 FROM data."StatAttribute" x WHERE x."CharacterId" = me AND x."DefinitionId" = sd."AttributeId");
  UPDATE data."StatAttribute" x SET "Value" = 65535 FROM config."AttributeDefinition" a
  WHERE a."Id" = x."DefinitionId" AND x."CharacterId" = me AND a."Designation"::text IN ('Base Strength', 'Base Agility', 'Base Vitality', 'Base Energy');
  -- Every spell a scroll teaches his class.
  INSERT INTO data."SkillEntry" ("Id", "SkillId", "CharacterId", "Level")
  SELECT gen_random_uuid(), q."SkillId", me, 0 FROM (SELECT DISTINCT d."SkillId" FROM config."ItemDefinition" d JOIN config."ItemDefinitionCharacterClass" x ON x."ItemDefinitionId" = d."Id"
    JOIN config."CharacterClass" c ON c."Id" = x."CharacterClassId" WHERE c."Number" = 3 AND d."Group" = 15 AND d."SkillId" IS NOT NULL) q
  WHERE NOT EXISTS (SELECT 1 FROM data."SkillEntry" e WHERE e."CharacterId" = me AND e."SkillId" = q."SkillId");

  PERFORM pg_temp.put('Pesadelow', g - 5, g, 30) FROM generate_series(7, 11) g;
  PERFORM pg_temp.put('Pesadelow', 0, 5, 12), pg_temp.put('Pesadelow', 1, 6, 15), pg_temp.put('Pesadelow', 7, 12, 37),
    pg_temp.put('Pesadelow', 9, 13, 12), pg_temp.put('Pesadelow', 10, 13, 8), pg_temp.put('Pesadelow', 11, 13, 9);
  PERFORM pg_temp.put('Pesadelow', -1, g, 101) FROM generate_series(7, 11) g;
  -- The golden Fenrir MD rides, once more.
  SELECT i."Id" INTO STRICT horn FROM data."Item" i JOIN data."Character" c ON c."InventoryId" = i."ItemStorageId" WHERE c."Name" = 'MD' AND i."ItemSlot" = 8;
  INSERT INTO data."Item" SELECT (jsonb_populate_record(NULL::data."Item", to_jsonb(i) || jsonb_build_object('Id', nid, 'ItemStorageId', bag))).* FROM data."Item" i WHERE i."Id" = horn;
  INSERT INTO data."ItemOptionLink" SELECT (jsonb_populate_record(NULL::data."ItemOptionLink", to_jsonb(l) || jsonb_build_object('Id', gen_random_uuid(), 'ItemId', nid))).* FROM data."ItemOptionLink" l WHERE l."ItemId" = horn;

  PERFORM pg_temp.put('MD', -2, g, 29) FROM generate_series(7, 11) g;
  PERFORM pg_temp.put('MD', -2, 0, 22), pg_temp.put('MD', -2, 0, 22), pg_temp.put('MD', -2, 6, 17), pg_temp.put('MD', -2, 12, 36),
    pg_temp.put('MD', -2, 13, 13), pg_temp.put('MD', -2, 13, 8), pg_temp.put('MD', -2, 13, 9);
  PERFORM pg_temp.put('MD', -1, g, 100) FROM generate_series(7, 11) g;
END $$;
COMMIT;
SELECT c."Name" n, CASE WHEN i."ItemStorageId" = c."InventoryId" THEN 'bolsa' ELSE 'bau' END o, i."ItemSlot" sl, d."Group" g, d."Number" nr, left(d."Name"::text, 24) nm, i."Level" lv, i."Durability" du, i."HasSkill" sk,
  (SELECT string_agg(left(t."Name"::text, 3) || o."Number" || '/' || l."Level", ' ' ORDER BY t."Name"::text, o."Number") FROM data."ItemOptionLink" l JOIN config."IncreasableItemOption" o ON o."Id" = l."ItemOptionId" JOIN config."ItemOptionType" t ON t."Id" = o."OptionTypeId" WHERE l."ItemId" = i."Id") o
FROM data."Character" c JOIN data."Account" a ON a."Id" = c."AccountId" JOIN data."Item" i ON i."ItemStorageId" IN (c."InventoryId", a."VaultId") JOIN config."ItemDefinition" d ON d."Id" = i."DefinitionId"
WHERE c."Name" IN ('MD', 'Pesadelow') ORDER BY 1, 2, 3;
