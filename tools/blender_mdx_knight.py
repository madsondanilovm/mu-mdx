"""Build the MDx knight concept and transparent portal artwork in Blender 5.x."""
import bpy, math
from pathlib import Path
from mathutils import Vector

root = Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

def material(name, rgb, metal, rough):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*rgb, 1)
    m.use_nodes = True
    n = m.node_tree.nodes
    p = n.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*rgb, 1)
    p.inputs['Metallic'].default_value = metal
    p.inputs['Roughness'].default_value = rough
    noise = n.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 145
    bump = n.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = .13
    bump.inputs['Distance'].default_value = .012
    m.node_tree.links.new(noise.outputs['Fac'], bump.inputs['Height'])
    m.node_tree.links.new(bump.outputs['Normal'], p.inputs['Normal'])
    return m

steel = material('Forged gunmetal', (.075,.085,.105), .84, .31)
plate = material('Burnished copper plate', (.42,.15,.045), .78, .3)
gold = material('Antique brass edging', (.63,.35,.12), .82, .25)
dark = material('Leather and dark iron', (.025,.018,.017), .24, .6)
cloth = material('Crimson woven cloak', (.22,.018,.016), .05, .72)
blade = material('Honed silver', (.52,.59,.64), .92, .23)

def mesh(name, verts, faces, mat, bevel=0):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new('Edge wear', 'BEVEL')
        mod.width = bevel
        mod.segments = 3
        mod = obj.modifiers.new('Weighted normals', 'WEIGHTED_NORMAL')
    return obj

def loft(name, rings, mat, sides=16, bevel=.008):
    verts = []
    for x,y,z,rx,ry in rings:
        for i in range(sides):
            a = math.tau * i / sides
            verts.append((x+rx*math.cos(a), y+ry*math.sin(a), z))
    faces = [tuple(reversed(range(sides)))]
    for j in range(len(rings)-1):
        for i in range(sides):
            a=j*sides+i; b=j*sides+(i+1)%sides
            faces.append((a,b,b+sides,a+sides))
    faces.append(tuple((len(rings)-1)*sides+i for i in range(sides)))
    return mesh(name, verts, faces, mat, bevel)

def orb(name, pos, scale, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, location=pos)
    obj=bpy.context.object
    obj.name=name
    obj.scale=scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    for poly in obj.data.polygons: poly.use_smooth=True
    return obj

def line(name, points, radius, mat):
    curve=bpy.data.curves.new(name,'CURVE')
    curve.dimensions='3D'; curve.bevel_depth=radius; curve.bevel_resolution=3
    spline=curve.splines.new('POLY')
    spline.points.add(len(points)-1)
    for point, co in zip(spline.points, points): point.co=(*co,1)
    obj=bpy.data.objects.new(name,curve)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)

# Boots, greaves, articulated knees and thigh plates.
for sign in (-1, 1):
    x = sign*.19
    orb('Boot', (x,-.075,.105), (.135,.245,.105), dark)
    loft('Sabatons', [(x,-.12,.10,.13,.18),(x,-.09,.20,.12,.15),(x,0,.25,.105,.12)], steel)
    loft('Greave', [(x,0,.22,.10,.12),(x,0,.42,.13,.15),(x,0,.64,.14,.14)], plate)
    loft('Greave rim', [(x,0,.60,.15,.15),(x,0,.64,.15,.15)], gold)
    orb('Knee joint', (x,0,.68), (.13,.14,.13), dark)
    orb('Knee cap', (x,-.12,.69), (.115,.065,.115), steel)
    loft('Cuisse', [(x,0,.75,.12,.14),(x,0,.98,.16,.18),(x,0,1.19,.16,.17)], steel)
    loft('Cuisse trim', [(x,0,.77,.13,.15),(x,0,.80,.135,.15)], gold)
    line('Greave ridge', [(x,-.125,.25),(x,-.159,.43),(x,-.148,.59)], .013, steel)
    for z in [.29,.35,.52,.58]:
        orb('Armor pin', (x-.085,-.112,z), (.014,.014,.014), gold)
        orb('Armor pin', (x+.085,-.112,z), (.014,.014,.014), gold)
    for y in [-.20,-.15,-.10]:
        line('Sabatons seam', [(x-.09,y,.17),(x,y-.015,.21),(x+.09,y,.17)], .008, gold)

