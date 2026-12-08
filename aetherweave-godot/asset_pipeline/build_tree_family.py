"""Author and export Stillwater's oak branch crowns in Blender."""

import argparse
import hashlib
import json
import math
import random
import struct
import sys
from pathlib import Path

import bpy
from mathutils import Quaternion, Vector


ROOT = Path(__file__).resolve().parent.parent
LIBRARY = ROOT / "assets/library/vegetation/trees"
SEED = 71921
SPRAYS = (
    ((-0.26, -0.19, -0.07), (0.70, 0.74, 0.71)),
    ((0.30, -0.05, 0.10), (0.65, 0.66, 0.62)),
    ((-0.14, 0.31, 0.29), (0.60, 0.58, 0.65)),
)
TIERS = {"OakCrownNear": (18, 6, 576), "OakCrownMid": (6, 3, 162)}


def make_crown(collection, name, outer_count, inner_count):
    rng = random.Random(SEED)
    middle_distance = name == "OakCrownMid"
    vertices, triangles, uvs, washes = [], [], [], []
    for origin, radii in SPRAYS:
        center = Vector(origin)
        bearing = rng.uniform(0, math.tau)
        for layer, count in enumerate((outer_count, inner_count)):
            for index in range(count):
                angle = bearing + index * 2.399 + layer * 1.13 + rng.uniform(-0.29, 0.29)
                height = 0.98 - 1.90 * (index + 0.5) / count
                spread = math.sqrt(1 - height ** 2)
                radial = Vector((math.cos(angle) * spread, math.sin(angle) * spread, height))
                normal = Vector(tuple(value / radius for value, radius in zip(radial, radii))).normalized()
                tangent = normal.cross(Vector((-math.sin(angle), math.cos(angle), 0))).normalized()
                along = Quaternion(normal, rng.uniform(0, math.tau)) @ tangent
                normal = Quaternion(along, rng.uniform(-0.46, 0.46)) @ normal
                reach = rng.uniform(0.27, 0.63) if layer else rng.uniform(0.70, 1.04)
                radial_extent = Vector(tuple(value * radius for value, radius in zip(radial, radii)))
                site = center + radial_extent * reach
                length = rng.uniform(0.31, 0.60) * (1.42 if middle_distance else 1.0)
                width = length * rng.uniform(0.34, 0.52) * (1.13 if middle_distance else 1.0)
                wash = rng.uniform(0.55, 0.74) if layer else rng.uniform(0.77, 1.0)

                # An opaque blade, with a cambered central vein and its own silhouette.
                # The broad mid-tier blade keeps the spray readable after small gaps merge.
                along *= length
                across = normal.cross(along.normalized()) * width
                rise = normal * length
                outline = [(-0.52, 0.0, -0.04, 0.0),
                           (-0.35, -0.66, -0.10, 0.18),
                           (-0.04, -1.0, -0.12, 0.48),
                           (0.34, -0.73, -0.01, 0.83),
                           (0.51, 0.0, 0.10, 1.0),
                           (0.31, 0.71, -0.02, 0.80),
                           (-0.06, 0.95, -0.12, 0.47),
                           (-0.37, 0.61, -0.10, 0.16)]
                if middle_distance:
                    outline = [outline[i] for i in (0, 1, 3, 4, 5, 7)]
                fold = len(vertices)
                vertices.append(site + along * 0.01 + rise * 0.09)
                uvs.append((3.0, 0.49))
                for travel, breadth, curve, flex in outline:
                    vertices.append(site + along * travel + across * breadth + rise * curve)
                    # Blender flips V on export; Godot receives 0 at the leaf root.
                    uvs.append((4.0 if breadth else 3.0, 1.0 - flex))
                washes.extend([(wash, wash, wash, 1.0)] * (len(outline) + 1))
                triangles.extend((fold, fold + 1 + side, fold + 1 + (side + 1) % len(outline))
                                 for side in range(len(outline)))

    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], triangles)
    if mesh.validate():
        raise ValueError(f"{name} needed topology repair")
    mesh.update()
    uv_map = mesh.uv_layers.new(name="CanopyFlex")
    colors = mesh.color_attributes.new(name="PigmentWash", type="FLOAT_COLOR", domain="POINT")
    for index, wash in enumerate(washes):
        colors.data[index].color = wash
    for face in mesh.polygons:
        if face.area < 1e-6:
            raise ValueError(f"Degenerate blade in {name}")
        face.use_smooth = True
        for corner in face.loop_indices:
            uv_map.uv[corner].vector = uvs[mesh.loops[corner].vertex_index]
    obj = bpy.data.objects.new(name, mesh)
    collection.objects.link(obj)
    obj.select_set(True)
    return obj


