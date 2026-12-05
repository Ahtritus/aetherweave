# Stillwater palette review

This is the first palette study. The [Living Ink art refinement](../art-refinement/README.md) compares the player-reviewed 50% view from this build with the richer material colours at 50% and 70%.

These 15 screenshots are native Godot Compatibility renders from seed 71 at 1280 × 720 with a 57° lens. Each row uses one fixed camera and scene pose across the three presets. The Firebolt row uses the learned spell through the normal field runtime and freezes it six physics ticks into flight. [Exact capture settings](capture-settings.json)

| View | Comparison | Original PNGs |
|---|---|---|
| Trail | [Three presets](trail-comparison.jpg) | [Pure](pure-ink/trail.png) · [Living](living-ink/trail.png) · [Full](full-colour/trail.png) |
| Pond | [Three presets](pond-comparison.jpg) | [Pure](pure-ink/pond.png) · [Living](living-ink/pond.png) · [Full](full-colour/pond.png) |
| Cottage | [Three presets](cottage-comparison.jpg) | [Pure](pure-ink/cottage.png) · [Living](living-ink/cottage.png) · [Full](full-colour/cottage.png) |
| Portrait | [Three presets](portrait-comparison.jpg) | [Pure](pure-ink/portrait.png) · [Living](living-ink/portrait.png) · [Full](full-colour/portrait.png) |
| Firebolt | [Three presets](firebolt-comparison.jpg) | [Pure](pure-ink/firebolt.png) · [Living](living-ink/firebolt.png) · [Full](full-colour/firebolt.png) |

## Visual comparison

| Preset | Identity and atmosphere | Readability and magic |
|---|---|---|
| Pure Ink | The strongest black-and-white page effect. Near and far forms separate through tonal wash. | The path and traveller read by silhouette. Firebolt is the strongest accent, with faint violet near the pond at rest. |
| Living Ink | Close to the monochrome plate. Slate water, olive foliage and ivory plaster emerge on inspection. | The route and figure keep the same value structure. Firebolt remains immediately distinct from the environment. |
| Full Colour | The most naturalistic material separation. Olive leaves, slate water, warm cottage walls and the blue-grey cloak are immediately visible. | Outlines, hatch marks and distant wash remain visible. The pond and warm ground draw more attention, while Firebolt still has the strongest colour. |

Across the four resting views, Living Ink measures 12.3–12.4% of Full Colour's mean chroma after subtracting the Pure Ink baseline. For each view, mean luma and luma standard deviation shift by less than 0.2 points on a 0–255 scale across presets. The Firebolt frame contains pixels with chroma at least 90 in all presets. None of the resting views do. [Image measurements](measurements.json)

Living Ink at 12% is the experimental launch preset. The permanent default remains a player art decision. The existing marbled pond highlights and angular hair are visible across these plates.

## Runtime verification

The two palette archives contain identical resource packs (`3D81B07E120523D02269BF2E89B0D8978DBB793D643F2019532523DD46A46281`). All archive members matched the unpacked exports byte for byte. All six source suites passed. [Build log](build.log) · [Source tests](source-tests.txt)

Chrome verified pointer capture and release, authored casting and reload, the palette switch, the saturation slider and safe closure of the inspector. A separate assisted input run moved toward the arch, dodged sideways, defeated the Hollowfang in three attempts and reset the encounter. [Chrome controls and persistence](web-chrome-controls/web-check.json) · [Palette inspector](web-chrome-controls/web-palette-inspector.png) · [Encounter trace](web-encounter/web-encounter.json)

Edge exercised the same controls and the colour drain. In the fixed framing, mean chroma in a scene crop clear of the inspector fell from 25.68 to 4.38 and returned to 25.70. The drain leaves a faint anomalous tint while the natural palette recedes. [Edge controls](web-edge-controls/web-check.json) · [Drained scene](web-edge-controls/web-palette-drained.png) · [Restored scene](web-edge-controls/web-palette-restored.png)

The capture-free Windows run followed a capture pass that verified the physical 1920 × 1080 output. Chrome ran at a verified 1280 × 720 buffer on Radeon Vega 8 through ANGLE/D3D11. The moving route walks, turns and casts Waterbolt and Firebolt. Each cold browser run starts with a fresh profile and the warm run reloads that profile.

| Platform and pass | Recovery build median / p95 / p99 | Palette build median / p95 / p99 | Recovery → palette |
|---|---:|---:|---|
| Windows, warm GTX 1650 | 16.68 / 18.21 / 19.61 ms | 16.67 / 17.74 / 19.47 ms | Scene ready 5.66 → 4.80 s |
| Chrome, cold moving | 33.3 / 50.1 / 51.1 ms | 33.2 / 49.8 / 50.1 ms | 31.65 → 33.87 callbacks/s. Peak gap 99.8 → 149.8 ms |
| Chrome, warm moving | 33.2 / 33.8 / 50.0 ms | 33.3 / 49.3 / 50.0 ms | 35.58 → 33.00 callbacks/s. Peak gap 50.2 → 50.0 ms |

Cold Chrome reached scene-ready in 14.74 s on the recovery build and 13.90 s on the palette candidate. The longest cold gaps occurred around the first Waterbolt on both runs. The candidate's 149.8 ms gap is also close to the earlier 151.1 ms recovery sample. Native timing was similar. Browser results varied across the cold and warm comparisons, with the warm palette sample showing slower p95 delivery. The sustained Web and Windows frame-pacing gates remain open. [Windows palette timing](windows-benchmark/native-timing.json) · [Original Windows timing](../../goal-01/native/20261205T092902202Z-1920x1080/native-timing.json) · [Recovery cold](web-baseline-study/web-study.json) · [Recovery warm](web-baseline-study/web-study-warm.json) · [Palette cold](web-study/web-study.json) · [Palette warm](web-study/web-study-warm.json)

Run `python tools/compare-plates.py --palette` from the Godot project root to reassemble the historical screenshots with Pillow. The latest capture commands are in the [art refinement](../art-refinement/README.md#reproduce).
