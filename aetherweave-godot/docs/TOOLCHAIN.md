# Aetherweave toolchain

Windows inventory verified 2026-12-04. Use native Windows executables for graphics and export checks. PowerShell examples assume the `aetherweave-godot` project root. WSL is optional for text tooling.

## Versions and paths

| Tool | Verified version | Executable or install location |
| --- | --- | --- |
| Godot Standard x64 | `4.6.3.stable.official.7d41c59c4` | `.tools/engine/Godot_v4.6.3-stable_win64_console.exe` for logs, adjacent `Godot_v4.6.3-stable_win64.exe` for GUI |
| Standard export templates | `4.6.3.stable` | `.tools/engine/editor_data/export_templates/4.6.3.stable/` with Windows x86-64 release and single-thread Web release templates |
| Blender | `5.3.0` (`02f0899d78e3`) | `C:/Program Files/Blender Foundation/Blender 5.3/blender.exe` |
| Python | `3.13.17` installed per-user for this work | `%LOCALAPPDATA%/Programs/Python/Python313/python.exe`. The existing `python` alias initially resolved to Python 3.7.9, so use the explicit path. |
| uv | `0.13.12` | `%LOCALAPPDATA%/Microsoft/WinGet/Packages/astral-sh.uv_Microsoft.Winget.Source_8wekyb3d8bbwe/uv.exe` |
| FFmpeg | `9.1-full_build-www.gyan.dev` | `%LOCALAPPDATA%/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.1-full_build/bin/ffmpeg.exe`, with adjacent `ffprobe.exe` |
| Node.js | `22.23.1` | `C:/nvm4w/nodejs/node.exe` |
| Chrome | `158.0.8127.107` | `C:/Program Files/Google/Chrome/Application/chrome.exe` |
| WinGet | `1.29.380` | WindowsApps alias, verified outside the sandbox |

