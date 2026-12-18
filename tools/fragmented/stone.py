"""Blender 5.3 background. Pass source NPZ and a separate output directory after --."""
import itertools
import sys, math, random
from pathlib import Path
import bpy, bmesh, numpy as np
from mathutils import Vector, noise
from math import sin, cos

src, out = map(Path, sys.argv[sys.argv.index('--')+1:][:2])
out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
data = np.load(src)

def make(name, bm):
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    mesh.update()
    if mesh.validate(): raise ValueError(name)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    return obj

def solid(vertices, triangles):
    mesh = bpy.data.meshes.new('source')
    mesh.from_pydata(vertices[:, [0,2,1]] * [1,1,-1], [], triangles.tolist())
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    if 'P' in data:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        if sum(f.normal.y*f.calc_area() for f in bm.faces)>0:
            bmesh.ops.reverse_faces(bm,faces=list(bm.faces))
        face = make('surface',bm)
        simplify(face, min(1, 35000/len(face.data.polygons)))
        bm = bmesh.new()
        bm.from_mesh(face.data)
        bpy.data.objects.remove(face,do_unlink=True)
        # Preserve the front. Recess a duplicate along depth and bridge the rim.
        return make('shell',bm)
    bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary])
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    return make('solid', bm)

def simplify(obj, ratio):
    mod = obj.modifiers.new('Contour', 'DECIMATE')
    mod.ratio = ratio
    mod.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier=mod.name)

mask = 'P' in data
if mask:
    base = solid(data['P'],data['T'])
else:
    base = solid(data['points'],data['faces'])
    simplify(base, min(1, 20600/len(base.data.polygons)))
base.hide_render = True
center = sum(map(Vector,base.bound_box),Vector())/8
print('BASE',len(base.data.polygons),base.dimensions,flush=True)

mat = bpy.data.materials.new('Basalt')
mat.use_nodes = True
nodes, link = mat.node_tree.nodes, mat.node_tree.links.new
bs = nodes.get('Principled BSDF')
bs.inputs['Roughness'].default_value = .88
coord = nodes.new('ShaderNodeTexCoord')
def grain(scale):
    tex = nodes.new('ShaderNodeTexNoise')
    tex.inputs['Scale'].default_value = scale
    tex.inputs['Detail'].default_value = 5
    tex.inputs['Roughness'].default_value = .72
    link(coord.outputs['Object'],tex.inputs['Vector'])
    return tex.outputs['Fac']
ramp = nodes.new('ShaderNodeValToRGB')
for e,p,c in zip(ramp.color_ramp.elements,[.31,.68],[.055,.36]):
    e.position = p
    e.color = (c,c*.99,c*.965,1)
link(grain(8),ramp.inputs[0])
link(ramp.outputs[0],bs.inputs['Base Color'])
bump = nodes.new('ShaderNodeBump')
bump.inputs['Strength'].default_value = .55
bump.inputs['Distance'].default_value = .005
link(grain(155),bump.inputs['Height'])
link(bump.outputs[0],bs.inputs['Normal'])

camdata=bpy.data.cameras.new('Review');cam=bpy.data.objects.new('Review',camdata)
scene.collection.objects.link(cam);scene.camera=cam;camdata.type='ORTHO';camdata.ortho_scale=1.85
def aim(obj,x,y,z):
 obj.location=(x,y,z);obj.rotation_euler=(center-obj.location).to_track_quat('-Z','Y').to_euler()
def area(loc,watts,size,color):
 source=bpy.data.lights.new('Softbox','AREA');source.energy=watts;source.shape='DISK';source.size=size;source.color=color
 ob=bpy.data.objects.new('Softbox',source);scene.collection.objects.link(ob);aim(ob,*loc)
area((-2.2,-1.45,2.1),275,1.8,(1,.94,.87));area((2.4,-2,1),32,3,(.85,.94,1));area((0,1.6,2.5),210,2,(.82,.88,1))
scene.world=bpy.data.worlds.new('Charcoal');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.003,.004,.005,1)
scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=True
scene.cycles.max_bounces=3
try:
 prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='OPTIX';prefs.get_devices()
 for dev in prefs.devices:dev.use=dev.type=='OPTIX'
 if any(dev.use for dev in prefs.devices):scene.cycles.device='GPU'
except Exception as err:print('CPU fallback',err)
print('Device',scene.cycles.device)
scene.render.resolution_x=900;scene.render.resolution_y=1024;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'


