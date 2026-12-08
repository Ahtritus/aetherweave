"""Bake the isolated Weaver humanoid pilot from pinned CC0 inputs.

blender --background --factory-startup --disable-autoexec --python-exit-code 1 \
    --python asset_pipeline/build_humanoid.py
"""
import argparse
import hashlib
import json
import math
from pathlib import Path
import struct
import sys

import bmesh
import bpy
from mathutils import Vector
import numpy as np

HERE = Path(__file__).resolve().parent
ORIGINALS = HERE / "originals"
SOURCE = ORIGINALS / "quaternius_humanoid"
RUNTIME = HERE.parent / "assets/library/characters/humanoids"
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE.parent / ".agents/skills/blender-animation/scripts"))
import retarget  # noqa: E402

CLIPS = {
    "Idle": "Idle_Loop",
    "Walk": "Walk_Loop",
    "Run": "Jog_Fwd_Loop",
    "Sprint": "Sprint_Loop",
    "JumpAnticipation": "Jump_Start",
    "Airborne": "Jump_Loop",
    "Land": "Jump_Land",
    "Dodge": "Roll",
    "CastAnticipation": "Spell_Simple_Enter",
    "CastSustain": "Spell_Simple_Idle_Loop",
    "CastRelease": "Spell_Simple_Shoot",
    "Hit": "Hit_Chest",
    "Death": "Death01",
}
SOCKETS = {
    "SocketStaffGripR": "hand_r",
    "SocketWeaponGripR": "hand_r",
    "SocketBookGripL": "hand_l",
    "SocketEquipment": "pelvis",
    "SocketCloak": "spine_03",
    "SocketStaffEmission": "SocketStaffGripR",
}
TRIANGLE_LIMIT = 26_000
TEXTURE_LIMIT = 512


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def import_gltf(path):
    before = set(bpy.data.objects)
    if bpy.ops.import_scene.gltf(filepath=str(path), merge_vertices=True) != {"FINISHED"}:
        raise RuntimeError(f"Import failed for {path.name}")
    imported = sorted(set(bpy.data.objects) - before, key=lambda obj: obj.name)
    rig, = (obj for obj in imported if obj.type == "ARMATURE")
    return rig, [obj for obj in imported if obj.type == "MESH"]


def attach_head(rig, source_rig, meshes, prefix, crop=False):
    source_head = source_rig.matrix_world @ source_rig.data.bones["Head"].head_local
    target_head = rig.matrix_world @ rig.data.bones["Head"].head_local
    for index, mesh in enumerate(meshes):
        world = mesh.matrix_world.copy()
        if crop:
            # The outfitted mesh owns the shoulders, arms and legs. Preserve the
            # source neck above the collar and all portrait detail.
            editable = bmesh.new()
            editable.from_mesh(mesh.data)
            discard = [v for v in editable.verts if (world @ v.co).z < source_head.z - 0.10]
            bmesh.ops.delete(editable, geom=discard, context="VERTS")
            editable.to_mesh(mesh.data)
            editable.free()
        if not mesh.data.polygons:
            bpy.data.objects.remove(mesh, do_unlink=True)
            continue
        if prefix == "Hair":
            # Give the crown a layered silhouette that reads from the normal rear camera.
            # The roots remain fixed where the hair meets the ears and neck.
            inverse_world = world.inverted()
            for vertex in mesh.data.vertices:
                point = world @ vertex.co
                upper = min(1.0, max(0.0, (point.z - source_head.z - 0.035) / 0.15))
                point.z += upper * (0.027 + 0.014 * math.sin((point.x - source_head.x) * 26.0))
                point.x += upper * 0.019
                vertex.co = inverse_world @ point
        mesh.name = f"{prefix}{index + 1}"
        mesh.parent_type = "OBJECT"
        mesh.parent = rig
        world.translation += target_head - source_head
        mesh.matrix_world = world
        modifier = next((item for item in mesh.modifiers if item.type == "ARMATURE"), None)
        if modifier is None:
            # The importer may reduce the one-joint hair skin to bone parenting.
            mesh.vertex_groups.clear()
            head = mesh.vertex_groups.new(name="Head")
            head.add(list(range(len(mesh.data.vertices))), 1.0, "REPLACE")
            modifier = mesh.modifiers.new("Head skin", "ARMATURE")
        modifier.object = rig
    bpy.data.objects.remove(source_rig, do_unlink=True)


