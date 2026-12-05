"""Extract the pinned, licensed GLTF subsets used by build_humanoid.py."""

import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent / "originals/quaternius_humanoid"
BASE = "Universal Base Characters[Standard]"
OUTFITS = "Modular Character Outfits - Fantasy[Standard]"
ARCHIVES = (
    {
        "title": BASE,
        "key": "ubc",
        "sha256": "fdbf1804c90dfc1ea03e992bff7da2dfd1a79318e13270a660180f9308455f40",
        "publisher": "https://quaternius.itch.io/universal-base-characters",
        "members": {
            "Body": BASE + "/Base Characters/Godot - UE/Superhero_Male_FullBody.gltf",
            "Hair": BASE + "/Hairstyles/Rigged to Head Bone/glTF (Godot -Unreal)/Hair_SimpleParted.gltf",
        },
    },
    {
        "title": OUTFITS,
        "key": "fantasy",
        "sha256": "c3468b18871cc8c8f05ab14df7712baf22cb9f389cbd870babf130e595187f70",
        "publisher": "https://quaternius.itch.io/modular-character-outfits-fantasy",
        "members": {
            "Ranger": OUTFITS + "/Exports/glTF (Godot-Unreal)/Outfits/Male_Ranger.gltf",
        },
    },
)
ALIASES = {
    "T_Hair_1_Normal_png.png": "T_Hair_1_Normal.png",
    "T_Eye_Normal_png.png": "T_Eye_Normal.png",
}


def digest(content):
    return hashlib.sha256(content).hexdigest()


def prepare(paths):
    ROOT.mkdir(parents=True, exist_ok=True)
    registry = []
    for spec in ARCHIVES:
        archive = getattr(paths, spec["key"])
        with archive.open("rb") as handle:
            actual = hashlib.file_digest(handle, "sha256").hexdigest()
        if actual != spec["sha256"]:
            raise ValueError(f"{spec['title']}: expected pinned SHA-256 {spec['sha256']}, observed {actual}")
        record = {"title": spec["title"], "source_url": spec["publisher"],
                  "sha256": actual, "license": "CC0-1.0", "files": {}}
        with ZipFile(archive) as zipped:
            notice = f"{spec['title']}/License_Standard.txt"
            license_bytes = zipped.read(notice)
            if b"CC0 1.0" not in license_bytes:
                raise ValueError(f"{spec['title']}: expected CC0 notice")
            (ROOT / f"LICENSE_{spec['key'].upper()}.txt").write_bytes(license_bytes)
            for folder, archive_member in spec["members"].items():
                reference = PurePosixPath(archive_member)
                out = ROOT / folder
                out.mkdir(exist_ok=True)
                document = json.loads(zipped.read(archive_member))
                members = [reference.name] + [
                    row["uri"] for key in ("buffers", "images") for row in document.get(key, [])
                ]
                for name in members:
                    if PurePosixPath(name).name != name or "\\" in name:
                        raise ValueError(f"Expected a local source member, received {name}")
                    requested = str(reference.parent / name)
                    supplied = requested
                    if requested not in zipped.namelist() and folder == "Body" and name in ALIASES:
                        supplied = str(reference.parent / ALIASES[name])
                    content = zipped.read(supplied)
                    result = out / name
                    result.write_bytes(content)
                    record["files"][str(result.relative_to(ROOT).as_posix())] = {
                        "member": supplied, "sha256": digest(content),
                    }
        registry.append(record)
    (ROOT / "provenance.json").write_text(json.dumps(registry, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ubc", type=Path, required=True)
    parser.add_argument("--fantasy", type=Path, required=True)
    prepare(parser.parse_args())
