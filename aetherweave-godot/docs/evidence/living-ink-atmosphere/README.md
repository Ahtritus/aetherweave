# Stillwater atmosphere study

The study is a separate entry point built on the playable Stillwater checkpoint. The production scene still opens the ordinary clearing. Both share the seed 71 terrain, path, cottage, pond, arch, encounter and grimoire. Two collision-free scenic ridges outside the playable clearing extend the composition.

F2 selects clear daylight, F3 woodland mist, F4 twilight and F5 toggles the distance and localized haze. P opens the existing palette controls. The study starts in Living Ink at 60%. Changes to the active palette and ordinary environmental pigments continue to use their existing material channels.

[Windows archive](../../../builds/living-ink-atmosphere/Living-Ink-Study-Windows.zip) · [Web archive](../../../builds/living-ink-atmosphere/Living-Ink-Study-Web.zip)

## Fixed-camera renders

- [Daylight, woodland and twilight comparison](atmosphere-comparison.jpg) · [Gameplay checkpoint](gameplay-checkpoint.png) · [Daylight](daylight.png) · [Woodland without atmosphere](woodland-off.png) · [Woodland with atmosphere](woodland.png) · [Twilight](twilight.png)
- [Four palette presets with the same resting and active Fire Ring tracks](palette-comparison.jpg) · [Living Ink at rest](living-ink-quiet.png) · [Living Ink with an active Fire Ring](living-ink-spell.png)

The first camera is at `(2.3, 2.12, 6.8)`, looking toward `(-6.1, 1.48, -10.0)` at 58°. The second camera pulls back to `(2.9, 3.25, 9.3)`, looking toward `(-2.85, 1.03, -1.5)` at 58° to frame the complete active scene more clearly. Both capture series pause simulation at 1280 × 720. The ring is the existing compiled sustained manifestation advanced to its active phase. Its position, shape and time are fixed across the four palette renders.

The woodland comparison shows the effect of atmosphere at fixed light and camera. Thin mist occupies the pond and valley beneath the path and arch. Moving the mountain silhouettes beyond the earlier ridge adds visible scale even in quiet, low-chroma frames. In twilight the established scene composition remains legible, but near ink shadows and highlights can still benefit from stronger grounding. Foreground tree clusters still have visible faceting. The new far ridge adds separation and does not yet deliver the detailed erosion, strata and snow distribution of the photographic reference.

## Renderer choices

The study uses Compatibility in the shipping builds. Godot's native geometry-aware directional shadows keep the arch and paths aligned with receiving geometry. Stylized cast shadows currently come through the authored lighting and pigments, supported by the existing character contact marks. A side-by-side with projected silhouette shadows, a dedicated ink shadow treatment and a Forward+ volumetric comparison remains open.

The native stills report 516 draw calls and 922,620 primitives for the woodland frame with haze off, and 519 calls and 922,626 primitives with haze on. The three extra calls correspond to six transparent mist triangles. Their fill cost depends on screen coverage. The benchmark records whole rendered frames, including shadow and gameplay work, and the counts are not an independent CPU/GPU profile. [Native capture log](study.log) · [Checkpoint camera log](baseline.log)

## Export checks

The Windows and Web packs both hash to `3F646EF914B7E0ACEC5A5A790B86CD6A849BC5B730CE92CF3F47D4C0804E6082`. Every archive entry matched its unpacked file. Chrome confirmed all four atmosphere shortcuts, player movement and a normal spell benchmark with zero errors. The Windows study ran the same scripted Stillwater movement and casting route. [Chrome result](chrome/web-atmosphere.json) · [Windows log](native/windows.log)

Both shipped runs reported 16,496 allocated, density-enabled ground-cover instances across 178 chunks and 6,248 canopies across 28 chunks. The figures describe the configured population and its density setting before frustum culling.

| 1280 × 720 Compatibility pass | Median | p95 | Last-frame draw calls |
| --- | ---: | ---: | ---: |
| [Windows Stillwater checkpoint](../character-motion/native-repeat/native-benchmark.json) | 16.63 ms | 17.68 ms | 695 |
| [Windows daylight study](native-repeat/native-benchmark.json) | 16.64 ms | 17.50 ms | 699 |
| [Chrome 158 Stillwater checkpoint](../character-motion/chrome-baseline/web-benchmark.json) | 43.90 ms | 61.90 ms | 701 |
| [Chrome 158 daylight study](chrome/web-atmosphere.json) | 41.90 ms | 49.80 ms | 692 |

The browser sample comes from one headless Chrome configuration and does not establish a performance gain. The first Windows run reached 25.73 ms p95 with browser verification running. With the two Windows builds running sequentially and Chrome closed, the study and baseline returned similar timings. [First Windows study sample](native/native-benchmark.json)

## Reproduce

```powershell
$godot = Resolve-Path '.tools/engine/Godot_v4.6.3-stable_win64_console.exe'
& $godot --path . --editor --import --headless
& $godot --path . --scene res://experiments/living_ink/study.tscn
& $godot --path . --resolution 1280x720 --script res://experiments/living_ink/capture.gd -- ./docs/evidence/living-ink-atmosphere
```

Add `--baseline` after the output directory to capture the original Stillwater view. The study's packaged builds were exported from `.tools/living-ink-export`, where the main scene points at the study. The project root configuration still points at ordinary Stillwater. [Pipeline and policy](../../ASSET-PIPELINE.md) · [Reference board](../../LIVING-INK-REFERENCE-BOARD.md)
