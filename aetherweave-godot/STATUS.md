# Stillwater · Full Colour art review · 6 December 2026

The latest review builds the Traveller in Blender against the supplied sheet. F1 shows the layered charcoal hair, fitted tunic, split coat, weighted asymmetric cloak and hip grimoire on the normal game rig. B cycles four regional grades and a reversible Eldritch colour drain. Player feedback was positive on the Traveller and regional colour direction. Frame pacing, detailed deformation review and final default promotion are open. [Traveller and regional colour](docs/evidence/traveller-colour/README.md)

The humanoid role review adds a sculpted hair silhouette, fitted mantle and dyed clothing variants on the existing Blender rig. F1 switches both humans in the current scene. Native role checks cover staff sockets, the rival's cast anticipation and the same movement and casting state. Chrome verified the skinned player in both scenes. Stillwater median frame time measured 18.0 to 19.6 ms on Windows and 62.3 to 202.4 ms in Chrome when switching from procedural to skinned. The characters still share a face and basic costume construction. [Role comparisons and benchmarks](docs/evidence/humanoid-roles/README.md)

The woodland review replaces all 24 bank and midground deciduous trees and six outcrops in the normal Full Colour scene. Three textured cliff placements add relief between the forest and distant ridge. F7 gives an immediate same-camera comparison. Source suites and the browser atmosphere and movement route passed. The visual review and browser frame pacing remain open. [Woodland candidate](docs/evidence/woodland-detail/README.md)

The current art review opens in Full Colour at 100%, with distinct daylight, woodland and twilight swatches. Reduced hatching, softer surface transitions, directional shadow colour and curved hair sweeps address the previous flat illustration look. Living Ink remains selectable. [Bright Stillwater evidence](docs/evidence/bright-stillwater/README.md)

The playable skinned Weaver review build adds **F1** for the deforming Blender rig in the normal game. The appearance uses in-place motion and the shared Living Ink pigment controls. The existing staff follows its hand socket and supplies the field's grip and crown. There is a first pass on elemental particles and coloured native spell lighting. [Builds and matched native views](docs/evidence/skinned-weaver-playable/README.md)

The current G01-B review candidate opens through the normal seed-71 Stillwater scene. It uses Blender crowns and shoreline plants, processed CC0 pines, grass and rocks, graded wet banks and native directional shadows. F7 compares the crown meshes with the bank checkpoint on the same placements. The earlier bank and motion packages remain available. Player art acceptance and sustained performance remain open. [Builds, comparisons, recording and verification](docs/evidence/living-ink-environment/README.md) · [Shared asset library](assets/library/README.md)

Six source suites and the served Chrome routes passed. The fixed 1280 × 720 Windows route measured 33.36 ms median and 35.26 ms p95 on GTX 1650. The Radeon Vega 8 Chrome moving route averaged 15.87 callbacks/s cold and 28.13 warm. The 25.2-second gameplay recording shows an assisted approach, dodge and victory from the served package. The isolated skinned humanoid has verified clips, sockets and matched studio renders. [Performance and playback](docs/evidence/living-ink-environment/README.md) · [Character pilot](docs/evidence/humanoid-pilot/README.md)

## Living Ink bank checkpoint · 5 December

The bank vegetation study adds alternate crowns for the two landmark oaks and Blender-authored ferns and broadleaf plants along the pond and verge. F7 switches between the two vegetation treatments from the same viewpoint. The normal Stillwater launcher continues to use its established scenery. [Builds and fixed-camera comparisons](docs/evidence/living-ink-bank/README.md)

## Character motion and atmosphere checkpoints

The motion checkpoint adds a loaded takeoff, airborne posing and planted landings for the Weaver, momentum-driven cloth, a four-paw gallop and lunge for Duskfang, and curved spacing with a planted casting tell for the rival mage. [Playable checkpoints and motion evidence](docs/evidence/character-motion/README.md)

