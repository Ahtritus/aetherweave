"""Build original village props in metres. Blender faces forward along -Y."""

import math
import random
from pathlib import Path

import bpy
from mathutils import Vector


PIPELINE = Path(__file__).resolve().parent
EDITABLE = PIPELINE / "source" / "village"
RUNTIME = PIPELINE.parent / "assets" / "library" / "village"
RNG = random.Random()


def material(name, rgb, metallic=0.0, emission=0.0):
    surface = bpy.data.materials.new(name)
    surface.diffuse_color = (*rgb, 1.0)
    surface.use_nodes = True
    shader = surface.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*rgb, 1.0)
    shader.inputs["Roughness"].default_value = 0.84
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Emission Color"].default_value = (*rgb, 1.0)
    shader.inputs["Emission Strength"].default_value = emission
    return surface


def finish(obj, name, surface):
    obj.name = name
    obj.data.materials.append(surface)
    return obj


def box(name, origin, size, surface, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=origin)
    obj = finish(bpy.context.object, name, surface)
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        modifier = obj.modifiers.new("Soft edges", "BEVEL")
        modifier.width = bevel
        modifier.segments = 1
    return obj


def rod(name, start, end, base, tip, surface, sides=7):
    direction = Vector(end) - Vector(start)
    bpy.ops.mesh.primitive_cone_add(
        vertices=sides, radius1=base, radius2=tip, depth=direction.length,
        location=Vector(start) + direction * 0.5,
    )
    obj = finish(bpy.context.object, name, surface)
    obj.rotation_euler = direction.to_track_quat("Z", "Y").to_euler()
    return obj


def stone(origin, radii, surface):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1.0, location=origin)
    obj = finish(bpy.context.object, "Chipped stone", surface)
    for vertex in obj.data.vertices:
        jitter = RNG.uniform(0.87, 1.12)
        vertex.co = Vector(tuple(vertex.co[axis] * radii[axis] * jitter for axis in range(3)))
    obj.rotation_euler.z = RNG.uniform(-0.35, 0.35)
    return obj


def leaf_mesh(name, fronds, greens):
    vertices, faces, pigments = [], [], []
    for origin, heading, length, rise in fronds:
        forward = Vector((math.cos(heading), math.sin(heading), 0.0))
        lateral = Vector((-forward.y, forward.x, 0.0))
        for pair in range(1, 7):
            t = pair / 7
            start = Vector(origin) + forward * (length * t) + Vector((0, 0, rise * math.sin(t * 2.1)))
            width = length * (0.25 - 0.15 * t)
            for sign in (-1, 1):
                center = start + lateral * (width * sign * 0.48) + forward * (width * 0.20)
                tip = start + lateral * (width * sign) + forward * (width * 0.72) + Vector((0, 0, -width * 0.14))
                index = len(vertices)
                vertices.extend((start, center - forward * (width * 0.25),
                                 center + Vector((0, 0, width * 0.12)), tip, center + forward * (width * 0.25)))
                faces.extend(((index, index + 1, index + 2), (index + 1, index + 3, index + 2),
                              (index + 3, index + 4, index + 2), (index + 4, index, index + 2)))
                pigments.extend((0, 1, 1, 0) if sign == 1 else (1, 0, 0, 1))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    for green in greens:
        mesh.materials.append(green)
    for face, pigment in zip(mesh.polygons, pigments):
        face.material_index = pigment
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)


def fern(origin, scale, greens):
    fronds = [(origin, ray * math.tau / 6 + RNG.uniform(-0.2, 0.2),
               RNG.uniform(0.24, 0.45) * scale, RNG.uniform(0.16, 0.29) * scale) for ray in range(6)]
    leaf_mesh("Ferns", fronds, greens)
    for root, heading, length, rise in fronds:
        bend = Vector((math.cos(heading) * length, math.sin(heading) * length, 0))
        middle = Vector(root) + bend * 0.55 + Vector((0, 0, rise * 0.91))
        tip = Vector(root) + bend + Vector((0, 0, rise * 0.86))
        rod("Fern stem", root, middle, 0.005 * scale, 0.003 * scale, greens[0], sides=4)
        rod("Fern tip", middle, tip, 0.003 * scale, 0.001 * scale, greens[0], sides=4)


def lantern():
    bronze = material("Weathered bronze", (0.12, 0.073, 0.033), metallic=0.48)
    black = material("Dark iron", (0.045, 0.053, 0.045), metallic=0.61)
    glass = material("Amber lantern glass", (0.91, 0.43, 0.10), emission=2.2)
    box("Wall plate", (0, -0.025, 0), (0.095, 0.055, 0.22), black, 0.012)
    rod("Upper bracket", (0, -0.05, 0.055), (0, -0.255, 0.055), 0.019, 0.012, bronze)
    rod("Bracket brace", (0, -0.04, -0.071), (0, -0.18, 0.055), 0.012, 0.008, bronze)
    rod("Top hanger", (0, -0.255, 0.06), (0, -0.255, 0.0), 0.012, 0.009, black)
    rod("Roof", (0, -0.255, -0.034), (0, -0.255, 0.008), 0.108, 0.023, black, sides=4).rotation_euler.z = math.pi / 4
    box("Lamp window", (0, -0.255, -0.116), (0.107, 0.106, 0.15), glass, 0.008)
    for x in (-0.059, 0.059):
        for y in (-0.314, -0.196):
            box("Frame stile", (x, y, -0.114), (0.012, 0.012, 0.163), bronze, 0.002)
    for z in (-0.195, -0.036):
        box("Iron rim", (0, -0.255, z), (0.159, 0.158, 0.024), black, 0.008)
    rod("Finial", (0, -0.255, -0.235), (0, -0.255, -0.207), 0.006, 0.026, bronze)


