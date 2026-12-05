# Goal 01 verification · 5 December 2026

The recovery started from the G01-B Living Manga Windows and Web exports. Both packs have SHA-256 `04FC90E6AC7BFFFED38E936BBF7CCC72A90AD089E813AA289570740EC1B24513`. Godot Standard 4.6.3 uses the Compatibility renderer in both. The Web export is single-threaded. The [Living Manga review](../living-manga/README.md) preserves the original plates, play recording and measurements.

## Windows

On a Ryzen 5 3550H system with 8 GB RAM, the packaged x64 release reported OpenGL 3.3 with NVIDIA driver 555.97 and a GTX 1650. Fullscreen produced two decoded 1920 × 1080 images. Godot reported a logical 1280 × 720 viewport. A second launch in the same display mode ran the 9-second sampled arena workload without reading back images.

| Samples | Median | p95 | p99 | Scene ready | Peak working set | Estimated video memory |
|---:|---:|---:|---:|---:|---:|---:|
| 486 | 16.669 ms | 18.921 ms | 25.433 ms | 5.795 s | 324.3 MiB | 85.4 MiB |

The result establishes exact output size and a median near 60 FPS. The tail still exceeds a 16.67 ms frame budget. This timing launch followed a capture pass in the same mode, so it does not characterize cold driver caches. The capture pass included simultaneous game activity and PNG readback and is excluded from the table.

[Fullscreen clearing](native/20261205T090315423Z-1920x1080/native-clearing.png) · [Fullscreen sustained ring](native/20261205T090315423Z-1920x1080/native-crown.png) · [Frame dimensions](native/20261205T090315423Z-1920x1080/framebuffer-sizes.json) · [Timing JSON](native/20261205T090315423Z-1920x1080/native-timing.json)

## Browser baseline

Chrome 158.0.8127.107 ran the served export over loopback HTTP on the same machine. ANGLE used Radeon Vega 8 through D3D11. The canvas drawing buffer and page viewport both measured 1280 × 720 at a pixel ratio of 1. Each pass walks, turns, casts Waterbolt, strafes, turns back and casts Firebolt in the enemy-free study. The cold sample starts in a fresh profile. The warm sample reloads the document within that profile. Browser animation callback intervals describe the delivery cadence of this run.

| Moving study | Samples | Median | p95 | p99 | Maximum | Observed callback rate |
|---|---:|---:|---:|---:|---:|---:|
| Cold | 192 | 33.4 ms | 50.5 ms | 1532.1 ms | 7977.3 ms | 10.84/s |
| Warm reload | 189 | 33.4 ms | 50.1 ms | 283.1 ms | 449.7 ms | 23.50/s |

The largest cold gap started 1.36 seconds after the Waterbolt dispatch marker. A second gap of 1532.1 ms occurred during the subsequent strafe. Action markers delimit the browser input dispatch, and do not by themselves identify the engine work that consumed the interval. Cold local navigation reached scene-ready in 8.672 s. The warm reload reached it in 7.838 s. There were zero captured console errors in both samples.

[Cold trace](web-baseline/web-study.json) · [Warm reload trace](web-baseline/web-study-warm.json)

The diagnostic run timed WebGL calls without forcing a synchronization. During the 8376.3 ms cold Waterbolt frame, nine `getProgramParameter` calls immediately following program links occupied 7975.5 ms in total. The browser waited for these new programs on the main thread. The diagnostic warm reload also stalled, with an 8410 ms maximum gap. Warm reload alone is an unreliable mitigation. [Cold WebGL trace](web-baseline-gl/web-study.json) · [Warm WebGL trace](web-baseline-gl/web-study-warm.json)

## Isolated spell-light experiment

One Web-only candidate omits the point lights attached to bolts, impacts and rings. The existing effect geometry, materials and particles still render. Its cold maximum gap fell from 7977.3 ms to 1249.6 ms and moving delivery rose from 10.84 to 19.18 callbacks per second. The warm reload delivered 33.02 callbacks per second with a 50.0 ms p95, 50.5 ms p99 and 400.0 ms maximum. The separate instrumented cold run still found `LINK_STATUS` waits around Waterbolt and contact, with gaps of 1648.8 ms and 882.5 ms. The candidate reduces the multi-second stall. Its cold first-cast delay and frame-time tail still miss the target.

[Candidate cold trace](web-no-halo/web-study.json) · [Candidate warm trace](web-no-halo/web-study-warm.json) · [Candidate WebGL trace](web-no-halo-gl/web-study.json)

## Offscreen warm-up experiment