The Living Ink atmosphere study is a separate playable Stillwater scene with three lighting profiles, height-layered wash meshes, localized Aether tint and original scenic ridges exported from Blender. The normal Stillwater scene is the gameplay entry point. [Reference board](docs/LIVING-INK-REFERENCE-BOARD.md) · [Asset and dependency pipeline](docs/ASSET-PIPELINE.md) · [Fixed-camera comparisons](docs/evidence/living-ink-atmosphere/README.md)

## Weavers' Field physics checkpoint

The current field pass adds distance falloff, torque and stagger, moisture and scorch, Fire Disc and a grounded jump. [Damage and controls](docs/evidence/field-physics/README.md)

## Spell showcase checkpoint

The optional Weavers' Field presents six compiled spells and a two-wave encounter. The presentation uses phase-specific forms, animated fluid surfaces and recursively patterned glyphs. The dodge uses a directional wake based on the Three.js version. [Controls and evidence](docs/evidence/spell-showcase/README.md)

## Aether is Colour checkpoint

Living Ink now opens at 60%. The Stillwater colour refinement adds Atmospheric Colour and separate pigment controls, with a bronze-gray built environment, restrained greens, violet latent traces, a responsive staff crown and vivid active magic. The new review plates show all four presets from identical cameras with a live Firebolt and with the scene at rest. [Aether is Colour evidence](docs/evidence/aether-is-colour/README.md)

## Living Painted World checkpoint

The current review build uses a continuous green meadow, layered procedural crowns and warm directional light over cool cast shadows. The surface pass refines the pond, rocks, distant ridges and trail. The spell pass gives the compiler's existing output a precise formation, visible elemental energy and residual dissipation. [Windows and Web builds](README.md#play-stillwater--living-painted-world) · [Baseline, matched plates and performance](docs/evidence/living-painted-world/README.md) · [Checklist](docs/goals/GOAL-01B.md#living-painted-world)

Native 1280 × 720 capture-free timing was 16.71 ms median and 19.20 ms p95 on GTX 1650. The candidate reached 34.18 moving callbacks/s in the warm Chrome study on Radeon Vega 8 with a 50.0 ms p95. Cold Web idle slowed in the comparison. Player visual acceptance and sustained browser pacing remain open.

