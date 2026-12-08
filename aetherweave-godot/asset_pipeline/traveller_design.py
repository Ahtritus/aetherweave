"""Build the Traveller's fitted clothing, cropped portrait and sculpted hair."""

import math

import bmesh
import bpy
from mathutils import Vector

TAU = math.tau
UP = Vector((0.0, 0.0, 1.0))


def pigment(name, hex_colour):
    def linear(channel):
        value = int(channel, 16) / 255.0
        return value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4

    material = bpy.data.materials.new(name)
    colour = tuple(linear(hex_colour[i:i + 2]) for i in (0, 2, 4))
    material.diffuse_color = (*colour, 1.0)
    principled = next(node for node in material.node_tree.nodes if node.type == "BSDF_PRINCIPLED")
    base = principled.inputs["Base Color"]
    for link in list(base.links):
        material.node_tree.links.remove(link)
    base.default_value = (*colour, 1.0)
    principled.inputs["Roughness"].default_value = 0.89
    return material


class TailoredMesh:
    def __init__(self, name, materials):
        self.name = name
        self.materials = materials
        self.vertices = []
        self.faces = []
        self.weights = []
        self.uvs = []
        self.slots = []

    def patch(self, rows, columns, point, finish):
        """Add a quad fabric panel with normalized pattern coordinates."""
        start = len(self.vertices)
        for row in range(rows + 1):
            for col in range(columns + 1):
                u, v = col / columns, row / rows
                position, weights = point(u, v)
                self.vertices.append(position)
                self.weights.append(weights)
                self.uvs.append((u, 1 - v))
                if row and col:
                    index = start + row * (columns + 1) + col
                    self.faces.append((index - columns - 2, index - columns - 1, index, index - 1))
                    self.slots.append(finish(row - 1, col - 1))

    def make(self, rig, thickness=0.0):
        mesh = bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.vertices, [], self.faces)
        mesh.update()
        part = bpy.data.objects.new(self.name, mesh)
        bpy.context.collection.objects.link(part)
        part.parent = rig
        for material in self.materials:
            mesh.materials.append(material)
        uv = mesh.uv_layers.new(name="PatternUV")
        for face, slot in zip(mesh.polygons, self.slots):
            face.use_smooth = True
            face.material_index = slot
            for loop in face.loop_indices:
                uv.data[loop].uv = self.uvs[mesh.loops[loop].vertex_index]
        groups = {}
        for index, weights in enumerate(self.weights):
            for name, weight in weights.items():
                if name not in groups:
                    groups[name] = part.vertex_groups.new(name=name)
                groups[name].add([index], weight, "REPLACE")
        if thickness:
            shell = part.modifiers.new("Fabric thickness and rolled seams", "SOLIDIFY")
            shell.thickness = thickness
            shell.offset = 0.0
            part.select_set(True)
            with bpy.context.temp_override(object=part, active_object=part):
                bpy.ops.object.modifier_apply(modifier=shell.name)
        skin = part.modifiers.new("Traveller shared skeleton", "ARMATURE")
        skin.object = rig
        return part


def blend(a, b, weight):
    return {a: 1.0 - weight, b: weight}


def bezier(points, t):
    a, b, c, d = map(Vector, points)
    first, middle, last = a.lerp(b, t), b.lerp(c, t), c.lerp(d, t)
    return first.lerp(middle, t).lerp(middle.lerp(last, t), t)


