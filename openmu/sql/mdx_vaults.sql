-- The two items that make room (openmu/plugins/GameLogic/MdxVault): 14/162 Inventory Expansion, 14/163 Vault Expansion.
-- They never drop; the MD Shop sells them. A copy of the Jewel of Bless without what makes it one.
BEGIN;
INSERT INTO config."ItemDefinition"
SELECT (jsonb_populate_record(NULL::config."ItemDefinition", to_jsonb(d) || jsonb_build_object(
  'Id', md5('mdx-expansion-' || n.num)::uuid, 'Number', n.num, 'Name', n.name, 'Width', 2, 'Height', 2, 'Durability', 1, 'Value', 0, 'DropLevel', 0,
  'DropsFromMonsters', false, 'SkillId', NULL, 'ConsumeEffectId', NULL, 'ItemSlotId', NULL))).*
FROM config."ItemDefinition" d CROSS JOIN (VALUES (162, 'Expansão de Inventário'), (163, 'Expansão de Baú')) n(num, name)
WHERE d."Group" = 14 AND d."Number" = 13
  AND NOT EXISTS (SELECT 1 FROM config."ItemDefinition" x WHERE x."Group" = 14 AND x."Number" = n.num);
COMMIT;
