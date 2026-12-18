"""Blender 5.3: blender -b --factory-startup --python-exit-code 1 -P infrastructure.py

Infrastructure, study 02. All dimensions in metres. No external assets.
"""
from pathlib import Path
from math import pi

import bpy
from mathutils import Matrix, Vector

if not bpy.app.background or bpy.data.filepath:
    raise RuntimeError("Run in background with --factory-startup and no input file")
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 10
scene.cycles.max_bounces = 4
scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y = 1280, 720
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "JPEG"
scene.render.image_settings.quality = 88
scene.render.filepath = str(Path(__file__).with_name("infrastructure.jpg"))
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"


def matte(name, rgb, texture=False):
    mat = bpy.data.materials.new(name)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Roughness"].default_value = 0.73
    bsdf.inputs["Base Color"].default_value = (*rgb, 1)
    if texture:
        coords = nodes.new("ShaderNodeTexCoord")
        noise = nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 3
        noise.inputs["Detail"].default_value = 6
        noise.inputs["Roughness"].default_value = 0.76
        links.new(coords.outputs["Object"], noise.inputs["Vector"])
        ramp = nodes.new("ShaderNodeValToRGB")
        for stop, weight in zip(ramp.color_ramp.elements, (0.16, 1.5)):
            stop.color = tuple(v * weight for v in rgb) + (1,)
        links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
        links.new(ramp.outputs[0], bsdf.inputs["Base Color"])
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Distance"].default_value = 0.012
        bump.inputs["Strength"].default_value = 0.38
        links.new(noise.outputs["Fac"], bump.inputs["Height"])
        links.new(bump.outputs[0], bsdf.inputs["Normal"])
    return mat


concrete = matte("Precast", (0.43, 0.42, 0.39), True)
slate = matte("Basalt", (0.16, 0.16, 0.15), True)
steel = matte("Powder coating", (0.025, 0.027, 0.027))
sage = matte("Wayfinding", (0.52, 0.58, 0.39))

# Share mesh data between identical structural elements.
modules = {}
def block(name, center, size, material=concrete, bevel=0.016):
    key = (size, material, bevel)
    if key not in modules:
        bpy.ops.mesh.primitive_cube_add(size=1)
        obj = bpy.context.object
        obj.data.transform(Matrix.Diagonal((*size, 1)))
        obj.data.materials.append(material)
        if bevel:
            edge = obj.modifiers.new("Chamfer", "BEVEL")
            edge.width = bevel
            edge.segments = 2
        modules[key] = obj
    else:
        obj = modules[key].copy()
        scene.collection.objects.link(obj)
    obj.name = name
    obj.location = center


pitch = 3.6
block("Plenum", (0, 14, -0.5), (25, 42, 0.6), steel)
block("Roof", (0, 14, 7.25), (22, 42, 0.5), slate)
block("Server wall", (4.55, 14, 3.5), (0.8, 40, 7), steel)
block("Outer parapet", (-8, 14, 0.9), (0.45, 42, 2))
for i in range(-1, 10):
    y = pitch * i
    for side in (-1, 1):
        block("Pier", (side * 3.5, y, 3.5), (1.15, 0.78, 7))
        block("Foot", (side * 3.5, y, 0.17), (1.21, 0.84, 0.34), slate)
        block("Lintel", (side * 3.5, y, 5.65), (1.19, pitch, 0.62))
        block("Track", (side * 2.36, y, 0.002), (0.05, pitch, 0.004), sage, 0)
        block("Service rail", (side * 2.55, y, 0.004), (0.18, pitch, 0.008), steel, 0)
    for j in range(-4, 4):
        block("Paving", (j * 2.4 + 1.2, y, -0.09), (2.39, pitch - 0.012, 0.18), slate, 0.004)
    block("Crossbeam", (0, y, 6.5), (14, 0.71, 1))
    block("Tray", (0, y, 5.42), (4.5, 0.1, 0.13), steel)
    for j in range(12):
        block("Louver", (4, y + j * 0.3, 2.6), (0.5, 0.074, 5.2), steel, 0.008)
    if i >= 2:
        bpy.ops.object.text_add(location=(3.51, y - 0.395, 3.1), rotation=(pi / 2, 0, 0))
        text = bpy.context.object.data
        text.body = f"{i:02d}"
        text.align_x = "CENTER"
        text.size = 0.76
        text.materials.append(steel)

for i in range(-6, 7):
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.093, depth=40,
                                      location=(i * 0.27, 14, 5.6), rotation=(pi / 2, 0, 0))
    bpy.context.object.data.materials.append(sage if i == 4 else steel)

scene.world = bpy.data.worlds.new("Overcast")
scene.world.node_tree.nodes.get("Background").inputs["Color"].default_value = (0.86, 0.89, 0.84, 1)
bpy.ops.object.light_add(type="SUN")
sun = bpy.context.object
sun.data.energy = 8
sun.data.angle = 0.035
sun.data.color = (1, 0.94, 0.82)
sun.rotation_euler = Vector((1, 0.34, -0.41)).to_track_quat("-Z", "Y").to_euler()
bpy.ops.object.camera_add(location=(-1.98, -1.4, 1.47))
scene.camera = camera = bpy.context.object
camera.rotation_euler = Vector((0.19, 1, 0)).to_track_quat("-Z", "Y").to_euler()
camera.data.lens = 23
camera.data.shift_y = 0.09
bpy.ops.render.render(write_still=True)