def audit(path):
    blob = path.read_bytes()
    magic, version, length, chunk, kind = struct.unpack_from("<4sIII4s", blob)
    if (magic, version, length, kind) != (b"glTF", 2, len(blob), b"JSON"):
        raise ValueError("Invalid oak GLB")
    gltf = json.loads(blob[20:20 + chunk])
    accessors = gltf["accessors"]
    meshes = {}
    for mesh in gltf["meshes"]:
        name = mesh["name"]
        primitive, = mesh["primitives"]
        attributes = primitive["attributes"]
        positions = accessors[attributes["POSITION"]]
        triangles = accessors[primitive["indices"]]["count"] // 3
        required = {"POSITION", "NORMAL", "TEXCOORD_0", "COLOR_0"}
        if not required.issubset(attributes) or triangles != TIERS[name][2]:
            raise ValueError(f"Unusable normals, pigment, flex coordinates or triangle count for {name}")
        if not all(-1.75 < lo < 0 < hi < 1.75 for lo, hi in zip(positions["min"], positions["max"])):
            raise ValueError(f"{name} must fit the existing centered branch placements")
        meshes[name] = {"triangles": triangles, "vertices": positions["count"],
                        "bounds_metres": [positions["min"], positions["max"]]}
    if set(meshes) != set(TIERS) or set(meshes) != {node["name"] for node in gltf["nodes"]}:
        raise ValueError("Unexpected oak scene hierarchy")
    return {"file": path.name, "seed": SEED, "blender": bpy.app.version_string, "bytes": len(blob),
            "pivot": "Branch clump center at local origin", "meshes": meshes,
            "sha256": hashlib.sha256(blob).hexdigest(), "provenance": "Aetherweave original",
            "source": "asset_pipeline/build_tree_family.py"}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=LIBRARY)
    parser.add_argument("--source", type=Path, help="Save an editable Blender scene at this path")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = "METRIC"
    collection = bpy.data.collections.new("Stillwater Oak Crowns")
    bpy.context.scene.collection.children.link(collection)
    near, middle = [make_crown(collection, name, outer, inner) for name, (outer, inner, _) in TIERS.items()]
    bpy.context.view_layer.objects.active = near
    args.output.mkdir(parents=True, exist_ok=True)
    path = args.output / "stillwater_oak.glb"
    result = bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB", use_selection=True,
                                       export_yup=True, export_materials="NONE", export_animations=False,
                                       export_all_vertex_colors=True)
    if result != {"FINISHED"}:
        raise RuntimeError(f"Oak export failed: {result}")
    record = audit(path)
    (args.output / "stillwater_oak_manifest.json").write_text(json.dumps(record, indent=2) + "\n", encoding="utf-8")
    if args.source:
        args.source.parent.mkdir(parents=True, exist_ok=True)
        middle.hide_set(True)
        bpy.context.preferences.filepaths.save_version = 0
        bpy.ops.wm.save_as_mainfile(filepath=str(args.source.resolve()), compress=True)
    print("OAK_CROWN_READY", json.dumps(record))


if __name__ == "__main__":
    main()