All six Godot source suites passed. Chrome passed controls, authored casting, persistence and the assisted approach, dodge, victory and retry. The two archives matched the tested Windows and Web entries. [Evidence](docs/evidence/living-painted-world/README.md#verification)

## Previous G01-B review builds

**Character and manifestation candidate.** The player accepted the Living Ink palette as the baseline. A separate Windows and Web review build adds the Weaver’s casting staff and field book, the keeper’s revised face and gear, Duskfang’s leaner rig and close snap, and geometric Aethari effects. The matched plates and recorded Chrome fight are available. [Review builds](README.md#play-stillwater--living-manga) · [Evidence](docs/evidence/living-manga/characters/README.md) · [Acceptance checklist](docs/goals/GOAL-01B.md#character-and-manifestation)

All six source suites, the Chrome encounter and the Edge controls and persistence check passed. Same-session timing was comparable to the palette baseline on each platform. Both packages fell short of the sustained performance targets in these runs. Close foliage can still obstruct the camera after the dodge. [Verification and measurements](docs/evidence/living-manga/characters/README.md#verification)

**G01-B Living Ink refinement.** The player chose the first build’s 50% view as the visual direction. The richer candidate opens at the requested experimental 70%, with matched 50% captures for normal-region review. Press **P** to switch presets, set saturation or preview a colour drain. [Candidate builds](README.md#play-stillwater--living-manga) · [Matched captures](docs/evidence/living-manga/art-refinement/README.md) · [Art direction](docs/ART-DIRECTION.md)

**Current state:** G01-B Living Manga has updated Windows and Web review archives under `builds/goal-01/`. The Windows fullscreen framebuffer gate is verified. The Web startup warm-up reduced the cold first-cast stall, and the updated Chrome export completed an assisted approach, dodge, victory and retry. Frame pacing, firsthand combat feel, and player art approval remain open. [Recovery verification](docs/evidence/goal-01/README.md)

For a fresh session, start with [HANDOFF.md](docs/HANDOFF.md). It records the untracked source checkpoint, verified pack hash, exact commands, worker state and remaining verification. The previous Codex goal record reached its usage limit while G01-B was open.

The [first palette study](docs/evidence/living-manga/palette/README.md) and recovery build remain available as comparison baselines. All six source suites passed for the refined candidate. Sustained performance targets, firsthand combat feel and the permanent normal-region saturation choice remain open. [Palette checklist](docs/goals/GOAL-01B.md#palette-refinement)

The refined Windows and Web archives passed byte-level checks. Chrome verified assisted approach, dodge, victory and retry. Edge verified the palette inspector, drain and recovery, authored casting and save reload. At verified 1920 × 1080, native timing was similar to the original palette build. The three refined Web timing samples ranged from 27.68 to 33.86 moving callbacks/s. [Runtime and timing evidence](docs/evidence/living-manga/art-refinement/README.md#runtime-verification)

- Launch `builds/goal-01/windows/Aetherweave.exe` with its adjacent PCK. Serve `builds/goal-01/web/` over HTTP. Both current release archives are in `builds/goal-01/`. The previous archives and unpacked releases are available in their original locations. Full controls are in README.md.
- [Four image comparisons, actual browser recording and independent art review](docs/evidence/living-manga/README.md)
- [Hardware, package size, memory and performance](docs/evidence/living-manga/performance.md)
- [Five passing Godot suites](docs/evidence/goal-01/release-tests.txt) cover compiler, actors, field physics, Grimoire and the integrated encounter. The updated Chrome package additionally recorded physical movement, dodge input, victory and retry.
- The source-derived legacy tests previously passed 166/166. All ten recorded legacy source hashes still match.
- Remaining art debt includes the marbled water highlights, hands and hair at portrait distance, and mid-distance canopy facets. The cold spell-link stall was mitigated. Browser frame pacing remains a performance gate.
- The historical 1920×1080 window request rendered 1886×1061. The new fullscreen runs prove exact physical full-HD output. Sustained 60 FPS is still open.

## Earlier work log
### G01-A foundation

Active milestone G00. Pin Godot 4.6.3 standard, Compatibility, single-thread Web. Expected observations are a playable Windows export and HTTP-served Web build from one main scene. Legacy checkout resolves to the parent repository on feature/manga-prologue at 6004e922580caca6fb218a3583f6fcda69e5d00a. Its moved files appear as original paths deleted and new directory untracked. No Git changes requested or made.

Parallel owners are world (procedural clearing), actors (traveller, camera and beast), magic (legacy parity). Lead owns orchestration, input, UI, runtime, exports and verification. No Godot milestone inherited.

G00 inventory, baseline and templates verified. G01–G03 integration uses the normal Stillwater scene. Legacy tests passed 166/166. The original build script also succeeded inside an ignored disposable copy. Four Godot suites passed with the 4.6.3 standard executable. Packed scene verification caught a missing visual rig from the first export, fixed by explicitly constructing the traveller. Chrome screenshot now shows the corrected character. The browser pointer capture and final export timings are being verified. Previous timing reports from incomplete builds are superseded on rerun.

Source launcher and test runner are project.godot and tests/run_tests.gd. Build with tools/build.ps1. Package checks are tools/browser-check.mjs and tools/native-check.ps1. The seed-71 evidence directory includes independently measured Three.js reference renders, input traces and hardware metadata. The actual installed executable is .tools/engine/Godot_v4.6.3-stable_win64_console.exe. Developer tools and build outputs are local and ignored.

## 5 December · Living Manga

Active goal G01-B. The player reviewed G01-A and specifically requested finer foliage, ink-defined surfaces and silhouettes, closer anatomy, less white clipping, natural pond flow and inhabited architecture. Baseline screenshots and the prior platform results are preserved in docs/evidence/living-manga/before. The work stays inside Stillwater. The existing compiler, spells and encounter are regression gates.

## G01-B recovery checkpoint

The Web and Windows packs match the previous verified SHA-256 `04FC90E6AC7BFFFED38E936BBF7CCC72A90AD089E813AA289570740EC1B24513`. The checkpoint, evidence and read-only legacy tree are intact. Current work reproduces the 1280 × 720 Web route with event-aligned cold and warm frame samples and checks a separate native 1920 × 1080 framebuffer. The expected observation is a repeatable trace locating the long frames and an exact-size native package measurement. Player artistic acceptance remains open. Historical evidence stays under `docs/evidence/living-manga/`.

The pinned source runner passed all five suites. The headless encounter used assisted positioning after the movement probe, so it verifies combat and retry. The ten read-only legacy fixture sources match their recorded hashes. [Source tests](docs/evidence/goal-01/source-tests.txt) · [Legacy audit](docs/evidence/goal-01/legacy-hashes.json)

Both fullscreen Windows captures have exact 1920 × 1080 framebuffers. A subsequent capture-free benchmark on the GTX 1650 collected 486 samples at 16.669 ms median, 18.921 ms p95 and 25.433 ms p99. On this machine the fullscreen route delivered a median near 60 FPS, with slower frames in the tail. [Timing](docs/evidence/goal-01/native/20261205T090315423Z-1920x1080/native-timing.json) · [Framebuffer dimensions](docs/evidence/goal-01/native/20261205T090315423Z-1920x1080/framebuffer-sizes.json)

The updated Windows package repeated the fullscreen check at exact 1920 × 1080. The unrecorded benchmark collected 489 samples at 16.676 ms median, 18.210 ms p95 and 19.605 ms p99, with 5.663 s to scene-ready. Native desktop clicks and keys verified safe capture, slot switching, the sustained ring and release, Escape and safe recapture. [Recovery package timing](docs/evidence/goal-01/native/20261205T092902202Z-1920x1080/native-timing.json) · [Native input](docs/evidence/goal-01/native/20261205T093009023Z-desktop-cast/native-input.json)

Chrome at a verified 1280 × 720 reached a 7977.3 ms cold moving-route gap. In a separate diagnostic run, nine WebGL program queries occupied 7975.5 ms of an 8376.3 ms first-Waterbolt gap. The staged release warms the spell programs at startup and uses meshes and particles for Web spell colour. The final cold moving route measured a 151.1 ms maximum and 31.88 callbacks/s, with 49.9 ms p95 and 50.2 ms p99. Its local navigation-to-ready time was 16.655 s. Visual evidence captured a close tree obstructing the view during assisted combat. Player art and camera feel review remain open. [Browser traces, gameplay and package checks](docs/evidence/goal-01/README.md)

The staged Web and Windows PCKs match at SHA-256 `F66E1FA19548DA901B927E99346B450BE8A1B0BBC745BA525CDCE945AD68AE5A`. All archive members match the unpacked files. The final source tests again passed all five suites and the Windows pack reached scene-ready as a headless package smoke check. [Release verification](docs/evidence/goal-01/README.md#recovery-packages)

Chrome 158 and Edge 158 both passed the recovery controls and persistence route with zero console errors. Each used a clean profile to capture aim, move, equip, cast, safely release and recapture, and author, cast and reload an Aethari working. Chrome also produced a separate decoded recording of the assisted encounter. [Chrome controls](docs/evidence/goal-01/web-release-controls-verified/web-check.json) · [Edge controls](docs/evidence/goal-01/web-release-controls-edge-verified/web-check.json) · [Gameplay recording](docs/evidence/goal-01/web-release-encounter/stillwater-gameplay.webm)
