# Stillwater · Living Painted World evidence

The reference is `1000215190.mp4`, supplied with the brief. Five frames from its 21-second woodland and meadow sequence informed the continuous green ground, sweeping light and shade, layered organic crowns and cool blue distance. The reel captions were treated as reference content. The baseline is a fresh render of this workspace's pre-change Stillwater source, with a separate Windows and Web export preserved under `builds/goal-01b-painted-baseline`.

## Fixed-camera review

The source PNGs use seed 71, a 57° lens and a 1280 × 720 framebuffer on Godot 4.6.3 Compatibility with the GeForce GTX 1650. The main comparison matches Living Ink at 70%. The coordinates and preset settings are in [the baseline rig record](baseline/capture-settings.json). The before and after magic plates share the P1 environment, with a single camera relative to the normal player spawn. The capture called the actual field cast and release, then stepped each effect to its comparison age.

| Stage | Compared views | Observations |
|---|---|---|
| P0 meadow | [Trail](trail-comparison.jpg) · [No cover](ground-cover-comparison.jpg) | Grass continues through sparse patches and beyond geometry range. The cover-off view retains broad greens, moss shifts and native cast shadows. |
| P0 crowns and light | [Trail](trail-comparison.jpg) · [Pond](pond-comparison.jpg) | The second crown pass added leaf silhouettes over smaller inner volumes after the first render read as smooth lobes. The side light gives the canopy teal interiors and the trail cool cast shadows. |
| P1 land and water | [Pond](pond-comparison.jpg) · [Cottage](cottage-comparison.jpg) | Broken ripples and shallows replace the prominent swirl pattern. Dirt and embedded stone mark the road, terrain outlines recede, and several ridges separate the distant keep from the sky. |
| P2 spell stages | [Formation, active ring and release](magic-comparison.jpg) | Formation keeps a precise staff seal. The active effect reads as circulating fire, with short perimeter marks below the flames. The release image shows fading elemental energy and the residual trace. |

The existing palette resolver drives local colour drain, regional swatches, temperature, lighting and distortion. Daylight and weather can supply partial palette profiles. The current scene is Stillwater in clear daylight. Full day/night schedules, weather simulation and campaign regions remain campaign work. Pure Ink, Living Ink and Full Colour are available from **P**.

## Windows export

The packaged route ran on NVIDIA GeForce GTX 1650 at 1280 × 720. The capture-free timing pass restarted the game after its capture pass and exercised the prepared ring, movement, and additional compiled casts.

| Build | Median | P95 | P99 | Draw calls, last frame |
|---|---:|---:|---:|---:|
| Baseline | 16.74 ms | 19.98 ms | 22.21 ms | 711 |
| Living Painted World | 16.71 ms | 19.20 ms | 25.72 ms | 690 |

The candidate's first native capture run had a 4.03 s p99 and 120 samples. A separate repeat with framebuffer capture had a 24.28 ms p99 over 501 samples. The capture-free route above had 535 samples. The cause of the first run's long frames remains open. [Baseline timing](baseline/windows/native-timing.json) · [Candidate timing](windows/native-timing.json) · [First capture log](windows/capture.log) · [Repeat capture log](windows-repeat/capture.log)

## Web export

Chrome 158 reported 1280 × 720 WebGL 2 through ANGLE on AMD Radeon Vega 8. The comparison uses separate Chromium profiles and the same served idle and moving two-cast study. Warm results are from a reload within each profile.

| Route | Baseline callbacks/s | Candidate callbacks/s | Baseline / candidate p95 | Baseline / candidate draw calls |
|---|---:|---:|---:|---:|
| Cold idle | 27.46 | 20.87 | 50.1 / 67.7 ms | 1005 / 978 |
| Cold moving | 22.21 | 23.19 | 66.3 / 66.7 ms | 947 / 780 |
| Warm idle | 28.94 | 30.36 | 50.1 / 50.1 ms | 1005 / 978 |
| Warm moving | 28.88 | 34.18 | 50.1 / 50.0 ms | 955 / 952 |

The cold idle slowdown and roughly 50 ms warm p95 leave browser frame pacing open. These are individual passes. [Baseline cold](baseline/chrome-study/web-study.json) · [Baseline warm](baseline/chrome-study/web-study-warm.json) · [Candidate cold](chrome-study/web-study.json) · [Candidate warm](chrome-study/web-study-warm.json)

Chrome passed pointer capture, escape and recapture, movement, sustained cast and release, in-game authoring and cast, reload persistence and palette inspection. The colour drain and its recovery were inspected in the actual screenshots. The separate assisted combat route walked about 3.9 m forward, dodged laterally, defeated Duskfang and retried with health, reserve and encounter restored. Both browser checks recorded zero console errors. [Controls report](chrome-controls/web-check.json) · [Active spell screenshot](chrome-controls/web-crown.png) · [Drain and recovery](chrome-controls/web-palette-drained.png) · [Restored palette](chrome-controls/web-palette-restored.png) · [Encounter report](chrome-encounter/web-encounter.json)

## Vegetation allocation

| Build | Ground cover instances / batches | Canopy instances / batches |
|---|---:|---:|
| Baseline | 3,974 / 123 | 18,330 / 28 |
| Living Painted World | 16,496 / 178 | 6,248 / 28 |

Grass uses five-metre chunks with curved near geometry, simpler distant blades at 14 metres and culling from 28 metres. The density budget applies within each ground cover batch. Foliage volumes cover the crown interior and support the fine leaves up close. The simplified crown geometry extends into the middle distance. [Baseline counts](baseline/vegetation.log) · [Candidate counters](windows/native-benchmark.json)

## Verification

- [Source regression suites](source-tests.txt) cover the compiler, actors, field, Grimoire authoring and persistence, the integrated encounter and palette settings.
- [Archive manifest](archives.json) records SHA-256 digests and verified entries. All archived files matched the tested exports byte for byte. The Windows and Web resources share PCK SHA-256 `7B94958BC0E4E00462F24264D0329A8A93031140E7CD856A7C6FF81ECE139F85`.
- The Windows route records presented-loop intervals after warm-up. Its capture pass confirms the actual framebuffer. Its repeated timing pass omits PNG readback. Godot's draw count represents the last sampled frame.
- The Web study measures browser animation-frame intervals and records GPU and drawing-buffer size. Its WebGL count is the median per animation-frame interval with draw activity, including engine render passes. Native and Web draw counts use different collection methods.
- Vegetation totals count instances allocated across near and far batches, with a separate density-enabled count. Frustum and distance culling determine which instances can render on a given frame. The counters exclude the authored woodland silhouette backdrop, shoreline reeds and ground litter.
