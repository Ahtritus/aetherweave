"""Build the hill witch's formal robes and swept hat on the shared rig."""

import math

import bpy
from mathutils import Vector

from traveller_design import TailoredMesh, bezier, blend, pigment, sculpt_portrait
from village_aunt_design import _dress


def _hat(rig, colours):
    hat = TailoredMesh("HillWitchSweptHat", [colours[key] for key in ("hat", "velvet", "gold", "plum")])

    def cone(u, v):
        angle = u * math.tau
        center = bezier([(0, 0.025, 1.835), (-0.028, 0.067, 2.07), (0.011, 0.138, 2.25),
                         (0.146, 0.184, 2.250)], v)
        radius = 0.141 * (1.0 - v) ** 1.36 + 0.004
        ripple = 1.0 + 0.045 * math.cos(angle * 7) * math.sin(v * math.pi)
        return center + Vector((radius * ripple * math.sin(angle), -radius * 0.94 * math.cos(angle), 0)), {"Head": 1.0}

    def brim(u, v):
        angle = u * math.tau
        wave = 0.042 * math.cos(angle + 0.6) - 0.029 * math.cos(angle * 2 - 0.5)
        point = ((0.137 + 0.203 * v) * math.sin(angle), 0.025 - (0.128 + 0.167 * v) * math.cos(angle),
                 1.842 - 0.034 * v + wave * v * v)
        return point, {"Head": 1.0}

    hat.patch(14, 30, cone, lambda r, c: 2 if r in (0, 3) else 3 if r < 3 else int(c % 8 == 3))
    hat.patch(6, 40, brim, lambda r, c: 2 if r == 5 else int(r % 3 == 2 and c % 6 == 1))
    hat.make(rig, 0.005)


def _hair(rig, colours):
    hair = TailoredMesh("HillWitchSilverHair", [colours["hair"], colours["silver"]])
    for index in range(15):
        start = 0.35 + index * (math.tau - 0.70) / 14

        def lock(u, v):
            angle = start + (u - 0.5) * 0.50 + 0.18 * math.sin(v * 6.5 + start)
            radius = 0.108 + v * 0.016 + 0.015 * math.sin(math.pi * u)
            behind = 0.5 - 0.5 * math.cos(start)
            length = 0.097 + behind * 0.35 + 0.019 * math.sin(index * 13)
            return (radius * math.sin(angle), 0.023 - radius * math.cos(angle) + v * 0.073 * behind,
                    1.845 - length * v), blend("Head", "spine_03", 0.55 * v * v * behind)

        hair.patch(9, 4, lock, lambda _r, c: int(c == 1))
    hair.make(rig, 0.006)


def _robes(rig, colours):
    robes = TailoredMesh("HillWitchCourtTrain", [colours[key] for key in ("velvet", "plum", "gold", "lining")])

    def train(u, v):
        angle = 0.42 + (math.tau - 0.84) * u
        fold = math.sin(angle * 10.0 + v * 2.0) * 0.024 * v
        back = max(0.0, -math.cos(angle))
        swing = 0.50 * v * v
        side = 0.5 + 0.45 * math.sin(angle)
        clearance = 0.052 * math.sin(math.pi * v * 0.88)
        point = ((0.178 + 0.217 * v + fold + clearance) * math.sin(angle),
                 0.04 - (0.147 + 0.121 * v + fold + clearance) * math.cos(angle) + 0.155 * back * v * v,
                 1.165 - (0.907 + 0.105 * back) * v + 0.032 * math.sin(angle * 3.0) * v)
        return point, {"pelvis": 1.0 - swing, "thigh_l": swing * side, "thigh_r": swing * (1.0 - side)}

    def goldwork(row, column):
        if row == 12 or column in (0, 41):
            return 2
        if 8 <= row <= 11 and (column + row) % 8 == 0:
            return 2
        return 1 if column in (1, 2, 39, 40) else 3 if row == 11 else 0

    robes.patch(13, 42, train, goldwork)
    robes.make(rig, 0.006)

    cape = TailoredMesh("HillWitchSplitMantle", [colours[key] for key in ("plum", "velvet", "gold")])

    def mantle(u, v):
        angle = 0.39 + (math.tau - 0.78) * u
        back = max(0.0, -math.cos(angle))
        arm = 0.25 * abs(math.sin(angle)) ** 6 * v
        return ((0.081 + 0.197 * v) * math.sin(angle), 0.022 - (0.071 + 0.106 * v) * math.cos(angle),
                1.552 - (0.12 + 0.21 * back ** 2) * v), {
            "spine_03": 1.0 - arm, "upperarm_l" if math.sin(angle) > 0 else "upperarm_r": arm,
        }

    cape.patch(8, 30, mantle, lambda r, c: 2 if r == 7 or c in (0, 29) else int(r == 4))
    cape.make(rig, 0.005)

    sash = TailoredMesh("HillWitchGoldGirdle", [colours["gold"], colours["hat"]])

    def girdle(u, v):
        angle = math.tau * u
        return (0.183 * math.sin(angle), 0.028 - 0.154 * math.cos(angle),
                1.149 + v * 0.058 - 0.016 * math.cos(angle)), blend("pelvis", "spine_01", 0.49)

    sash.patch(4, 24, girdle, lambda r, c: int(r in (1, 2) and c % 6 in (0, 1, 4)))
    sash.make(rig, 0.007)


def build(rig, outfit):
    colours = {key: pigment("HillWitch_" + key, value) for key, value in {
        "dress": "323246", "underskirt": "423649", "edge": "C6A86F", "hat": "291F35", "velvet": "3A2B52",
        "plum": "705168", "gold": "CAAC76", "lining": "9A737C", "linen": "BA9FAF", "boots": "3C2E3B",
        "hair": "726879", "silver": "B4A9B5",
    }.items()}
    clothes = {"Male_Ranger_Arms": "linen", "Male_Ranger_Legs": "underskirt", "Male_Ranger_Feet_Boots": "boots"}
    for part in outfit:
        if part.name in clothes:
            part.data.materials[0] = colours[clothes[part.name]]
        else:
            bpy.data.objects.remove(part, do_unlink=True)

    sculpt_portrait(rig)
    for part in rig.children:
        if part.name not in ("TravellerFace", "TravellerEyes", "TravellerBrows"):
            continue
        if part.data.shape_keys:
            part.shape_key_clear()
        if part.name == "TravellerBrows":
            part.data.materials[0] = colours["hair"]
        world, inverse = part.matrix_world.copy(), part.matrix_world.inverted()
        for vertex in part.data.vertices:
            x, y, z = world @ vertex.co
            jaw = math.exp(-((z - 1.601) / 0.068) ** 2)
            vertex.co = inverse @ Vector((x * (0.90 - 0.071 * jaw), y * 1.05, z - 0.012 * jaw))
        part.name = part.name.replace("Traveller", "HillWitch")
    _dress(rig, colours, prefix="HillWitch", has_apron=False)
    _robes(rig, colours)
    _hair(rig, colours)
    _hat(rig, colours)