loft('Gambeson', [(0,0,1.07,.29,.19),(0,0,1.35,.31,.20),(0,0,1.69,.39,.22)], dark)
loft('Cuirass', [(0,0,1.29,.30,.205),(0,-.005,1.46,.36,.235),(0,0,1.67,.41,.23),(0,0,1.76,.25,.17)], plate)
loft('Belt', [(0,0,1.19,.315,.21),(0,0,1.28,.32,.21)], dark)
orb('Belt clasp', (0,-.218,1.24), (.085,.035,.058), gold)
for z,rx,ry in [(1.32,.32,.215),(1.43,.35,.235),(1.74,.26,.18)]:
    loft('Cuirass edging', [(0,0,z,rx,ry),(0,0,z+.022,rx,ry)], gold)
orb('Chest insignia', (0,-.24,1.57), (.068,.025,.088), gold)
orb('Enamel stone', (0,-.263,1.57), (.035,.015,.052), cloth)
for sign in (-1,1):
    # Chased lines follow the breastplate rather than a flat decal.
    line('Breastplate engraving', [(sign*.055,-.244,1.49),(sign*.16,-.222,1.54),
         (sign*.25,-.185,1.63),(sign*.30,-.145,1.69)], .009, gold)
    line('Breastplate engraving', [(sign*.08,-.242,1.45),(sign*.19,-.204,1.49),
         (sign*.29,-.15,1.58)], .006, steel)
    for z in [1.10,1.17]:
        x=sign*.23
        loft('Hinged tasset', [(x,-.12,z-.10,.125,.075),(x,-.12,z,.13,.085)], plate, 12)
        orb('Tasset rivet', (x,-.205,z-.025), (.018,.012,.018), gold)
for sign in (-1,1):
    x=sign*.43
    orb('Shoulder joint', (x,0,1.65), (.15,.16,.12), dark)
    loft('Layered pauldron', [(x,0,1.59,.19,.23),(x,0,1.71,.20,.23),(x,0,1.80,.13,.17)], plate)
    loft('Pauldron rim', [(x,0,1.59,.194,.234),(x,0,1.62,.196,.235)], gold)
    ax=sign*.49
    loft('Upper arm', [(ax,0,1.32,.105,.115),(ax,0,1.58,.13,.15)], steel)
    orb('Elbow', (ax,0,1.30), (.11,.12,.10), dark)
    loft('Vambrace', [(sign*.53,-.03,1.03,.09,.10),(ax,0,1.25,.125,.14)], plate)
    loft('Vambrace trim', [(sign*.53,-.03,1.04,.095,.105),(sign*.53,-.03,1.07,.095,.105)], gold)
    orb('Gauntlet', (sign*.54,-.04,.98), (.095,.10,.14), steel)
    for i in range(4):
        orb('Finger plate', (sign*.54+(i-1.5)*.035,-.125,.97), (.018,.028,.073), steel)
    for y in (-.17,.17):
        orb('Rivet', (x,y,1.66), (.024,.024,.024), gold)
    for offset in [-.09,0,.09]:
        line('Pauldron fluting', [(x+offset,-.20,1.64),(x+offset*.85,-.19,1.71),
             (x+offset*.65,-.13,1.78)], .009, gold)

loft('Neck guard', [(0,0,1.72,.19,.15),(0,0,1.83,.19,.16)], steel)
loft('Helmet', [(0,0,1.80,.145,.14),(0,-.005,1.93,.18,.18),(0,0,2.08,.16,.16),(0,0,2.14,.07,.09)], steel)
loft('Helmet brow', [(0,-.01,1.98,.18,.18),(0,-.01,2.01,.18,.18)], gold)
orb('Visor dark opening', (0,-.164,1.94), (.135,.025,.035), dark)
for x in [-.09,-.045,0,.045,.09]:
    orb('Visor grille', (x,-.183,1.875), (.012,.018,.050), gold)
