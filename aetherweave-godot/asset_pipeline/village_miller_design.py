"""Build the older miller from the village turnaround and shared humanoid rig."""

import math

import bpy
from mathutils import Vector

from childhood_design import _shirt_and_vest
from traveller_design import TailoredMesh, pigment, sculpt_hair, sculpt_portrait
from village_aunt_design import _shawl


def _straw_hat(rig, colours):
    hat = TailoredMesh("MillerWovenStrawHat", [colours[name] for name in ("straw", "weave", "band")])

    def crown(u, v):
        angle = u * math.tau
        texture = 0.0016 * math.sin(angle * 43 + v * 10)
        radius = min(1.0, v * 3.8) * (0.94 + 0.06 * v)
        return ((0.126 * radius + texture) * math.cos(angle),
                0.018 + (0.121 * radius + texture) * math.sin(angle),
                1.926 - 0.106 * v + 0.023 * min(v * 2.9, 1.0)), {"Head": 1.0}

    hat.patch(8, 36, crown, lambda r, c: 2 if r > 5 else int((r + c // 2) % 4 == 0))

    def brim(u, v):
        angle = u * math.tau
        jagged = v ** 6 * (0.005 * math.sin(angle * 47) + 0.004 * math.sin(angle * 23))
        warp = 0.019 * math.sin(angle - 0.3) + 0.014 * math.cos(angle * 2)
        return ((0.124 + 0.128 * v + jagged) * math.cos(angle),
                0.018 + (0.121 + 0.109 * v + jagged) * math.sin(angle),
                1.844 - v * 0.035 + v * warp), {"Head": 1.0}

    hat.patch(5, 36, brim, lambda r, c: int(r in (1, 3) or (r == 4 and c % 3 == 1)))
    hat.make(rig, 0.005)


def _beard(rig, colours):
    beard = TailoredMesh("MillerGreyBeardAndMustache", [colours[name] for name in ("grey", "silver", "ash")])

    def jaw(u, v):
        bearing = (u - 0.5) * 2
        shape = math.sin(math.pi * v)
        x = bearing * (0.089 - 0.030 * v) * (0.32 + 0.68 * (1.0 - v) ** 0.35)
        forward = -0.069 - 0.040 * (1.0 - abs(bearing) ** 2) - shape * 0.012
        height = 1.625 + 0.046 * abs(bearing) - (0.105 - 0.036 * abs(bearing)) * v
        height += 0.007 * v ** 3 * math.sin(u * 118.0)
        return (x, forward - 0.004 * shape * math.sin(u * 120), height), {"Head": 1.0}

    beard.patch(9, 21, jaw, lambda r, c: 1 if (c + r // 6) % 5 == 1 else 2 if c % 7 == 3 else 0)

    for sign in (-1, 1):
        def mustache(u, v):
            fall = math.sin(math.pi * u)
            point = (sign * (0.005 + v * 0.054), -0.128 + 0.014 * v - 0.010 * fall,
                     1.663 - 0.044 * v * v + (u - 0.5) * 0.029 * (0.95 - 0.7 * v))
            return point, {"Head": 1.0}

        beard.patch(10, 7, mustache, lambda _r, c: int(c in (2, 5)))
    beard.make(rig, 0.004)


def build(rig, outfit):
    colours = {name: pigment("Miller_" + name, rgb) for name, rgb in {
        "linen": "CDB795", "vest": "66553A", "seams": "A89166", "sash": "87643F",
        "shawl": "805443", "edge": "AC8B63", "trousers": "65584A", "boots": "594131",
        "wrap": "C2AB85", "patch": "8A7459", "straw": "AE8D57", "weave": "BB9A62", "band": "604931",
        "grey": "91847A", "silver": "BDB2A3", "ash": "655F57",
    }.items()}
    for part in outfit:
        if part.name == "Male_Ranger_Arms":
            part.data.materials[0] = colours["linen"]
        elif part.name == "Male_Ranger_Legs":
            part.data.materials[0] = colours["trousers"]
            part.data.materials.append(colours["patch"])
            for face in part.data.polygons:
                x, y, z = part.matrix_world @ face.center
                if abs(x) > 0.067 and y < -0.05 and 0.40 < z < 0.52:
                    face.material_index = len(part.data.materials) - 1
        elif part.name == "Male_Ranger_Feet_Boots":
            part.data.materials[0] = colours["boots"]
            part.data.materials.append(colours["wrap"])
            for face in part.data.polygons:
                if (part.matrix_world @ face.center).z > 0.20:
                    face.material_index = len(part.data.materials) - 1
        else:
            bpy.data.objects.remove(part, do_unlink=True)

    sculpt_portrait(rig)
    for part in rig.children:
        if part.name not in ("TravellerFace", "TravellerEyes", "TravellerBrows"):
            continue
        if part.data.shape_keys:
            part.shape_key_clear()
        if part.name == "TravellerBrows":
            part.data.materials[0] = colours["ash"]
        world, inverse = part.matrix_world.copy(), part.matrix_world.inverted()
        for vertex in part.data.vertices:
            x, y, z = world @ vertex.co
            cheek = math.exp(-((z - 1.647) / 0.048) ** 2)
            arch = math.exp(-((z - 1.726) / 0.025) ** 2)
            vertex.co = inverse @ Vector((x * (1.0 + 0.16 * cheek), y - 0.004 * arch, z - 0.009 * cheek))
        part.name = part.name.replace("Traveller", "Miller")
    sculpt_hair(rig, [colours["grey"], colours["silver"], colours["ash"]])
    _shirt_and_vest(rig, colours, prefix="Miller")
    _shawl(rig, colours, name="MillerRussetScarf", panel_rows=8, panel_columns=36)
    _beard(rig, colours)
    _straw_hat(rig, colours)
