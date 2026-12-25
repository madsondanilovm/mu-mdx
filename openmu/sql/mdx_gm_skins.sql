-- The game masters' painted gear: 50 skins of each line below, never dropped and never sold; the vaults of MD and Pesadelow
-- hold them (openmu/plugins/GameLogic/MdxVault/GmSkins.cs). The client's list is versions/shared/items/mdxSkins.ts and its
-- test compares the two. A piece is as strong as the item it is "like" and as large as the one whose model it wears.
BEGIN;
CREATE TEMP TABLE mdx_line (grp int, first int, likes int, word text, ending text, looks int[]) ON COMMIT DROP;
INSERT INTO mdx_line VALUES
  (7, 110, 29, 'Elmo', ' MDx', ARRAY[29, 46, 45, 34, 21, 17, 16, 1, 9]),
  (8, 110, 29, 'Armadura', ' MDx', ARRAY[29, 46, 45, 34, 21, 17, 16, 1, 9]),
  (9, 110, 29, 'Calça', ' MDx', ARRAY[29, 46, 45, 34, 21, 17, 16, 1, 9]),
  (10, 110, 29, 'Luvas', ' MDx', ARRAY[29, 46, 45, 34, 21, 17, 16, 1, 9]),
  (11, 110, 29, 'Botas', ' MDx', ARRAY[29, 46, 45, 34, 21, 17, 16, 1, 9]),
  (7, 160, 30, 'Elmo', ' do Mago MDx', ARRAY[30, 35, 52, 22, 18, 7, 3]),
  (8, 160, 30, 'Armadura', ' do Mago MDx', ARRAY[30, 35, 52, 22, 18, 7, 3]),
  (9, 160, 30, 'Calça', ' do Mago MDx', ARRAY[30, 35, 52, 22, 18, 7, 3]),
  (10, 160, 30, 'Luvas', ' do Mago MDx', ARRAY[30, 35, 52, 22, 18, 7, 3]),
  (11, 160, 30, 'Botas', ' do Mago MDx', ARRAY[30, 35, 52, 22, 18, 7, 3]),
  (6, 110, 17, 'Escudo', ' MDx', ARRAY[17, 13, 12, 11, 8, 7, 5]),
  (6, 160, 20, 'Escudo', ' do Mago MDx', ARRAY[20, 15, 14]),
  (0, 110, 22, 'Espada', ' MDx', ARRAY[22, 26, 27, 20, 16]),
  (0, 160, 24, 'Montante', ' MDx', ARRAY[24, 17, 15, 12]),
  (5, 110, 12, 'Cajado', ' do Mago MDx', ARRAY[12, 31, 13, 11, 9, 33]),
  (5, 160, 8, 'Grande Cajado', ' do Mago MDx', ARRAY[8, 7, 4, 3]),
  (12, 300, 36, 'Asas', ' MDx', ARRAY[36, 5, 2]),
  (12, 350, 37, 'Asas', ' do Mago MDx', ARRAY[37, 4, 1]);
CREATE TEMP TABLE mdx_piece ON COMMIT DROP AS
SELECT d."Id" old, md5('mdx-skin-' || l.grp || '-' || (l.first + s.n - 1))::uuid new, l.first + s.n::int - 1 num, l.likes set_of, l.grp,
  l.word || ' ' || s.name || l.ending AS name, look."Width" w, look."Height" h
FROM mdx_line l
CROSS JOIN unnest(ARRAY[
    'Lava', 'Galáxia', 'Tigre', 'Glacial', 'Esmeralda', 'Arco-Íris', 'Cibernética', 'Onça',
    'Chamas Azuis', 'Xadrez Real', 'Rosa Choque', 'Veneno', 'Ouro Imperial', 'Camuflada', 'Oceano', 'Sangue Real',
    'Zebra', 'Ametista', 'Tóxica Neon', 'Pôr do Sol', 'Dálmata', 'Aurora Boreal', 'Obsidiana', 'Jade Imperial',
    'Noite Estrelada', 'Cereja', 'Platina', 'Fênix', 'Pântano', 'Safira', 'Caveira Branca', 'Algodão Doce',
    'Trovão', 'Cobre Antigo', 'Sombra', 'Fada', 'Dragão Dourado', 'Gelo Negro', 'Tabuleiro Neon', 'Coral',
    'Militar Ártico', 'Vinho Nobre', 'Nebulosa', 'Magma Azul', 'Citrina', 'Mosaico', 'Demônio', 'Divina',
    'Matrix', 'Suprema'
  ]) WITH ORDINALITY s(name, n)
JOIN config."ItemDefinition" d ON d."Group" = l.grp AND d."Number" = l.likes
JOIN config."ItemDefinition" look ON look."Group" = l.grp AND look."Number" = l.looks[1 + (s.n::int - 1) % cardinality(l.looks)];
DO $$ BEGIN
  IF (SELECT count(*) FROM mdx_piece) <> 900 THEN RAISE EXCEPTION 'Items the skins are made from are missing: %', (SELECT count(*) FROM mdx_piece); END IF;
END $$;
DELETE FROM mdx_piece p USING config."ItemDefinition" d WHERE d."Id" = p.new;

INSERT INTO config."ItemDefinition"
SELECT (jsonb_populate_record(NULL::config."ItemDefinition", to_jsonb(d) || jsonb_build_object(
  'Id', p.new, 'Number', p.num, 'Name', p.name, 'Width', p.w, 'Height', p.h, 'DropsFromMonsters', false))).*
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

-- Each set's own bonus for wearing all five, but not the ancient sets.
CREATE TEMP TABLE mdx_group ON COMMIT DROP AS
SELECT g."Id" old, md5('mdx-skin-set-' || p.num || g."Id")::uuid new, p.num
FROM config."ItemSetGroup" g JOIN config."ItemOfItemSet" i ON i."ItemSetGroupId" = g."Id" JOIN mdx_piece p ON p.old = i."ItemDefinitionId" AND p.grp BETWEEN 7 AND 11
GROUP BY g."Id", p.num HAVING count(*) = 5 AND max(i."AncientSetDiscriminator") = 0;
INSERT INTO config."ItemSetGroup"
SELECT (jsonb_populate_record(NULL::config."ItemSetGroup", to_jsonb(g) || jsonb_build_object('Id', m.new, 'Name', 'MDx ' || m.num || ' ' || g."SetLevel"))).*
FROM config."ItemSetGroup" g JOIN mdx_group m ON m.old = g."Id";
INSERT INTO config."ItemOfItemSet"
SELECT (jsonb_populate_record(NULL::config."ItemOfItemSet", to_jsonb(i) ||
  jsonb_build_object('Id', md5(m.new::text || p.new)::uuid, 'ItemSetGroupId', m.new, 'ItemDefinitionId', p.new))).*
FROM config."ItemOfItemSet" i JOIN mdx_group m ON m.old = i."ItemSetGroupId" JOIN mdx_piece p ON p.old = i."ItemDefinitionId" AND p.num = m.num;
INSERT INTO config."ItemDefinitionItemSetGroup" ("ItemDefinitionId", "ItemSetGroupId")
SELECT p.new, m.new FROM config."ItemDefinitionItemSetGroup" x JOIN mdx_group m ON m.old = x."ItemSetGroupId" JOIN mdx_piece p ON p.old = x."ItemDefinitionId" AND p.num = m.num;
COMMIT;
