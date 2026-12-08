"""Build the village aunt's shawl, apron, long skirt and tied-back hair."""

import math

import bpy
from mathutils import Vector

from traveller_design import TailoredMesh, blend, pigment, sculpt_portrait


def _dress(rig, colours, prefix="Aunt", has_apron=True):
    torso = TailoredMesh(prefix + "DressBodice", [colours["dress"], colours["edge"]])
    profile = [(0.192, 0.140, 0.99), (0.161, 0.128, 1.14), (0.163, 0.127, 1.22),
               (0.190, 0.156, 1.37), (0.195, 0.131, 1.49), (0.075, 0.069, 1.55)]

    def bodice(u, v):
        angle = math.tau * u
        rx, ry, z = profile[round(v * 5)]
        return (rx * math.sin(angle), 0.028 - ry * math.cos(angle), z), {
            "pelvis": max(0.0, 0.6 - v), "spine_01": max(0.0, 0.7 - v),
            "spine_02": 0.35, "spine_03": v,
        }

    torso.patch(5, 32, bodice, lambda r, _c: int(r == 4))
    torso.make(rig, 0.005)

    skirt = TailoredMesh(prefix + "PleatedSkirt", [colours["dress"], colours["underskirt"]])

    def pleat(u, v):
        angle = math.tau * u
        pleat_depth = (0.006 + 0.018 * v) * (math.cos(angle * 12) + 0.25 * math.sin(angle * 21))
        position = (math.sin(angle) * (0.172 + 0.104 * v + pleat_depth),
                    0.033 - math.cos(angle) * (0.139 + 0.086 * v + pleat_depth),
                    1.145 - 0.835 * v + 0.021 * v * math.sin(angle * 5))
        left = 0.5 + 0.44 * math.sin(angle)
        loose = min(0.66, v * v)
        return position, {"pelvis": 1.0 - loose, "thigh_l": loose * left, "thigh_r": loose * (1.0 - left)}

    skirt.patch(10, 40, pleat, lambda r, _c: int(r > 7))
    skirt.make(rig, 0.008)

    if not has_apron:
        return

    apron = TailoredMesh("AuntLinenApron", [colours["apron"], colours["apron_patch"], colours["edge"]])

    def linen(u, v):
        angle = (u - 0.50) * (1.50 + 0.23 * v)
        fold = math.sin(u * 24.0) * 0.007
        position = (math.sin(angle) * (0.188 + 0.116 * v),
                    0.031 - math.cos(angle) * (0.164 + 0.073 * v + fold),
                    1.144 - 0.702 * v + 0.020 * u * v)
        drag = 0.50 * v * v
        return position, {"pelvis": 1.0 - drag, "thigh_l": drag * u, "thigh_r": drag * (1.0 - u)}

    def hem(r, c):
        if r in (0, 13) or c in (0, 19):
            return 2
        return int(8 <= r <= 10 and 4 <= c <= 6)

    apron.patch(14, 20, linen, hem)
    apron.make(rig, 0.007)


def _shawl(rig, colours, name="AuntRussetShawl", panel_rows=12, panel_columns=52):
    shawl = TailoredMesh(name, [colours["shawl"], colours["edge"]])

    def collar(u, v):
        angle = 0.055 + (math.tau - 0.11) * u
        x = (0.072 + 0.192 * v) * math.sin(angle)
        y = 0.028 - (0.068 + 0.102 * v) * math.cos(angle)
        drape = 0.12 + 0.20 * max(0.0, -math.cos(angle)) ** 2
        z = 1.560 - v * drape + 0.014 * v * math.sin(angle * 9.0)
        limb = 0.35 * v * v * abs(math.sin(angle)) ** 5
        shoulder = "upperarm_l" if x > 0 else "upperarm_r"
        return (x, y, z), {"spine_03": 1.0 - limb, shoulder: limb}

    shawl.patch(panel_rows, panel_columns, collar, lambda r, c: int(
        r == panel_rows - 1 or c in (0, panel_columns - 1) or (r in (panel_rows - 4, panel_rows - 3) and c % 4 < 2)))
    shawl.make(rig, 0.007)


