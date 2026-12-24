-- The game masters' second sets: Infernal (7-11/100, Blade Master) and Pesadelo (7-11/101, Grand Master).
-- Each piece is the 380 set's (29 Dragon Knight, 30 Venom Mist) under its own number, name and level 400. They never drop.
BEGIN;
CREATE TEMP TABLE mdx_piece ON COMMIT DROP AS
SELECT d."Id" old, md5('mdx-gm-set-' || d."Group" || '-' || n.num)::uuid new, n.num,
  (ARRAY['Elmo','Armadura','Calça','Luvas','Botas'])[d."Group" - 6] || n.suffix AS name
FROM config."ItemDefinition" d JOIN (VALUES (29, 100, ' Infernal MDx'), (30, 101, ' do Pesadelo MDx')) n(base, num, suffix) ON d."Number" = n.base
WHERE d."Group" BETWEEN 7 AND 11;
DO $$ BEGIN
  IF (SELECT count(*) FROM mdx_piece) <> 10 THEN RAISE EXCEPTION 'The 380 sets are not complete'; END IF;
END $$;
DELETE FROM mdx_piece p USING config."ItemDefinition" d WHERE d."Id" = p.new;

INSERT INTO config."ItemDefinition"
SELECT (jsonb_populate_record(NULL::config."ItemDefinition", to_jsonb(d) ||
  jsonb_build_object('Id', p.new, 'Number', p.num, 'Name', p.name, 'DropsFromMonsters', false))).*
FROM config."ItemDefinition" d JOIN mdx_piece p ON p.old = d."Id";

INSERT INTO config."ItemDefinitionCharacterClass" ("ItemDefinitionId", "CharacterClassId")
SELECT p.new, x."CharacterClassId" FROM config."ItemDefinitionCharacterClass" x JOIN mdx_piece p ON p.old = x."ItemDefinitionId";
INSERT INTO config."ItemDefinitionItemOptionDefinition" ("ItemDefinitionId", "ItemOptionDefinitionId")
SELECT p.new, x."ItemOptionDefinitionId" FROM config."ItemDefinitionItemOptionDefinition" x JOIN mdx_piece p ON p.old = x."ItemDefinitionId";
INSERT INTO config."ItemBasePowerUpDefinition"
SELECT (jsonb_populate_record(NULL::config."ItemBasePowerUpDefinition", to_jsonb(x) ||
  jsonb_build_object('Id', md5(p.new::text || x."Id")::uuid, 'ItemDefinitionId', p.new))).*
FROM config."ItemBasePowerUpDefinition" x JOIN mdx_piece p ON p.old = x."ItemDefinitionId";
INSERT INTO config."AttributeRequirement"
SELECT (jsonb_populate_record(NULL::config."AttributeRequirement", to_jsonb(x) ||
  jsonb_build_object('Id', md5(p.new::text || x."Id")::uuid, 'ItemDefinitionId', p.new,
    'MinimumValue', CASE WHEN x."MinimumValue" = 380 THEN 400 ELSE x."MinimumValue" END))).*
FROM config."AttributeRequirement" x JOIN mdx_piece p ON p.old = x."ItemDefinitionId";

-- The complete set's bonuses, but not the ancient sets.
CREATE TEMP TABLE mdx_group ON COMMIT DROP AS
SELECT g."Id" old, md5('mdx-gm-set-' || p.num || g."Id")::uuid new, p.num
FROM config."ItemSetGroup" g JOIN config."ItemOfItemSet" i ON i."ItemSetGroupId" = g."Id" JOIN mdx_piece p ON p.old = i."ItemDefinitionId"
GROUP BY g."Id", p.num HAVING count(*) = 5 AND max(i."AncientSetDiscriminator") = 0;
INSERT INTO config."ItemSetGroup"
SELECT (jsonb_populate_record(NULL::config."ItemSetGroup", to_jsonb(g) || jsonb_build_object('Id', m.new, 'Name', 'MDx ' || m.num || ' ' || g."SetLevel"))).*
FROM config."ItemSetGroup" g JOIN mdx_group m ON m.old = g."Id";
INSERT INTO config."ItemOfItemSet"
SELECT (jsonb_populate_record(NULL::config."ItemOfItemSet", to_jsonb(i) ||
  jsonb_build_object('Id', md5(m.new::text || p.new)::uuid, 'ItemSetGroupId', m.new, 'ItemDefinitionId', p.new))).*
FROM config."ItemOfItemSet" i JOIN mdx_group m ON m.old = i."ItemSetGroupId" JOIN mdx_piece p ON p.old = i."ItemDefinitionId";
INSERT INTO config."ItemDefinitionItemSetGroup" ("ItemDefinitionId", "ItemSetGroupId")
SELECT p.new, m.new FROM config."ItemDefinitionItemSetGroup" x JOIN mdx_group m ON m.old = x."ItemSetGroupId" JOIN mdx_piece p ON p.old = x."ItemDefinitionId";
COMMIT;