def garden_materials():
    return (material("Slate", (0.105, 0.13, 0.125)), material("Lichen stone", (0.17, 0.18, 0.142)),
            material("Wet moss", (0.19, 0.29, 0.089)), material("Dark loam", (0.092, 0.060, 0.038)),
            (material("Fern shade", (0.056, 0.15, 0.079)), material("Fern light", (0.15, 0.29, 0.12))))


def planter():
    slate, lichen, moss, soil, greens = garden_materials()
    box("Loam fill", (0, 0, 0.15), (1.28, 0.46, 0.27), soil, 0.08)
    for row in range(2):
        for side in (-1, 1):
            for piece in range(6):
                x = (piece - 2.5) * 0.234 + row * 0.026 + RNG.uniform(-0.026, 0.026)
                y = side * (0.28 - 0.018 * row)
                obj = box("Dry-stone course", (x, y, 0.085 + row * 0.145),
                          (0.24, 0.19, 0.15), RNG.choice((slate, lichen)), 0.036)
                obj.rotation_euler.z = RNG.uniform(-0.12, 0.12)
            x = side * 0.65
            for y in (-0.108, 0.108):
                box("End masonry", (x, y, 0.085 + row * 0.145), (0.21, 0.23, 0.15), slate, 0.039)
    for index in range(13):
        stone((RNG.uniform(-0.65, 0.65), RNG.choice((-0.3, 0.3)), 0.29),
              (RNG.uniform(0.05, 0.13), 0.06, 0.018), moss)
    for x, y, scale in ((-0.47, 0.06, 0.8), (0, -0.10, 0.58), (0.43, 0.04, 0.9)):
        fern((x, y, 0.28), scale, greens)


def wooded_bank():
    slate, lichen, moss, soil, greens = garden_materials()
    timber = material("Sculpted root bark", (0.145, 0.096, 0.055))
    stone((0.06, 0.21, 0.13), (1.55, 0.61, 0.33), soil)
    for x, y, height, width in [(-1.12, 0.08, 0.57, 0.43), (-0.6, 0.32, 0.63, 0.51),
                                 (0.05, -0.05, 0.47, 0.39), (0.64, 0.19, 0.34, 0.49), (1.12, 0.02, 0.22, 0.29)]:
        stone((x, y, height * 0.38), (width, 0.35, height * 0.65), RNG.choice((slate, lichen)))
        stone((x + 0.032, y, height * 0.96), (width * 0.40, 0.16, 0.032), moss)
    anchor = Vector((-0.56, 0.42, 0.98))
    rod("Broken trunk", anchor, (-0.75, 0.49, 0.42), 0.17, 0.25, timber)
    stone(anchor, (0.145, 0.13, 0.026), soil)
    for middle, tip in [((-0.79, -0.1, 0.5), (-1.49, -0.33, 0.04)),
                        ((-0.31, 0.01, 0.53), (0.56, -0.40, 0.10)),
                        ((0.04, 0.42, 0.52), (1.28, 0.34, 0.15))]:
        rod("Root shoulder", (-0.71, 0.46, 0.57), middle, 0.15, 0.087, timber)
        rod("Root taper", middle, tip, 0.095, 0.007, timber)
    for x, y, z, scale in ((-1.22, 0.13, 0.48, 0.85), (-0.67, -0.15, 0.3, 1.1),
                           (0.17, 0.22, 0.36, 1.2), (0.73, -0.18, 0.18, 0.85), (1.24, 0.07, 0.17, 1.0)):
        fern((x, y, z), scale, greens)


def build(name, builder, seed):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    RNG.seed(seed)
    builder()
    bpy.ops.wm.save_as_mainfile(filepath=str(EDITABLE / f"{name}.blend"), compress=True)
    # Merge render meshes for import while preserving individually editable parts in the Blend file.
    parts = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    for obj in parts:
        bpy.context.view_layer.objects.active = obj
        for modifier in list(obj.modifiers):
            bpy.ops.object.modifier_apply(modifier=modifier.name)
        obj.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = name
    bpy.context.scene.cursor.location = (0, 0, 0)
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    obj.data.calc_loop_triangles()
    assert 0 < len(obj.data.loop_triangles) < 10000, name
    path = RUNTIME / f"{name}.glb"
    result = bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB", export_yup=True)
    assert result == {"FINISHED"} and path.stat().st_size > 0, name
    print(f"VILLAGE_PROP_OK {name} {len(obj.data.loop_triangles)} triangles {path.stat().st_size} bytes")


if __name__ == "__main__":
    EDITABLE.mkdir(parents=True, exist_ok=True)
    RUNTIME.mkdir(parents=True, exist_ok=True)
    for spec in (("village_lantern", lantern, 18), ("mossy_planter", planter, 31), ("wooded_bank", wooded_bank, 73)):
        build(*spec)