def rig_accessories(rig):
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    joints = rig.data.edit_bones
    for name, parent_name in SOCKETS.items():
        parent = joints[parent_name]
        joint = joints.new(name)
        joint.parent = parent
        if name == "SocketStaffEmission":
            joint.head = parent.head + Vector((0.0, 0.0, 0.744))
        elif parent_name.startswith("hand"):
            joint.head = parent.head.lerp(parent.tail, 0.8)
        elif name == "SocketEquipment":
            joint.head = parent.head + Vector((0.14, 0.07, -0.05))
        else:
            joint.head = parent.head + Vector((0.0, 0.13, 0.07))
        joint.tail = joint.head + Vector((0.0, 0.0, 0.045))
        joint.use_deform = False
    upper = joints.new("CloakUpper")
    upper.parent = joints["spine_03"]
    upper.head = joints["SocketCloak"].head
    upper.tail = upper.head + Vector((0.0, 0.13, -0.34))
    lower = joints.new("CloakLower")
    lower.parent = upper
    lower.head = upper.tail
    lower.tail = lower.head + Vector((0.0, 0.04, -0.45))
    bpy.ops.object.mode_set(mode="OBJECT")


def cloth_material(name, colour):
    material = bpy.data.materials.new(name)
    pigment = next(node for node in material.node_tree.nodes if node.type == "BSDF_PRINCIPLED")
    pigment.inputs["Base Color"].default_value = (*colour, 1.0)
    pigment.inputs["Roughness"].default_value = 0.94
    return material


