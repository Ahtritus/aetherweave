"""Tailor the childhood Weaver from the shared humanoid base and turnaround."""

import math

import bpy
from mathutils import Vector

from traveller_design import TailoredMesh, blend, pigment, sculpt_hair, sculpt_portrait


def _child_point(point):
    """Retain a relatively large head and shorten torso and limbs in rest space."""
    x, y, z = point
    head = min(1.0, max(0.0, (z - 1.48) / 0.12)) if abs(x) < 0.16 else 0.0
    return Vector((x * (0.67 + 0.28 * head), y * (0.72 + 0.20 * head),
                   z * 0.68 + max(0.0, z - 1.46) * 0.29))


def _resize_rest_pose(rig):
    for part in rig.children:
        if part.type != "MESH" or not any(mod.type == "ARMATURE" and mod.object == rig for mod in part.modifiers):
            continue
        world = part.matrix_world.copy()
        inverse = world.inverted()
        positions = part.data.shape_keys.key_blocks if part.data.shape_keys else []
        for vertices in [part.data.vertices, *(key.data for key in positions)]:
            for vertex in vertices:
                vertex.co = inverse @ _child_point(world @ vertex.co)

    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    world = rig.matrix_world.copy()
    inverse = world.inverted()
    bpy.ops.object.mode_set(mode="EDIT")
    for bone in rig.data.edit_bones:
        bone.use_connect = False
    for bone in rig.data.edit_bones:
        head, tail = world @ bone.head, world @ bone.tail
        bone.head = inverse @ _child_point(head)
        bone.tail = inverse @ _child_point(tail)
    bpy.ops.object.mode_set(mode="OBJECT")
    bpy.context.view_layer.update()


def _shirt_and_vest(rig, colours, prefix="Village"):
    shirt = TailoredMesh(prefix + "LinenShirt", [colours["linen"]])
    vest = TailoredMesh(prefix + "OpenVest", [colours["vest"], colours["seams"]])
    profiles = ((0.180, 0.135, 1.000), (0.165, 0.130, 1.135), (0.174, 0.124, 1.238),
                (0.194, 0.136, 1.360), (0.187, 0.124, 1.450), (0.071, 0.068, 1.551))

    def body(u, v, open_front=False):
        rx, ry, height = profiles[round(v * 5)]
        angle = 0.36 + (math.tau - 0.72) * u if open_front else math.tau * u
        offset = 0.012 if open_front else 0.0
        fold = 0.004 * math.sin(angle * 7.0 + v * 4.0)
        return ((rx + offset + fold) * math.sin(angle), 0.027 - (ry + offset + fold) * math.cos(angle), height), {
            "pelvis": max(0.0, 0.55 - v), "spine_01": max(0.0, 1.0 - v * 1.8),
            "spine_02": max(0.0, 0.7 - abs(v - 0.48)), "spine_03": max(0.0, v * 1.15 - 0.20),
        }

    shirt.patch(5, 32, body, lambda _r, _c: 0)
    shirt.make(rig, 0.004)
    vest.patch(5, 32, lambda u, v: body(u, v, True), lambda r, c: int(r == 0 or c in (0, 31)))
    vest.make(rig, 0.006)

    sash = TailoredMesh(prefix + "TiedSash", [colours["sash"]])

    def band(u, v):
        angle = math.tau * u
        z = 1.103 + v * 0.077 + 0.017 * math.sin(angle - 0.85)
        point = (0.185 * math.sin(angle), 0.025 - 0.150 * math.cos(angle), z)
        return point, blend("pelvis", "spine_01", 0.48)

    sash.patch(3, 32, band, lambda _r, _c: 0)
    sash.make(rig, 0.010)


def build(rig, outfit):
    colours = {name: pigment("Village_" + name, colour) for name, colour in {
        "linen": "D8C4A6", "vest": "776747", "seams": "A58A61", "sash": "8D5041",
        "trousers": "584C43", "boots": "624B34", "patch": "9B815E", "wrap": "C4AD91",
    }.items()}
    for part in outfit:
        if part.name == "Male_Ranger_Arms":
            part.data.materials[0] = colours["linen"]
            for face in part.data.polygons:
                x = sum(abs((part.matrix_world @ part.data.vertices[i].co).x) for i in face.vertices) / len(face.vertices)
                if x > 0.50 and len(part.data.materials) > 1:
                    face.material_index = 1
        elif part.name == "Male_Ranger_Legs":
            part.data.materials[0] = colours["trousers"]
            patch_index = len(part.data.materials)
            part.data.materials.append(colours["patch"])
            for face in part.data.polygons:
                point = part.matrix_world @ face.center
                if 0.035 < point.x < 0.23 and point.y < -0.05 and 0.43 < point.z < 0.57:
                    face.material_index = patch_index
        elif part.name == "Male_Ranger_Feet_Boots":
            part.data.materials[0] = colours["boots"]
            wrap_index = len(part.data.materials)
            part.data.materials.append(colours["wrap"])
            for face in part.data.polygons:
                if (part.matrix_world @ face.center).z > 0.235:
                    face.material_index = wrap_index
        else:
            bpy.data.objects.remove(part, do_unlink=True)

    sculpt_portrait(rig)
    sculpt_hair(rig, [pigment("Village_HairBrown", "3C2E24"),
                      pigment("Village_HairHighlight", "584434"), pigment("Village_HairShade", "2F241D")])
    _shirt_and_vest(rig, colours)
    _resize_rest_pose(rig)
