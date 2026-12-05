"""Author and audit Stillwater's reusable marsh reed and sedge meshes in Blender."""

import argparse
import hashlib
import json
import math
import random
import struct
import sys
from pathlib import Path

import bpy
from mathutils import Vector
from mathutils.geometry import interpolate_bezier


ROOT = Path(__file__).resolve().parent.parent
SEED = 718171
UP = Vector((0, 0, 1))


def append_stem(vertices, faces, points, thickness):
    """Use Blender's evaluated curve bevel for the reed's tapered stalk."""
    curve = bpy.data.curves.new("ReedStalk", "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = thickness
    curve.bevel_resolution = 0
    spline = curve.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for index, (control, position) in enumerate(zip(spline.points, points)):
        control.co = (*position, 1.0)
        control.radius = 1.0 - index / (len(points) - 1) * 0.79
    obj = bpy.data.objects.new("ReedStalk", curve)
    bpy.context.collection.objects.link(obj)
    evaluated = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    mesh = evaluated.to_mesh()
    offset = len(vertices)
    vertices.extend(Vector((v.co.x, v.co.y, max(0.0, v.co.z))) for v in mesh.vertices)
    faces.extend(tuple(offset + index for index in polygon.vertices) for polygon in mesh.polygons)
    evaluated.to_mesh_clear()
    bpy.data.objects.remove(obj, do_unlink=True)
    bpy.data.curves.remove(curve)


def append_blade(vertices, faces, root, forward, height, reach, width):
    """Form a folded blade around a cubic stem curve."""
    across = UP.cross(forward)
    spine = interpolate_bezier(root, root + UP * height * 0.58,
                              root + forward * reach * 0.47 + UP * height * 1.22,
                              root + forward * reach + UP * height, 5)
    first = len(vertices)
    vertices.append(spine[0])
    for index, point in enumerate(spine[1:-1], 1):
        breadth = width * math.sin(math.pi * index / (len(spine) - 1)) ** 0.63
        vertices.extend((point - across * breadth, point + forward * breadth * 0.38, point + across * breadth))
    tip = len(vertices)
    vertices.append(spine[-1])
    faces.extend(((first, first + 1, first + 2), (first, first + 2, first + 3)))
    for left in range(first + 1, tip - 3, 3):
        faces.extend(((left, left + 3, left + 4, left + 1), (left + 1, left + 4, left + 5, left + 2)))
    faces.extend(((tip - 3, tip, tip - 2), (tip - 2, tip, tip - 1)))


def plant(name, height, blade_count, stalk_count, rng):
    vertices, faces = [], []
    for index in range(blade_count):
        azimuth = index * 2.39996 + rng.uniform(-0.32, 0.32)
        forward = Vector((math.cos(azimuth), math.sin(azimuth), 0))
        root = forward * rng.uniform(0.004, 0.044) + UP * (0.035 if index >= blade_count - 2 else 0.0)
        append_blade(vertices, faces, root, forward, height * rng.uniform(0.44, 0.98),
                     height * rng.uniform(0.17, 0.58), rng.uniform(0.014, 0.029))
    for index in range(stalk_count):
        angle = index * 2.39996 + rng.uniform(-0.45, 0.45)
        lean = Vector((math.cos(angle), math.sin(angle), 0)) * height * rng.uniform(0.13, 0.25)
        top = height * rng.uniform(0.96, 1.11)
        points = [lean * t ** 1.55 + UP * top * t for t in (0.0, 0.34, 0.69, 1.0)]
        append_stem(vertices, faces, points, rng.uniform(0.008, 0.012))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    if mesh.validate():
        raise ValueError(f"{name} needed topology repair")
    mesh.update()
    wind = mesh.uv_layers.new(name="Wind")
    highest = max(vertex.co.z for vertex in mesh.vertices)
    for polygon in mesh.polygons:
        polygon.use_smooth = True
        for corner in polygon.loop_indices:
            vertex = mesh.vertices[mesh.loops[corner].vertex_index]
            # Blender's glTF exporter flips V. Godot's meadow shader uses 0 at the root.
            wind.data[corner].uv = (0.5 + vertex.co.x, 1.0 - vertex.co.z / highest)
    mesh.calc_loop_triangles()
    if any(triangle.area < 1e-8 for triangle in mesh.loop_triangles):
        raise ValueError(f"{name} contains a degenerate face")
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.select_set(True)
    return obj


def audit(path):
    blob = path.read_bytes()
    magic, version, length, chunk_length, kind = struct.unpack_from("<4sIII4s", blob)
    if (magic, version, length, kind) != (b"glTF", 2, len(blob), b"JSON"):
        raise ValueError("Invalid shoreline foliage GLB")
    gltf = json.loads(blob[20:20 + chunk_length])
    accessors = gltf["accessors"]
    record = {}
    for mesh in gltf["meshes"]:
        primitive, = mesh["primitives"]
        attributes = primitive["attributes"]
        triangles = accessors[primitive["indices"]]["count"] // 3
        positions = accessors[attributes["POSITION"]]
        if (not {"NORMAL", "TEXCOORD_0"} <= attributes.keys() or not 0 < triangles <= 185
                or abs(positions["min"][1]) > 0.01 or not 0.30 < positions["max"][1] < 0.90):
            raise ValueError(f"Unexpected vertex attributes, triangle count, scale or pivot for {mesh['name']}")
        record[mesh["name"]] = {"triangles": triangles, "bounds_metres": [positions["min"], positions["max"]]}
    if set(record) != {"MarshReed", "ShoreSedge"}:
        raise ValueError("Missing shoreline plant mesh")
    return {"file": path.name, "seed": SEED, "blender": bpy.app.version_string, "species": record,
            "materials": "Shared Godot meadow ink. No GLB textures or material dependencies.",
            "provenance": "Aetherweave original", "sha256": hashlib.sha256(blob).hexdigest()}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "assets/library/vegetation/reeds")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = "METRIC"
    rng = random.Random(SEED)
    plant("MarshReed", 0.73, 6, 2, rng)
    bpy.context.view_layer.objects.active = plant("ShoreSedge", 0.53, 8, 0, rng)
    args.output.mkdir(parents=True, exist_ok=True)
    path = args.output / "shoreline_reeds.glb"
    result = bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB", use_selection=True,
                                      export_yup=True, export_materials="NONE", export_animations=False)
    if result != {"FINISHED"}:
        raise RuntimeError(f"glTF export returned {result}")
    record = audit(path)
    (args.output / "manifest.json").write_text(json.dumps(record, indent=2) + "\n", encoding="utf-8")
    print("SHORELINE_REEDS_READY", json.dumps(record))


if __name__ == "__main__":
    main()
