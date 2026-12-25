-- The buffs grow with the caster's energy up to a build of all energy (some 25000 points), where they used to be full with
-- the first resets: a support is worth having. Numbers: tools/balance/pvp.py. Once: a later change in the admin panel stays.
BEGIN;
CREATE SCHEMA IF NOT EXISTS mu_plugins;
CREATE TABLE IF NOT EXISTS mu_plugins.applied_rules (name text PRIMARY KEY);
CREATE TEMP TABLE mdx_todo ON COMMIT DROP AS SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM mu_plugins.applied_rules WHERE name = 'support-1');

CREATE TEMP TABLE mdx_buff (effects int[], attribute uuid, start real, most real, energy real, other uuid, by_other real) ON COMMIT DROP;
INSERT INTO mdx_buff VALUES
  -- Greater Damage and Greater Defense (elf).
  ('{1}', '5cfe3ed7-af45-4790-bdd9-0dc55b981296', 60, NULL, 1.0/12, NULL, NULL),
  ('{2}', '5a7c3e9b-d1f4-4b82-8a6d-2f3e1c9b7a4d', 40, NULL, 1.0/16, NULL, NULL),
  -- Soul Barrier (wizard), by agility a little.
  ('{4}', 'cbc5404a-6232-4bf3-9b85-9aa0ae0f9ba4', 0.1, 0.6, 1.0/60000, '364f1207-00f8-485b-9f2c-74e04cb78c73', 1.0/100000),
  -- Critical Damage (Dark Lord), by command a little.
  ('{5,148}', '33f53519-16f3-44c2-9d36-432c36329c78', 0, NULL, 1.0/10, '35e04272-63f3-4ebb-8fb5-ef2128ddb9f6', 1.0/25),
  -- Swell Life (knight), by vitality a little.
  ('{8,135}', '9c4e7b2a-f1d6-4a3e-b8c5-1d7f2e9a3b4c', 0.12, 1.2, 1.0/25000, '6a0076e4-69dc-42e7-a92b-c8711392ef82', 1.0/50000),
  -- Damage Reflection and Berserker (Summoner).
  ('{71}', '1535a2fb-6094-48b8-8578-086ba166a0f7', 0.05, 0.3, 1.0/100000, NULL, NULL),
  ('{81}', '9b6aa0da-9aba-4c14-b094-f1ac70bcb52d', 0, 1.2, 1.0/25000, NULL, NULL),
  ('{81}', 'd1948382-23f6-43a4-ad84-69227bf2aba3', -0.4, -0.1, 1.0/60000, NULL, NULL),
  -- Ignore Defense, Increase Health and Increase Block (Rage Fighter).
  ('{129}', '56bdc72e-9d37-4eda-8ac8-9e12473966fc', 0, 0.3, 1.0/80000, NULL, NULL),
  ('{130}', '6a0076e4-69dc-42e7-a92b-c8711392ef82', 16, 4000, 1.0/8, NULL, NULL),
  ('{131}', 'c520dd2d-1b06-4392-95ee-3c41f33e68da', 16, NULL, 1.0/8, NULL, NULL),
  ('{131}', 'b995c627-c17b-4d24-9fa5-3830aacc6912', 16, NULL, 1.0/8, NULL, NULL);

-- Only the value that goes by energy: a buff's other values are placeholders of the master skills.
CREATE TEMP TABLE mdx_value ON COMMIT DROP AS
SELECT DISTINCT p."BoostId" AS id, b.* FROM mdx_buff b JOIN config."MagicEffectDefinition" e ON e."Number" = ANY (b.effects)
  JOIN config."PowerUpDefinition" p ON e."Id" IN (p."MagicEffectDefinitionId", p."MagicEffectDefinitionId1") AND p."TargetAttributeId" = b.attribute
  JOIN config."AttributeRelationship" r ON r."PowerUpDefinitionValueId" = p."BoostId" AND r."InputAttributeId" = '12956b45-007c-453a-ae1f-36475b8cebbf'
WHERE EXISTS (SELECT 1 FROM mdx_todo);

UPDATE config."PowerUpDefinitionValue" v SET "Value" = m.start, "MaximumValue" = m.most FROM mdx_value m WHERE v."Id" = m.id;
UPDATE config."AttributeRelationship" r SET "InputOperand" = m.energy FROM mdx_value m
WHERE r."PowerUpDefinitionValueId" = m.id AND r."InputAttributeId" = '12956b45-007c-453a-ae1f-36475b8cebbf';
UPDATE config."AttributeRelationship" r SET "InputOperand" = m.by_other FROM mdx_value m
WHERE r."PowerUpDefinitionValueId" = m.id AND r."InputAttributeId" = m.other;

-- A Rage Fighter's blow grew with his vitality past any other class's: half of what mdx_pvp.sql let it.
UPDATE config."AttributeDefinition" SET "MaximumValue" = 3 WHERE "Id" = '5e987fb1-cecb-4703-b7c7-096aab915672' AND EXISTS (SELECT 1 FROM mdx_todo);

-- MdxShieldPotions.cs has these six now: OpenMU's filled the shield whole.
UPDATE config."PlugInConfiguration" SET "IsActive" = false WHERE "TypeId" IN (
  '683c4bf1-8794-41b0-9742-b17b73a12bfe', '5205b818-68de-4639-ba50-85cd285cdc95', 'c403c8d7-9143-42bc-9894-ca285303e17a',
  'f5a8c0c4-7960-4815-83c2-f57339cd6fe2', 'd4ed0e2e-3caa-4b35-ba17-230e29ec324b', '9424d511-0af7-4fc2-bd11-24799368d651');

INSERT INTO mu_plugins.applied_rules VALUES ('support-1') ON CONFLICT DO NOTHING;
COMMIT;
