# Stillwater Living Ink art refinement

Each row uses the same camera, seed 71, 57° lens, 1280 × 720 framebuffer and fixed 60 Hz setup. The first column is the earlier palette build at the player-reviewed 50%. The middle and right columns are the richer palette at 50% and 70%. The Firebolt is captured six ticks into flight in both builds. Small particle placements can differ between launches. [Before camera settings](before/capture-settings.json) · [Refined camera settings](after/capture-settings.json)

| View | Before and after | Refined originals |
|---|---|---|
| Trail | [Comparison](trail-comparison.jpg) | [Pure Ink](after/pure-ink/trail.png) · [50%](after/living-50/trail.png) · [70%](after/living-70/trail.png) · [Full Colour](after/full-colour/trail.png) |
| Pond | [Comparison](pond-comparison.jpg) | [Pure Ink](after/pure-ink/pond.png) · [50%](after/living-50/pond.png) · [70%](after/living-70/pond.png) · [Full Colour](after/full-colour/pond.png) |
| Cottage | [Comparison](cottage-comparison.jpg) | [Pure Ink](after/pure-ink/cottage.png) · [50%](after/living-50/cottage.png) · [70%](after/living-70/cottage.png) · [Full Colour](after/full-colour/cottage.png) |
| Portrait | [Comparison](portrait-comparison.jpg) | [Pure Ink](after/pure-ink/portrait.png) · [50%](after/living-50/portrait.png) · [70%](after/living-70/portrait.png) · [Full Colour](after/full-colour/portrait.png) |
| Firebolt | [Comparison](firebolt-comparison.jpg) | [Pure Ink](after/pure-ink/firebolt.png) · [50%](after/living-50/firebolt.png) · [70%](after/living-70/firebolt.png) · [Full Colour](after/full-colour/firebolt.png) |

At the same 50% setting, the new material palette separates leaf, bark and grass more clearly. The exposed ground is warmer beside the cobblestones. The cottage takes pale warm light and the rocks keep cooler neutral values. Blue sky and softer cloud edges make the distant ridge quieter. The 70% experimental setting makes the difference more apparent, especially around the grass and pond. The Firebolt still carries the strongest colour in the play view. Hatching on the cloak, cottage and path remains visible. The launch setting is experimental and 50% remains the candidate for normal regions. [Image measurements](measurements.json) · [Full colour references](../../../ART-DIRECTION.md)

## Runtime verification

Six source suites passed, including 70% launch, 50% comparison, region swatch replacement, weather and daylight precedence, local drain bounds and independent Firebolt colour. Windows and Web packages use the same resource pack (`D74EEE4C6C023E0340C7C73E4F1AC633B587FD14FA6AE397F78B70F58358363F`). Archive members matched the unpacked files byte for byte. [Source tests](source-tests.txt) · [Export log](build.log) · [Windows package startup](windows-package-startup.log)

Edge verified the 70% starting value, preset switching, slider, safe closure, authored casting and save reload. In an identical scene crop clear of the inspector, the reversible narrative drain reduced mean chroma from 25.86 to 8.02, which returned to 25.94 after recovery. The remaining blue, violet and green casts are part of the anomalous lighting and distortion preview. Chrome walked toward the arch, dodged laterally, defeated the Hollowfang in three assisted attempts and reset the encounter. Both recorded zero console errors. [Edge controls](edge-controls/web-check.json) · [Drained](edge-controls/web-palette-drained.png) · [Restored](edge-controls/web-palette-restored.png) · [Chrome encounter](chrome-encounter/web-encounter.json)

## Frame pacing

Chrome 158 rendered the same moving and casting route at a verified 1280 × 720 on Radeon Vega 8 through ANGLE/D3D11. The fresh-profile baseline delivered 31.73 callbacks/s with a 50.0 ms p95 and a 149.9 ms maximum gap. The refined build delivered 28.27 and 33.86 callbacks/s in two cold runs, with p95 at 50.1 and 49.1 ms and maximum gaps of 149.6 and 149.9 ms. The warm reload delivered 27.68 callbacks/s with a 50.0 ms p95 and a 66.6 ms maximum. The results still leave the sustained Web floor open. [Matched previous build](chrome-baseline/web-study.json) · [Refined cold](chrome-study/web-study.json) · [Refined warm](chrome-study/web-study-warm.json) · [Refined cold repeat](chrome-repeat/web-study.json)

The capture-free native run on a GTX 1650 measured 16.664 ms median, 17.335 ms p95 and 17.962 ms p99 across 541 samples. The preceding capture pass verified both output PNGs at 1920 × 1080. The earlier palette build measured 16.665 ms median and 17.742 ms p95 on the same hardware. Sustained native 60 FPS remains a separate acceptance check. [Refined Windows timing](windows-benchmark/native-timing.json) · [Previous Windows timing](../palette/windows-benchmark/native-timing.json)

## Reproduce

From the Godot project root, these commands regenerate the evidence. The earlier PCK is the palette build before the material refinement. Both captures use Godot 4.6.3 Compatibility.

```powershell
$Godot = (Resolve-Path '.tools/engine/Godot_v4.6.3-stable_win64_console.exe').Path
$Driver = (Resolve-Path 'tools/plates.gd').Path
$Evidence = Join-Path (Get-Location).Path 'docs/evidence/living-manga/art-refinement'
& $Godot --main-pack builds/goal-01-palette/windows/Aetherweave.pck --fixed-fps 60 --resolution 1280x720 --script $Driver -- (Join-Path $Evidence 'before') --palette-before
& $Godot --path . --fixed-fps 60 --resolution 1280x720 --script $Driver -- (Join-Path $Evidence 'after') --palette
python tools/compare-plates.py --art-refinement
```