For a fresh machine, download the Standard Windows x86-64 editor and Standard templates from the exact Godot release. Use **Editor → Manage Export Templates** or put the expanded template files, including `version.txt`, at `%APPDATA%/Godot/export_templates/4.6.3.stable/`. To reproduce the team's portable layout, put `_sc_` beside the editor binary and use `editor_data/export_templates/4.6.3.stable/` there. Use the project's `VERSION` if the pin changes. [Godot 4.6.3 archive](https://godotengine.org/download/archive/4.6.3-stable/)

Use the official x64 Blender 5.3.0 build. System Python is for local HTTP and tooling, while Blender runs its own `bpy` in its bundled Python. [Blender releases](https://www.blender.org/download/releases/)

```powershell
winget install --id Python.Python.3.13 --exact --version 3.13.17 --source winget --scope user
winget install --id astral-sh.uv --exact --version 0.13.12 --source winget
winget install --id Gyan.FFmpeg --exact --version 9.1 --source winget
```

Use the versioned executables if WinGet aliases are missing from a terminal. If a sandbox remaps `LOCALAPPDATA`, use the verified path under the actual Windows user profile. Pin package versions for shared automation. FFmpeg is for capture review and media conversion. uv is available for future isolated Python tools. The procedural smoke needs neither. [uv installation](https://docs.astral.sh/uv/getting-started/installation/) · [FFmpeg Windows builds](https://www.gyan.dev/ffmpeg/builds/)

## Procedural geometry and animation

1. Record generator path/revision, Blender version, seed, units, input licenses and output names. Generate into a new scratch directory with factory startup, automatic execution disabled and `--python-exit-code 1`. For production, keep approved source recipes and provenance beside the owning workstream.
2. In Blender, author mesh topology and UVs in metres. Review the object origin and transforms before weight binding. Use stable names, a deform skeleton and named actions with explicit frame ranges, loop and root-motion policy. Export binary glTF with selected intended mesh/rig and needed clips. Treat Blender-to-Godot axis conversion as part of the glTF handoff and verify it in the game camera.
3. In Godot, instance the imported GLB in a wrapper scene owned by the integrating workstream. Keep colliders, interaction IDs, state, ink styles and material overrides in Godot. Use `AnimationPlayer` or `AnimationTree` for transitions and keep fixed-tick gameplay timing independent of animation. For runtime/native shapes, use `SurfaceTool`/`ArrayMesh`, spatially grouped `MultiMeshInstance3D` and shared Compatibility materials. Make grass wind and magic response cosmetic. Recheck dimensions, skin weights, ground contact, named clips, normals, bounds, material binding and both platforms.
4. Render the representative asset under the goal camera with fixed seed and settings. Check ordinary ink, active Aether and reduced effects. Measure frame time and culling while moving, then expand dressing.

The accountless smoke generates an original, disposable rigged GLB from seed 71. Godot's `GLTFDocument` builds a scene, checks the skin, skeleton and keyed clip, and exercises procedural mesh creation and shader material assignment. It writes a unique TEMP fixture project and isolated profiles. It neither runs the game nor renders the shader. [Blender CLI arguments](https://docs.blender.org/manual/en/latest/advanced/command_line/arguments.html)

```powershell
$Godot = (Resolve-Path './.tools/engine/Godot_v4.6.3-stable_win64_console.exe').Path
$Blender = 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe'
$Python = Join-Path $env:LOCALAPPDATA 'Programs/Python/Python313/python.exe'
$Smoke = './.agents/skills/aetherweave-godot/scripts/smoke.ps1'
& $Smoke -Godot $Godot -Blender $Blender -Seed 71
```

Look for `BLENDER_FIXTURE_OK`, `GODOT_FIXTURE_OK` and the GLB SHA-256. Run twice with the same seed and tool versions to compare the artifact hash. The printed TEMP directory contains the fixture and Godot log. A visual review still needs a display renderer under Compatibility.

Both seed-71 runs produced a 4,424-byte GLB with SHA-256 `63f289f990b3ec243ef5e5ac667c6d48177be51af6f8daae249a51e43ed2b173` and passed the Godot skin, skeleton, clip and geometry checks.

## Goal 01 build and playtest commands

Run these from a lead-owned checkout or an isolated copy. Use a separate native save profile, browser profile and output directory for parallel evidence. Import and export write caches and artifacts. The current `tools/browser-check.mjs` writes a new directory under `docs/evidence/goal-01/web/` and an isolated Chromium profile under `.tools/`. Set `WEAVER_EVIDENCE_DIR` for a named run and `WEAVER_WEB_DIR` to serve a test export. Use the reported WebGL renderer to distinguish hardware and software samples. Run graphics benchmarks sequentially.

```powershell
& $Godot --headless --path . --editor --import
& $Godot --headless --path . --fixed-fps 60 --script res://tests/run_tests.gd
& ./tools/build.ps1 -Godot $Godot -OutputDirectory builds/goal-01
$env:WEAVER_WEB_DIR = 'builds/goal-01/web'
node ./tools/browser-check.mjs
node ./tools/browser-check.mjs --study --warm
& $Python -m http.server 8128 --bind 127.0.0.1 --directory builds/goal-01/web
```

Use `http://127.0.0.1:8128/` for interactive browser play. Launch `builds/windows/Aetherweave.exe` separately for native play. The build wrapper uses the existing **Web** and **Windows Desktop** presets. Confirm command output and exit code, browser asset load and console errors, captured movement, casting and retry on the integrated route. The Goal 01 playtest skill explains evidence boundaries. [Godot 4.6 CLI](https://docs.godotengine.org/en/4.6/tutorials/editor/command_line_tutorial.html) · [Godot 4.6 Web export](https://docs.godotengine.org/en/4.6/tutorials/export/exporting_for_web.html)

On 2026-12-04 an isolated Goal 01 snapshot imported cleanly, passed the magic, actor, field and Grimoire suites, and produced both release exports with the pinned templates. The Windows export reached `STILLWATER_READY` and exited zero in a headless startup check. This was independent toolchain evidence while Goal 01 implementation was active.

The served Web check also exited zero in isolated Chrome 158.0.8127.107. It observed capture-only on first click, movement, the bound-ring cast and benchmark completion with zero captured console errors. The 1280 × 720 software-rendered sample reported 6,760 ms to the ready signal from page navigation and 35.5 ms median / 61.8 ms p95 frame time. For this run Chrome needed to start outside the Windows sandbox, which had blocked DevTools startup. GPU-backed performance, interactive Windows play and unprompted participant review are separate Goal 01 evidence.

## Local integrations reviewed

| Integration | Local option | Decision for Goal 01 |
| --- | --- | --- |
| Godot MCP | Coding-Solo server, MIT, Godot and Node 18+. Launches the engine and has GDScript operations that can write scenes and UIDs. | Use the pinned engine CLI and project log files. Keep the MCP server out of the active project configuration. [Source](https://github.com/Coding-Solo/godot-mcp) |
| Blender MCP | ahujasid `mcp-for-blender` 2.5.0, Python ≥3.10, `mcp`/`httpx`, Blender socket add-on. GPL-3.0-or-later packaging includes a separate MIT notice. The add-on can execute Python in Blender and exposes optional network integrations. | Use foreground Blender for manual art review and dedicated background Blender for generation. An interactive MCP pilot would require a disposable blend file, loopback-only binding and external providers disabled. [Reviewed pin](https://github.com/ahujasid/blender-mcp/tree/69efd711b98d028424098e6deeb77f0327e2dcd6) |
| Playwright MCP | Microsoft server can use an isolated context or attach to a browser. Persistent profiles can collide across clients and retain cookies/storage. | Keep the existing Node/CDP runner. If later adding Playwright for interactive QA, pin a reviewed release and use an isolated context on the local served export. [Source](https://github.com/microsoft/playwright-mcp) |
