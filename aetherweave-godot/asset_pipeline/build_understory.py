"""Export the seed-71 Stillwater bank understory with Blender's glTF exporter."""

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


ROOT = Path(__file__).resolve().parent.parent
UP = Vector((0, 0, 1))
SEED = 714171


class Plant:
    def __init__(self, name):
        self.name = name
        self.vertices, self.faces = [], []

    def blade(self, root, reach, across, width, arch, sections=4):
        start = len(self.vertices)
        self.vertices.append(root)
        for index in range(1, sections):
            t = index / sections
            center = root + reach * t + UP * (math.sin(math.pi * t) * arch)
            breadth = math.sin(math.pi * t) ** 0.85 * width
            self.vertices.extend((center - across * breadth - UP * breadth * 0.22,
                                  center, center + across * breadth - UP * breadth * 0.26))
        end = len(self.vertices)
        self.vertices.append(root + reach)
        self.faces.extend(((start, start + 1, start + 2), (start, start + 2, start + 3)))
        for row in range(sections - 2):
            a = start + 1 + 3 * row
            self.faces.extend(((a, a + 3, a + 4, a + 1), (a + 1, a + 4, a + 5, a + 2)))
        self.faces.extend(((end - 3, end, end - 2), (end - 2, end, end - 1)))

    def link(self):
        mesh = bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.vertices, [], self.faces)
        if mesh.validate():
            raise ValueError(f"{self.name} needed topology repair")
        mesh.update()
        for face in mesh.polygons:
            face.use_smooth = True
        obj = bpy.data.objects.new(self.name, mesh)
        bpy.context.collection.objects.link(obj)
        obj.select_set(True)
        return obj


def fern(rng):
    plant = Plant("BankFern")
    for frond in range(7):
        angle = frond * 2.399 + rng.uniform(-0.26, 0.26)
        forward = Vector((math.cos(angle), math.sin(angle), 0))
        side = UP.cross(forward)
        length, rise = rng.uniform(0.39, 0.64), rng.uniform(0.23, 0.46)
        root = forward * rng.uniform(0.004, 0.04)
        tip = forward * length + UP * rise * 0.62
        plant.blade(root, tip, side, 0.007, rise * 0.54, 8)
        for index in range(2, 10):
            t = index / 10
            center = root + tip * t + UP * (math.sin(math.pi * t) * rise * 0.54)
            size = math.sin(math.pi * t ** 0.82) * length * rng.uniform(0.20, 0.32)
            for hand in (-1, 1):
                leaf = side * (size * hand) + forward * size * (0.25 + 0.40 * t) - UP * size * 0.17
                plant.blade(center, leaf, forward, size * 0.20, size * 0.18, 3)
    return plant


def bankleaf(rng):
    plant = Plant("Bankleaf")
    for index in range(11):
        angle = index * 2.399 + rng.uniform(-0.27, 0.27)
        forward = Vector((math.cos(angle), math.sin(angle), 0))
        side = UP.cross(forward)
        tall = index >= 6
        stem = forward * rng.uniform(0.10, 0.24) + UP * rng.uniform(0.14, 0.28)
        if tall:
            stem *= 1.37
        plant.blade(Vector((0, 0, 0.006)), stem, side, 0.007, 0.012, 3)
        leaf = forward * rng.uniform(0.17, 0.36) + UP * rng.uniform(-0.07, 0.10)
        plant.blade(stem, leaf, side, leaf.length * rng.uniform(0.24, 0.33), 0.037, 5)
    return plant


def audit(path):
    blob = path.read_bytes()
    magic, version, length, chunk, kind = struct.unpack_from("<4sIII4s", blob)
    if (magic, version, length, kind) != (b"glTF", 2, len(blob), b"JSON"):
        raise ValueError("Invalid understory GLB")
    gltf = json.loads(blob[20:20 + chunk])
    accessors = gltf["accessors"]
    species = {}
    for mesh in gltf["meshes"]:
        primitive, = mesh["primitives"]
        positions = accessors[primitive["attributes"]["POSITION"]]
        triangles = accessors[primitive["indices"]]["count"] // 3
        if (not 0 < triangles <= 1400 or "NORMAL" not in primitive["attributes"]
                or abs(positions["min"][1]) > 0.01 or not 0.2 < positions["max"][1] < 0.75):
            raise ValueError(f"Unusable normals, scale, pivot or triangle count for {mesh['name']}")
        species[mesh["name"]] = {"triangles": triangles, "bounds_metres": [positions["min"], positions["max"]]}
    if set(species) != {"BankFern", "Bankleaf"}:
        raise ValueError("Missing understory mesh")
    return {"file": path.name, "seed": SEED, "blender": bpy.app.version_string, "species": species,
            "sha256": hashlib.sha256(blob).hexdigest(), "provenance": "Aetherweave original"}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "assets/generated/living_ink")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = "METRIC"
    rng = random.Random(SEED)
    fern(rng).link()
    bpy.context.view_layer.objects.active = bankleaf(rng).link()
    args.output.mkdir(parents=True, exist_ok=True)
    path = args.output / "bank_understory.glb"
    bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB", use_selection=True,
                             export_yup=True, export_materials="NONE", export_animations=False)
    record = audit(path)
    (args.output / "understory_manifest.json").write_text(json.dumps(record, indent=2) + "\n", encoding="utf-8")
    print("UNDERSTORY_READY", json.dumps(record))


if __name__ == "__main__":
    main()