def _hair(rig, colours):
    hair = TailoredMesh("AuntBraidedHair", [colours["hair"], colours["hair_light"], colours["edge"]])
    for lock in range(11):
        turn = math.tau * lock / 11

        def sweep(u, v):
            azimuth = turn + 0.95 * v + (u - 0.5) * (0.65 + 0.10 * v)
            end = 1.42 if math.cos(turn) < 0.0 else 1.65 + 0.05 * math.cos(turn * 3)
            z = 1.937 + (end - 1.937) * v + 0.018 * math.sin(math.pi * v)
            radius = min(1.0, math.sin(math.pi * v * 0.65) + 0.16)
            ridge = 0.009 * math.sin(math.pi * u) * math.sin(math.pi * v)
            return ((0.137 * radius + ridge) * math.sin(azimuth),
                    0.024 - (0.128 * radius + ridge) * math.cos(azimuth), z), {"Head": 1.0}

        hair.patch(12, 5, sweep, lambda _r, c: int(c in (2, 3)))

    def knot(u, v):
        angle = math.tau * u
        circular = math.sin(math.pi * v)
        x = 0.021 + 0.086 * circular * math.sin(angle)
        y = 0.124 + 0.082 * circular * math.cos(angle)
        z = 1.74 - 0.205 * v
        return (x, y, z), {"Head": 1.0}

    hair.patch(14, 26, knot, lambda r, c: 2 if r in (8, 9) else int((r + c) % 6 < 3))
    hair.make(rig, 0.009)

    ribbon = TailoredMesh("AuntLinenHairTie", [colours["apron"], colours["edge"]])
    for side in (-1.0, 1.0):
        def tail(u, v):
            spread = (u - 0.5) * (0.035 - 0.016 * v)
            return (0.018 + side * (0.020 + 0.051 * math.sin(math.pi * v * 0.88)) + spread,
                    0.203 - 0.024 * v + 0.011 * math.sin(u * math.tau),
                    1.625 - 0.135 * v + 0.020 * u), {"Head": 1.0}

        ribbon.patch(9, 5, tail, lambda r, c: int(r == 8 or c in (0, 4)))
    ribbon.make(rig, 0.003)


def _pendant(rig, colours):
    locket = TailoredMesh("AuntFamilyPendant", [colours["hair"], colours["bronze"], colours["edge"]])
    for side in (-1.0, 1.0):
        def cord(u, v):
            return (side * (0.067 * (1.0 - v) + u * 0.006), -0.066 - 0.061 * math.sin(v * math.pi * 0.49),
                    1.535 - 0.175 * v), {"spine_03": 1.0}

        locket.patch(6, 1, cord, lambda _r, _c: 0)

    def face(u, v):
        theta = math.tau * u
        return (math.cos(theta) * v * 0.021, -0.135 - 0.006 * (1.0 - v),
                1.351 + math.sin(theta) * v * 0.029), {"spine_03": 1.0}

    locket.patch(3, 20, face, lambda r, c: 2 if r == 2 or c % 7 == 1 else 1)
    locket.make(rig, 0.003)


def build(rig, outfit):
    colours = {name: pigment("Aunt_" + name, rgb) for name, rgb in {
        "dress": "655640", "underskirt": "7F7650", "edge": "BF9C6E", "apron": "E4D2AF",
        "apron_patch": "9E8C73", "shawl": "874F42", "sleeves": "D7C6AB", "boots": "624B38",
        "hair": "423128", "hair_light": "674A37", "bronze": "AB8152",
    }.items()}
    for part in outfit:
        if part.name == "Male_Ranger_Arms":
            part.data.materials[0] = colours["sleeves"]
        elif part.name == "Male_Ranger_Legs":
            part.data.materials[0] = colours["underskirt"]
        elif part.name == "Male_Ranger_Feet_Boots":
            part.data.materials[0] = colours["boots"]
        else:
            bpy.data.objects.remove(part, do_unlink=True)
    sculpt_portrait(rig)
    for part in [part for part in rig.children if part.name in ("TravellerFace", "TravellerEyes", "TravellerBrows")]:
        world = part.matrix_world.copy()
        inverse = world.inverted()
        for vertex in part.data.vertices:
            x, y, z = world @ vertex.co
            jaw = math.exp(-((z - 1.61) / 0.09) ** 2)
            vertex.co = inverse @ Vector((x * (0.94 - 0.11 * jaw), y * 0.96, z + 0.017 * jaw))
        if part.data.shape_keys:
            part.shape_key_clear()
        part.name = part.name.replace("Traveller", "Aunt")
    _dress(rig, colours)
    _shawl(rig, colours)
    _hair(rig, colours)
    _pendant(rig, colours)