def sculpt_hair(rig, materials):
    hair = TailoredMesh("TravellerHair", materials)

    def scalp(u, v):
        azimuth = u * TAU
        edge = 1.57 - 0.27 * math.cos(azimuth) + 0.12 * math.sin(7.0 * azimuth)
        latitude = 0.025 + edge * v
        r = math.sin(latitude)
        return (0.096 * math.sin(azimuth) * r,
                0.019 - 0.111 * math.cos(azimuth) * r,
                1.677 + 0.140 * math.cos(latitude)), {"Head": 1.0}

    hair.patch(12, 28, scalp, lambda _r, _c: 0)

    def lock(points, width, depth, material):
        def strand(u, v):
            center = bezier(points, v)
            tangent = (bezier(points, min(1.0, v + 0.01)) - bezier(points, max(0.0, v - 0.01))).normalized()
            radial = Vector((center.x, center.y - 0.019, (center.z - 1.677) * 0.72))
            side = tangent.cross(radial.normalized()).normalized()
            surface = side.cross(tangent)
            profile = (0.26 + 0.74 * math.sin(math.pi * v) ** 0.68) * (1.0 - 0.96 * v**3)
            bearing = u * TAU
            ridge = 1.0 + 0.14 * math.cos(bearing * 3.0 + v * 1.1)
            ring = center + side * (math.cos(bearing) * width * profile)
            ring += surface * (math.sin(bearing) * depth * profile * ridge)
            return ring, {"Head": 1.0}
        hair.patch(10, 8, strand, lambda _r, _c: material)

    # Long side and nape locks follow the skull and fall irregularly around the ears.
    for index in range(15):
        angle = 0.60 + (TAU - 1.20) * index / 14
        x, y = math.sin(angle), -math.cos(angle)
        sweep = 0.020 * math.sin(index * 1.75)
        low = 1.625 + 0.050 * abs(x) + 0.015 * math.sin(index * 2.5)
        lock([(0.041 * x, 0.032 + y * 0.040, 1.818),
              (0.114 * x, 0.019 + y * 0.119, 1.820 - abs(x) * 0.020),
              (0.119 * x + sweep, 0.020 + y * 0.126, low + 0.035),
              (0.108 * x + sweep, 0.024 + y * 0.143, low)],
             0.030 + (index % 3) * 0.004, 0.011, index % 3)
    # Uneven swept bangs. The two longest strands frame the eyes from the side.
    for index, (x, low, width) in enumerate([
            (-0.113, 1.683, 0.026), (-0.085, 1.715, 0.030), (-0.050, 1.722, 0.027),
            (-0.018, 1.729, 0.026), (0.021, 1.736, 0.021), (0.058, 1.713, 0.030),
            (0.099, 1.693, 0.027)]):
        root = 0.038 if index <= 4 else -0.012
        lock([(root, 0.016 + 0.006 * index, 1.821), (root + x * 0.35, -0.072, 1.83),
              (x * 0.85, -0.126 + abs(x) * 0.22, low + 0.045),
              (x, -0.109 + abs(x) * 0.50, low)], width, 0.013, (index + 1) % 3)
    lock([(-0.012, 0.047, 1.816), (-0.062, 0.016, 1.856),
          (-0.101, 0.048, 1.825), (-0.124, 0.060, 1.795)], 0.016, 0.007, 1)
    lock([(0.021, 0.078, 1.802), (0.048, 0.118, 1.823),
          (0.078, 0.136, 1.793), (0.101, 0.158, 1.751)], 0.016, 0.008, 2)
    hair.make(rig)


def sculpt_portrait(rig):
    for mesh in (part for part in rig.children if part.name.startswith("Portrait")):
        matrix = mesh.matrix_world.copy()
        inverse = matrix.inverted()
        if mesh.name == "Portrait4":
            # The source T-pose has detached arm fragments in the neck crop.
            edit = bmesh.new()
            edit.from_mesh(mesh.data)
            fragments = [v for v in edit.verts if abs((matrix @ v.co).x) > 0.119]
            bmesh.ops.delete(edit, geom=fragments, context="VERTS")
            edit.to_mesh(mesh.data)
            edit.free()
        for vertex in mesh.data.vertices:
            site = matrix @ vertex.co
            jaw = math.exp(-((site.z - 1.601) / 0.065) ** 2)
            site.x *= 1.0 - 0.10 * jaw
            site.z = 1.55 + (site.z - 1.55) * 0.89
            vertex.co = inverse @ site
        if mesh.name == "Portrait2":
            mesh.name = "TravellerEyes"
            _cool_irises(mesh.data.materials[0])
        elif mesh.name == "Portrait1":
            mesh.name = "TravellerBrows"
            mesh.data.materials[0] = pigment("TravellerBrow", "302D2C")
        else:
            mesh.name = "TravellerFace"
            mesh.shape_key_add(name="Basis")
            intent = mesh.shape_key_add(name="Focus")
            for vertex in intent.data:
                site = matrix @ vertex.co
                if site.y < -0.047:
                    pressure = math.exp(-((site.z - 1.688) / 0.030) ** 2) * math.exp(-(site.x / 0.048) ** 2)
                    site.z -= 0.008 * pressure
                    vertex.co = inverse @ site


def _cool_irises(material):
    import numpy as np
    material.name = "TravellerIris"
    source = next(node.image for node in material.node_tree.nodes
                  if node.type == "TEX_IMAGE" and node.image and "Brown" in node.image.name)
    pixels = np.empty(len(source.pixels), dtype=np.float32)
    source.pixels.foreach_get(pixels)
    rgb = pixels.reshape((-1, 4))[:, :3]
    warm = np.clip((rgb[:, 0] - rgb[:, 2] - 0.018) * 5.5, 0.0, 1.0)
    value = rgb @ np.array([0.2126, 0.7152, 0.0722])
    cool = value[:, None] * np.array([0.72, 1.05, 1.26])
    rgb[:] = np.clip(rgb * (1 - warm[:, None]) + cool * warm[:, None], 0.0, 1.0)
    source.pixels.foreach_set(pixels)
    source.update()
    source.pack()


