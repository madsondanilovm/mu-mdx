"""Build the character creation pedestal as a lightweight glTF asset.

Run with Blender in background mode from the repository root.
"""
import bpy
import math
from pathlib import Path

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
root = Path(__file__).resolve().parents[1]

def material(name, color, metallic, roughness):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    return mat

stone = material("Obsidian", (0.035, 0.025, 0.032), 0.25, 0.48)
brass = material("Antique brass", (0.48, 0.23, 0.065), 0.72, 0.3)
enamel = material("Crimson enamel", (0.20, 0.018, 0.012), 0.4, 0.34)

def finish(obj, mat):
    obj.data.materials.append(mat)
    bevel = obj.modifiers.new("Soft edges", "BEVEL")
    bevel.width = 0.0015
    bevel.segments = 2
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=bevel.name)
    obj.modifiers.new("Weighted normals", "WEIGHTED_NORMAL")

def disc(radius, depth, z, mat):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=radius, depth=depth, location=(0, 0, z))
    finish(bpy.context.object, mat)

disc(0.26, 0.025, -0.025, stone)
disc(0.255, 0.004, -0.011, brass)
disc(0.24, 0.012, -0.004, stone)
for radius, mat in [(0.218, brass), (0.205, enamel)]:
    bpy.ops.mesh.primitive_torus_add(major_segments=64, minor_segments=8,
        major_radius=radius, minor_radius=0.0018, location=(0, 0, 0.003))
    bpy.context.object.data.materials.append(mat)
for i in range(24):
    a = i * math.tau / 24
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0.233 * math.cos(a), 0.233 * math.sin(a), 0.003))
    obj = bpy.context.object
    obj.scale = (0.014, 0.004, 0.002)
    obj.rotation_euler.z = a
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(brass)

bpy.ops.object.select_all(action="SELECT")
bpy.context.view_layer.objects.active = bpy.context.selected_objects[0]
bpy.ops.object.join()
bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
out = root / "public/backdrops/mdx-pedestal.glb"
out.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out), export_format="GLB", export_apply=True)