loft('Crest', [(0,.01,2.09,.035,.13),(0,.02,2.19,.025,.09)], plate)
line('Helmet ridge', [(0,-.17,2.015),(0,-.13,2.10),(0,0,2.17),(0,.13,2.10)], .014, gold)
for sign in (-1,1):
    line('Helmet cheek', [(sign*.15,-.08,1.94),(sign*.13,-.14,1.86),
         (sign*.05,-.15,1.81)], .012, gold)

# A convex, edged shield with a raised central boss.
outline=[(-.33,1.48),(-.03,1.51),(.02,1.38),(-.02,1.12),(-.17,.94),(-.32,1.12),(-.38,1.38)]
verts=[(x-.54,-.20,z) for x,z in outline]+[(-.71,-.29,1.27)]
mesh('Convex shield',verts,[(i,(i+1)%7,7) for i in range(7)],steel,.008)
line('Shield rim', [(x-.54,-.215,z) for x,z in outline+[outline[0]]], .018, gold)
orb('Shield boss',(-.71,-.30,1.27),(.085,.038,.085),gold)
for z in [1.10,1.43]:
    line('Shield ornament',[(-.85,-.23,z),(-.71,-.28,1.27),(-.59,-.23,z)],.009,gold)

# Pleated cloth, with a broad collar and a weighted hem.
verts=[]; faces=[]
for row in range(7):
    t=row/6
    for col in range(25):
        u=col/24
        x=(u-.5)*(.72+.55*t)
        y=.18+.22*t+.036*math.cos(u*math.tau*6)*(0.3+t)
        z=1.73-1.46*t+.035*t*math.cos(u*math.tau*3)
        verts.append((x,y,z))
        if row and col:
            k=row*25+col
            faces.append((k-26,k-25,k,k-1))
cape=mesh('Pleated cloak',verts,faces,cloth)
solid=cape.modifiers.new('Cloth thickness','SOLIDIFY'); solid.thickness=.018
# Sword held beside the right arm.
loft('Sword grip',[(.60,-.08,.86,.035,.035),(.60,-.08,1.15,.035,.035)],dark)
orb('Pommel',(.60,-.08,.84),(.062,.062,.065),gold)
orb('Crossguard',(.60,-.08,1.17),(.24,.052,.05),gold)
mesh('Diamond blade',[(.60,-.08,1.20),(.69,-.08,1.27),(.60,-.115,1.27),(.51,-.08,1.27),(.60,-.045,1.27),(.60,-.08,2.18)],
     [(0,1,2),(0,2,3),(0,3,4),(0,4,1),(1,5,2),(2,5,3),(3,5,4),(4,5,1)],blade,.005)

out=root/'site/assets'
out.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=str(out/'mdx-knight.glb'), export_format='GLB', export_apply=True)
bpy.ops.object.select_all(action='DESELECT')

scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=24
scene.cycles.use_denoising=True
scene.render.resolution_x=850
scene.render.resolution_y=1100
scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.world.color=(.18,.18,.18)
def area(name, pos, color, power, size, target):
    bpy.ops.object.light_add(type='AREA', location=pos)
    ob=bpy.context.object; ob.name=name
    ob.data.energy=power; ob.data.color=color; ob.data.shape='DISK'; ob.data.size=size
    ob.rotation_euler=(Vector(target)-ob.location).to_track_quat('-Z','Y').to_euler()
area('Key',(-3,-4,5),(1,.77,.53),650,4,(0,0,1))
area('Rim',(2,2,4),(1,.24,.12),850,3,(0,0,1.2))
area('Fill',(3,-3,2),(.55,.72,1),350,3,(0,0,1))
bpy.ops.object.camera_add(location=(3.0,-6.7,2.8))
cam=bpy.context.object
cam.rotation_euler=(Vector((0,0,1.1))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO'; cam.data.ortho_scale=2.75
scene.camera=cam
scene.view_settings.view_transform='AgX'
scene.render.image_settings.file_format='PNG'
scene.render.filepath=str(out/'mdx-knight.png')
bpy.ops.render.render(write_still=True)