def fitted_coat(rig, colours):
    upper = TailoredMesh("TravellerTunic", [colours["tunic"], colours["edge"]])
    profiles = [(0.174, 0.132, 1.04), (0.156, 0.125, 1.13), (0.163, 0.115, 1.22),
                (0.182, 0.138, 1.36), (0.200, 0.131, 1.46), (0.077, 0.075, 1.55)]

    def body(u, v):
        row = min(round(v * 5), 5)
        rx, ry, z = profiles[row]
        angle = TAU * u
        fold = math.sin(angle * 8 + v * 7) * (0.005 + 0.006 * (1 - v))
        return (math.sin(angle) * (rx + fold), 0.028 - math.cos(angle) * (ry + fold), z), {
            "spine_01": max(0.0, 1 - v * 2.2), "spine_03": min(1.0, v * 1.35),
            "spine_02": max(0.0, 1.0 - abs(v - 0.45) * 4.1) * 0.52}

    upper.patch(5, 36, body, lambda r, c: int(r == 4 and c in (0, 35)))
    upper.make(rig, 0.005)
    tails = TailoredMesh("TravellerSplitCoat", [colours["coat"], colours["edge"]])
    for side in (-1.0, 1.0):
        def tail(u, v):
            air = 0.070 + 0.25 * v**1.6
            angle = air + (math.pi - air - 0.06 - v * 0.18) * u
            pleat = (0.010 + 0.010 * v) * math.sin(14 * u + 1.3 * v) * v
            rx = 0.159 + v * 0.094 + pleat
            ry = 0.128 + v * 0.102 + 0.7 * pleat
            bottom = 0.497 + 0.086 * math.cos(angle) + 0.034 * side * math.sin(angle)
            site = (side * math.sin(angle) * rx, 0.032 - math.cos(angle) * ry,
                    1.15 + (bottom - 1.15) * v)
            weight = min(0.86, max(0.0, (v - 0.1) * 1.17))
            return site, blend("pelvis", "thigh_l" if side > 0.0 else "thigh_r", weight)
        tails.patch(12, 18, tail, lambda r, c: int(r == 11 or c == 0))
    tails.make(rig, 0.005)

    collar = TailoredMesh("TravellerLinenCollar", [colours["linen"], colours["edge"]])
    def linen(u, v):
        bearing = (u - 0.5) * (TAU - 0.17)
        rad = 0.080 - 0.018 * v
        notch = (0.014 + 0.014 * v) * (abs(u - 0.5) * 2.0) ** 8
        return (rad * math.sin(bearing), 0.035 + rad * 0.81 * math.cos(bearing),
                1.505 + 0.075 * v - notch), blend("spine_03", "neck_01", v * 0.65)
    collar.patch(6, 27, linen, lambda r, _c: int(r == 5))
    collar.make(rig, 0.004)


def half_cloak(rig, colours):
    cloak = TailoredMesh("TravellerAsymmetricCloak", [colours["cloak"], colours["lining"], colours["edge"]])
    def drape(u, v):
        yaw = -0.64 + (math.pi + 1.04) * u
        fold = math.sin(u * 9 * math.pi + v * 3.0) * (0.012 + 0.021 * v)
        spread = 0.125 + 0.21 * math.sin(min(1.0, v * 2.0) * math.pi * 0.5)
        hem = 0.45 + 0.30 * u + 0.035 * math.cos(u * 24)
        z = 1.558 + (hem - 1.558) * v - math.sin(math.pi * u) * 0.025 * (1 - v)
        shoulder_room = 0.030 * math.sin(math.pi * min(1.0, v * 1.68))
        site = (math.cos(yaw) * (spread + fold + shoulder_room) - 0.015 * v,
                0.061 + math.sin(yaw) * (0.093 + 0.13 * v + fold) + 0.16 * v, z)
        return site, {"spine_03": max(0.0, 1 - v * 4), "CloakUpper": max(0.0, 1 - abs(v - 0.33) * 1.75),
                      "CloakLower": min(1.0, max(0.0, (v - 0.24) * 1.60))}
    cloak.patch(18, 28, drape, lambda r, c: 2 if r == 16 or (c == 0 and r > 1) else int(r == 17))
    cloak.make(rig, 0.007)


