"""Builds the gumball machine base, knob and tray, plus a wood counter texture.

Run headless:
  blender -b --factory-startup -P build_machine.py -- <out_dir> [--preview]

Writes <out_dir>/machine.glb and <out_dir>/counter-wood.jpg (and machine-preview.png with --preview).
Units match the app: three.js (x, y, z) == Blender (x, -y, z) with Y/Z swapped by the glTF exporter,
so the machine front (three +Z) is Blender -Y. Dimensions follow app/src/three/machine/constants.ts:
BASE_Y = 1.2, knob centre (0, 0.78, 1.1), chute mouth (0, 0.3, 1.1), tray floor y 0.16, z 1.1-1.6.
"""
import math
import os
import sys

import bmesh
import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else ".")
PREVIEW = "--preview" in argv
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


# ---------- materials ----------
def principled(name, color, metallic=0.0, roughness=0.5, coat=0.0, coat_rough=0.05):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    for key in ("Coat Weight", "Clearcoat"):
        if key in bsdf.inputs:
            bsdf.inputs[key].default_value = coat
            break
    for key in ("Coat Roughness", "Clearcoat Roughness"):
        if key in bsdf.inputs:
            bsdf.inputs[key].default_value = coat_rough
            break
    return mat


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


ENAMEL = principled("Enamel", srgb("#b0122c"), roughness=0.32, coat=1.0, coat_rough=0.04)
CHROME = principled("Chrome", srgb("#eef0f3"), metallic=1.0, roughness=0.1)
BRUSHED = principled("Brushed", srgb("#c9ccd1"), metallic=1.0, roughness=0.28)
SHADOW = principled("Hole", srgb("#0b0908"), roughness=0.9)
RUBBER = principled("Rubber", srgb("#1b1715"), roughness=0.75)


# ---------- helpers ----------
def finish(obj, mat, smooth=True):
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    if smooth:
        for p in obj.data.polygons:
            p.use_smooth = True
    return obj


def lathe(name, profile, mat, segments=96):
    """Revolves (radius, height) points around Z. Profile runs bottom-centre -> top-centre."""
    bm = bmesh.new()
    rings = []
    for r, z in profile:
        ring = []
        for i in range(segments):
            a = 2 * math.pi * i / segments
            ring.append(bm.verts.new((r * math.cos(a), r * math.sin(a), z)))
        rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for i in range(segments):
            j = (i + 1) % segments
            bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    scene.collection.objects.link(obj)
    return finish(obj, mat)


def arc(cx, cz, r, a0, a1, n=8):
    """Points on a quarter-ish arc in the (radius, height) plane, for rounded profile corners."""
    return [(cx + r * math.cos(a0 + (a1 - a0) * i / n), cz + r * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]


def rounded_box(name, size, loc, mat, bevel=0.02, segs=4):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(scale=True)
    mod = obj.modifiers.new("bevel", "BEVEL")
    mod.width = bevel
    mod.segments = segs
    mod.limit_method = "ANGLE"
    bpy.ops.object.modifier_apply(modifier=mod.name)
    return finish(obj, mat)


def cylinder_y(name, radius, depth, loc, mat, verts=64, bevel=0.0):
    """Cylinder whose axis points along Blender -Y (three.js +Z, towards the viewer)."""
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=(math.pi / 2, 0, 0))
    obj = bpy.context.active_object
    obj.name = name
    bpy.ops.object.transform_apply(rotation=True)
    if bevel:
        mod = obj.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 4
        mod.limit_method = "ANGLE"
        bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.data.shade_auto_smooth() if hasattr(obj.data, "shade_auto_smooth") else None
    return finish(obj, mat, smooth=False)


def auto_smooth(obj, angle=35):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    try:
        bpy.ops.object.shade_auto_smooth(angle=math.radians(angle))
    except Exception:
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle))
    obj.select_set(False)


def join(name, objs):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    obj = bpy.context.active_object
    obj.name = name
    return obj


# ---------- base ----------
FRONT = -1  # Blender -Y is the machine front

# chrome foot ring
foot = lathe(
    "FootRing",
    [(0.0, 0.0), (1.27, 0.0)] + arc(1.27, 0.035, 0.035, -math.pi / 2, math.pi / 2, 6) + [(1.2, 0.07), (1.19, 0.13), (0.0, 0.13)],
    CHROME,
)

# enamel body: tapered drum with a soft shoulder, top dished down into the collar
body_profile = [(0.0, 0.12), (1.17, 0.12), (1.165, 0.16)]
body_profile += [(1.165 - 0.09 * t, 0.16 + 0.84 * t) for t in (0.25, 0.5, 0.75, 1.0)]  # wall up to z 1.0
body_profile += arc(0.955, 1.0, 0.12, 0, math.pi / 2, 10)  # shoulder to z 1.12
body_profile += [(0.82, 1.14), (0.0, 1.14)]
body = lathe("Body", body_profile, ENAMEL)

