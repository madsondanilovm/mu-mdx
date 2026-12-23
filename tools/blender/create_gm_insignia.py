"""Build the MU MDx GM insignia. Run with Blender in background mode.

blender --background --python tools/blender/create_gm_insignia.py -- --output path.glb
Add --preview path.png for a studio render of the front.
"""
import argparse
import math
import sys

import bpy
from mathutils import Vector


parser = argparse.ArgumentParser()
parser.add_argument('--output', required=True)
parser.add_argument('--preview')
args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)


def metal(name, color, metallic, roughness):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Metallic'].default_value = metallic
    shader.inputs['Roughness'].default_value = roughness
    return mat


gold = metal('Brushed antique gold', (0.65, 0.34, 0.085), 0.78, 0.29)
edge = metal('Polished gold edges', (0.95, 0.66, 0.24), 0.82, 0.2)
enamel = metal('Oxblood enamel', (0.105, 0.012, 0.02), 0.35, 0.25)
inlay = metal('Dark bronze', (0.11, 0.055, 0.025), 0.72, 0.34)


def plate(name, points, y, thickness, material, bevel):
    # Points lie in the X/Z plane. The two faces are joined by a solid rim.
    n = len(points)
    verts = [(x, y + d, z) for d in (-thickness / 2, thickness / 2) for x, z in points]
    faces = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))]
    faces += [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(material)
    if bevel:
        mod = obj.modifiers.new('Machined bevel', 'BEVEL')
        mod.width = bevel
        mod.segments = 3
        obj.modifiers.new('Weighted normals', 'WEIGHTED_NORMAL')
    return obj


shield = [(-.18, .135), (0, .19), (.18, .135), (.17, -.055), (.11, -.14), (0, -.22), (-.11, -.14), (-.17, -.055)]
plate('Shield rim', shield, 0, .034, gold, .005)

for side in (-1, 1):
    plate('Enamel face', [(x * .88, z * .88) for x, z in shield], side * .021, .012, enamel, .003)
    plate('Lower inset', [(-.07, -.135), (0, -.19), (.07, -.135), (0, -.157)], side * .031, .006, edge, .0015)
    crown = [(-.115, .145), (-.10, .10), (.10, .10), (.115, .145), (.06, .125), (0, .177), (-.06, .125)]
    plate('Crown', crown, side * .033, .012, edge, .002)
    for x in (-.15, .15):
        plate('Rivet', [(x - .009, .035), (x, .046), (x + .009, .035), (x, .024)], side * .032, .008, gold, .001)
    text = bpy.data.curves.new('MD monogram', 'FONT')
    text.body = 'MD'
    text.align_x = 'CENTER'
    text.align_y = 'CENTER'
    text.size = .155
    text.extrude = .0025
    text.bevel_depth = .0012
    text.bevel_resolution = 3
    obj = bpy.data.objects.new('MD monogram', text)
    bpy.context.collection.objects.link(obj)
    obj.location = (0, side * .034, -.018)
    obj.rotation_euler = (math.pi / 2, 0, 0 if side == -1 else math.pi)
    obj.data.materials.append(edge)
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.convert(target='MESH')

bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=args.output, export_format='GLB', export_apply=True, use_selection=True)

if args.preview:
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 24
    scene.render.resolution_x = 700
    scene.render.resolution_y = 700
    scene.render.resolution_percentage = 100
    scene.world.color = (.12, .12, .12)
    def aim(obj, point=(0, 0, 0)):
        obj.rotation_euler = (Vector(point) - obj.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.ops.object.camera_add(location=(.22, -1.05, .15))
    camera = bpy.context.object
    aim(camera)
    camera.data.type = 'ORTHO'
    camera.data.ortho_scale = .66
    scene.camera = camera
    for pos, power, size in [((-.4, -.6, .65), 32, .5), ((.5, -.4, .25), 20, .35), ((0, .2, .5), 25, .3)]:
        bpy.ops.object.light_add(type='AREA', location=pos)
        lamp = bpy.context.object
        lamp.data.energy = power
        lamp.data.shape = 'DISK'
        lamp.data.size = size
        aim(lamp)
    scene.render.filepath = args.preview
    bpy.ops.render.render(write_still=True)
