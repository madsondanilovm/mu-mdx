-- Crywolf in the move list (index 49 of `EXTRA_ROWS`, move_command_window): OpenMU seeds no warp to it.
-- Run once, then restart OpenMU: it reads the list at start. Running it again changes nothing.
INSERT INTO config."WarpInfo" ("Id", "GameConfigurationId", "GateId", "Index", "Name", "Costs", "LevelRequirement")
SELECT gen_random_uuid(), m."GameConfigurationId", g."Id", 49, 'Crywolf', 5000, 50
FROM config."ExitGate" g
JOIN config."GameMapDefinition" m ON m."Id" = g."MapId"
WHERE m."Number" = 34 AND g."IsSpawnGate"
  AND NOT EXISTS (SELECT 1 FROM config."WarpInfo" w WHERE w."Index" = 49)
LIMIT 1;