def travel_kit(rig, colours, prefix="Traveller", bevel_segments=3):
    belt = TailoredMesh(prefix + "Belt", [colours["leather"], colours["edge"]])
    def wrap(u, v):
        angle = u * TAU
        return (math.sin(angle) * 0.178, 0.031 - math.cos(angle) * 0.151, 1.111 + v * 0.048), blend("pelvis", "spine_01", 0.35)
    belt.patch(4, 32, wrap, lambda r, _c: int(r in (0, 3)))

    strap_points = [(0.126, -0.061, 1.514), (0.070, -0.143, 1.429),
                    (-0.070, -0.153, 1.237), (-0.155, -0.110, 1.122)]
    def strap(u, v):
        point = bezier(strap_points, v) + Vector(((u - 0.5) * 0.035, -0.010, (u - 0.5) * -0.019))
        return point, blend("spine_01", "spine_03", 1 - v)
    belt.patch(15, 5, strap, lambda _r, c: int(c == 0 or c == 4))
    belt.make(rig, 0.007)

    def box(name, center, size, angles, material, weights, bevel):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=center, rotation=angles)
        part = bpy.context.object
        part.name = name
        part.dimensions = size
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        part.parent = rig
        part.data.materials.append(material)
        rim = part.modifiers.new("Rounded leather and worn corners", "BEVEL")
        rim.width = bevel
        rim.segments = bevel_segments
        bpy.ops.object.modifier_apply(modifier=rim.name)
        for joint, amount in weights.items():
            group = part.vertex_groups.new(name=joint)
            group.add(list(range(len(part.data.vertices))), amount, "REPLACE")
        skin = part.modifiers.new("Equipment socket", "ARMATURE")
        skin.object = rig

    journal = {"SocketEquipment": 1.0}
    # The book rides on the front-left hip and the satchel balances the rear.
    pose = (0.05, -0.19, -0.20)
    box(prefix + "Grimoire", (0.148, -0.121, 0.977), (0.126, 0.051, 0.170), pose, colours["leather"], journal, 0.010)
    box(prefix + "GrimoirePages", (0.163, -0.147, 0.978), (0.109, 0.028, 0.143), pose, colours["linen"], journal, 0.004)
    box(prefix + "GrimoireCover", (0.153, -0.170, 0.979), (0.121, 0.010, 0.162), pose, colours["cloak"], journal, 0.004)
    box(prefix + "Satchel", (-0.172, 0.103, 0.969), (0.123, 0.106, 0.161), (0.12, 0.19, -0.41), colours["leather"], journal, 0.022)
    box(prefix + "Buckle", (0.005, -0.128, 1.138), (0.055, 0.018, 0.038), (0, 0, 0), colours["metal"], blend("pelvis", "spine_01", 0.35), 0.006)
    box(prefix + "CloakClasp", (0.061, -0.073, 1.471), (0.047, 0.019, 0.046), (0.3, 0.6, 0), colours["metal"], {"spine_03": 1.0}, 0.010)


def build(rig, outfit):
    colours = {name: pigment("Traveller_" + name, colour) for name, colour in {
        "tunic": "657B91", "coat": "485C6B", "cloak": "29343F", "lining": "595652",
        "edge": "927B62", "linen": "E1D8C6", "leather": "695747", "metal": "9DA6AC",
        "trousers": "393C41", "boots": "534437", "gloves": "493D35",
    }.items()}
    for part in outfit:
        if part.name == "Male_Ranger_Arms":
            part.data.materials[0] = colours["linen"]
            glove = len(part.data.materials)
            part.data.materials.append(colours["gloves"])
            for face in part.data.polygons:
                x = sum(abs((part.matrix_world @ part.data.vertices[i].co).x) for i in face.vertices) / len(face.vertices)
                if 0.64 < x < 0.755:
                    face.material_index = glove
                elif 0.48 < x <= 0.64:
                    face.material_index = 1
        elif part.name == "Male_Ranger_Legs":
            part.data.materials[0] = colours["trousers"]
        elif part.name == "Male_Ranger_Feet_Boots":
            part.data.materials[0] = colours["boots"]
        else:
            bpy.data.objects.remove(part, do_unlink=True)
    sculpt_portrait(rig)
    sculpt_hair(rig, [pigment("Traveller_HairCharcoal", "252A2F"),
                      pigment("Traveller_HairAsh", "34393F"), pigment("Traveller_HairShade", "1D2126")])
    fitted_coat(rig, colours)
    half_cloak(rig, colours)
    travel_kit(rig, colours)
