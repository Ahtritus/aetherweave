# Aetherweave handoff and historical checkpoints

Use [Status](../STATUS.md) for the active milestone, exact next action and verification. The [Master Bible v2.1](Aetherweave_Master_Bible_v2.1.md) and [roadmap](PLAN.md) govern the rebase. The logs below preserve earlier handoffs and commands for their corresponding builds.

## Next session · illustrated village and Playground · 8 December 2026

The illustrated preview supersedes the hillside build for visual review. Open `builds/village-illustrated/windows/Aetherweave.exe` with its adjacent PCK. F8 returns from the Playground to the main menu, including from the open Grimoire. Choose Continue Journey to re-enter the campaign checkpoint. Compare the village and Field in the shared initial Living Ink grade. [Illustrated art direction](ART-DIRECTION.md#village-and-playground-refinement)

The owner accepted the hillside route as a starting base. The illustrated pass builds on it. The active branch is `codex/godot-g01b`. Start with [project context](../CONTEXT.md), [status](../STATUS.md) and the [campaign specification](STORY.md).

- **Play the current build.** On a fresh checkout, run `tools/build.ps1 -WindowsOnly -OutputDirectory builds/village-illustrated -Godot $Godot` with the pinned executable defined below. Choose New Journey for the complete route. F interacts, WASD moves, Space jumps and the mouse looks. The village cinematics advance with F or Enter and skip with Escape. [Build commands](../README.md)
- **What to check first.** Play from home through the mill, forest wisp, uphill carry, cure and old stone without jumping directly between checkpoints. Try crossing the village obstacle both ways, taking a wide swing around the forest, and reloading once before the climb and once after the cure. Check story-camera silhouettes, carry contact and follow-camera clearance. Record pacing and any missed prompts.
- **Current implementation.** The forest encounter reveals the boy's Aether perception. The climb passes a marked bend and ends at the witch's cottage. The former witch model now plays the aunt. The hill witch has a separate court gown and pointed hat rig. Finishing or skipping the cure commits one Strength and one Stamina point. The saved values currently support later attribute work. [Village route](../core/campaign/village_route.gd) · [Hill geometry](../world/village_hill.gd) · [Asset pipeline](ASSET-PIPELINE.md)
- **Verification and open work.** All 17 Godot suites passed. The rendered Windows game-pack check covered movement up the bend, staged quest interactions, F8 from the open Grimoire and a return to the saved campaign. Review the village at walking speed for surface repetition and character silhouettes, and capture frame timings in both modes. Full manual pacing, polished carry animation, character acting and the first full attendant day remain open. Web work remains deferred. [Rendered evidence](evidence/village-illustrated/README.md)

## Historical checkpoints

At the original relocation checkpoint, the parent branch was feature/manga-prologue at 6004e922580caca6fb218a3583f6fcda69e5d00a with 178 tracked legacy paths missing at their old locations. The relocated directories and attachments appear untracked. Before work, the Godot-only runtime recovery ZIP under .tools was verified against all 193 archived source files. Its SHA-256 is 4cb4b027d64c71ae7dba6df564864bac332e7e65b714832f4cc3d272b24204a1. The full source and evidence ZIP has 834 verified entries, with SHA-256 1bfb503d1e3dff438a6024a75889a11904ed6e385954992a917f901482aba7c3. Existing playable packages live outside both ZIPs in their original builds directories.

The post-change recovery ZIP contains 622 byte-verified Godot source, asset, offline pipeline and evidence-report files. Use it to restore a separate source directory if needed. The presented videos, screenshots and playable archives remain in the workspace evidence and build directories. [New source recovery ZIP](../.tools/g01b-living-ink-environment-source.zip) · [Archive hash](evidence/living-ink-environment/source-checkpoint.json)

**Living Painted World, 5 December 2026.** Use `builds/goal-01b-painted/` for the current Windows and Web candidate. The exact pre-change source snapshot is under `.tools/goal-01b-painted-baseline/`, with its exported baseline under `builds/goal-01b-painted-baseline/`. Start from [the stage comparisons and measurements](evidence/living-painted-world/README.md) and [the active checklist](goals/GOAL-01B.md#living-painted-world). Player artistic acceptance and sustained browser frame pacing remain open.

**Character and manifestation candidate, 5 December 2026.** Use `builds/goal-01-characters/` for the new review build and `builds/goal-01-living-ink/` for the accepted palette baseline. The candidate adds the Weaver’s staff, Duskfang’s close-range snap and new Aethari manifestations. [Matched character and magic evidence](evidence/living-manga/characters/README.md)

**Living Ink refinement, 5 December 2026.** Use `builds/goal-01-living-ink/` for the richer Stillwater candidate and `builds/goal-01-palette/` for the player-reviewed baseline. Press **P** to compare presets, the two saturation levels and the drain preview. [Status](../STATUS.md) · [Matched captures](evidence/living-manga/art-refinement/README.md) · [Art direction](ART-DIRECTION.md)

**Recovery checkpoint, 5 December 2026:** G01-B review updates are in `builds/goal-01/`. Start with [STATUS.md](../STATUS.md), [the updated evidence](evidence/goal-01/README.md), and [the G01-B gate](goals/GOAL-01B.md). The current package adds Web startup shader preparation and uses coloured spell geometry and particles on Web. The cold first-cast stall was mitigated. The packaged Chrome encounter route and the full source suites passed. Player art approval, firsthand combat feel and sustained frame pacing are open. The baseline handoff and original exports below remain available for comparison.

**Checkpoint:** G01-B Living Manga review build, 5 December 2026. Start with [STATUS.md](../STATUS.md), [G01-B](goals/GOAL-01B.md), [PLAN.md](PLAN.md), [ARCHITECTURE.md](ARCHITECTURE.md) and [DECISIONS.md](DECISIONS.md). The previous Codex goal record reached its usage limit. The active development milestone is still G01-B. This handoff stands on its own.

## Workspace and current state

- Workspace root is `C:/Users/sutir/Documents/claude-work/aetherweave`. Work in `aetherweave-godot/`. Use `aetherweave-3js/` as a read-only reference.
- Git resolves both directories to the workspace-root repository on `feature/manga-prologue`, HEAD `6004e922580caca6fb218a3583f6fcda69e5d00a`. The index has zero staged files. Status shows 178 deleted former root paths and two untracked project directories following the relocation. The Godot checkpoint is untracked source and local artifacts. A fresh clone of HEAD alone cannot recover it. Start the next session in this workspace or transfer the Godot tree and evidence intact. Git ownership and commits are separate work. Ten legacy files used in the golden fixture still match their recorded hashes.
- `project.godot` opens `scenes/stillwater.tscn` and `runtime/session.gd`. Seed 71 contains the path, pond, cottage, keeper, arch and Hollowfang. Captured movement, sprint, dodge, inspect, tonic, retry, reticle and the Grimoire work. Slots 1–5 prepare Push, Firebolt, Waterbolt, stationary Fire Ring and sustained Ember Crown. Editable names and expressions persist in `user://grimoire.cfg`.
- The user played G01-A and asked for a dedicated living manga pass. G01-B adds material-local ink, a shared contour pass, controlled grayscale, shaded terrain, layered woodland and ridge silhouettes, finer plants, weathered masonry, directional pond flow, analytic reflection and disturbance ripples. Character geometry now includes fitted garments, layered hair, facial features and articulated casting fingers. Updated panels and effects are present. The user has yet to review G01-B. The agreed sequence is G01-C Magic Manifestation, G01-D Combat Feel, G02 The Duel, then G03 The Emberhart. Keep this milestone inside Stillwater.

## Last verified playable checkpoint

Both releases use Godot Standard `4.6.3.stable.official.7d41c59c4` and the Compatibility renderer. The Web release is single-threaded. The Windows and Web packs both hash to `04FC90E6AC7BFFFED38E936BBF7CCC72A90AD089E813AA289570740EC1B24513`.

| Release | Local artifact and entry |
| --- | --- |
| Windows x64 | `builds/Stillwater-Windows.zip` or unpacked `builds/windows/`. Keep the PCK next to `Aetherweave.exe` and launch the executable. |
| Web | `builds/Stillwater-Web.zip` or unpacked `builds/web/`. Serve all nine files together over HTTP and open the local URL. |
| Source | Open `project.godot` in the pinned editor and press F5. |

Windows reached the scene and executed a rendered benchmark with movement, a sustained ring and bolt casts. The served Chrome export passed first-click capture without casting, movement, slot switching, sustained ring cast and authored spell save/equip/reload. Assisted mouse aim and keyboard casting defeated the Hollowfang in three cast attempts from spawn. This input proves the cast and damage path. Difficulty and responsiveness still need firsthand review.

Click to capture. Move with WASD or arrows, aim with the mouse, sprint with Shift, dodge with C and cast with LMB or Enter. G or K opens the Grimoire, F inspects, Home recenters, Backspace releases the sustained working, R uses a tonic or retries after defeat, and Esc releases the pointer or closes the book. Try `Nyr Ghar Draev Tov` as an authored expression. Full controls are in [README.md](../README.md).

## Files and contracts

| Area | Owning files and invariants |
| --- | --- |
| Compiler | `core/magic/compiler.gd`, `data/aethari.gd`, `tests/magic_legacy.json`. Learned and authored permissions converge on versioned normalized operations. The display name carries no simulation meaning. |
| Simulation | `runtime/field.gd`. Each caster has its own reserve. The camera ray determines intent and the caster hand is the actual origin. Ordinary Push costs 5 ae within 6 m. Invalid requests leave reserve intact. Bolts charge at launch and can miss. Rings use swept perimeter contact, an empty center and bounded upkeep. Field events drive formation, travel, impact, aftermath and release presentation. |
| Actors and world | `actors/player.gd` owns the camera and input, and `actors/hollowfang.gd` owns the interruptible lunge. Physics uses metres, +Y up, world/props on layer 1 and actors on layer 2. Movable rigid props belong to `movable` and carry `entity_id`. The timber has thermal metadata. `world/clearing.gd` composes grove, undergrowth, masonry and distant terrain. |
| Art and UI | `rendering/` owns reusable ink marks, contours and contact shading. `world/` has material-specific soil, vegetation, water and atmosphere shaders. `actors/portrait.gd`, `sculpt.gd`, `traveller_rig.gd` and `joint_mesh.gd` construct the articulated visuals and batch per joint. `presentation/` owns the Grimoire, field panels and compiled-property effects. Keep cosmetic settings independent of hit outcomes. |
| Validation | `tests/run_tests.gd`, `tools/build.ps1`, `tools/native-check.ps1`, `tools/browser-check.mjs`, `tools/plates.gd` and `tools/compare-plates.py`. F8 prints field state for QA. F9 runs the scripted arena benchmark. Browser `?study` disables the enemy for the matched reference route. |

Installed Godot and matching templates are local under `.tools/engine/`. [TOOLCHAIN.md](TOOLCHAIN.md) records explicit Blender, Python and FFmpeg locations and the disposable GLB import smoke. Current production meshes are generated in GDScript. [SKILLS.md](SKILLS.md) lists the project-local Godot, art, world and playtest skills.

## Test, export and capture commands

Run from `aetherweave-godot/` in PowerShell.

```powershell
$Godot = (Resolve-Path './.tools/engine/Godot_v4.6.3-stable_win64_console.exe').Path
$Node = 'C:/nvm4w/nodejs/node.exe'
$Python = 'C:/Users/sutir/AppData/Local/Programs/Python/Python313/python.exe'
$env:APPDATA = (Resolve-Path './.tools').Path
& $Godot --version
& $Godot --headless --path . --script res://tests/run_tests.gd
& ./tools/build.ps1 -Godot $Godot
& $Godot --headless --main-pack ./builds/windows/Aetherweave.pck --quit-after 40
& ./tools/native-check.ps1 -Benchmark
& $Node ./tools/browser-check.mjs
& $Node ./tools/browser-check.mjs --study
& $Python -m http.server 8128 --bind 127.0.0.1 --directory builds/web
```

Open `http://127.0.0.1:8128/` for interactive play. Use isolated profiles for GUI/browser QA. To record, set `FFMPEG_PATH` to the local executable with MJPEG decoding and VP8 encoding, then run `& $Node ./tools/browser-check.mjs --combat --record`. Capture tools overwrite named evidence. Preserve the existing record before reruns and run benchmarks sequentially. The preserved G01-A pack for locked-camera capture is `.tools/g01a-reference.pck`; its four original-size PNGs also live under the evidence folder.

## Tests, visual evidence and performance

- [Five passing suites](evidence/living-manga/after/test-results.txt) cover compiler and permissions, actor lunge/dodge/cover/interrupt, field physics and thermal state, Grimoire persistence and integrated defeat/retry. The headless combat test positions the actor near the beast if pointer acquisition is unavailable. Exported Chrome separately verified movement and actual cast inputs. Legacy Node passed 166/166. The original legacy build ran inside an isolated copy.
- [Four matched comparisons and video](evidence/living-manga/README.md) include trail, pond, character portrait and cottage at seed 71, 1280×720 and 57° FOV. Near-white pixels (luma ≥245) in the locked trail capture went from 4.37% to 0%. The 16.4-second VP8 gameplay recording decoded successfully. The independent reviewer cited clearer silhouettes, materials and depth, with residual marbled water, faceted foliage and angular hair/hands.
- [Measurements](evidence/living-manga/performance.md) record 720p Windows at 33.34 ms median and 34.08 ms p95 on GTX 1650, and Chrome at 32.5 ms median and 48.0 ms p95 on Vega 8. Chrome measured 7.99 s to scene-ready on local HTTP. The matched moving study averaged 16.03 FPS and 799.4 ms p99, against the legacy 29.35 FPS and 166.6 ms p99. These are single runs with slightly different sample boundaries. Browser process memory was not isolated.
- The test asking Windows for 1920×1080 ran, but its follow-up PNG contains 1886×1061 actual pixels. The benchmark's 1280×720 label is the logical viewport. Treat the timing as a larger-window sample. Exact physical 1920×1080, 60 FPS native and a stable 30 FPS browser floor remain open.

## Outstanding work at the original checkpoint

1. Profile the moving Web outliers. Repeat cold and warm versions of `--study` sequentially at a verified buffer size and correlate long frames with first formation, Waterbolt/Firebolt, contacts and vegetation LOD. Capture browser scheduling and actual gameplay timing. Use the result to target shader preparation, effect construction or visibility work where it helps.
2. Verify the physical native target with a fullscreen or other supported output mode and a separate timing run. Retain the 720p checkpoint. Human play at both resolutions is still useful for camera, latency and animation review.
3. Close the art gate through player review of the new build. Correct the specific water, hand/hair and mid-distance foliage observations as needed. Reuse the locked plates and actual gameplay capture. The new player art review depends on the user. The benchmark investigation is independent.
4. After G01-B acceptance, continue the agreed sequence. G01-C should improve existing property-driven formation, travel, impact and aftermath. G01-D should refine the camera, combat animation, telegraphs and responsiveness in the existing fight.

## Subagent state

World delivered layered groves, undergrowth and weathered masonry. Actors delivered the fitted traveller, keeper portrait and casting articulation. Presentation delivered the panels, effects, ring release and live reduced-effects changes. Those turns stopped on usage limits after their files landed. The lead integrated the changes and validated the release. Magic completed compiler and field parity plus independent review of all four final stills. There is no known separate unmerged agent patch or active worker. The remaining tasks above can be assigned afresh.

The only already-running check reconciled for this handoff was the native full-HD pixel audit. No implementation work was started during handoff.
