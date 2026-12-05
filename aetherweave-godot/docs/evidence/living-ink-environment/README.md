# Stillwater Living Ink environment

The review candidate opens through the normal Stillwater scene in Living Ink at 60%. It uses layered oak crowns, original Blender reed and sedge meshes, and processed Quaternius pines, grasses and river stones. Base terrain and the pond use the existing seed and route layout. F2–F4 select daylight, woodland mist and twilight. F5 toggles haze. F7 compares the crown geometry at the same camera. F6 switches between Stillwater and Weavers' Field. [Windows](../../../builds/living-ink-environment/Stillwater-Living-Ink-Environment-Windows.zip) · [Web](../../../builds/living-ink-environment/Stillwater-Living-Ink-Environment-Web.zip) · [Asset registry](../../../assets/library/registry.json)

## Matched renders

Both sets use a 1280 × 720 frame, a 58° lens, seed 71, Living Ink at 60%, daylight and a paused opening scene. The bank checkpoint uses the latest bank vegetation. The candidate uses the shared library where integrated. Native directional shadows supply the geometry-aware cast shadows. Receiver materials and the blue-grey ambient fill keep shadowed colour. Small existing actor contact marks help nearby feet read.

- [Opening and depth](opening-comparison.jpg)
- [Close oak canopy](oak-close-comparison.jpg) · [Medium-distance canopy](oak-medium-comparison.jpg)
- [Pond bank](pond-bank-comparison.jpg) · [Roots and wet bank](shore-detail-comparison.jpg) · [East shallows](east-shelf-comparison.jpg)
- [Daylight](after/opening.png) · [Woodland Mist](after/woodland.png) · [Twilight](after/twilight.png)
- [Twelve individual asset previews](asset-library-comparison.jpg) · [Isolated humanoid comparison](../humanoid-pilot/README.md)

The canopy replaces solid lobes with overlapping folded leaves attached at the same branch sites. The 576-triangle landmark and 156-triangle mid-distance prototypes preserve dark interiors while opening gaps around the branches. The independent render review found clearer branch junctions and a more readable silhouette. Some close leaves still have broad, angular outlines. Mid-distance grove silhouettes repeat because the same branch families are reused.

The visual bank meets the ground at −0.009 m and slopes to an irregular waterline at −0.082 m. The existing flat floor and pond barrier govern movement and spell queries. Water blends a shallow silt wash and broken lapping marks into the deeper surface. An analytic reflection uses sky colour and three grove anchors with subtle distortion. Footsteps and spell impacts use the same disturbance channel. The reflected scene is approximate, especially at close range.

The opening frame changed from 541 draws and 996,616 primitives to 560 draws and 978,090 primitives. The close oak went from 188 draws and 592,296 primitives to 194 and 520,650. The pond bank went from 326 draws and 675,960 primitives to 335 and 612,703. These are rendered-frame counters that include shadows and the rest of the scene. [Bank capture log](plates-before.log) · [Candidate capture log](plates-after.log)

## Build and source verification

The Windows and Web resource packs share SHA-256 `B80AC1A02B131F3BA092027B209F544A6EA958E021EB9C1878769BD6D005C635`. Every archive member matches its unpacked file. The ZIPs are 37,282,608 bytes for Windows and 10,519,202 bytes for Web. Earlier bank ZIPs are 37,911,624 and 10,356,685 bytes respectively. Both releases use the pinned Godot 4.6.3 Compatibility renderer with single-thread Web. [Package hashes](packages.json) · [Export log](build.log)

The public acquisition script reproduced the pinned Nature MegaKit archive SHA-256. An offline Blender repeat produced byte-identical pine and grass GLBs. The stone repeat matched positions, normals and indices exactly, with a maximum UV difference of 0.00000012. The released stone GLB retains its own pinned hash. Oak and reed repeats matched their published hashes. [Blender repeat audit](blender-reproducibility.json) · [Asset pipeline](../../ASSET-PIPELINE.md)

All six suites passed. They cover the compiler, actor contracts, moisture and scorch, authored working persistence, the ordinary Stillwater encounter, and palette behaviour. The source encounter uses reticle-assisted positioning where headless pointer capture is unavailable. [Source test log](source-tests.txt)

The served export captured pointer input, walked and dodged toward the arch, used assisted aiming to defeat Duskfang and restored 42 enemy health on retry. The run reported zero console errors. The 25.2-second recording encodes 217 captured gameplay frames as 1280 × 720 VP8 and passed a full FFmpeg decode. [Gameplay recording](web-combat/stillwater-gameplay.webm) · [Encounter and retry log](web-combat/web-encounter.json)

