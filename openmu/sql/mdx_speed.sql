-- Attack and magic speed keep growing with agility: OpenMU's Season 6 data ends both at 200, which a Blade Knight has with
-- 3000 agility. What a blow gains past that is the client's (`haste` in src/controllers/anim/playSpeed.ts).
UPDATE config."AttributeDefinition" SET "MaximumValue" = 65535
WHERE "Id" IN ('bacc1115-1e8b-4e62-b952-8f8ddb58a949', 'ae32aa45-9c18-43b3-9f7b-648fd7f4b0ad') AND "MaximumValue" = 200;
