-- Move the generated Strange Rabbit group off blocked terrain. Back up first.
BEGIN;
DO $$
DECLARE map_id uuid; old_id uuid; new_id uuid;
BEGIN
  SELECT "Id" INTO map_id FROM config."GameMapDefinition" WHERE "Number" = 51;
  IF map_id IS NULL THEN RETURN; END IF;
  old_id := md5('mdx-hunt-v1:' || map_id::text || ':64:185')::uuid;
  new_id := md5('mdx-hunt-v1:' || map_id::text || ':68:175')::uuid;
  IF EXISTS (SELECT 1 FROM config."MonsterSpawnArea" WHERE "Id" = new_id) THEN
    DELETE FROM config."MonsterSpawnArea" WHERE "Id" = old_id AND "GameMapId" = map_id;
  ELSE
    UPDATE config."MonsterSpawnArea" SET "Id" = new_id, "X1" = 67, "X2" = 69, "Y1" = 174, "Y2" = 176
    WHERE "Id" = old_id AND "GameMapId" = map_id;
  END IF;
END $$;
COMMIT;
