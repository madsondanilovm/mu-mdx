-- Apply after the new OpenMU image has discovered the plugins, before restarting the game.
BEGIN;
WITH wanted(type_id, active) AS (
  VALUES
    ('3d261a26-4357-4367-b999-703ea936f4e9'::uuid, false),
    ('d8f56da4-774b-42af-96ac-12a10ea0187b'::uuid, false),
    ('264cfc8c-30d1-4536-97fd-6811a9544997'::uuid, false),
    ('4564ae2b-4819-4155-b5b2-fe2ed0cf7a7f'::uuid, false),
    ('7c7a0944-341b-4cdf-a9b2-010c0c95fa41'::uuid, false),
    ('a46ca5a4-bf93-4a0b-a407-c83c5d2c1d31'::uuid, true),
    ('d1e6d283-3cfa-4a13-a921-f99623b87d91'::uuid, true),
    ('f7a3929e-6bc8-482c-bf9a-88f05b7d843e'::uuid, true),
    ('7b98753b-662b-45d5-babd-1fe1e59502c3'::uuid, true),
    ('5a206d72-8a3e-42c8-b695-1898dbabf715'::uuid, true),
    ('e01539dc-861b-4f70-923c-678095db64ed'::uuid, true),
    ('c23b8d4f-2365-44d4-a2fc-f93ebeaad618'::uuid, true)
)
INSERT INTO config."PlugInConfiguration" ("Id", "GameConfigurationId", "TypeId", "IsActive")
SELECT md5('mdx-travel:' || g."Id"::text || ':' || w.type_id::text)::uuid, g."Id", w.type_id, w.active
FROM config."GameConfiguration" g CROSS JOIN wanted w
WHERE NOT EXISTS (SELECT 1 FROM config."PlugInConfiguration" p
  WHERE p."GameConfigurationId" = g."Id" AND p."TypeId" = w.type_id)
ON CONFLICT ("Id") DO NOTHING;
WITH wanted(type_id, active) AS (
  VALUES
    ('3d261a26-4357-4367-b999-703ea936f4e9'::uuid, false),
    ('d8f56da4-774b-42af-96ac-12a10ea0187b'::uuid, false),
    ('264cfc8c-30d1-4536-97fd-6811a9544997'::uuid, false),
    ('4564ae2b-4819-4155-b5b2-fe2ed0cf7a7f'::uuid, false),
    ('7c7a0944-341b-4cdf-a9b2-010c0c95fa41'::uuid, false),
    ('a46ca5a4-bf93-4a0b-a407-c83c5d2c1d31'::uuid, true),
    ('d1e6d283-3cfa-4a13-a921-f99623b87d91'::uuid, true),
    ('f7a3929e-6bc8-482c-bf9a-88f05b7d843e'::uuid, true),
    ('7b98753b-662b-45d5-babd-1fe1e59502c3'::uuid, true),
    ('5a206d72-8a3e-42c8-b695-1898dbabf715'::uuid, true),
    ('e01539dc-861b-4f70-923c-678095db64ed'::uuid, true),
    ('c23b8d4f-2365-44d4-a2fc-f93ebeaad618'::uuid, true)
)
UPDATE config."PlugInConfiguration" p SET "IsActive" = w.active FROM wanted w WHERE p."TypeId" = w.type_id;
COMMIT;