Chrome also verified the three atmosphere presets, haze toggle and F7 comparison with stable health and reserve. The exported showcase verified jump, dodge, Fire Disc selection, all six original slots and the Water Wall cast. [Atmosphere and F7](web-atmosphere/web-atmosphere.json) · [Showcase controls](web-showcase/web-showcase.json)

The controls route checked the capture-only click, pointer release and recapture, a sustained working and release, an authored working and save reload, and palette drain and recovery. Chrome restored the working Rain needle. An F6 round trip started with the showcase Fireball loadout and returned to Stillwater at 60% Living Ink with full health and reserve. The final Godot mesh import preserved both authored oak triangle counts and the UVs used by its wind and leaf shader. [Controls and persistence](web-controls/web-check.json) · [F6 round trip](web-scene-switch/web-scene-switch.json) · [Oak import](oak-import.log)

## Performance

| Sequential 1280 × 720 run | Ready, s | Median, ms | p95, ms | p99, ms | Moving callbacks/s |
| --- | ---: | ---: | ---: | ---: | ---: |
| Windows bank | 4.82 | 33.36 | 34.96 | 39.40 | |
| Windows candidate | 4.90 | 33.36 | 35.26 | 37.86 | |
| Chrome bank cold | 14.78 | 50.30 | 83.30 | 100.30 | 16.89 |
| Chrome candidate cold | 15.99 | 66.50 | 83.70 | 101.30 | 15.87 |
| Chrome bank warm reload | 22.85 | 66.50 | 83.40 | 100.10 | 16.42 |
| Chrome candidate warm reload | 14.87 | 33.30 | 66.60 | 66.90 | 28.13 |

Windows used a GTX 1650 and measured in-game wall-clock intervals on the capture-free F9 movement and casting route from the exported executables. A separate run confirmed the 1280 × 720 framebuffer and rendered the opening and active crown. Peak working set in the timing runs was 274.79 MB for bank and 277.31 MB for candidate. Estimated video allocation was 50.35 and 50.43 MB. Whole-frame draws were 715 and 723 at route end. Candidate vegetation has 16,632 configured ground-cover instances and 6,280 canopy instances. The bank has 16,539 and 6,248. Allocations include batches outside the visible frustum. An earlier hidden-window run had a 1.42 s bank p99 that did not recur in the windowed repeat. [Windows bank](native-visible-bank/native-timing.json) · [Windows candidate](native-visible-environment/native-timing.json) · [Active crown](native-visible-environment/native-crown.png) · [Earlier bank](native-bank.json) · [Earlier candidate](native-environment.json)

Chrome used ANGLE D3D11 on Radeon Vega 8 at a verified 1280 × 720 drawing buffer, with a fresh profile and a warm reload in each run. The matched enemy-free route walked, aimed, strafed and cast Waterbolt and Firebolt. These samples used neither video recording nor GL call timing probes. The first-cast window ran from dispatch through 250 ms and included overlapping animation frames. Cold maxima in that window were 199.9 ms on bank and 133.3 ms on candidate. The median WebGL draw count while moving was 881 and 967 on the cold runs, with 953 and 970 on warm reload. These intercepted calls use a different counting scope from the native engine.

In the instrumented bank run, a 100.0 ms frame around the first Waterbolt overlapped a 50.8 ms WebGL link-status query. The next seven 50.0–50.2 ms gaps had no link queries. In the candidate trace, the first Waterbolt overlapped a 150.1 ms frame with 44.9 ms in a compile-status query and 56.2 ms in a link-status query. The next nine worst candidate frames had no intercepted long GL calls. This confirms a shader cost on first cast and leaves the other pacing gaps unresolved. The trace sample and the unrecorded native and Chrome passes varied substantially. Isolated CPU/GPU time and browser process memory were unavailable from the matched route. Sustained 60 FPS native and stable 30 FPS browser remain open. [Chrome bank cold](web-bank-timing/web-study.json) · [Bank warm](web-bank-timing/web-study-warm.json) · [Candidate cold](web-environment-timing/web-study.json) · [Candidate warm](web-environment-timing/web-study-warm.json) · [Instrumented bank trace](web-bank-trace/web-study.json) · [Instrumented candidate trace](web-environment-trace/web-study.json)

## Reproduce

```powershell
$godot = Resolve-Path '.tools/engine/Godot_v4.6.3-stable_win64_console.exe'
$evidence = 'docs/evidence/living-ink-environment'
& $godot --path . --resolution 1280x720 --script res://experiments/living_ink/capture.gd -- "$evidence/before" --environment --bank-baseline
& $godot --path . --resolution 1280x720 --script res://experiments/living_ink/capture.gd -- "$evidence/after" --environment
python tools/compare-plates.py --living-ink-environment
```

The art and performance gates remain open for player review and longer representative play. [Active checklist](../../goals/GOAL-01B.md#living-ink-environment-and-asset-library)
