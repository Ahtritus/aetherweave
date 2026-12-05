# Stillwater woodland detail

The normal Stillwater scene opens in Full Colour at 100%. F7 switches the tree, shrub, boulder and foothill visuals at the same placements. F2 shows daylight, F3 amber woodland and F4 twilight.

[Windows build](../../../builds/woodland-detail/Stillwater-Woodland-Detail-Windows.zip) · [Web build](../../../builds/woodland-detail/Stillwater-Woodland-Detail-Web.zip) · [Archive hashes](packages.json)

## Matched views

Each 1280 × 720 plate uses the same camera, pose, light and atmosphere for both sides. The previous crown is on the left. The foliage on the right uses cutout leaf shapes on layered surfaces, with open space between clusters, visible branches and subtle wind. Quaternius supplies three full deciduous meshes and the shrub. Six outcrops use two distinct Poly Haven scans. Three cliff placements give the foothills exposed rock faces, with the painted skyline farther back.

[Daylight](daylight-comparison.jpg) · [Close oak](oak-close-comparison.jpg) · [Medium oak](oak-medium-comparison.jpg) · [Pond bank](pond-comparison.jpg) · [Boulders](boulder-comparison.jpg) · [Foothills](foothills-comparison.jpg)

The collection uses 3,505–9,564 triangles per deciduous model, 900 per shrub, about 4,800 per boulder and 8,820 per cliff. The texture edge budget is 512 px. Native fixed-view submissions fell from 986,730 to 652,639 at the opening and from 630,930 to 351,008 at the close oak. Opening draw calls were 560 and 556. These counters include the wider scene and shadow passes. The existing MultiMesh counters report 6,280 canopy and 16,632 ground-cover allocations. The new collection adds 24 tree, seven shrub, six outcrop and three cliff placements outside those counters. Shadow casting is enabled for eight near trees. [Fixed-camera counters](plates.log) · [Asset audits](../../../assets/library/registry.json)

## Runtime verification

All six Godot suites passed. Chrome exercised input, the three atmospheres, haze, F7 and the scripted casting benchmark with no reported console errors. Windows ran both resource packs through the capture-free F9 route at 1280 × 720 on a GTX 1650. The packaged Web test used its own Chrome profile. Export archives were checked against unpacked files and share one resource pack.

| Build and route | Startup | Median | p95 | p99 |
|---|---:|---:|---:|---:|
| Previous Full Colour, Windows | 8.37 s | 16.06 ms | 33.14 ms | 45.20 ms |
| Woodland detail, Windows | 10.71 s | 17.37 ms | 29.22 ms | 35.41 ms |
| Woodland detail, Chrome | 23.81 s | 75.8 ms | 113.5 ms | 129 ms |

The Windows woodland sample reports 55.2 MB of engine static allocations and an estimated 75.5 MB of video memory. Chrome reports 86.3 MB of estimated video memory through Godot. The archives are 49.7 MB on Windows and 23.2 MB on Web. GPU timing and isolated first-cast latency were unavailable in this run. Sustained 60 FPS native and stable 30 FPS Web remain open, along with player art review. [Source suites](source-tests.txt) · [Windows baseline](native-bright-stillwater.log) · [Windows candidate](native-woodland-detail.log) · [Chrome report](chrome/web-atmosphere.json)

The 24-second recording comes from the exported game running in Chrome. It shows a walk down the trail, dodging and an assisted Firebolt victory. [Gameplay recording](gameplay/stillwater-gameplay.webm) · [Encounter report](gameplay/web-encounter.json)

## Sources

All the newly integrated third-party assets are CC0. Both linked Blend Swap vegetation models are listed as CC0 and their file downloads require sign-in. The Sketchfab staff search remains an equipment reference. [Quaternius Standard](https://quaternius.itch.io/stylized-nature-megakit) · [Poly Haven licence](https://polyhaven.com/license) · [Boulder 01](https://polyhaven.com/a/boulder_01) · [Namaqualand Boulder 02](https://polyhaven.com/a/namaqualand_boulder_02) · [Mountainside](https://polyhaven.com/a/mountainside)
