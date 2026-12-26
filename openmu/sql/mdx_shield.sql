-- The helms' 380 option "SD auto recovery +20": OpenMU gives it as twenty times the whole shield every three seconds, so with the
-- armour's (recovery everywhere) nobody could be brought down. It is 20 points, as the original's. Safe to run again.
UPDATE config."PowerUpDefinition" p SET "TargetAttributeId" = '323f479d-3205-4e24-b9bc-0a3efc851edf'
FROM config."PowerUpDefinitionValue" v, config."IncreasableItemOption" o
WHERE v."Id" = p."BoostId" AND o."PowerUpDefinitionId" = p."Id"
  AND p."TargetAttributeId" = '6b99aa99-c1a3-413b-8c70-602567eb5163' AND v."Value" >= 1;