# chrome waist band
band = lathe("Band", [(1.15, 0.22)] + arc(1.15, 0.25, 0.03, -math.pi / 2, math.pi / 2, 6) + [(1.13, 0.28)], CHROME)

# chrome collar the globe sits in
collar = lathe(
    "Collar",
    [(0.5, 1.13), (0.86, 1.13)] + arc(0.86, 1.17, 0.04, -math.pi / 2, math.pi / 2, 6) + [(0.78, 1.24), (0.62, 1.2), (0.5, 1.2)],
    CHROME,
)
# dark throat under the globe opening
throat = lathe("Throat", [(0.0, 1.15), (0.5, 1.15), (0.5, 1.205)], SHADOW, segments=64)

# rubber feet
feet = []
for i in range(4):
    a = math.pi / 4 + i * math.pi / 2
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.09, depth=0.04, location=(1.05 * math.cos(a), 1.05 * math.sin(a), -0.0))
    feet.append(finish(bpy.context.active_object, RUBBER))

# front plate (coin mechanism), slightly curved by sitting into the drum
plate = rounded_box("Plate", (0.66, 0.1, 0.62), (0, FRONT * 1.08, 0.79), BRUSHED, bevel=0.035)
screws = []
for sx in (-0.26, 0.26):
    for sz in (0.54, 1.04):
        screws.append(cylinder_y("Screw", 0.022, 0.02, (sx, FRONT * 1.135, sz), CHROME, verts=16, bevel=0.006))
# coin slot
slot_frame = rounded_box("SlotFrame", (0.05, 0.03, 0.16), (0.22, FRONT * 1.14, 0.94), CHROME, bevel=0.01)
slot = rounded_box("Slot", (0.016, 0.03, 0.12), (0.22, FRONT * 1.15, 0.94), SHADOW, bevel=0.004)

# chute mouth: chrome frame around a dark opening (three.js y 0.3 at the front)
mouth_frame = rounded_box("MouthFrame", (0.7, 0.12, 0.42), (0, FRONT * 1.17, 0.31), CHROME, bevel=0.045)
mouth = rounded_box("Mouth", (0.56, 0.1, 0.3), (0, FRONT * 1.175, 0.31), SHADOW, bevel=0.03)

# tray (colliders: floor y 0.16, front lip z 1.62, sides x +-0.48)
tray_parts = [
    rounded_box("TrayFloor", (0.96, 0.52, 0.04), (0, FRONT * 1.36, 0.14), CHROME, bevel=0.015),
    rounded_box("TrayFront", (0.96, 0.04, 0.2), (0, FRONT * 1.62, 0.23), CHROME, bevel=0.018),
    rounded_box("TrayL", (0.04, 0.52, 0.2), (-0.48, FRONT * 1.36, 0.23), CHROME, bevel=0.018),
    rounded_box("TrayR", (0.04, 0.52, 0.2), (0.48, FRONT * 1.36, 0.23), CHROME, bevel=0.018),
]

base = join("Base", [foot, body, band, collar, throat, *feet, plate, *screws, slot_frame, slot, mouth_frame, mouth, *tray_parts])
auto_smooth(base, 40)

# ---------- knob (own node, origin at the turning centre, so code can rotate it) ----------
KNOB_Y = FRONT * 1.1
hub = cylinder_y("Hub", 0.27, 0.1, (0, KNOB_Y + 0.08 * FRONT, 0.78), CHROME, verts=72, bevel=0.025)
# grip ridges around the hub rim
ridges = []
for i in range(24):
    a = 2 * math.pi * i / 24
    r = rounded_box("Ridge", (0.03, 0.09, 0.03), (0.275 * math.cos(a), KNOB_Y + 0.08 * FRONT, 0.78 + 0.275 * math.sin(a)), CHROME, bevel=0.008, segs=2)
    ridges.append(r)
handle = rounded_box("Handle", (0.62, 0.1, 0.13), (0, KNOB_Y + 0.17 * FRONT, 0.78), ENAMEL, bevel=0.045, segs=5)
cap = cylinder_y("Cap", 0.07, 0.03, (0, KNOB_Y + 0.235 * FRONT, 0.78), CHROME, verts=32, bevel=0.012)
knob = join("Knob", [hub, *ridges, handle, cap])
auto_smooth(knob, 40)
# origin at the turning centre (three.js 0, 0.78, 1.1)
bpy.context.scene.cursor.location = (0, KNOB_Y, 0.78)
bpy.ops.object.select_all(action="DESELECT")
knob.select_set(True)
bpy.context.view_layer.objects.active = knob
bpy.ops.object.origin_set(type="ORIGIN_CURSOR")

