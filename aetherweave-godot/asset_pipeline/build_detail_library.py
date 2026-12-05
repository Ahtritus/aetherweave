"""Restyle artist-authored Quaternius and Poly Haven models for Stillwater."""

import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath
import struct
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "asset_pipeline"))
from build_nature_library import ARCHIVE_SHA, PUBLISHER

ORIGINALS = ROOT / "asset_pipeline/third_party"
WOODLAND = ORIGINALS / "quaternius_woodland_detail"
FAMILIES = {
    "vegetation/trees/woodland_detail": (
        (WOODLAND / "TwistedTree_1.gltf", "OldOak", 6.0, 10000, True),
        (WOODLAND / "CommonTree_1.gltf", "WoodlandOak", 6.0, 6600, True),
        (WOODLAND / "CommonTree_3.gltf", "WoodlandYoungOak", 6.0, 3800, True),
        (WOODLAND / "Bush_Common.gltf", "WoodlandBrush", 0.65, 1000, True),
    ),
    "geology/rocks/weathered_boulder": (
        (ORIGINALS / "polyhaven/boulder_01/boulder_01_1k.gltf", "WeatheredBoulder", 1.8, 5700, False),
    ),
    "geology/rocks/stratified_boulder": (
        (ORIGINALS / "polyhaven/namaqualand_boulder_02/namaqualand_boulder_02_1k.gltf", "StratifiedBoulder", 1.8, 5700, False),
    ),
    "geology/cliffs/mountain_face": (
        (ORIGINALS / "polyhaven/mountainside/mountainside_1k.gltf", "MountainFace", 12.0, 10500, True),
    ),
}


def sha(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def extract_quaternius(path):
    if sha(path) != ARCHIVE_SHA:
        raise ValueError("The archive hash differs from the approved Standard pack")
    WOODLAND.mkdir(parents=True, exist_ok=True)
    with ZipFile(path) as pack:
        wanted = {"License_Standard.txt"}
        for source, *_ in FAMILIES["vegetation/trees/woodland_detail"]:
            member = f"glTF/{source.name}"
            wanted.add(member)
            doc = json.loads(pack.read(member))
            for dependency in doc.get("buffers", []) + doc.get("images", []):
                leaf = PurePosixPath(dependency["uri"])
                if leaf.name != str(leaf):
                    raise ValueError("Unexpected dependency path in the glTF")
                wanted.add(f"glTF/{leaf.name}")
        for member in sorted(wanted):
            (WOODLAND / PurePosixPath(member).name).write_bytes(pack.read(member))


def process(source, name, target, limit, by_height):
    bpy.ops.object.select_all(action="DESELECT")
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(source), merge_vertices=True)
    model, = [obj for obj in set(bpy.data.objects) - before if obj.type == "MESH"]
    model.select_set(True)
    bpy.context.view_layer.objects.active = model
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    model.name = model.data.name = name
    low = Vector(tuple(min(v.co[i] for v in model.data.vertices) for i in range(3)))
    high = Vector(tuple(max(v.co[i] for v in model.data.vertices) for i in range(3)))
    extent = high - low
    scale = target / (extent.z if by_height else max(extent.x, extent.y))
    center = Vector(((low.x + high.x) * 0.5, (low.y + high.y) * 0.5, low.z))
    for vertex in model.data.vertices:
        vertex.co = (vertex.co - center) * scale
    model.data.calc_loop_triangles()
    triangles = len(model.data.loop_triangles)
    if triangles > limit:
        # Weld split scan normals/UV vertices so decimation reaches the target.
        import bmesh
        points = bmesh.new()
        points.from_mesh(model.data)
        bmesh.ops.remove_doubles(points, verts=list(points.verts), dist=0.00001)
        points.to_mesh(model.data)
        points.free()
        modifier = model.modifiers.new("Runtime silhouette budget", "DECIMATE")
        modifier.ratio = 0.84 * limit / triangles
        bpy.ops.object.modifier_apply(modifier=modifier.name)
    for material in model.data.materials:
        if material is None or material.node_tree is None:
            continue
        for node in material.node_tree.nodes:
            if node.type != "BSDF_PRINCIPLED":
                continue
            for socket_name in ("Metallic", "Roughness"):
                for link in list(node.inputs[socket_name].links):
                    material.node_tree.links.remove(link)
            node.inputs["Metallic"].default_value = 0.0
            node.inputs["Roughness"].default_value = 0.93


