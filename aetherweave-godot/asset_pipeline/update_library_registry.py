"""Refresh the shared asset registry from the audited runtime asset manifests."""

import argparse
import hashlib
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
LIBRARY = ROOT / "assets/library"
FAMILIES = (
    ("vegetation.tree.oak-crown.v1", "assets/library/vegetation/trees/stillwater_oak_manifest.json",
     "asset_pipeline/build_tree_family.py", "Aetherweave original", "Stillwater"),
    ("vegetation.tree.ridge-pine.v1", "assets/library/vegetation/trees/ridge_pine.json",
     "asset_pipeline/build_nature_library.py", "CC0-1.0", "Stillwater and Weavers' Field"),
    ("vegetation.tree.woodland-detail.v1", "assets/library/vegetation/trees/woodland_detail.json",
     "asset_pipeline/build_detail_library.py", "CC0-1.0", "Stillwater"),
    ("vegetation.grass.bank.v1", "assets/library/vegetation/grass/bank_grass.json",
     "asset_pipeline/build_nature_library.py", "CC0-1.0", "Stillwater"),
    ("vegetation.reeds.shoreline.v1", "assets/library/vegetation/reeds/manifest.json",
     "asset_pipeline/build_shoreline_plants.py", "Aetherweave original", "Stillwater"),
    ("vegetation.understory.bank.v1", "assets/generated/living_ink/understory_manifest.json",
     "asset_pipeline/build_understory.py", "Aetherweave original", "Stillwater"),
    ("geology.rock.river-stone.v1", "assets/library/geology/rocks/river_stone.json",
     "asset_pipeline/build_nature_library.py", "CC0-1.0", "Stillwater"),
    ("geology.rock.weathered-boulder.v1", "assets/library/geology/rocks/weathered_boulder.json",
     "asset_pipeline/build_detail_library.py", "CC0-1.0", "Stillwater"),
    ("geology.rock.stratified-boulder.v1", "assets/library/geology/rocks/stratified_boulder.json",
     "asset_pipeline/build_detail_library.py", "CC0-1.0", "Stillwater"),
    ("geology.cliff.mountain-face.v1", "assets/library/geology/cliffs/mountain_face.json",
     "asset_pipeline/build_detail_library.py", "CC0-1.0", "Stillwater"),
    ("geology.mountain.scenic-ridge.v1", "assets/generated/living_ink/ridge_manifest.json",
     "asset_pipeline/build_assets.py", "Aetherweave original", "Stillwater"),
    ("character.humanoid.weaver-pilot.v1", "assets/library/characters/humanoids/weaver_humanoid_pilot.json",
     "asset_pipeline/build_humanoid.py", "CC0-1.0", "Isolated review"),
    ("character.humanoid.traveller.v1", "assets/library/characters/humanoids/traveller.json",
     "asset_pipeline/build_humanoid.py", "Aetherweave original with CC0-1.0 inputs", "Stillwater and Weavers' Field review"),
    ("character.humanoid.childhood-weaver.v1", "assets/library/characters/humanoids/childhood_weaver.json",
     "asset_pipeline/build_humanoid.py", "Aetherweave original with CC0-1.0 inputs", "Village prologue"),
    ("character.humanoid.village-sister.v1", "assets/library/characters/humanoids/village_sister.json",
     "asset_pipeline/build_humanoid.py", "Aetherweave original with CC0-1.0 inputs", "Village prologue"),
    ("character.humanoid.village-aunt.v1", "assets/library/characters/humanoids/village_aunt.json",
     "asset_pipeline/build_humanoid.py", "Aetherweave original with CC0-1.0 inputs", "Village prologue"),
    ("character.humanoid.village-witch.v1", "assets/library/characters/humanoids/village_witch.json",
     "asset_pipeline/build_humanoid.py", "Aetherweave original with CC0-1.0 inputs", "Village prologue"),
    ("character.humanoid.village-hill-witch.v1", "assets/library/characters/humanoids/village_hill_witch.json",
     "asset_pipeline/build_humanoid.py", "Aetherweave original with CC0-1.0 inputs", "Village prologue"),
    ("character.humanoid.village-miller.v1", "assets/library/characters/humanoids/village_miller.json",
     "asset_pipeline/build_humanoid.py", "Aetherweave original with CC0-1.0 inputs", "Village prologue"),
)


def build():
    assets = []
    for asset_id, audit_name, builder, license_name, use in FAMILIES:
        audit = ROOT / audit_name
        if use == "Isolated review" and not audit.is_file():
            continue
        report = json.loads(audit.read_text(encoding="utf-8"))
        glb = audit.with_name(report.get("file") or report["asset"])
        actual = hashlib.sha256(glb.read_bytes()).hexdigest()
        if actual != report["sha256"].lower():
            raise ValueError(f"Stale or mismatched asset audit for {asset_id}")
        assets.append({
            "id": asset_id, "asset": glb.relative_to(ROOT).as_posix(), "audit": audit_name,
            "builder": builder, "provenance": report.get("source") or report.get("provenance", license_name),
            "license": license_name, "usage": use, "bytes": glb.stat().st_size, "sha256": actual,
        })
    return json.dumps({"version": 1, "assets": assets}, indent=2) + "\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    registry = LIBRARY / "registry.json"
    content = build()
    if args.check:
        if registry.read_text(encoding="utf-8") != content:
            raise SystemExit("Asset registry needs refreshing")
    else:
        registry.write_text(content, encoding="utf-8")
