"""Fetch approved CC0 source assets and verify the publisher's file checksums."""

import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

ORIGINALS = Path(__file__).resolve().parent / "third_party/polyhaven"
ASSETS = ("boulder_01", "mountainside", "namaqualand_boulder_02")


def fetch(url):
    if urlsplit(url).netloc not in {"api.polyhaven.com", "dl.polyhaven.org"}:
        raise ValueError(f"Unexpected asset host {url}")
    request = Request(url, headers={"User-Agent": "Aetherweave Asset Pipeline"})
    with urlopen(request, timeout=120) as response:
        return response.read()


def acquire(asset):
    manifest = json.loads(fetch(f"https://api.polyhaven.com/files/{asset}"))
    gltf = manifest["gltf"]["1k"]["gltf"]
    files = {f"{asset}_1k.gltf": gltf, **gltf["include"]}
    folder = ORIGINALS / asset
    for relative, source in files.items():
        local = PurePosixPath(relative)
        if len(local.parts) != 1 and (len(local.parts) != 2 or local.parts[0] != "textures"):
            raise ValueError(f"Unexpected dependency path {relative}")
        if local.is_absolute() or ".." in local.parts or "\\" in relative:
            raise ValueError(f"Invalid dependency path {relative}")
        path = folder / local
        payload = path.read_bytes() if path.is_file() else fetch(source["url"])
        # The publisher uses MD5 to catch incomplete or mismatched files.
        if hashlib.md5(payload).hexdigest() != source["md5"]:
            raise ValueError(f"Publisher checksum mismatch for {asset}/{relative}")
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(payload)
    (folder / "source-download.json").write_text(json.dumps(gltf, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("asset", choices=ASSETS)
    acquire(parser.parse_args().asset)
