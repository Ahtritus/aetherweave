"""Build the village witch's draped layers, updo and healer's equipment."""

import math

import bpy
from mathutils import Vector

from traveller_design import TailoredMesh, bezier, pigment, sculpt_portrait, travel_kit
from village_aunt_design import _dress


def _layers(rig, colours):
    shawl = TailoredMesh("WitchPlumShawl", [colours["shawl"], colours["cloak"], colours["edge"]])

    def drape(u, v):
        angle = math.tau * u
        side = math.sin(angle)
        back = max(0.0, -math.cos(angle))
        overhang = 0.12 + 0.18 * back + 0.09 * max(0.0, side)
        hem = math.sin(angle * 13) * v ** 7 * 0.012
        point = ((0.080 + 0.191 * v) * side,
                 0.026 - (0.076 + 0.114 * v) * math.cos(angle),
                 1.550 - (overhang - hem) * v)
        shoulder = "upperarm_l" if side > 0 else "upperarm_r"
        limb = 0.37 * v * v * abs(side) ** 5
        return point, {"spine_03": 1.0 - limb, shoulder: limb}

    def stitching(row, column):
        if row == 10:
            return 2 if column % 3 != 0 else 1
        if row in (7, 8, 9) and ((column + row) % 11 == 1 or (column - row) % 11 == 1):
            return 2
        return int(row == 2)

    shawl.patch(11, 32, drape, stitching)
    shawl.make(rig, 0.006)

    panels = TailoredMesh("WitchOliveOverdress", [colours["olive"], colours["edge"]])
    for side in (-1.0, 1.0):
        def skirt(u, v):
            angle = 0.40 + 2.80 * u
            stagger = 0.15 * math.sin(angle + side * 0.35)
            folds = math.sin(angle * 9.0) * 0.012 * v
            swing = 0.62 * v * v
            point = (side * (0.178 + 0.117 * v + folds) * math.sin(angle),
                     0.030 - (0.149 + 0.091 * v + folds) * math.cos(angle),
                     1.135 - (0.575 + stagger) * v)
            return point, {"pelvis": 1.0 - swing, "thigh_l" if side > 0.0 else "thigh_r": swing}

        panels.patch(6, 17, skirt, lambda r, c: int(r == 5 or c in (0, 16)))
    panels.make(rig, 0.005)


def _updo(rig, colours):
    hair = TailoredMesh("WitchPinnedUpdo", [colours["hair"], colours["hair_light"], colours["edge"]])
    for lock in range(12):
        start = math.tau * lock / 12

        def sweep(u, v):
            turn = start + 0.68 * v + (u - 0.5) * (0.65 + 0.25 * v)
            depth = min(1.0, math.sin(math.pi * v * 0.65) + 0.13)
            ridge = 0.007 * math.sin(math.pi * u) * math.sin(math.pi * v)
            tip = 1.684 + 0.10 * math.cos(start) + 0.028 * math.cos(start * 5)
            return ((0.138 * depth + ridge) * math.sin(turn),
                    0.023 - (0.126 * depth + ridge) * math.cos(turn),
                    1.932 + (tip - 1.932) * v), {"Head": 1.0}

        hair.patch(9, 5, sweep, lambda _r, c: int(c in (2, 3)))

    def knot(u, v):
        angle = math.tau * u + 2.5 * v
        radius = max(0.003, math.sin(math.pi * v) * (0.076 + 0.008 * math.sin(angle * 5)))
        return (0.035 + radius * math.sin(angle), 0.156 + radius * math.cos(angle),
                1.874 - 0.158 * v), {"Head": 1.0}

    hair.patch(12, 20, knot, lambda r, c: int((r + c) % 7 < 2))
    for side in (-1.0, 1.0):
        def tendril(u, v):
            curve = math.sin(v * math.tau * 0.86 + side * 0.31) * 0.030
            return (side * (0.12 + curve) + (u - 0.5) * 0.029 * (1.0 - 0.72 * v),
                    -0.050 - 0.032 * math.sin(math.pi * v), 1.842 - 0.253 * v), {"Head": 1.0}

        hair.patch(15, 4, tendril, lambda _r, c: int(c == 1))
    hair.make(rig, 0.005)

    pin = TailoredMesh("WitchBotanicalHairpin", [colours["edge"], colours["olive"]])
    twig = [(0.083, 0.218, 1.799), (0.108, 0.231, 1.834),
            (0.137, 0.194, 1.861), (0.151, 0.163, 1.903)]

    def stem(u, v):
        curl = math.tau * u
        thickness = 0.007 * (1.0 - 0.60 * v)
        return bezier(twig, v) + Vector((math.cos(curl) * thickness, math.sin(curl) * thickness, 0)), {"Head": 1.0}

    pin.patch(12, 7, stem, lambda _r, _c: 0)
    for index in range(5):
        root = bezier(twig, 0.28 + 0.14 * index)
        side = (-1.0, 1.0)[index % 2]

        def leaf(u, v):
            width = 0.014 * math.sin(v * math.pi)
            return root + Vector((side * 0.027 * v, (u - 0.5) * width, 0.037 * v)), {"Head": 1.0}

        pin.patch(4, 2, leaf, lambda r, _c: int(r > 0))
    pin.make(rig)


def _herbs(rig, colours):
    herbs = TailoredMesh("WitchSatchelHerbs", [colours["olive"], colours["herb"], colours["edge"]])
    for sprig in range(5):
        base = Vector((-0.18 + sprig * 0.010, 0.08, 1.01))
        end = base + Vector((-0.089 + sprig * 0.021, 0.058, 0.159 + 0.009 * (sprig % 4)))

        def stem(u, v):
            return base.lerp(end, v) + Vector((u * 0.007, 0, 0)), {"SocketEquipment": 1.0}

        herbs.patch(1, 1, stem, lambda _r, _c: 2)
        for index in range(1, 7):
            sign = -1.0 if index % 2 == 0 else 1.0
            root = base.lerp(end, index / 7)

            def leaf(u, v):
                width = math.sin(v * math.pi) * 0.011
                return root + Vector((sign * 0.035 * v, (u - 0.5) * width, 0.027 * v)), {"SocketEquipment": 1.0}

            herbs.patch(3, 1, leaf, lambda r, _c: int(r == 2))
    herbs.make(rig, 0.002)


def build(rig, outfit):
    colours = {name: pigment("Witch_" + name, rgb) for name, rgb in {
        "dress": "454752", "underskirt": "383842", "olive": "777358", "herb": "8C8299", "edge": "B49363",
        "shawl": "634854", "cloak": "46343C", "linen": "D3C4AA", "leather": "604938", "metal": "AB8D5E",
        "hair": "3A2E28", "hair_light": "655047", "boots": "473831",
    }.items()}
    for part in outfit:
        if part.name == "Male_Ranger_Arms":
            part.data.materials[0] = colours["linen"]
        elif part.name == "Male_Ranger_Legs":
            part.data.materials[0] = colours["underskirt"]
        elif part.name == "Male_Ranger_Feet_Boots":
            part.data.materials[0] = colours["boots"]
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
            chin = math.exp(-((z - 1.60) / 0.075) ** 2)
            vertex.co = inverse @ Vector((x * (0.94 - 0.12 * chin), y * 1.02, z - 0.016 * chin))
        part.name = part.name.replace("Traveller", "Witch")
    _dress(rig, colours, prefix="Witch", has_apron=False)
    _layers(rig, colours)
    _updo(rig, colours)
    travel_kit(rig, colours, prefix="Witch", bevel_segments=1)
    _herbs(rig, colours)
