# Stillwater visual review

The before images come from the preserved G01-A package. The after images use the final G01-B Windows pack, seed 71, 1280 × 720 and a fixed 57° lens. tools/plates.gd locks four camera positions. The gameplay recording uses the actual HTTP-served Web export and normal mouse and keyboard input. It is an assisted playthrough with target-position telemetry; there is no motion interpolation or synthetic animation in the footage. The silent video reproduces browser screencast timestamps at 15 fps. Measure game performance with the separate unrecorded runs.

| View | Matched render |
|---|---|
| Trail, path, horizon and traveller | [Trail comparison](trail-comparison.jpg) |
| Shore, reflected tree forms and moving limbs | [Pond comparison](pond-comparison.jpg) |
| Face and clothing | [Portrait comparison](portrait-comparison.jpg) |
| Weathered cottage and planter details | [Cottage comparison](cottage-comparison.jpg) |

[Gameplay recording](after/stillwater-gameplay.webm) · [Release screenshot](after/web-crown.png) · [Automated checks](after/test-results.txt) · [Tone measurements](tone-measurements.json) · [Timing and platform details](performance.md)

The follow-up [palette experiment](palette/README.md) compares Pure Ink, Living Ink and Full Colour in the four fixed views and adds a matched Firebolt frame.

## Review and corrections

The first rendering pass exposed regular pavement hatching, sharp mountains and an oversaturated visual pattern in the fire crest. The final build uses staggered repaired paving, quieter marks on stone, a continuous ridge profile, a layered forest visible over the shoulder of the portrait view, and a revised crest. A second pass reduced the cloud contrast and added a small fill contribution to the shadowed face. The foreground oaks use finer leaves and bending limbs; the cape and casting hand articulate independently.

The independent final reviewer found readable path and actor silhouettes, distinct cottage materials and a clearer tonal hierarchy across the four plates. The reviewer still saw a marbled quality in the water, faceted mid-distance foliage and angular hair and hands. The film and original-size images are the visual acceptance evidence. The player has reviewed the foundation build; the new art pass awaits their judgment.

## Reproduce

Run tools/build.ps1 with the pinned Godot executable, then tools/native-check.ps1 for screen captures. Add -Benchmark for a timing-only run, with -Resolution 1920x1080 for full HD. Set CHROME_PATH if needed and run node tools/browser-check.mjs for the normal browser interaction and frame-time checks. Run the same tool with --study for the enemy-free comparison, or --combat --record with FFMPEG_PATH pointing to an FFmpeg binary with MJPEG decoding and libvpx encoding. The latter drives the reticle with CDP mouse events and casts through the normal player input. The capture uses a fresh, isolated browser profile.

tools/compare-plates.py builds the comparison sheets directly from the four original-size pairs. Pixel statistics measure the saved PNGs and do not establish art quality by themselves.
