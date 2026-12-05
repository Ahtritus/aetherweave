# Stillwater · Living Manga

## Living Ink environment and asset library

The normal seed-71 launch should show organic landmark crowns, irregular pond banks and graded foreground, woodland and mountain layers. Living Ink stays at 60%. F2–F5 compare the existing atmosphere profiles and F7 compares vegetation from the same camera. Weavers' Field and the procedural combat rigs remain available through the existing session.

- [x] Reproduce the bank baseline and verify a recoverable source archive before edits.
- [x] Process representative Blender assets and approved open assets into the shared library. Record source, licence, stable IDs, budgets and reproducible export commands.
- [x] Compare daylight at the same opening, close oak and pond-bank cameras. Check silhouette gaps, cast/contact shadows, visual shoreline and movement readability.
- [x] Verify the normal Windows and served Web exports, compile and combat regressions, both scene entry points and the atmosphere and vegetation controls.
- [x] Record a separate gameplay route and matched capture-free timings. Profile the earlier browser outliers and record the verified link-query contribution and unresolved timing tail.
- [x] Render the isolated skinned humanoid candidate and verify deformation, attachments, clip imports and texture budget.
- [ ] Obtain player visual acceptance and verify sustained performance targets.

[Environment review](../evidence/living-ink-environment/README.md) · [Humanoid pilot](../evidence/humanoid-pilot/README.md)

## Aether is Colour

- [x] Keep the dense Stillwater environment and revise the material palettes around Aetheric activity.
- [x] Open Living Ink at 60%, preserve Pure Ink and Full Colour, and add Atmospheric Colour.
- [x] Compare the four looks across identical cameras in both idle and live spell frames.
- [ ] Player review of Living Ink and Atmospheric Colour as the long-term default for peaceful regions.

[Comparisons and verification](../evidence/aether-is-colour/README.md)

## Living Painted World

The reference video sets the direction for Stillwater's meadow colours, pooled tree shade, irregular woodland silhouettes and blue distance. Keep the existing Compatibility renderer and Stillwater layout. Review each stage on the existing seed-71 trail, pond, cottage and portrait cameras at the same lens, preset and framebuffer.

- [x] P0 meadow. Give the land its own continuous grass material, retain the dirt trail and silt bank, and compare dense, spatially batched curved grass against the same ground with cover hidden.
- [x] P0 woodland and light. Keep procedural branches, build overlapping crown layers and switch to simpler foliage at distance. Tune the diffuse lighting, contact shadows and hazy daylight using the same cameras.
- [x] P1 surface refinement. Refine water, rocks, distant ridges and paving, and compare against P0.
- [x] P2 manifestations. Use the existing compiled profiles for formation, active energy and residual effects. Verify sustained ring phases and live projectile presentation.
- [x] Run source, Windows and Web checks and record frame times, draw calls, vegetation counts and remaining art/performance decisions.
- [ ] Obtain player artistic acceptance and confirm sustained Web frame pacing.

[Matched plates and measurements](../evidence/living-painted-world/README.md)

The G01-A playtest found that the clearing read as a grayscale prototype. The reviewer recognized the path, cottage, arch, moving grass and coloured fire ring. The new gate is an illustrated woodland with readable depth and material, a recognizably human traveller and a coherent magical accent. Keep the same map, seed, encounter, grammar and normal entry point.

| Gate | Evidence required |
|---|---|
| Materials and lighting | Side-by-side fixed-view captures of silhouette ink, light-dependent hatching, midtone control, surface marks and contact shadows |
| Woodland | Foreground canopy, branches, bark, ferns and litter distinct at play distance; foliage movement and density measured |
| Built and natural space | Compare cottage, water and horizon plates; brushwork remains anchored while moving |
| Character and magic | Front-facing portrait and back silhouette, live walk/cast, impact and sustained ring with reduced effects support |
| Integration | Source suites, packaged Windows and HTTP Web interaction, browser recording and performance logs |
| Artistic acceptance | Distinguish technical delivery and visual review; retain the user's art gate pending their review of the new frames |

Sequence for the active Stillwater arc is G01-A technical foundation, G01-B Living Manga, G01-C Magic Manifestation, G01-D Combat Feel, then G02 The Duel and G03 The Emberhart. The numbered tasks in the original PLAN.md are retained as historical engineering checklist IDs.

Before plates are rendered from the saved G01-A pack. tools/plates.gd supplies identical coordinates and lens for the new plates. docs/evidence/living-manga contains the source images. Baseline browser and native play screenshots preserve the HUD and gameplay framing separately from the no-HUD plates.

## Evidence delivered

