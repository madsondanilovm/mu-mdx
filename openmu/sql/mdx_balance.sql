-- Apply to the OpenMU database after taking a backup.
-- Safe to run again. Event-specific jewel rewards remain unchanged.
BEGIN;
UPDATE config."GameConfiguration"
SET "ExperienceRate" = 50, "MasterExperienceRate" = 50;

-- SpecialItemType.Jewel (6) is the ordinary random jewel pool.
UPDATE config."DropItemGroup"
SET "Chance" = LEAST("Chance", 0.0002)
WHERE "ItemType" = 6 AND "Chance" > 0.0002;
COMMIT;
