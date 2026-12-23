"""Refine imported actor normals in Blender while retaining their rigs and UVs.

Run with Blender's Python, passing -- SOURCE OUTPUT. The source tree may contain
Monster, NPC and Player directories. Outputs are separate until validated.
"""
import bpy
import math
import pathlib
import sys

source, output = map(pathlib.Path, sys.argv[sys.argv.index("--") + 1:])
paths = (p for category in ("Monster", "NPC", "Player")
         for p in (source / category).rglob("*.glb"))
for path in sorted(paths):
    relative = path.relative_to(source)
    target = output / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    try:
        bpy.ops.import_scene.gltf(filepath=str(path))
        for obj in bpy.context.scene.objects:
            if obj.type != "MESH":
                continue
            # Smooth adjacent organic surfaces while retaining hard armor edges.
            mesh = obj.data
            for face in mesh.polygons:
                face.use_smooth = True
            mesh.set_sharp_from_angle(angle=math.radians(35))
        bpy.ops.export_scene.gltf(
            filepath=str(target), export_format="GLB", export_animations=True,
            export_animation_mode="ACTIONS", export_force_sampling=True,
            export_yup=True, export_apply=False,
        )
        print("MDX_OK", relative, flush=True)
    except Exception as exc:
        print("MDX_FAILED", relative, repr(exc), flush=True)
