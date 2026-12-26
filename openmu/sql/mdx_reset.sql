-- Turns OpenMU's reset on with the MDx numbers, once: a later change in the admin panel stays.
-- Level 400, back to 1, stat points handed back as 500 x resets, 10 million zen each.
BEGIN;
CREATE SCHEMA IF NOT EXISTS mu_plugins;
CREATE TABLE IF NOT EXISTS mu_plugins.applied_rules (name text PRIMARY KEY);

UPDATE config."PlugInConfiguration" SET "IsActive" = true, "CustomConfiguration" =
  regexp_replace(regexp_replace(regexp_replace(regexp_replace("CustomConfiguration",
    '"RequiredLevel": *\d+', '"RequiredLevel": 400'),
    '"LevelAfterReset": *\d+', '"LevelAfterReset": 1'),
    '"RequiredMoney": *\d+', '"RequiredMoney": 10000000'),
    '"PointsPerReset": *\d+', '"PointsPerReset": 500')
WHERE "TypeId" = '6a9d585d-79d7-4674-b6ea-7e87392fa501'
  AND NOT EXISTS (SELECT 1 FROM mu_plugins.applied_rules WHERE name = 'reset');
INSERT INTO mu_plugins.applied_rules VALUES ('reset') ON CONFLICT DO NOTHING;

-- Resets without end, each for the same zen: every 50 are worth a Master Reset, which takes none of them away (MasterResetPlugIn.cs).
UPDATE config."PlugInConfiguration" SET "CustomConfiguration" =
  regexp_replace(regexp_replace("CustomConfiguration",
    '"ResetLimit": *(null|\d+)', '"ResetLimit": null'),
    '"MultiplyRequiredMoneyByResetCount": *(true|false)', '"MultiplyRequiredMoneyByResetCount": false')
WHERE "TypeId" = '6a9d585d-79d7-4674-b6ea-7e87392fa501'
  AND NOT EXISTS (SELECT 1 FROM mu_plugins.applied_rules WHERE name = 'reset-endless');
INSERT INTO mu_plugins.applied_rules VALUES ('reset-endless') ON CONFLICT DO NOTHING;

-- OpenMU's own /reset and NPC skip our PK check (MdxResetGuard.cs answers both).
UPDATE config."PlugInConfiguration" SET "IsActive" = false
WHERE "TypeId" IN ('90b35404-aade-4f22-b5d2-4cd59b8bb4c8', '08953be6-dabf-49cc-a500-fdb9dc2c4d80');
COMMIT;
