-- Arena hunting groups. Back up the database before applying with the game stopped.
-- The five 3x3 areas are walkable in World7/EncTerrain7.att.
-- Re-running preserves existing rows.
BEGIN;
WITH spots(monster_number, x, y) AS (
  VALUES (45, 57, 147), (46, 68, 147), (47, 57, 155),
         (48, 68, 155), (49, 63, 164)
), templates AS (
  SELECT p.*, m."Id" AS map_id, source."MonsterDefinitionId" AS monster_id,
         source."Direction" AS direction
  FROM spots p
  JOIN config."GameMapDefinition" m ON m."Number" = 6
  JOIN LATERAL (
    SELECT s."MonsterDefinitionId", s."Direction"
    FROM config."MonsterSpawnArea" s
    JOIN config."GameMapDefinition" origin ON origin."Id" = s."GameMapId"
    JOIN config."MonsterDefinition" d ON d."Id" = s."MonsterDefinitionId"
    WHERE origin."Number" = 7 AND d."Number" = p.monster_number
      AND d."ObjectKind" = 0 AND s."SpawnTrigger" = 0
    ORDER BY s."Id" LIMIT 1
  ) source ON true
)
INSERT INTO config."MonsterSpawnArea"
  ("Id", "GameMapId", "MonsterDefinitionId", "Direction", "Quantity",
   "SpawnTrigger", "WaveNumber", "X1", "X2", "Y1", "Y2")
SELECT md5('mdx-arena-v1:' || map_id::text || ':' || x::text || ':' || y::text)::uuid,
       map_id, monster_id, direction, 5, 0, 0, x-1, x+1, y-1, y+1
FROM templates
ON CONFLICT ("Id") DO NOTHING;
COMMIT;
