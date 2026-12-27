-- The Arena (map 6): its fenced fields opened, a safe way in where one arrives and wakes up after dying, and hunting
-- groups in the fields. The client's half is versions/shared/maps/stadium/arena.ts. Re-running changes nothing.
BEGIN;
CREATE TEMP TABLE mdx_tiles ON COMMIT DROP AS
WITH areas(x, y, width, height, value) AS (VALUES
  (16, 38, 3, 3, 0), (16, 56, 3, 3, 0), (16, 74, 3, 3, 0), (15, 86, 3, 2, 0), (35, 38, 3, 3, 0), (35, 56, 3, 3, 0), (35, 74, 3, 3, 0), (29, 85, 3, 3, 0), (52, 38, 3, 3, 0), (52, 56, 3, 3, 0), (51, 81, 4, 3, 0),
  (90, 110, 10, 8, 1)
)
SELECT DISTINCT 3 + ty * 256 + tx AS tile, value FROM areas, generate_series(x, x + width - 1) tx, generate_series(y, y + height - 1) ty;
DO $$
DECLARE spot record;
BEGIN
  FOR spot IN SELECT * FROM mdx_tiles LOOP
    UPDATE config."GameMapDefinition" SET "TerrainData" = set_byte("TerrainData", spot.tile, spot.value)
    WHERE "Number" = 6 AND length("TerrainData") = 65539 AND get_byte("TerrainData", spot.tile) <> spot.value;
  END LOOP;
END $$;

-- Two of its three spawn gates stood inside a wall.
UPDATE config."ExitGate" SET "X1" = 91, "Y1" = 111, "X2" = 98, "Y2" = 116
WHERE "IsSpawnGate" AND "MapId" IN (SELECT "Id" FROM config."GameMapDefinition" WHERE "Number" = 6);
UPDATE config."GameMapDefinition" SET "SafezoneMapId" = "Id" WHERE "Number" = 6;

WITH spots(monster_number, x, y) AS (VALUES
  (39, 47, 95), (41, 30, 92), (35, 11, 92), (308, 47, 79), (60, 30, 74), (351, 11, 74), (57, 66, 75), (305, 47, 57), (480, 30, 57), (482, 20, 48), (441, 11, 57), (484, 47, 39), (486, 30, 39), (487, 88, 66), (489, 88, 30), (490, 11, 39)
)
INSERT INTO config."MonsterSpawnArea"
  ("Id", "GameMapId", "MonsterDefinitionId", "Direction", "Quantity", "SpawnTrigger", "WaveNumber", "X1", "X2", "Y1", "Y2")
SELECT md5('mdx-arena-v2:' || m."Id"::text || ':' || p.x || ':' || p.y)::uuid, m."Id", d."Id", 0, 7, 0, 0, p.x - 2, p.x + 2, p.y - 2, p.y + 2
FROM spots p JOIN config."GameMapDefinition" m ON m."Number" = 6
  JOIN config."MonsterDefinition" d ON d."Number" = p.monster_number AND d."ObjectKind" = 0
ON CONFLICT ("Id") DO NOTHING;
COMMIT;

-- The PvP city: the coliseum's two gates opened, and a potion seller in its stands, by the vault keeper OpenMU has there (versions/shared/maps/stadium/city.ts).
BEGIN;
DO $$
DECLARE spot record;
BEGIN
  FOR spot IN SELECT 3 + ty * 256 + tx AS tile FROM (VALUES (61, 138, 3, 1), (61, 183, 3, 1)) g(x, y, width, height),
    generate_series(x, x + width - 1) tx, generate_series(y, y + height - 1) ty LOOP
    UPDATE config."GameMapDefinition" SET "TerrainData" = set_byte("TerrainData", spot.tile, 1)
    WHERE "Number" = 6 AND length("TerrainData") = 65539 AND get_byte("TerrainData", spot.tile) <> 1;
  END LOOP;
END $$;
INSERT INTO config."MonsterSpawnArea"
  ("Id", "GameMapId", "MonsterDefinitionId", "Direction", "Quantity", "SpawnTrigger", "WaveNumber", "X1", "X2", "Y1", "Y2")
SELECT md5('mdx-arena-city:' || p.npc || ':' || p.x || ':' || p.y)::uuid, m."Id", d."Id", p.direction, 1, 0, 0, p.x, p.x, p.y, p.y
FROM (VALUES (253, 56, 140, 2)) p(npc, x, y, direction)
  JOIN config."GameMapDefinition" m ON m."Number" = 6 JOIN config."MonsterDefinition" d ON d."Number" = p.npc
ON CONFLICT ("Id") DO NOTHING;
COMMIT;
