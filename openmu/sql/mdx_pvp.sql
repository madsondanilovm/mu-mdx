-- The buffs' side of the PvP balance (the classes' is MdxPvpBalancePlugIn), once: a later change in the admin panel stays.
BEGIN;
CREATE SCHEMA IF NOT EXISTS mu_plugins;
CREATE TABLE IF NOT EXISTS mu_plugins.applied_rules (name text PRIMARY KEY);
CREATE TEMP TABLE mdx_todo ON COMMIT DROP AS SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM mu_plugins.applied_rules WHERE name = 'pvp-1');

-- Every class buff lasts thirty minutes: Greater Damage 1, Greater Defense 2, Soul Barrier 4, Critical Damage 5 and 148,
-- Infinity Arrow 6, Swell Life 8 and 135, Damage Reflection 71, Berserker 81, Expansion of Wizardry 82, 138 and 139,
-- the Rage Fighter's Ignore Defense 129, Increase Health 130 and Increase Block 131.
CREATE TEMP TABLE mdx_duration ON COMMIT DROP AS
SELECT v.id FROM config."MagicEffectDefinition" e CROSS JOIN LATERAL (VALUES (e."DurationId"), (e."DurationPvpId")) v(id)
WHERE v.id IS NOT NULL AND e."Number" IN (1, 2, 4, 5, 6, 8, 71, 81, 82, 129, 130, 131, 135, 138, 139, 148) AND EXISTS (SELECT 1 FROM mdx_todo);
DELETE FROM config."AttributeRelationship" WHERE "PowerUpDefinitionValueId" IN (SELECT id FROM mdx_duration);
UPDATE config."PowerUpDefinitionValue" SET "Value" = 1800, "MaximumValue" = NULL WHERE "Id" IN (SELECT id FROM mdx_duration);

-- The formulas are the original's; these ends are ours, since many resets carry them past any use: Soul Barrier takes
-- at most half of a blow (it took nine tenths), Swell Life doubles the health at most, Berserker the power, and Ignore Defense
-- works one time in five.
WITH ends(effect, attribute, most) AS (VALUES
  (4, 'cbc5404a-6232-4bf3-9b85-9aa0ae0f9ba4'::uuid, 0.5), (8, '9c4e7b2a-f1d6-4a3e-b8c5-1d7f2e9a3b4c'::uuid, 1),
  (135, '9c4e7b2a-f1d6-4a3e-b8c5-1d7f2e9a3b4c'::uuid, 1), (81, '9b6aa0da-9aba-4c14-b094-f1ac70bcb52d'::uuid, 1),
  (129, '56bdc72e-9d37-4eda-8ac8-9e12473966fc'::uuid, 0.2))
UPDATE config."PowerUpDefinitionValue" v SET "MaximumValue" = ends.most
FROM ends JOIN config."MagicEffectDefinition" e ON e."Number" = ends.effect
  JOIN config."PowerUpDefinition" p ON p."MagicEffectDefinitionId" = e."Id" AND p."TargetAttributeId" = ends.attribute
WHERE v."Id" = p."BoostId" AND EXISTS (SELECT 1 FROM mdx_todo);

-- The Rage Fighter strikes four times a cast, each times his vitality / 1000: with a reset's points it had no end.
UPDATE config."AttributeDefinition" SET "MaximumValue" = 6
WHERE "Id" = '5e987fb1-cecb-4703-b7c7-096aab915672' AND EXISTS (SELECT 1 FROM mdx_todo);

INSERT INTO mu_plugins.applied_rules VALUES ('pvp-1') ON CONFLICT DO NOTHING;
COMMIT;
