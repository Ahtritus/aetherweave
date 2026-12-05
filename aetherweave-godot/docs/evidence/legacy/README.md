# Legacy Stillwater baseline

On 4 December 2026 an isolated Chrome 158.0.8127.107 profile loaded the legacy `manga.html` over loopback HTTP. Windows reported an AMD Ryzen 5 3550H, eight logical processors and 8 GB of RAM. The page's WebGL renderer was ANGLE over Direct3D 11 on Radeon Vega 8, driver 27.20.1032.2. The figure in each screenshot is rendered by the original Three.js scene with the original Stillwater camera. [Full hardware, input and frame data](measurements.json)

Both the viewport and drawing buffer were 1280 × 720, with device scale 1, dense vegetation, antialiasing enabled, default ambient animation and latent Aether hidden. The legacy camera started with a 3.85 m boom, 0.19 rad pitch and a heading 0.14 rad west of forward. The test ran in headless Chrome, with no page errors.

| Assisted route | Frame intervals | FPS | Median | 95th percentile | 99th percentile |
| --- | ---: | ---: | ---: | ---: | ---: |
| Captured at spawn | 185 | 30.92 | 33.3 ms | 49.9 ms | 83.4 ms |
| Movement, turning, Waterbolt and Firebolt | 174 | 29.35 | 33.1 ms | 66.5 ms | 166.6 ms |

The first click captured the mouse without starting a cast. After 1.5 s of warmup the idle sample ran for 6 s. The movement sample waited 0.4 s, held W for 0.55 s, turned using +230/+12 mouse counts, held W for another 0.3 s, then selected slot 2 and cast with Enter. After the Waterbolt launched, the route held A for 0.42 s, turned back using −190/−12 counts, selected slot 1 and cast with Enter, then waited 2.6 s. The route moved the traveller from `[0.35, 0, 5.10]` to `[-0.96, 0, 1.21]` and both projectiles launched. The scene contains the pond keeper and no hostile opponents.

The driver records intervals between browser animation callbacks that reached the render call. These measure delivered frame cadence, including scheduling and browser overhead. Chrome's first observed rendered frame arrived after 14.08 s for this fresh profile and local run. Each workload has one sample on this hardware. Repeated trials and identical conditions across the Godot Web and legacy builds are needed before using the result for the migration gate. The source files and Three.js module are identified by hashes in the report because the preserved checkout is nested under a dirty parent worktree.

- [Spawn and original scene composition](spawn.png)
- [End of movement and casting route](route-end.png)
- [Additional Firebolt windup taken after sampling](fire-weave.png)

Reproduce from the Godot project with Node, a local installation of Playwright and Chrome. Use `PLAYWRIGHT_PATH` for a Playwright installation outside Node's default search paths and `CHROME_PATH` for a nonstandard Chrome executable. The local server injects the timing hooks into its served response and leaves the preserved source untouched.

```powershell
node tools/legacy-benchmark.cjs
```
