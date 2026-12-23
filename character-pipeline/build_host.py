"""Builds the app character from Quaternius' "Ultimate Modular Women" Casual.gltf (CC0).

  blender -b --factory-startup -P build_host.py -- <Casual.gltf> <out_dir> [--preview]

Writes <out_dir>/character-high.glb (one subdivision level, soft shading) and character-low.glb
(original low-poly mesh, soft shading). Both get:
  - custom normals cleared and smooth shading (the source is flat-shaded),
  - a modelled mouth with a `mouthOpen` shape key, skinned to the Head bone (lip sync),
  - the app's clip names: idle, talk, wave, point, excited, think, celebrate,
  - feet at y = 0, facing +Z, 2.1 units tall (what app/src/three/character expects).
"""
import math
import os
import sys

import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1 :]
SRC, OUT = os.path.abspath(argv[0]), os.path.abspath(argv[1])
PREVIEW = "--preview" in argv
os.makedirs(OUT, exist_ok=True)
HEIGHT = 2.1

# app clip -> source clip (moods the source lacks reuse a clip; the app layers bounce/turn/spin on top)
CLIPS = {
    "idle": "Idle_Neutral",
    "talk": "Idle",
    "wave": "Wave",
    "point": "Interact",
    "excited": "Wave",
    "think": "Idle_Neutral",
    "celebrate": "Wave",
}


def load():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=SRC)
    for o in list(bpy.data.objects):
        if o.type == "MESH" and o.name.startswith("Icosphere"):  # stray helper in the source
            bpy.data.objects.remove(o)
    arm = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    return arm, meshes


def soften(meshes):
    for o in meshes:
        bpy.ops.object.select_all(action="DESELECT")
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        # the source splits every face apart for flat shading; weld it back into one surface
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.mesh.remove_doubles(threshold=0.0005)
        bpy.ops.object.mode_set(mode="OBJECT")
        if o.data.has_custom_normals:
            bpy.ops.mesh.customdata_custom_splitnormals_clear()
        # hair keeps its crisp strands, skin and cloth go fully smooth
        angle = 60 if any("Hair" in m.name for m in o.data.materials) else 180
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle))


def subdivide_all(meshes):
    # the head keeps its modelled features (nose, brows, eyes); subdividing melts them
    for o in meshes:
        if o.name.endswith("_Head"):
            continue
        mod = o.modifiers.new("subd", "SUBSURF")
        mod.levels = mod.render_levels = 1
        mod.quality = 2


def add_mouth(arm, head_mesh):
    """Small dark mouth on the face, opened by the `mouthOpen` shape key."""
    # place it on the rest pose (the importer leaves some clip posing the body)
    arm.animation_data.action = None
    for pb in arm.pose.bones:
        pb.matrix_basis.identity()
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    x = head_mesh.matrix_world.translation.x
    # centre on the nose tip (the most forward point at nose height)
    tips = []
    for i in range(61):
        x = -0.08 + i * 0.002
        hit, loc, *_ = bpy.context.scene.ray_cast(deps, Vector((x, -2, 1.64)), Vector((0, 1, 0)))
        if hit:
            tips.append((loc.y, x))
    nose_x = min(tips)[1]
    print("nose x", round(nose_x, 4))
    # mouth sits a little above the chin bulge
    z = 1.605
    hit, loc, normal, *_ = bpy.context.scene.ray_cast(deps, Vector((nose_x, -2, z)), Vector((0, 1, 0)))
    print("mouth surface", tuple(round(v, 3) for v in loc), "normal", tuple(round(v, 2) for v in normal))
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=1, location=loc + Vector((0, -0.005, 0)))
    mouth = bpy.context.active_object
    mouth.name = "Mouth"
    mouth.scale = (0.02, 0.005, 0.0032)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    # a slight smile: corners curve up
    for v in mouth.data.vertices:
        v.co.z += 9 * (v.co.x) ** 2
    bpy.ops.object.shade_smooth()
    mat = bpy.data.materials.new("Mouth")
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (0.045, 0.008, 0.008, 1)
    bsdf.inputs["Roughness"].default_value = 0.6
    mouth.data.materials.append(mat)
    mouth.shape_key_add(name="Basis")
    key = mouth.shape_key_add(name="mouthOpen")
    for v in key.data:
        # open downwards: stretch vertically about the top lip line
        top = 0.003
        v.co.z = top - (top - v.co.z) * 2.6
        v.co.x = v.co.x * 0.78
        v.co.y -= 0.006  # the chin comes forward below the lips
    vg = mouth.vertex_groups.new(name="Head")
    vg.add(list(range(len(mouth.data.vertices))), 1.0, "REPLACE")
    mouth.parent = arm
    mouth.matrix_parent_inverse = arm.matrix_world.inverted()
    mod = mouth.modifiers.new("Armature", "ARMATURE")
    mod.object = arm
    return mouth


