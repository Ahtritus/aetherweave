# Stillwater bank vegetation

The existing seed-71 Living Ink study now has alternate crowns for the two landmark bank oaks and original Blender fern and broadleaf meshes. Use **F7** to switch between the bank pass and the previous atmosphere study from the same position. F2 through F5 still control atmosphere. The normal Stillwater launcher keeps its original vegetation.

[Windows archive](../../../builds/living-ink-bank/Living-Ink-Bank-Windows.zip) · [Web archive](../../../builds/living-ink-bank/Living-Ink-Bank-Web.zip)

The two oaks retain their branch placement, near-leaf tier and gameplay collision. Each revised canopy clump uses overlapping, asymmetrical volumes and folded leaf silhouettes. The leaves catch small gusts at the tips. The understory is grouped in pockets by the pond, boulders and fence. The placement rule leaves the paved trail and pond footprint clear. Its material uses the vegetation pigment channel and reads the same local moisture and scorch data as the rest of the clearing.

## Fixed-camera check

[Before and after comparison](bank-vegetation-comparison.jpg) · [Opening](opening-after.png) · [Pond bank](pond-bank-after.png) · [Trail verge](verge-after.png)

The before and after plates share atmosphere, camera, lighting and a paused seed-71 scene at 1280 × 720. The opening looks across the path and pond. The low verge view checks whether the new plants read at walking height without intruding onto the slabs. The close pond view exposes the remaining solid canopy forms, especially underneath the boughs.

Six candidate beds yield 43 additional configured plant instances in nine distance-culled batches. The existing 6,248 configured canopy instances remain in place. These figures describe allocations before camera and distance culling. The two offline species have 1,092 and 264 triangles per prototype. A repeat run in Blender 5.3.0 produced the same GLB hash. [GLB audit](../../../assets/generated/living_ink/understory_manifest.json)

| Fixed camera | Draw calls before → after | Primitives before → after |
| --- | ---: | ---: |
| Opening | 533 → 541 | 949,612 → 996,616 |
| Pond bank | 317 → 326 | 627,864 → 675,960 |
| Trail verge | 369 → 378 | 839,871 → 887,967 |

The native counters include the whole frame. The added cost includes denser oak geometry and the newly visible plant batches. [Capture log](plates.log)

All six source suites passed, covering the compiler, actors, spell field, Grimoire, integrated Stillwater encounter and palette controls. The two exported resource packs share SHA-256 `5E7022369C247075024E781A22B622023F138A7066EEBF31617B453075C88E18`. [Source test log](source-tests.txt)

**Web.** Chrome 158 played the served export. The atmosphere controls and F7 worked, movement and the normal casting benchmark completed, and the console reported zero errors. F7 changed the configured vegetation counts while preserving the player's health and spell reserve. The 1280 × 720 browser run measured 43.5 ms median and 51.0 ms p95, compared with 41.9 ms median and 49.8 ms p95 in the earlier atmosphere-study run. Broader browser frame-pacing coverage remains open. [Browser results](chrome/web-atmosphere.json) · [Earlier browser sample](../living-ink-atmosphere/chrome/web-atmosphere.json)

**Windows.** Sequential runs at 1280 × 720 on the GTX 1650 reported 16.63 ms median and 17.60 ms p95 for the atmosphere checkpoint, and 16.66 ms median and 17.64 ms p95 for the bank study. The previous bank sample reached 25.64 ms p95 while browser verification was still active. Both builds completed the same scripted movement and casting route. [Atmosphere checkpoint timing](native-living-ink-atmosphere/native-benchmark.json) · [Bank study timing](native-living-ink-bank/native-benchmark.json)

## Reproduce

```powershell
$godot = Resolve-Path '.tools/engine/Godot_v4.6.3-stable_win64_console.exe'
& $godot --path . --headless --editor --import
& $godot --path . --resolution 1280x720 --script res://experiments/living_ink/capture.gd -- ./docs/evidence/living-ink-bank --vegetation
python tools/compare-plates.py --living-ink-bank
```

The study export is built from `.tools/living-ink-bank-export`, an isolated copy of the motion checkpoint with the current scenery, generated assets and alternate crown. Its main scene points at the study. [Offline asset pipeline](../../ASSET-PIPELINE.md) · [Previous atmosphere study](../living-ink-atmosphere/README.md)