- [x] Four matched before/after plates from real Godot renders, including all original-size PNGs.
- [x] Browser recording of an assisted victory, sustained ring, movement and Grimoire. VP8, 1280 × 720, 16.4 seconds, verified by decoding.
- [x] Independent visual review and corrections to paving, horizon, cloth/face readability and effects.
- [x] Compiler, authoring and persistence, field physics, actors and integrated encounter tests.
- [x] Browser capture-only click, movement, spell switching and authored spell save/equip/cast/reload in Chrome and Edge. The assisted mouse-aimed combat and retry route ran in Chrome.
- [x] Profile and address the first-cast shader-link stalls on the moving, two-cast browser study. The recovery package measured a 151.1 ms cold maximum, down from 7977.3 ms on the prior package. The cold and warm experiment traces and a separate cold package run are preserved. [Profile and timings](../evidence/goal-01/README.md)
- [ ] Verify sustained Web frame pacing on the reference device. The recovery package's cold moving run averaged 31.88 callbacks/s at 1280×720, with a 49.9 ms p95. The warm experiment ranged lower under another run.
- [x] Measure native performance at a verified 1920×1080 framebuffer. Both fullscreen PNGs from the recovery build are exactly 1920×1080. The separate capture-free run on GTX 1650 measured 16.676 ms median, 18.210 ms p95 and 19.605 ms p99 across 489 samples. Sustained 60 FPS remains unverified. [Timing and framebuffer evidence](../evidence/goal-01/native/20261205T092902202Z-1920x1080/native-timing.json)
- [ ] Player artistic acceptance of this revised build.

Find the matched plates and remaining art debt in [the Living Manga review](../evidence/living-manga/README.md). The recovery route adds an actual Web walk, lateral dodge input, assisted victory and retry. It also exposed camera occlusion when aiming near a tree after the dodge. Gameplay feel and counterplay readability remain review items. [Updated export evidence](../evidence/goal-01/README.md) · [Development handoff](../HANDOFF.md)

## Palette refinement

**G01-B Palette** runs in the existing Stillwater scene. Player feedback on the first palette build selected the 50% view as the visual direction. The richer candidate launches experimentally at 70% and keeps 50% as the normal-region comparison. [Art direction](../ART-DIRECTION.md) · [Matched refinement captures](../evidence/living-manga/art-refinement/README.md)

- [x] Add Pure Ink, Living Ink and Full Colour through the existing material families. Living Ink now opens experimentally at 70%. The live development selector and 0–100% World Saturation control start at each preset's value. Active and latent Aether have their own swatches.
- [x] Keep one presentation-level configuration for environmental saturation, lighting, colour temperature and anomalous distortion. Allow region defaults and time-varying narrative overrides, with Aetheric Exposure able to supply a future modifier. Add a smooth, reversible colour drain preview in Stillwater. Keep campaign regions and Exposure gameplay in their future milestones.
- [x] Preserve contours and tonal depth across the full palette range. Check the contour pass at higher material chroma, where the earlier mask weakened ink on coloured surfaces. Verify both native and Web exports through Godot Compatibility.
- [x] Extend `tools/plates.gd` to capture the trail, pond, cottage and portrait in all three presets at the same seed 71, camera positions, 57° lens, viewport, pose, scene state and animation phase. Capture resting scenes and an additional matched Firebolt shot at the same cast moment in each preset. Store original PNGs, capture settings and side-by-side plates under `docs/evidence/living-manga/`.
- [ ] Review the plates and live play for manga identity, path and silhouette readability, atmosphere and depth, and contrast between ordinary materials, latent traces and active magic. Firebolt should be the strongest colour accent in every preset. Record the trade-offs and choose a permanent default after review.
- [ ] Compare capture-free frame timing and cold startup and first-cast behaviour with the review build on the same hardware, resolution and route. Exercise normal launch, movement, aiming, casting, the encounter and retry with the active Web and Windows packages, and repeat the browser checks in Chrome and Edge. Record any regression against the existing [platform evidence](../evidence/goal-01/README.md).

## Character and manifestation

- [x] Deliver distinct faces, proportions and gear for the Weaver and keeper. Show the Weaver’s staff in-hand and separate its crown from the shoulder silhouette. [Compared assets](../evidence/living-manga/characters/characters-comparison.jpg)
- [x] Aether forms from the staff crown. Bolts originate there while camera aim, cast cost, collision, cover and interrupts follow the field rules. A staff through a wall cannot cast past cover.
- [x] Duskfang, the Stillwater Hollowfang, has defined hocks, paws, fur direction and muzzle. The rig shows the stalk, loaded shoulders, committed lunge, close snap and recovery. [Attack poses](../evidence/living-manga/characters/motion-comparison.jpg)
- [x] Vivid Aethari seals, nested curves and projected four-dimensional geometry distinguish spell formation, contact and sustain. Local optical distortion respects reduced effects and stays in the current Compatibility render path. [Spell plates](../evidence/living-manga/characters/magic-comparison.jpg)
- [x] Compare matched portraits, beast and spell captures with the accepted Living Ink pack. Verify the assisted Chrome encounter, Edge controls and persistence, six source suites, native fullscreen and capture-free timing. Sustained performance targets remain open. [Verification evidence](../evidence/living-manga/characters/README.md#verification)
- [ ] Player review of the characters, close-range counterplay and spell readability in the revised build.
# Woodland detail review

- [x] Compare artist-authored deciduous foliage with the previous crown on the same camera and lighting.
- [x] Process and reuse CC0 Quaternius and Poly Haven sources in the normal Stillwater scene.
- [x] Run the six source suites and verify the exported Web atmosphere, movement and F7 controls.
- [ ] Confirm browser pacing against the 30 FPS target and obtain player artistic acceptance.

[Woodland evidence](../evidence/woodland-detail/README.md)