def set_clips(arm):
    keep = {}
    for app_name, src in CLIPS.items():
        act = bpy.data.actions[src]
        keep[app_name] = act.copy()
        keep[app_name].name = app_name
        keep[app_name].use_fake_user = True
    for act in list(bpy.data.actions):
        if act.name not in CLIPS:
            bpy.data.actions.remove(act)
    for act in keep.values():
        act.name = [k for k, v in keep.items() if v == act][0]  # remove .001 suffixes
    arm.animation_data.action = keep["idle"]
    print("clips", sorted(a.name for a in bpy.data.actions))


def scale_to_height(arm, meshes):
    bpy.context.view_layer.update()
    zs = [(o.matrix_world @ Vector(c)).z for o in meshes for c in o.bound_box]
    h = max(zs) - min(zs)
    arm.scale = arm.scale * (HEIGHT / h)
    print("height", round(h, 3), "->", HEIGHT)


def export(path):
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_apply=True,
        export_yup=True,
        export_animations=True,
        export_animation_mode="ACTIONS",
        export_morph=True,
        export_skins=True,
    )
    print("WROTE", path, os.path.getsize(path))


def preview(path):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.samples = 32
    sc.render.resolution_x = 700
    sc.render.resolution_y = 900
    w = bpy.data.worlds.new("w")
    sc.world = w
    w.use_nodes = True
    next(n for n in w.node_tree.nodes if n.type == "BACKGROUND").inputs["Color"].default_value = (0.02, 0.05, 0.04, 1)
    bpy.ops.object.light_add(type="AREA", location=(1.5, -3, 3))
    l = bpy.context.active_object
    l.data.energy = 400
    l.data.size = 2
    l.rotation_euler = (Vector((0, 0, 1.2)) - l.location).to_track_quat("-Z", "Y").to_euler()
    bpy.ops.object.camera_add(location=(0, -4.2, 1.2))
    c = bpy.context.active_object
    c.rotation_euler = (math.radians(90), 0, 0)
    c.data.lens = 55
    sc.camera = c
    arm = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    arm.animation_data.action = bpy.data.actions["wave"]
    sc.frame_set(20)
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    # face close-ups, mouth closed and open
    arm.animation_data.action = bpy.data.actions["idle"]
    sc.frame_set(0)
    head = arm.matrix_world @ arm.pose.bones["Head"].head
    c.location = (head.x, head.y - 1.2, head.z + 0.06)
    c.data.lens = 200
    sc.render.resolution_x = sc.render.resolution_y = 400
    mouth = bpy.data.objects["Mouth"]
    for v in (0.0, 1.0):
        mouth.data.shape_keys.key_blocks["mouthOpen"].value = v
        sc.render.filepath = path.replace(".png", f"-face{int(v)}.png")
        bpy.ops.render.render(write_still=True)


for variant, subdivide in (("high", True), ("low", False)):
    arm, meshes = load()
    soften(meshes)
    head = next(o for o in meshes if o.name.endswith("_Head"))
    add_mouth(arm, head)
    if subdivide:
        subdivide_all(meshes)
    set_clips(arm)
    scale_to_height(arm, meshes)
    export(os.path.join(OUT, f"character-{variant}.glb"))
    if PREVIEW and variant == "high":
        preview(os.path.join(OUT, "host-preview.png"))