The next candidate rendered three representative manifestations offscreen during startup and retained one material so the compiled programs remained resident. It kept the Web point-light omission. The cold uninstrumented run spent 3.806 s in warm-up and reached scene-ready in 15.061 s from loopback navigation. Its moving p95 was 50.0 ms, p99 50.6 ms and maximum 183.1 ms at 30.10 callbacks/s. The separate cold diagnostic run moved the long links to startup and recorded a single 91.2 ms link-status wait during movement. The warm reload completed with a 99.5 ms maximum gap and a 20.69 callbacks/s average. Startup preparation addresses first-cast latency. Sustained browser throughput remains variable.

[Cold trace](web-warm-fx/web-study.json) · [Warm reload trace](web-warm-fx/web-study-warm.json) · [Cold WebGL trace](web-warm-fx-gl/web-study.json)

## Recovery packages

The two archives under `builds/goal-01/` contain the warm-up mitigation. Their two resource packs match at SHA-256 `F66E1FA19548DA901B927E99346B450BE8A1B0BBC745BA525CDCE945AD68AE5A`. The 37,639,801-byte Windows ZIP contains the EXE and adjacent PCK. The 10,084,862-byte Web ZIP contains all nine files with `index.html` at its root. Every ZIP member matched the corresponding unpacked file byte for byte via SHA-256.

[Build transcript](release-build.txt) · [Archive checksums](release-archives.json) · [Final source suites](release-tests.txt) · [Final pack launch](release-pack-smoke.txt)

### Recovery Web gameplay and timing

The staged archive's resource pack ran in Chrome 158 on Radeon Vega 8 at a verified 1280 × 720 drawing buffer. Cold scene-ready took 16.655 s over loopback in that sample, including 4.500 s of offscreen warm-up. The moving study delivered 206 intervals at 31.88 callbacks/s, with 33.3 ms median, 49.9 ms p95, 50.2 ms p99 and 151.1 ms maximum. These timings were taken without screenshot capture or recording. The average exceeded 30 in this sample. Frame pacing remains uneven.

The assisted combat run used the normal scene and ordinary CDP mouse and keyboard input. It walked 4.0 m toward the arch, then displaced 4.4 m laterally after a directional dodge input. Four Firebolt attempts brought the Hollowfang to zero health. The traveller took two hits and finished at 76 vitality. The Grimoire Retry action restored the traveller to spawn with full health and reserve, revived the beast, and cleared projectiles and rings. Foliage obscured part of one close, steep aim view during the route. The run records the control path and outcome. It leaves deliberate lunge avoidance and unaided readability for player review.

[Final cold trace](web-release-study/web-study.json) · [Combat input and state](web-release-encounter/web-encounter.json) · [20.3-second gameplay recording](web-release-encounter/stillwater-gameplay.webm)

Chrome 158 and Edge 158 each verified capture-only first click, Escape release and safe recapture, movement, slot selection, Ember Crown cast and release, and Grimoire authoring, cast and reload of `Rain needle`. Both runs reported zero console errors. The harness waited past Chromium's relock interval after Escape and allowed normal reserve regeneration outside the Grimoire. In these interaction runs, local navigation reached scene-ready in 24.297 s in Chrome and 30.513 s in Edge. [Chrome controls trace](web-release-controls-verified/web-check.json) · [Edge controls trace](web-release-controls-edge-verified/web-check.json) · [Grimoire capture](web-release-controls-verified/web-grimoire.png) · [Chromium pointer-lock controller](https://chromium.googlesource.com/chromium/src/%2B/6aea6e2a8a3b9a0ca7e8b60190acd9542593cafb/chrome/browser/ui/exclusive_access/mouse_lock_controller.cc)

### Recovery Windows timing

The staged Windows executable repeated the exact fullscreen test on the GTX 1650. Both saved framebuffers were 1920 × 1080. The capture-free repeat reported 489 samples at 16.676 ms median, 18.210 ms p95 and 19.605 ms p99. It reached scene-ready in 5.663 s, with 324.0 MiB peak working set and 85.4 MiB estimated video memory. Frame times above 16.67 ms remain in the tail.

[Fullscreen clearing](native/20261205T092902202Z-1920x1080/native-clearing.png) · [Fullscreen sustained ring](native/20261205T092902202Z-1920x1080/native-crown.png) · [Final timing JSON](native/20261205T092902202Z-1920x1080/native-timing.json)

The isolated Windows desktop input route passed eight assertions using the packaged executable. A first click acquired aim without a cast, slot 5 equipped Ember Crown, a second click cast it and spent reserve, and Backspace released it. Escape released aim and the re-entry click captured it safely. The route then cast and released again. The desktop test exercised click, key and capture handling. Held movement, dodge, encounter flow and profile persistence remain open for native player input. [Windows input trace](native/20261205T093009023Z-desktop-cast/native-input.json)

## Source and legacy

The pinned runner passed magic, actor, field, Grimoire, and encounter suites. The headless integrated run used assisted positioning after its physical approach probe. Ten fixture source hashes matched the sibling Three.js files. [Source suite log](source-tests.txt) · [Legacy hash audit](legacy-hashes.json)