def fit_cloak(rig):
    """UV-mapped cape with weighted follow-through and a solid rolled edge."""
    top = rig.data.bones["CloakUpper"].head_local
    verts, faces = [], []
    rows, columns = 16, 20
    for row in range(rows + 1):
        drop = row / rows
        for col in range(columns + 1):
            side = (2.0 * col / columns) - 1.0
            width = 0.205 + 0.13 * drop
            folds = 0.028 * drop * math.cos(side * 13.0 + drop * 2.2)
            verts.append((
                top.x + side * width,
                top.y + 0.05 + 0.17 * drop - 0.12 * side**2 + folds,
                top.z - 0.76 * drop - 0.08 * side**2 * (1.0 - drop),
            ))
            if row and col:
                i = len(verts) - 1
                faces.append((i - columns - 2, i - 1, i, i - columns - 1))
    base = bpy.data.meshes.new("FieldCloak")
    base.from_pydata(verts, [], faces)
    uv = base.uv_layers.new(name="UVMap")
    for face in base.polygons:
        face.use_smooth = True
        for index in face.loop_indices:
            row, col = divmod(base.loops[index].vertex_index, columns + 1)
            uv.data[index].uv = (col / columns, 1.0 - row / rows)
        if face.index % columns in (0, columns - 1) or face.index >= (rows - 1) * columns:
            face.material_index = 1
    cape = bpy.data.objects.new("FieldCloak", base)
    bpy.context.collection.objects.link(cape)
    cape.parent = rig
    cape.data.materials.append(cloth_material("LivingInk_Cloak", (0.065, 0.115, 0.26)))
    cape.data.materials.append(cloth_material("LivingInk_CloakHem", (0.54, 0.32, 0.10)))
    for name in ("spine_03", "CloakUpper", "CloakLower"):
        cape.vertex_groups.new(name=name)
    for vertex in base.vertices:
        drop = (vertex.index // (columns + 1)) / rows
        chest = max(0.0, 1.0 - drop * 5.0)
        lower = min(1.0, max(0.0, (drop - 0.28) / 0.5))
        for group, weight in zip(cape.vertex_groups, (chest, 1.0 - chest - lower, lower)):
            if weight > 0.0:
                group.add([vertex.index], weight, "REPLACE")
    shell = cape.modifiers.new("Selvedge", "SOLIDIFY")
    shell.thickness = 0.003
    bpy.context.view_layer.objects.active = cape
    cape.select_set(True)
    bpy.ops.object.modifier_apply(modifier=shell.name)
    skin = cape.modifiers.new("Shared skeleton", "ARMATURE")
    skin.object = rig


def fit_mantle(rig):
    """Shape a shoulder mantle with a raised collar and a narrow folded binding."""
    top = rig.data.bones["CloakUpper"].head_local
    sectors = 28
    profiles = [(0.115, 0.091, 0.14), (0.123, 0.095, 0.115), (0.141, 0.108, 0.057),
                (0.200, 0.126, 0.005), (0.251, 0.148, -0.079), (0.246, 0.147, -0.102)]
    verts, faces = [], []
    for row, (wide, deep, lift) in enumerate(profiles):
        for sector in range(sectors + 1):
            bearing = -math.pi + 0.34 + (math.tau - 0.68) * sector / sectors
            fold = math.cos(5.0 * bearing + 0.4) * row * 0.0025
            verts.append((top.x + wide * math.sin(bearing),
                          top.y - 0.065 + (deep + fold) * math.cos(bearing),
                          top.z + lift + row * 0.012 * math.cos(bearing)))
            if row and sector:
                index = len(verts) - 1
                faces.append((index - sectors - 2, index - 1, index, index - sectors - 1))
    mesh = bpy.data.meshes.new("TravelMantle")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    mantle = bpy.data.objects.new("TravelMantle", mesh)
    bpy.context.collection.objects.link(mantle)
    mantle.parent = rig
    mesh.materials.append(cloth_material("LivingInk_Mantle", (0.085, 0.14, 0.31)))
    mesh.materials.append(cloth_material("LivingInk_MantleBinding", (0.62, 0.37, 0.13)))
    uv = mesh.uv_layers.new(name="UVMap")
    for face in mesh.polygons:
        face.use_smooth = True
        band, panel = divmod(face.index, sectors)
        face.material_index = int(band in (0, len(profiles) - 2) or panel in (0, sectors - 1))
        for loop in face.loop_indices:
            row, sector = divmod(mesh.loops[loop].vertex_index, sectors + 1)
            uv.data[loop].uv = (sector / sectors, row / (len(profiles) - 1))
    shoulder = mantle.vertex_groups.new(name="spine_03")
    shoulder.add(list(range(len(verts))), 1.0, "REPLACE")
    bpy.context.view_layer.objects.active = mantle
    mantle.select_set(True)
    subdivision = mantle.modifiers.new("Tailored folds", "SUBSURF")
    subdivision.levels = 1
    # Smooth the silhouette within the same character budget by preserving coarse hem topology.
    subdivision.subdivision_type = "CATMULL_CLARK"
    bpy.ops.object.modifier_apply(modifier=subdivision.name)
    for material in mesh.materials:
        material.use_backface_culling = False
    skin = mantle.modifiers.new("Shared skeleton", "ARMATURE")
    skin.object = rig


def material_pass():
    for material in bpy.data.materials:
        if not material.node_tree:
            continue
        nodes = material.node_tree.nodes
        pigment = next((node for node in nodes if node.type == "BSDF_PRINCIPLED"), None)
        if not pigment:
            continue
        if "Ranger" in material.name:
            material.name = "LivingInk_RangerCloth"
            colour = pigment.inputs["Base Color"]
            if colour.is_linked and colour.links[0].from_node.type == "TEX_IMAGE":
                texture = colour.links[0].from_node.image
                pixels = np.empty(texture.size[0] * texture.size[1] * 4, dtype=np.float32)
                texture.pixels.foreach_get(pixels)
                rgb = pixels.reshape(-1, 4)[:, :3]
                lightness = rgb @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
                dyed = lightness[:, None] * np.array([0.77, 0.91, 1.02], dtype=np.float32)
                rgb[:] = np.clip(rgb * 0.42 + dyed * 0.58, 0.0, 1.0)
                texture.pixels.foreach_set(pixels)
                texture.update()
                texture.pack()
        for label, value in (("Metallic", 0.0), ("Roughness", 0.86)):
            socket = pigment.inputs[label]
            for link in list(socket.links):
                material.node_tree.links.remove(link)
            socket.default_value = value
    for texture in bpy.data.images:
        width, height = texture.size
        maximum = max(width, height)
        if maximum > TEXTURE_LIMIT:
            texture.scale(round(width * TEXTURE_LIMIT / maximum), round(height * TEXTURE_LIMIT / maximum))
            texture.pack()


def bake_clips(rig, source_rig):
    source_rig.animation_data.use_nla = False
    baked = []
    for clip, source_name in CLIPS.items():
        source = bpy.data.actions[source_name]
        source_rig.animation_data.action = source
        source_rig.animation_data.action_slot = source.slots[0]
        audit = retarget.run(source=source_rig.name, target=rig.name, name=clip)
        if audit["unmapped_key_parts"]:
            raise RuntimeError(f"{clip}: missing source joints {audit['unmapped_key_parts']}")
        action = rig.animation_data.action
        action.name = clip
        start, end = audit["frames"]
        strength = {"Walk": 0.08, "Run": 0.15, "Sprint": 0.22, "Dodge": 0.26,
                    "Airborne": 0.20, "Land": 0.12}.get(clip, 0.035)
        for name, lag in (("CloakUpper", 0.09), ("CloakLower", 0.19)):
            bone = rig.pose.bones[name]
            bone.rotation_mode = "XYZ"
            for pos in range(5):
                phase = pos / 4.0
                frame = start + (end - start) * phase
                bone.rotation_euler = (
                    -strength * (0.55 + 0.45 * math.sin(math.tau * (phase - lag))),
                    strength * 0.27 * math.cos(math.tau * (phase - lag)),
                    strength * 0.14 * math.sin(math.tau * (phase - lag)),
                )
                bone.keyframe_insert("rotation_euler", frame=frame, group=name)
        baked.append((action, start))
        print(f"HUMANOID_BAKED {clip} · {audit['mapped']} mapped joints · {end - start + 1} frames", flush=True)
    rig.animation_data.action = None
    for action, start in baked:
        track = rig.animation_data.nla_tracks.new()
        track.name = action.name
        strip = track.strips.new(action.name, start, action)
        strip.action_slot = action.slots[0]
        track.mute = True
    return [action for action, _ in baked]


def trim_weights(rig, meshes):
    for mesh in meshes:
        groups = {g.index: g for g in mesh.vertex_groups}
        for vertex in mesh.data.vertices:
            weights = sorted(((influence.weight, groups[influence.group]) for influence in vertex.groups),
                             key=lambda item: item[0], reverse=True)
            active = [(weight, group) for weight, group in weights if weight > 0.0001 and group.name in rig.data.bones][:4]
            loss = sum(weight for weight, _ in active)
            if not loss:
                raise RuntimeError(f"{mesh.name} vertex {vertex.index} has no deform joint")
            for _, group in weights:
                group.remove([vertex.index])
            for weight, group in active:
                group.add([vertex.index], weight / loss, "REPLACE")


def export(output, editable, traveller=False, childhood=False, aunt=False, sister=False, witch=False, miller=False,
           hill_witch=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0
    scene.render.fps = 30
    rig, outfit = import_gltf(SOURCE / "Ranger/Male_Ranger.gltf")
    rig.name = "AetherweaveHumanoid"
    base_rig, body = import_gltf(SOURCE / "Body/Superhero_Male_FullBody.gltf")
    attach_head(rig, base_rig, body, "Portrait", crop=True)
    rig_accessories(rig)
    if hill_witch:
        import village_hill_witch_design
        rig.name = "VillageHillWitch"
        bpy.context.view_layer.update()
        village_hill_witch_design.build(rig, outfit)
    elif miller:
        import village_miller_design
        rig.name = "VillageMiller"
        bpy.context.view_layer.update()
        village_miller_design.build(rig, outfit)
    elif witch:
        import village_witch_design
        rig.name = "VillageWitch"
        rig.data.bones["SocketEquipment"].use_deform = True
        bpy.context.view_layer.update()
        village_witch_design.build(rig, outfit)
    elif sister:
        import village_sister_design
        rig.name = "VillageSister"
        bpy.context.view_layer.update()
        village_sister_design.build(rig, outfit)
    elif aunt:
        import village_aunt_design
        rig.name = "VillageAunt"
        bpy.context.view_layer.update()
        village_aunt_design.build(rig, outfit)
    elif childhood:
        import childhood_design
        rig.name = "ChildhoodWeaver"
        bpy.context.view_layer.update()
        childhood_design.build(rig, outfit)
    elif traveller:
        import traveller_design
        rig.data.bones["SocketEquipment"].use_deform = True
        bpy.context.view_layer.update()
        traveller_design.build(rig, outfit)
    else:
        for mesh in outfit:
            if "Head_Hood" in mesh.name or "Acc_Pauldron" in mesh.name:
                bpy.data.objects.remove(mesh, do_unlink=True)
        hair_rig, hair = import_gltf(SOURCE / "Hair/Hair_SimpleParted.gltf")
        attach_head(rig, hair_rig, hair, "Hair")
        fit_cloak(rig)
        fit_mantle(rig)
    material_pass()
    source_rig, source_meshes = import_gltf(ORIGINALS / "quaternius_ual/UAL1_Standard.glb")
    for mesh in source_meshes:
        bpy.data.objects.remove(mesh, do_unlink=True)
    actions = bake_clips(rig, source_rig)
    bpy.data.objects.remove(source_rig, do_unlink=True)
    for action in list(bpy.data.actions):
        if action not in actions:
            bpy.data.actions.remove(action)
    # The glTF importer can create bone display meshes. Export only the rig and
    # the meshes that actually deform with it.
    meshes = [
        obj for obj in scene.objects if obj.type == "MESH" and
        any(mod.type == "ARMATURE" and mod.object == rig for mod in obj.modifiers)
    ]
    for mesh in meshes:
        # The two accessories account for most of the outfit's excess topology.
        # Simplify them before the armature modifier to retain the skin bindings.
        if mesh.name in {"Male_Ranger_Feet_Boots", "Male_Ranger_Arms_Bracer"}:
            lod = mesh.modifiers.new("Accessory silhouette budget", "DECIMATE")
            if mesh.name == "Male_Ranger_Feet_Boots":
                lod.ratio = 0.24 if witch or miller or hill_witch else 0.27 if traveller or aunt or sister else 0.39
            else:
                lod.ratio = 0.49
            bpy.context.view_layer.objects.active = mesh
            mesh.modifiers.move(mesh.modifiers.find(lod.name), 0)
            bpy.ops.object.modifier_apply(modifier=lod.name)
    trim_weights(rig, meshes)
    bpy.ops.object.select_all(action="DESELECT")
    for obj in [rig, *meshes]:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = rig

    output.mkdir(parents=True, exist_ok=True)
    if hill_witch:
        name = "village_hill_witch"
    elif miller:
        name = "village_miller"
    elif witch:
        name = "village_witch"
    elif sister:
        name = "village_sister"
    else:
        name = "village_aunt" if aunt else "childhood_weaver" if childhood else "traveller" if traveller else "weaver_humanoid_pilot"
    asset = output / f"{name}.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(asset), export_format="GLB", export_animations=True, use_selection=True,
        export_animation_mode="ACTIONS", export_all_influences=False,
        export_def_bones=False, export_morph=traveller or childhood, export_image_format="AUTO",
    )
    data = asset.read_bytes()
    chunk_size = struct.unpack_from("<I", data, 12)[0]
    gltf = json.loads(data[20:20 + chunk_size])
    names = {item.get("name") for item in gltf["nodes"]}
    clips = {item["name"] for item in gltf["animations"]}
    triangles = sum(gltf["accessors"][p["indices"]]["count"] // 3
                    for m in gltf["meshes"] for p in m["primitives"])
    if len(gltf["skins"]) != 1 or not set(SOCKETS).issubset(names) or clips != set(CLIPS):
        raise RuntimeError(f"Unexpected runtime contract: {len(gltf['skins'])} skins, clips {sorted(clips)}")
    if triangles > TRIANGLE_LIMIT:
        raise RuntimeError(f"Triangle budget exceeded: {triangles:,}/{TRIANGLE_LIMIT:,}")
    morphs = [name for mesh in gltf["meshes"] for name in mesh.get("extras", {}).get("targetNames", [])]
    if traveller and "Focus" not in morphs:
        raise RuntimeError("The Traveller facial morph did not export")
    report = {
        "id": "character.humanoid.childhood-weaver.v1" if childhood else "character.humanoid.traveller.v1" if traveller else "character.humanoid.weaver-pilot.v1",
        "status": "playable-review",
        "blender": bpy.app.version_string,
        "source_licenses": ["CC0-1.0"],
        "asset": asset.name,
        "sha256": digest(asset),
        "bytes": len(data),
        "triangles": triangles,
        "materials": len(gltf["materials"]),
        "texture_count": len(gltf.get("images", [])),
        "texture_max_edge_budget": TEXTURE_LIMIT,
        "skin_joints": len(gltf["skins"][0]["joints"]),
        "weight_influences_max": 4,
        "clips": CLIPS,
        "sockets": SOCKETS,
        "root_motion": "in-place source; pelvis motion retained",
    }
    if traveller:
        report["face_morphs"] = morphs
        report["source"] = "Aetherweave Traveller turnaround with Quaternius CC0 base anatomy and motion"
    if childhood:
        report["status"] = "rigged-blockout"
        report["source"] = "Childhood Weaver turnaround with Quaternius CC0 base anatomy and motion"
        report["face_morphs"] = morphs
        report["height_m"] = round(max((mesh.matrix_world @ vert.co).z for mesh in meshes for vert in mesh.data.vertices), 3)
    if aunt:
        report["id"] = "character.humanoid.village-aunt.v1"
        report["status"] = "rigged-blockout"
        report["source"] = "Village aunt turnaround with Quaternius CC0 base anatomy and motion"
    if sister:
        report["id"] = "character.humanoid.village-sister.v1"
        report["status"] = "rigged-blockout"
        report["source"] = "Village sister turnaround with Quaternius CC0 base anatomy and motion"
        report["height_m"] = round(max((mesh.matrix_world @ vert.co).z for mesh in meshes for vert in mesh.data.vertices), 3)
    if witch:
        report["id"] = "character.humanoid.village-witch.v1"
        report["status"] = "rigged-blockout"
        report["source"] = "Village witch turnaround with Quaternius CC0 base anatomy and motion"
    if miller:
        report["id"] = "character.humanoid.village-miller.v1"
        report["status"] = "rigged-blockout"
        report["source"] = "Older village worker turnaround with Quaternius CC0 base anatomy and motion"
    if hill_witch:
        report["id"] = "character.humanoid.village-hill-witch.v1"
        report["status"] = "rigged-blockout"
        report["source"] = "Original court dress and pointed hat with Quaternius CC0 base anatomy and motion"
    asset.with_suffix(".json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    if editable:
        editable.parent.mkdir(parents=True, exist_ok=True)
        bpy.ops.file.pack_all()
        bpy.context.preferences.filepaths.save_version = 0
        bpy.ops.wm.save_as_mainfile(filepath=str(editable), compress=True)
    print("HUMANOID_PILOT_READY", json.dumps(report), flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=RUNTIME)
    parser.add_argument("--editable", type=Path)
    variants = parser.add_mutually_exclusive_group()
    variants.add_argument("--traveller", action="store_true")
    variants.add_argument("--childhood", action="store_true")
    variants.add_argument("--aunt", action="store_true")
    variants.add_argument("--sister", action="store_true")
    variants.add_argument("--witch", action="store_true")
    variants.add_argument("--miller", action="store_true")
    variants.add_argument("--hill-witch", action="store_true")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    export(args.output.resolve(), args.editable.resolve() if args.editable else None,
           args.traveller, args.childhood, args.aunt, args.sister, args.witch, args.miller, args.hill_witch)
