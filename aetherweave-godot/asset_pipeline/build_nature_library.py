"""Normalize selected CC0 Nature MegaKit models for the Living Ink asset library."""

import argparse
import hashlib
import json
from pathlib import Path
import struct
import sys
from zipfile import ZipFile

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[1]
ARCHIVE_SHA = "298f6732b872e4cf7b30e6e7abf9641c7f6dc6b326df37ac089533ed7e3d58c9"
PUBLISHER = "https://quaternius.itch.io/stylized-nature-megakit"
ORIGINALS = ROOT / "asset_pipeline/third_party/quaternius_nature_standard"
FAMILIES = {
    "geology/rocks/river_stone.glb": (
        ("Rock_Medium_1", "RiverStoneRound", 1.8, 660),
        ("Rock_Medium_2", "RiverStoneSplit", 1.8, 660),
    ),
    "vegetation/trees/ridge_pine.glb": (
        ("Pine_1", "RidgePineNarrow", 4.6, 650),
        ("Pine_2", "RidgePineWide", 4.2, 650),
    ),
    "vegetation/grass/bank_grass.glb": (
        ("Grass_Common_Short", "BankGrassBroad", 0.25, 360),
        ("Grass_Wispy_Tall", "BankGrassFine", 0.52, 360),
    ),
}


def sha(path):
    with path.open("rb") as file:
        return hashlib.file_digest(file, "sha256").hexdigest()


def preserve_originals(archive):
    if sha(archive) != ARCHIVE_SHA:
        raise ValueError("Archive differs from the audited public Standard download")
    ORIGINALS.mkdir(parents=True, exist_ok=True)
    with ZipFile(archive) as pack:
        for family in FAMILIES.values():
            for original, *_ in family:
                member = f"FBX/{original}.fbx"
                (ORIGINALS / Path(member).name).write_bytes(pack.read(member))
        for name in pack.namelist():
            if "license" in Path(name).stem.lower() and Path(name).suffix.lower() in {".txt", ".md"}:
                (ORIGINALS / Path(name).name).write_bytes(pack.read(name))


def import_mesh(original):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=str(original), use_image_search=False)
    imported = sorted(set(bpy.data.objects) - before, key=lambda obj: obj.name)
    meshes = [obj for obj in imported if obj.type == "MESH"]
    helpers = [obj for obj in imported if obj.type != "MESH"]
    if not meshes:
        raise ValueError(f"No meshes in {original.name}")
    bpy.ops.object.select_all(action="DESELECT")
    for mesh in meshes:
        matrix = mesh.matrix_world.copy()
        mesh.parent = None
        mesh.matrix_world = matrix
        mesh.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if len(meshes) > 1:
        bpy.ops.object.join()
    model = bpy.context.object
    for obj in helpers:
        bpy.data.objects.remove(obj, do_unlink=True)
    model.data.materials.clear()
    return model


def process(original, name, target, limit, rock, wind):
    model = import_mesh(original)
    model.name = model.data.name = name
    lower = Vector(tuple(min(v.co[axis] for v in model.data.vertices) for axis in range(3)))
    upper = Vector(tuple(max(v.co[axis] for v in model.data.vertices) for axis in range(3)))
    span = upper - lower
    origin = Vector(((lower.x + upper.x) / 2, (lower.y + upper.y) / 2, lower.z))
    scale = target / (max(span.x, span.y) if rock else span.z)
    for vertex in model.data.vertices:
        vertex.co = (vertex.co - origin) * scale
    if wind:
        # The shared meadow material uses a normalized root-to-tip V coordinate.
        uv = model.data.uv_layers.new(name="Wind", do_init=False)
        for loop in model.data.loops:
            uv.data[loop.index].uv = (0.5, 1.0 - model.data.vertices[loop.vertex_index].co.z / target)
        for old in list(model.data.uv_layers):
            if old != uv:
                model.data.uv_layers.remove(old)
    if rock:
        bevel = model.modifiers.new("Weathered edges", "BEVEL")
        bevel.width, bevel.segments = 0.031, 2
        bevel.limit_method = "ANGLE"
        texture = bpy.data.textures.new(name + " erosion", type="CLOUDS")
        texture.noise_scale = 0.29
        erosion = model.modifiers.new("Fractured faces", "DISPLACE")
        erosion.texture, erosion.strength, erosion.mid_level = texture, 0.035, 0.5
    evaluated = model.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    evaluated.calc_loop_triangles()
    if len(evaluated.loop_triangles) > limit:
        lod = model.modifiers.new("Silhouette budget", "DECIMATE")
        lod.ratio = 0.93 * limit / len(evaluated.loop_triangles)


def audit(path, family):
    binary = path.read_bytes()
    magic, version, length, json_size, kind = struct.unpack_from("<4sIII4s", binary)
    if (magic, version, length, kind) != (b"glTF", 2, len(binary), b"JSON"):
        raise ValueError(f"Invalid GLB: {path}")
    gltf = json.loads(binary[20:20 + json_size])
    accessors = gltf["accessors"]
    if gltf.get("images"):
        raise ValueError(f"Texture budget exceeded by {path}")
    budgets = {name: limit for _, name, _, limit in family}
    models = {}
    for mesh in gltf["meshes"]:
        primitive, = mesh["primitives"]
        pos = accessors[primitive["attributes"]["POSITION"]]
        triangles = accessors[primitive["indices"]]["count"] // 3
        name = mesh["name"]
        if not 0 < triangles <= budgets[name] or abs(pos["min"][1]) > 0.055:
            raise ValueError(f"Bad triangle count or origin for {name}: {triangles}, {pos['min']}")
        models[name] = {"triangles": triangles, "bounds_metres": [pos["min"], pos["max"]]}
    if set(models) != set(budgets):
        raise ValueError(f"Missing family members in {path}")
    return models


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archive", type=Path)
    parser.add_argument("--output", type=Path, default=ROOT / "assets/library")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    if args.archive:
        preserve_originals(args.archive)
    for relative, family in FAMILIES.items():
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.context.scene.unit_settings.system = "METRIC"
        originals = {}
        for original, name, target, limit in family:
            source = ORIGINALS / (original + ".fbx")
            originals[source.name] = sha(source)
            process(source, name, target, limit, relative.startswith("geology/"), "/grass/" in relative)
        path = args.output / relative
        path.parent.mkdir(parents=True, exist_ok=True)
        bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB", export_apply=True,
                                  export_yup=True, export_materials="NONE", export_animations=False)
        record = {
            "file": path.name, "source": PUBLISHER, "author": "Quaternius", "license": "CC0-1.0",
            "blender": bpy.app.version_string, "archive_sha256": ARCHIVE_SHA, "originals": originals,
            "sha256": sha(path), "texture_bytes": 0, "models": audit(path, family),
        }
        path.with_suffix(".json").write_text(json.dumps(record, indent=2) + "\n", encoding="utf-8")
        print("LIVING_INK_NATURE", json.dumps(record), flush=True)


if __name__ == "__main__":
    main()
