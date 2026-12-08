"""Tailor the protagonist's sister from her turnaround and the shared humanoid base."""

import math

import bpy
from mathutils import Vector

from childhood_design import _resize_rest_pose
from traveller_design import TailoredMesh, bezier, blend, pigment, sculpt_hair, sculpt_portrait


def _dress(rig, colours):
    blouse = TailoredMesh("SisterLinenBlouse", [colours["linen"], colours["stitch"]])
    bodice = TailoredMesh("SisterFittedBodice", [colours["dress"], colours["stitch"]])
    profiles = [(0.159, 0.122, 1.10), (0.152, 0.120, 1.18), (0.157, 0.127, 1.29),
                (0.181, 0.133, 1.40), (0.174, 0.118, 1.49), (0.078, 0.069, 1.55)]

    def torso(u, v, outer=False):
        angle = math.tau * u
        rx, ry, z = profiles[round(v * 5)]
        if outer:
            z -= 0.10 * math.cos(angle) ** 4 * v if math.cos(angle) > 0.0 else 0.0
        margin = 0.015 if outer else 0.0
        return ((rx + margin) * math.sin(angle), 0.027 - (ry + margin) * math.cos(angle), z), {
            "pelvis": max(0.0, 0.65 - v), "spine_01": max(0.0, 0.72 - v),
            "spine_02": 0.35, "spine_03": v,
        }

    blouse.patch(5, 32, torso, lambda r, _c: int(r == 4))
    blouse.make(rig, 0.005)
    bodice.patch(5, 32, lambda u, v: torso(u, v, True), lambda r, _c: int(r == 4))
    bodice.make(rig, 0.006)

    skirt = TailoredMesh("SisterPleatedDress", [colours[name] for name in ("dress", "linen", "stitch", "patch")])

    def pleats(u, v):
        angle = math.tau * u
        fold = (0.007 + 0.020 * v) * (math.cos(angle * 12) + 0.3 * math.sin(angle * 19))
        left = 0.50 + 0.43 * math.sin(angle)
        swing = 0.65 * v * v
        point = ((0.169 + 0.133 * v + fold) * math.sin(angle),
                 0.030 - (0.145 + 0.074 * v + fold) * math.cos(angle),
                 1.154 - 0.698 * v + 0.027 * v * math.sin(angle * 3 + 0.3))
        return point, {"pelvis": 1.0 - swing, "thigh_l": swing * left, "thigh_r": swing * (1.0 - left)}

    def cloth_pattern(row, column):
        if row >= 14:
            return 1
        if row == 13 or (11 <= row <= 12 and column % 7 == row - 10):
            return 2
        return 3 if 8 <= row <= 10 and 22 <= column <= 26 else 0

    skirt.patch(16, 48, pleats, cloth_pattern)
    skirt.make(rig, 0.007)


def _sash(rig, colours):
    sash = TailoredMesh("SisterTiedRustSash", [colours["sash"], colours["sash_edge"]])

    def band(u, v):
        angle = math.tau * u
        return (0.183 * math.sin(angle), 0.027 - 0.157 * math.cos(angle),
                1.105 + 0.055 * v + 0.012 * math.cos(angle - v * 4)), blend("pelvis", "spine_01", 0.45)

    sash.patch(4, 36, band, lambda r, _c: int(r == 0 or r == 3))
    for side, length in [(1, 0.35), (-1, 0.19)]:
        def tail(u, v):
            t = (u - 0.5) * (1.0 - 0.24 * v)
            return (0.097 + side * (0.056 * v + 0.05 * math.sin(math.pi * v)) + t * 0.095,
                    -0.127 - 0.060 * math.sin(math.pi * v) - 0.07 * v + 0.028 * math.cos(u * 11),
                    1.146 - length * v + 0.054 * math.sin(math.pi * v) - 0.025 * u), {"pelvis": 1.0}

        sash.patch(11, 9, tail, lambda r, c: int(r == 10 or c in (0, 8)))
    sash.make(rig, 0.009)


def _braid(rig, colours):
    hair = TailoredMesh("SisterSideBraid", [colours[name] for name in ("hair", "hair_light", "hair_dark", "sash")])
    controls = [(0.017, 0.116, 1.725), (0.076, 0.190, 1.635), (0.119, 0.139, 1.512), (0.124, 0.068, 1.423)]
    for strand in range(3):
        def weave(u, v):
            center = bezier(controls, v)
            loop = math.tau * u
            twist = 3.2 * math.tau * v + strand * math.tau / 3.0
            radius = max(0.003, (0.033 - 0.020 * v) * (0.8 + 0.2 * math.sin(math.pi * v)))
            center.x += math.cos(twist) * radius * 0.56 + math.cos(loop) * radius
            center.y += math.sin(twist) * radius * 0.56 + math.sin(loop) * radius
            return center, {"Head": 1.0}

        hair.patch(26, 8, weave, lambda r, c: 3 if 19 <= r <= 21 else (1 if c in (2, 3) else 2 if c > 5 else 0))
    hair.make(rig)


def build(rig, outfit):
    colours = {name: pigment("Sister_" + name, rgb) for name, rgb in {
        "dress": "6D6149", "linen": "D7C3A5", "stitch": "A78D66", "patch": "91795F",
        "sash": "9B5B48", "sash_edge": "AE7058", "boots": "5E4332", "wrap": "C7B192",
        "hair": "48362C", "hair_light": "685143", "hair_dark": "32261F",
    }.items()}
    for part in outfit:
        if part.name == "Male_Ranger_Arms":
            part.data.materials[0] = colours["linen"]
        elif part.name == "Male_Ranger_Legs":
            part.data.materials[0] = colours["dress"]
        elif part.name == "Male_Ranger_Feet_Boots":
            part.data.materials[0] = colours["boots"]
            wrap = len(part.data.materials)
            part.data.materials.append(colours["wrap"])
            for face in part.data.polygons:
                if (part.matrix_world @ face.center).z > 0.235:
                    face.material_index = wrap
        else:
            bpy.data.objects.remove(part, do_unlink=True)

    sculpt_portrait(rig)
    for part in [part for part in rig.children if part.name in ("TravellerFace", "TravellerEyes", "TravellerBrows")]:
        if part.data.shape_keys:
            part.shape_key_clear()
        world = part.matrix_world.copy()
        inverse = world.inverted()
        for vertex in part.data.vertices:
            x, y, z = world @ vertex.co
            cheek = math.exp(-((z - 1.67) / 0.13) ** 2)
            vertex.co = inverse @ Vector((x * (0.94 + 0.052 * cheek), y * 0.95, z + 0.009 * cheek))
        part.name = part.name.replace("Traveller", "Sister")
    sculpt_hair(rig, [colours["hair"], colours["hair_light"], colours["hair_dark"]])
    _braid(rig, colours)
    _dress(rig, colours)
    _sash(rig, colours)
    _resize_rest_pose(rig)
