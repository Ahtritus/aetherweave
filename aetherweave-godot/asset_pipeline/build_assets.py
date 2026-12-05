"""Build and audit the first Stillwater scenic asset in Blender background mode."""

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
from mathutils.noise import fractal


ROOT = Path(__file__).resolve().parent.parent
PRESET = Path(__file__).with_name("presets") / "stillwater_ridge.json"


def build_ridge(preset):
    rng = random.Random(preset["seed"])
    origin = Vector(tuple(rng.uniform(-50, 50) for _ in range(3)))
    columns, rows = preset["grid"]
    width, depth = preset["size_metres"]
    peaks = preset["peaks"]
    vertices, faces = [], []
    for row in range(rows + 1):
        t = row / rows
        for column in range(columns + 1):
            u = column / columns
            x, y = width * (u - 0.5), depth * (t - 0.5)
            warp = fractal(origin + Vector((u * 9, t * 5, 0)), 0.9, 2.0, 3)
            z = 0.0
            for px, py, h, span in peaks:
                dx, dy = (u - px + warp * 0.019) / span, (t - py) * 2.65
                z = max(z, h * math.exp(-(dx * dx + dy * dy)))
            striae = fractal(origin + Vector((u * 39 + t * 4, t * 7, 3)), 1.15, 2.0, 3)
            edge = math.sin(math.pi * u) ** 0.45 * math.sin(math.pi * t) ** 0.85
            vertices.append((x, y, max(0, (z + warp * 5 + striae * 2.8) * edge)))
    for row in range(rows):
        for column in range(columns):
            i = row * (columns + 1) + column
            faces.append((i, i + 1, i + columns + 2, i + columns + 1))

    mesh = bpy.data.meshes.new("StillwaterRidge")
    mesh.from_pydata(vertices, [], faces)
    if mesh.validate():
        raise ValueError("Ridge mesh needed repair")
    mesh.update()
    for face in mesh.polygons:
        face.use_smooth = True
    obj = bpy.data.objects.new(mesh.name, mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    return obj


def audit_glb(path, max_triangles):
    blob = path.read_bytes()
    magic, version, total, size, kind = struct.unpack_from("<4sIII4s", blob)
    if (magic, version, total, kind) != (b"glTF", 2, len(blob), b"JSON"):
        raise ValueError("Invalid GLB header")
    gltf = json.loads(blob[20:20 + size])
    primitive, = gltf["meshes"][0]["primitives"]
    accessors = gltf["accessors"]
    positions = accessors[primitive["attributes"]["POSITION"]]
    triangles = accessors[primitive["indices"]]["count"] // 3
    if not 0 < triangles <= max_triangles or "NORMAL" not in primitive["attributes"]:
        raise ValueError("Ridge mesh did not meet its triangle or normal budget")
    if positions["min"][1] < -0.001 or positions["max"][1] < 5.0:
        raise ValueError("GLB pivot or Y-up elevation is incorrect")
    return {
        "triangles": triangles,
        "bounds_metres": [positions["min"], positions["max"]],
        "sha256": hashlib.sha256(blob).hexdigest(),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "assets/generated/living_ink")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    preset = json.loads(PRESET.read_text(encoding="utf-8"))
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = "METRIC"
    build_ridge(preset)
    args.output.mkdir(parents=True, exist_ok=True)
    path = args.output / "stillwater_ridge.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(path), export_format="GLB", use_selection=True,
        export_yup=True, export_materials="NONE", export_animations=False,
    )
    record = audit_glb(path, preset["max_triangles"])
    record.update(file=path.name, blender=bpy.app.version_string, seed=preset["seed"],
                  source="asset_pipeline/presets/stillwater_ridge.json", provenance="Aetherweave original")
    (args.output / "ridge_manifest.json").write_text(json.dumps(record, indent=2) + "\n", encoding="utf-8")
    print("ASSET_READY", json.dumps(record))


if __name__ == "__main__":
    main()
