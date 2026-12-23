"""Generate the MDx energy drink inventory model in Blender."""
import bpy, math
from pathlib import Path

root = Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

def mat(name, color, metal, rough):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_nodes = True
    p = m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Metallic"].default_value = metal
    p.inputs["Roughness"].default_value = rough
    return m

red = mat("MDx crimson enamel", (.45,.018,.018), .55, .28)
silver = mat("Brushed aluminum", (.55,.58,.62), .9, .3)
gold = mat("Gold insignia", (.8,.42,.08), .7, .26)

def cylinder(radius, depth, z, material):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=radius, depth=depth, location=(0,0,z))
    obj = bpy.context.object
    obj.data.materials.append(material)
    bevel = obj.modifiers.new("Rolled edge", "BEVEL")
    bevel.width = .018
    bevel.segments = 3
    for p in obj.data.polygons: p.use_smooth = True

cylinder(.32, 1.05, 0, red)
cylinder(.325, .045, .53, silver)
cylinder(.325, .045, -.53, silver)
cylinder(.322, .025, .35, gold)
cylinder(.322, .025, -.35, gold)
# Raised lightning emblem on the front of the can.
points = [(-.02,.13),(.13,.13),(.02,-.02),(.11,-.02),(-.13,-.25),(-.05,-.07),(-.15,-.07)]
mesh = bpy.data.meshes.new("Lightning")
mesh.from_pydata([(x,-.325,z) for x,z in points], [], [list(range(len(points)))])
mesh.update()
obj = bpy.data.objects.new("Lightning", mesh)
bpy.context.collection.objects.link(obj)
obj.data.materials.append(gold)
path = root / "public/game-assets/Item/MDxEnergy.glb"
bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB", export_apply=True)
