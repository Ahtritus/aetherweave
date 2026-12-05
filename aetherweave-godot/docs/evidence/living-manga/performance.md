# Export measurements · 5 December 2026

Game build is standard Godot 4.6.3, Compatibility, seed 71. Web uses the single-thread release template. The computer had a Ryzen 5 3550H and 8 GB system RAM. Windows used OpenGL 3.3 on the GTX 1650. Chrome 158.0.8127.107 used WebGL 2 on Radeon Vega 8 through ANGLE/D3D11. Each row is one run. The two exports exercised different GPUs on the same machine.

| Unrecorded arena workload | Samples | Median | p95 | p99 | Observed memory |
|---|---:|---:|---:|---:|---|
| G01-A Windows 720p | 253 | 33.33 ms | 34.63 ms | 35.55 ms | 35.2 MiB estimated video |
| G01-B Windows 720p | 271 | 33.34 ms | 34.08 ms | 34.80 ms | 246.8 MiB peak working set, 52.4 MiB estimated video |
| G01-B Windows 1080p request | 271 | 33.35 ms | 34.03 ms | 34.82 ms | 271.2 MiB peak working set, 79.3 MiB estimated video |
| G01-A Chrome 720p | 263 | 32.2 ms | 47.3 ms | 59.9 ms | 45.3 MiB estimated video |
| G01-B Chrome 720p | 263 | 32.5 ms | 48.0 ms | 61.7 ms | 58.5 MiB estimated video |

F9 resets the encounter, starts a sustained ring, moves forward and requests two bolt casts. Timings start three seconds into the run. Native samples above omit screenshot readback. Release templates report zero engine static bytes. The process memory readings on Windows were sampled separately. Browser process memory wasn't isolated. The browser integration run took 7.99 s from local HTTP navigation to the first scene-ready message in a fresh profile. Windows reported 3.91 s to scene-ready at 720p. No Internet transfer time is included. Raw data are in [the Web trace](after/web-check.json), [the native trace](after/native-timing.json) and [the full-HD request](after/native-1080-timing.json).

A separate Windows capture using the same 1920×1080 request produced a PNG with 1886×1061 pixels. The 1280×720 in the timing JSON is the logical viewport. Use the larger-window timing as such. An exact 1920×1080 performance run remains open. [Captured buffer evidence](after/native-large-window.png)

| Enemy-free comparison, same machine and 1280 × 720 | Delivered FPS | Median | p95 | p99 |
|---|---:|---:|---:|---:|
| Legacy Three.js, idle | 30.92 | 33.3 ms | 49.9 ms | 83.4 ms |
| Godot Living Manga, idle | 31.95 | 33.3 ms | 50.0 ms | 50.1 ms |
| Legacy Three.js, moving, turning and casting | 29.35 | 33.1 ms | 66.5 ms | 166.6 ms |
| Godot Living Manga, moving, turning and casting | 16.03 | 33.3 ms | 50.0 ms | 799.4 ms |

The matched route holds W, turns, casts Waterbolt, strafes, turns back and casts Firebolt. Both finish within centimetres of one another. The Godot counter samples browser animation callbacks, while the legacy counter samples callbacks that reach the render call. Startup heading differs by 0.14 radians. The scheduled actions, hardware, buffer and display sizes match. The moving Web run has substantial outliers; its average is much worse than its median implies. The cause needs per-frame profiling. Neither the native 60 FPS target nor a stable 30 FPS browser floor is established by these measurements. No performance advantage is claimed for the engine migration. [Matched Godot trace](after/web-study.json) · [Legacy baseline](../legacy/README.md)

The final Windows archive is 37,638,501 bytes. The static Web archive is 10,083,562 bytes. These are archive sizes, not measured network transfers. The rendered capture and performance runs were separate. The 16.4-second gameplay clip contains 114 observed browser frames, encoded on a 15 fps timeline. Its frame cadence includes recording overhead.