# ---------- export ----------
bpy.ops.object.select_all(action="DESELECT")
base.select_set(True)
knob.select_set(True)
glb = os.path.join(OUT, "machine.glb")
bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", use_selection=True, export_apply=True, export_yup=True)
print("WROTE", glb, "tris:", sum(len(p.vertices) - 2 for o in (base, knob) for p in o.data.polygons))


# ---------- wood counter texture (procedural, baked) ----------
def bake_wood(path, size=1024):
    bpy.ops.mesh.primitive_plane_add(size=2, location=(0, 0, -5))
    plane = bpy.context.active_object
    mat = bpy.data.materials.new("WoodBake")
    mat.use_nodes = True
    nt = mat.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    emit = nt.nodes.new("ShaderNodeEmission")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (1.0, 6.0, 1.0)
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 3.0
    noise.inputs["Detail"].default_value = 6.0
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.inputs["Scale"].default_value = 2.2
    wave.inputs["Distortion"].default_value = 7.0
    wave.inputs["Detail"].default_value = 4.0
    fine = nt.nodes.new("ShaderNodeTexNoise")
    fine.inputs["Scale"].default_value = 60.0
    fine.inputs["Detail"].default_value = 3.0
    mix = nt.nodes.new("ShaderNodeMath")
    mix.operation = "MULTIPLY_ADD"
    mix.inputs[1].default_value = 0.25
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    el = ramp.color_ramp.elements
    el[0].position, el[0].color = 0.15, (*srgb("#3a2012"), 1)
    el[1].position, el[1].color = 0.85, (*srgb("#8a5530"), 1)
    mid = el.new(0.55)
    mid.color = (*srgb("#64391f"), 1)
    link = nt.links.new
    link(tc.outputs["UV"], mapping.inputs["Vector"])
    link(mapping.outputs["Vector"], noise.inputs["Vector"])
    link(noise.outputs["Color"], wave.inputs["Vector"])
    link(mapping.outputs["Vector"], fine.inputs["Vector"])
    link(wave.outputs["Fac"], mix.inputs[0])
    link(fine.outputs["Fac"], mix.inputs[2])
    link(mix.outputs["Value"], ramp.inputs["Fac"])
    link(ramp.outputs["Color"], emit.inputs["Color"])
    link(emit.outputs["Emission"], out.inputs["Surface"])
    img = bpy.data.images.new("wood", size, size)
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    nt.nodes.active = tex
    plane.data.materials.append(mat)
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 1
    scene.cycles.device = "CPU"
    bpy.ops.object.select_all(action="DESELECT")
    plane.select_set(True)
    bpy.context.view_layer.objects.active = plane
    bpy.ops.object.bake(type="EMIT")
    img.filepath_raw = path
    img.file_format = "JPEG"
    scene.render.image_settings.quality = 82
    img.save()
    bpy.data.objects.remove(plane)
    print("WROTE", path)


bake_wood(os.path.join(OUT, "counter-wood.jpg"))


# ---------- preview render ----------
if PREVIEW:
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 900
    scene.render.resolution_y = 900
    world = bpy.data.worlds.new("W")
    scene.world = world
    world.use_nodes = True
    bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = (*srgb("#17332d"), 1)
    bg.inputs["Strength"].default_value = 0.6
    # globe stand-in so the collar reads
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1.2, location=(0, 0, 2.4), segments=64, ring_count=32)
    glass = bpy.context.active_object
    gm = principled("Glass", (1, 1, 1), roughness=0.02)
    bsdf = next(n for n in gm.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    for key in ("Transmission Weight", "Transmission"):
        if key in bsdf.inputs:
            bsdf.inputs[key].default_value = 1.0
            break
    finish(glass, gm)
    bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 0, -0.02))
    floor = bpy.context.active_object
    wm = principled("Floor", srgb("#6b4024"), roughness=0.45)
    finish(floor, wm, smooth=False)
    for loc, energy, size, col in (((3, -4, 5), 900, 3, "#fff1dc"), ((-4, 2, 4), 500, 4, "#cfe3ff")):
        bpy.ops.object.light_add(type="AREA", location=loc)
        lt = bpy.context.active_object
        lt.data.energy = energy
        lt.data.size = size
        lt.data.color = srgb(col)
        lt.rotation_euler = (Vector((0, 0, 1.5)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    bpy.ops.object.camera_add(location=(2.2, -7.5, 2.6))
    cam = bpy.context.active_object
    cam.rotation_euler = (Vector((0, 0, 1.4)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = 50
    scene.camera = cam
    scene.render.filepath = os.path.join(OUT, "machine-preview.png")
    bpy.ops.render.render(write_still=True)
    print("WROTE preview")
