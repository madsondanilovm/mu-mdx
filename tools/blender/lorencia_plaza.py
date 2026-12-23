"""Build the MDx Lorencia plaza. Run with Blender in background mode."""
import bpy
import math
import os
import random
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
OUT = os.path.join(ROOT, "public", "game-assets", "MDx")
SOURCE = os.path.join(ROOT, "tools", "blender", "lorencia_assets")
os.makedirs(OUT, exist_ok=True)
os.makedirs(SOURCE, exist_ok=True)
random.seed(27)
rng = np.random.default_rng(27)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

def noise(size, cells):
    grid = rng.random((cells + 1, cells + 1)).astype(np.float32)
    p = np.linspace(0, cells - 0.0001, size)
    i = p.astype(int)
    f = (p - i).astype(np.float32)
    f = f * f * (3 - 2 * f)
    a = grid[i[:, None], i[None, :]] * (1 - f[None, :]) + grid[i[:, None], i[None, :] + 1] * f[None, :]
    b = grid[i[:, None] + 1, i[None, :]] * (1 - f[None, :]) + grid[i[:, None] + 1, i[None, :] + 1] * f[None, :]
    return a * (1 - f[:, None]) + b * f[:, None]

size = 1024
height = .45 * noise(size, 12) + .28 * noise(size, 48) + .17 * noise(size, 180) + .10 * noise(size, 500)
grain = rng.random((size, size)).astype(np.float32)
tone = np.clip(.68 + (height - .5) * .63 + (grain - .5) * .11, 0, 1)

def image(name, rgb, noncolor=False):
    img = bpy.data.images.new(name, width=size, height=size, alpha=True)
    if noncolor:
        img.colorspace_settings.name = "Non-Color"
    pixels = np.ones((size, size, 4), dtype=np.float32)
    pixels[:, :, :3] = rgb
    img.pixels.foreach_set(pixels.ravel())
    img.filepath_raw = os.path.join(SOURCE, name + ".png")
    img.file_format = "PNG"
    img.save()
    img.pack()
    return img

color = image("plaza_stone_color", np.stack((tone * .79, tone * .73, tone * .65), axis=-1))
dy, dx = np.gradient(height + grain * .025)
normal = np.stack((-dx * 2.5, -dy * 2.5, np.ones_like(dx)), axis=-1)
normal /= np.linalg.norm(normal, axis=-1, keepdims=True)
normal_img = image("plaza_stone_normal", normal * .5 + .5, True)

stone = bpy.data.materials.new("Weathered limestone")
stone.use_nodes = True
nodes = stone.node_tree.nodes
links = stone.node_tree.links
bsdf = nodes.get("Principled BSDF")
bsdf.inputs["Roughness"].default_value = .81
tex = nodes.new("ShaderNodeTexImage")
tex.image = color
links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
nt = nodes.new("ShaderNodeTexImage")
nt.image = normal_img
normal_node = nodes.new("ShaderNodeNormalMap")
normal_node.inputs["Strength"].default_value = .55
links.new(nt.outputs["Color"], normal_node.inputs["Color"])
links.new(normal_node.outputs["Normal"], bsdf.inputs["Normal"])

metal = bpy.data.materials.new("Aged bronze")
metal.use_nodes = True
bsdf = metal.node_tree.nodes.get("Principled BSDF")
bsdf.inputs["Base Color"].default_value = (.30, .16, .064, 1)
bsdf.inputs["Metallic"].default_value = .65
bsdf.inputs["Roughness"].default_value = .48

parts = []
def block(location, dimensions, material, bevel):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(material)
    mod = obj.modifiers.new("Worn edges", "BEVEL")
    mod.width = bevel
    mod.segments = 2
    bpy.ops.object.modifier_apply(modifier=mod.name)
    parts.append(obj)
    return obj

for row in range(8):
    for col in range(8):
        x, y = col - 3.5, row - 3.5
        obj = block((x, y, -.035 + random.uniform(-.002, .002)), (.984, .984, .08), stone, .025)
        # Continuous UVs across the plaza avoid repeating the same stone on every tile.
        uv = obj.data.uv_layers.active
        for poly in obj.data.polygons:
            for loop in poly.loop_indices:
                v = obj.data.vertices[obj.data.loops[loop].vertex_index].co
                uv.data[loop].uv = ((v.x + x + 4) / 8, (v.y + y + 4) / 8)

for edge in (-3.92, 3.92):
    block((edge, 0, .009), (.035, 7.86, .018), metal, .008)
    block((0, edge, .009), (7.86, .035, .018), metal, .008)

def inlay_ring(radius, width):
    vertices, faces = [], []
    for i in range(128):
        angle = 2 * math.pi * i / 128
        for r in (radius - width / 2, radius + width / 2):
            vertices.append((r * math.cos(angle), r * math.sin(angle), .012))
        a, b = 2 * i, 2 * ((i + 1) % 128)
        faces.append((a, a + 1, b + 1, b))
    mesh = bpy.data.meshes.new("Engraved ring")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new("Bronze inlay", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(metal)
    parts.append(obj)

inlay_ring(2.75, .035)
inlay_ring(2.88, .018)
for i in range(8):
    angle = math.pi * i / 4
    obj = block((2.99 * math.cos(angle), 2.99 * math.sin(angle), .012),
                (.17, .17, .018), metal, .012)
    obj.rotation_euler.z = angle + math.pi / 4

bpy.ops.object.select_all(action="DESELECT")
for obj in parts:
    obj.select_set(True)
bpy.context.view_layer.objects.active = parts[0]
bpy.ops.object.join()
plaza = bpy.context.object
plaza.name = "MDx Lorencia Plaza"
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SOURCE, "LorenciaPlaza.blend"))
# The client's map models use the original Z-up basis, converted by ModelObject.
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, "LorenciaPlaza.glb"), export_format="GLB", export_yup=False)