def audit(file, members):
    blob = file.read_bytes()
    size = struct.unpack_from("<I", blob, 12)[0]
    doc = json.loads(blob[20:20 + size])
    limits = {name: limit for _, name, _, limit, _ in members}
    records = {}
    for mesh in doc["meshes"]:
        name = mesh["name"]
        total = sum(doc["accessors"][row["indices"]]["count"] // 3 for row in mesh["primitives"])
        if total <= 0 or total > limits[name]:
            raise ValueError(f"{name} budget failed at {total} triangles")
        records[name] = {"triangles": total, "surfaces": len(mesh["primitives"])}
    if set(records) != set(limits):
        raise ValueError(f"Missing named meshes in {file}")
    binary_start = 28 + size
    for image in doc.get("images", []):
        view = doc["bufferViews"][image["bufferView"]]
        start = binary_start + view.get("byteOffset", 0)
        signature = b"\x89PNG\r\n\x1a\n" if image["mimeType"] == "image/png" else b"\xff\xd8\xff"
        if not blob[start:].startswith(signature):
            raise ValueError(f"MIME and image bytes differ in {file}: {image['name']}")
    return records, len(doc.get("images", []))


def shrink_images():
    with TemporaryDirectory() as scratch:
        for index, img in enumerate(bpy.data.images):
            width, height = img.size
            edge = max(width, height)
            if edge <= 512:
                continue
            img.scale(max(1, round(width * 512 / edge)), max(1, round(height * 512 / edge)))
            output = Path(scratch) / f"{index}.png"
            img.file_format = "PNG"
            img.filepath_raw = str(output)
            img.save()
            png = output.read_bytes()
            img.pack(data=png, data_len=len(png))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archive", type=Path)
    parser.add_argument("--output", type=Path, default=ROOT / "assets/library")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    if args.archive:
        extract_quaternius(args.archive)
    for relative, members in FAMILIES.items():
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.context.scene.unit_settings.system = "METRIC"
        for member in members:
            process(*member)
        shrink_images()
        file = (args.output / relative).with_suffix(".glb")
        file.parent.mkdir(parents=True, exist_ok=True)
        bpy.ops.export_scene.gltf(filepath=str(file), export_format="GLB", export_yup=True,
                                  export_apply=True, export_animations=False)
        meshes, textures = audit(file, members)
        wooded = relative.startswith("vegetation/")
        source_url = PUBLISHER if wooded else f"https://polyhaven.com/a/{members[0][0].parent.name}"
        inputs = {}
        for input_file, *_ in members:
            doc = json.loads(input_file.read_text(encoding="utf-8-sig"))
            input_paths = [input_file] + [input_file.parent / x["uri"] for x in doc["buffers"] + doc.get("images", [])]
            for path in input_paths:
                inputs[path.relative_to(ROOT).as_posix()] = sha(path)
        record = {"file": file.name, "source": source_url, "license": "CC0-1.0", "blender": bpy.app.version_string,
                  "sha256": sha(file), "meshes": meshes, "textures": textures, "texture_edge_limit": 512,
                  "archive_sha256": ARCHIVE_SHA if wooded else None, "inputs": inputs}
        file.with_suffix(".json").write_text(json.dumps(record, indent=2) + "\n", encoding="utf-8")
        print("DETAIL_LIBRARY_READY", json.dumps(record), flush=True)


if __name__ == "__main__":
    main()