def fracture(label,count,gap,wear):
    rng = random.Random(750+count)
    sites = [Vector((0,-.18,0))]
    while len(sites)<count:
        v = Vector([rng.uniform(-.42,.42),rng.uniform(-.21,.7),rng.uniform(-.48,.75)])
        if v.y<.15 and abs(v.x)<.245 and abs(v.z)<.32:
            continue
        if min((v-q).length for q in sites)>.41/count**.26:
            sites.append(v)
    if mask:
        # A wide central cell shields the features. Tilt side planes only slightly.
        sites = [Vector((0,0,0))]
        for k in range(count-1):
            a = (k+rng.uniform(-.26,.26))*math.tau/(count-1)
            r = rng.uniform(.525,.61)
            sites.append(Vector((cos(a)*r,rng.uniform(-.014,.014),sin(a)*r*1.13)))
    source = bmesh.new()
    source.from_mesh(base.data)
    # Retain the connected exterior, discard sealed voxel cavities.
    start = max(source.verts,key=lambda v:v.co.z)
    seen = {start}
    todo = [start]
    while todo:
        v = todo.pop()
        for edge in v.link_edges:
            u = edge.other_vert(v)
            if u not in seen:
                seen.add(u)
                todo.append(u)
    bmesh.ops.delete(source,geom=[v for v in source.verts if v not in seen],context='VERTS')
    print('outer',len(source.faces))
    source.normal_update()
    for v in source.verts:
        x,y,z = v.co
        protect = .24 if y<.1 and abs(x)<.26 and abs(z)<.32 else 1
        v.co += v.normal*protect*wear*(noise.noise(v.co*14)+.45*noise.noise(v.co*41))
    bpy.ops.object.select_all(action='DESELECT')
    pieces = []
    for i,p in enumerate(sites):
        if mask:
            bm = source.copy()
            for q in sorted(sites,key=lambda q:(q-p).length):
                if p==q: continue
                n = (q-p).normalized()
                bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),
                    plane_co=(q+p)*.5-n*gap*.5,plane_no=n,dist=1e-7,clear_outer=True)
            bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
            if not bm.faces:
                bm.free()
                continue
            rim = [(e.verts[0],e.verts[1]) for e in bm.edges if e.is_boundary]
            back = {v:bm.verts.new(v.co+Vector((0,.058,0))) for v in list(bm.verts)}
            for f in list(bm.faces):
                bm.faces.new([back[v] for v in reversed(f.verts[:])])
            for a,b in rim:
                bm.faces.new([a,b,back[b],back[a]])
            bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        else:
            # Build a convex tool from intersections of triples of bisector planes.
            planes = [(np.array((q-p).normalized()), np.array((q+p)*.5)) for q in sites if q!=p]
            planes += [(axis,axis*2) for axis in np.vstack([np.eye(3),-np.eye(3)])]
            N = np.array([a for a,b in planes])
            D = np.array([a@b-gap*.5 for a,b in planes])
            idx = np.array(list(itertools.combinations(range(len(N)),3)))
            idx = idx[abs(np.linalg.det(N[idx]))>1e-7]
            pts = np.linalg.solve(N[idx],D[idx][...,None])[...,0]
            pts = pts[(pts@N.T<=D+1e-6).all(axis=1)]
            tool = bmesh.new()
            for point in pts: tool.verts.new(point)
            bmesh.ops.convex_hull(tool,input=list(tool.verts))
            bmesh.ops.recalc_face_normals(tool,faces=list(tool.faces))
            cutter = make('tool',tool)
            obj = make('cut',source.copy())
            mod = obj.modifiers.new('Intersection','BOOLEAN')
            mod.operation = 'INTERSECT'
            mod.solver = 'MANIFOLD'
            mod.object = cutter
            bpy.ops.object.modifier_apply(modifier=mod.name)
            bm = bmesh.new()
            bm.from_mesh(obj.data)
            bpy.data.objects.remove(cutter,do_unlink=True)
            bpy.data.objects.remove(obj,do_unlink=True)
        bmesh.ops.triangulate(bm,faces=list(bm.faces))
        if len(bm.faces)<4 or abs(bm.calc_volume())<.00002:
            bm.free()
            continue
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.normal_update()
        for f in bm.faces: f.smooth=True
        for e in bm.edges:
            e.smooth = e.calc_face_angle(0)<.65
        if any(not e.is_manifold for e in bm.edges):
            raise RuntimeError(f'Open cell {label}{i}')
        pivot = sum((v.co for v in bm.verts),Vector())/len(bm.verts)
        bmesh.ops.translate(bm,verts=list(bm.verts),vec=-pivot)
        ob = make(label+str(i),bm)
        ob.location = pivot
        ob.select_set(True)
        ob.data.materials.append(mat)
        pieces.append(ob)
    source.free()
    print('PIECES',label,len(pieces),flush=True)
    bpy.ops.export_scene.gltf(filepath=str(out/(label+'.glb')),export_format='GLB',use_selection=True,export_materials='NONE',export_yup=True)
    if mask:
        for ob in pieces: bpy.data.objects.remove(ob,do_unlink=True)
        return
    for name,degrees in [('front',0),('three-quarter',42),('profile',90)]:
        a = math.radians(degrees)
        aim(cam,center.x+4*sin(a),center.y-4*cos(a),center.z)
        right = Vector((cos(a),sin(a),0))
        extents = [right.dot(ob.location+v.co-center) for ob in pieces for v in ob.data.vertices]
        cam.location += right*((min(extents)+max(extents))*.5)
        camdata.ortho_scale = max(1.85,(max(extents)-min(extents))*1.32)
        scene.render.filepath = str(out/(label+'-'+name+'.png'))
        bpy.ops.render.render(write_still=True)
    for ob in pieces:
        bpy.data.objects.remove(ob,do_unlink=True)

if mask:
    fracture('study14',14,.003,0)
    fracture('study21',21,.003,0)
else:
    fracture('A',12,.008,.003)
    fracture('B',31,.006,.006)
    fracture('C',48,.011,.014)
