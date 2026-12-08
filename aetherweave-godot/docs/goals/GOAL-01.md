# Goal 01 · The First Weaver

The readiness work carries into [AW01 and AW02](../PLAN.md). The [active ledger](../../STATUS.md) owns closure and next actions.

[Foundations for Book I](STORY-READINESS.md) tracks the superseding pre-story completion goal from this slice through the combat and release decisions.

The single-Hollowfang Stillwater route is the launch fixture. G03.2 exercises Sporewisp in Weavers’ Field, where its locked shot can be interrupted, evaded or intercepted with physical cover. [Combat plan](../PLAN.md#g03--combat-vertical-slice-stillwater-arena)

## Traveller and regional colour review

- [x] Build an editable, skinned Blender Traveller from the supplied review reference. Retain the shared humanoid skeleton and hand, cloak and equipment attachments.
- [x] Use Forest, Water, Volcanic and Gravity swatches, with an Eldritch drain that also reaches active magic. Preview each under the same camera in Stillwater.
- [x] Render the playable protagonist from front, profile and the normal rear gameplay camera. Verify the staff, animation and gameplay contracts and record native and browser results.
- [x] Record positive player feedback on the Traveller and regional colour direction.
- [x] Compare first draw and steady frame pacing on the same Stillwater route with procedural actors, the Traveller alone and both skinned actors on Windows and served Web. [Actor profile](../evidence/actor-profile/README.md)
- [ ] Reach the platform frame-pacing targets and finish the deformation review with the skinned Weaver as the launch default.

The supplied turnaround describes a proposed young travelling scholar. Keep progression costumes and exposure-driven changes as separate concepts until their own review. [Playable assets and evidence](../evidence/traveller-colour/README.md)

The active art checkpoint includes detailed woodland in the normal Stillwater scene and a playable Blender skin for three human roles. The player art gate and frame-pacing targets remain open. [Woodland review](../evidence/woodland-detail/README.md) · [Humanoid roles](../evidence/humanoid-roles/README.md)

## Character motion pass

Review the human jump, changing direction, cloak response, Hollowfang gait and lunge, and rival footwork in motion. Preserve collision, cast permissions, and the existing art identity. Compare the same playable route and verify motion on the Compatibility renderer.

## Field physics pass

Resolve contact, heat, wetness, impulse and sustained area exposure on the physics tick. Compare projectiles and Force at near and far range. Verify a ground jump can clear a low attack, and preserve the original ring alongside an authored filled disc.

## Prepared workings

[G02.6](../PLAN.md#g02--shared-spell-compiler-and-field-runtime) · In Stillwater, K opens the prepared slots with the current working focused. Arrow keys and Enter or a slot number equip through the existing loadout. Escape keeps the previous working. Confirming a choice leaves the Aether reserve and authored expressions intact.

The [headless Stillwater test](../../tests/prepared_tests.gd) sends keyboard events through the normal scene and checks the selected plan, reserve, saved workings, and transition to the Grimoire. It passed against source and the `story-foundations-11` Windows resource pack. Desktop and browser input checks are pending.

## Spell and combat showcase

Add an optional open field beside the existing Stillwater entry point. Prepare six learned expressions and use the normal compiler, field and Grimoire. Compare projectile shapes, sweeping water, temporary cover and fire circulation against approaching Hollowfangs and a rival Weaver. Keep the visual dodge independent of movement physics. Capture the six casts, dodge and an integrated fight before marking the showcase reviewed.

Play from normal launch. Walk through the grove, approach the arch, read a lunge, dodge or interrupt, author a working and defeat or retry the Hollowfang. The acceptance unit is the integrated scene.

| Workstream | Delivered in source | Verification gate |
|---|---|---|
| G00 | Independent project and export presets, inventory, contract copies, fixtures | Test runner, actual Web and Windows launch |
| G01 | Seed-71 ink clearing, traveller and articulated beast, pond, architecture, grass, rigid props | Captures, reticle and movement on each platform, density/performance review |
| G02 | Aethari compiler, learned/attuned author checks, Grimoire, loadout, field execution | Legacy fixture comparison, web capture/equip/edit/cast, collision and reserve tests |
| G03 slice | Telegraph, physical lunge, interrupt, dodge, defeat, retry, moving sustained ring | Actor tests, gameplay evidence, frame timing and visual review |

The wider PLAN.md milestones include more encounters, full input remapping, user testing and a migration decision. Those remain distinct from the single-Hollowfang slice. See STATUS.md for measured results and unresolved gates.

## G01-A handoff

The player launched and reviewed the original Stillwater build. Both export pipelines ran, the normal scene supported an assisted Hollowfang defeat, and the compiler, actor, field, book and integrated encounter suites passed. The player accepted the technical progress and requested a dedicated visual milestone. [G01-B](GOAL-01B.md) owns the art revision, new captures and current acceptance gate.

## G01-B verification checkpoint

The foreground vegetation study compares the verified Living Ink atmosphere build against a mature bank-oak canopy and wetter-bank understory. Keep the seed-71 route, pond, tree collision and atmosphere settings fixed. Review matching opening and pond views, then exercise the shipped study on Windows and Web before considering main-scene integration.

Living Painted World is the current Stillwater visual candidate. Its native and served Web measurements, camera comparisons and regression results are tracked in [the Living Painted World evidence](../evidence/living-painted-world/README.md) and [the active G01-B checklist](GOAL-01B.md#living-painted-world).

The Aether is Colour refinement keeps its environment geometry and separates bound matter, living pigment, characters and Aetheric activity in presentation. Living Ink opens at 60%. The review compares four presets with matched idle and active spell views.

The recovery packages under `builds/goal-01/` share one resource pack. The pinned source runner passed all five suites, and the Windows fullscreen timing has exact 1920 × 1080 framebuffer evidence. The served Chrome export recorded a walk toward the arch, lateral dodge input, assisted Hollowfang victory and retry. Startup shader preparation mitigated the largest Web stalls. The performance floor, player art approval and firsthand combat readability remain open. [Current verification](../../STATUS.md#g01-b-recovery-checkpoint) · [Evidence](../evidence/goal-01/README.md)

The refined Living Ink palette runs in the normal scene as part of [G01-B Living Manga](GOAL-01B.md#palette-refinement). The richer candidate opens at 70%. The first palette build at 50% provides the baseline for the [matched material study](../evidence/living-manga/art-refinement/README.md).

The player accepted the palette as the art baseline and requested a Stillwater character and manifestation pass. Refine the Weaver and keeper, stage Duskfang as a distinct mature wolf, and use the Weaver’s grounded staff as the origin for cast formation and launch. Keep the same scene, spell grammar, cover rules, reduced-effects option and encounter progression. [Character and manifestation gates](GOAL-01B.md#character-and-manifestation)

| Acceptance area | Current evidence |
|---|---|
| Playable exports | The staged Windows and Web archives passed byte-level verification and both packages launched from their normal entry points. |
| Movement and encounter | Chrome verified the assisted integrated route. Windows desktop input verified capture, cast and release. Native held movement, dodge and unaided encounter play remain open. |
| Authoring and persistence | The compiler and Grimoire suites passed. Chrome and Edge verified in-game authoring, casting and reload in isolated profiles. Native profile persistence through the packaged UI remains open. |
| Visual quality and feel | Fixed-view comparisons, fullscreen captures and a decoded Web gameplay recording are available. User approval and unaided lunge readability remain open. Close foliage can obstruct the camera. |
| Performance | Exact-output Windows and Web timing samples are recorded. The investigated Web spell-link stall was mitigated. Steady 60 FPS native and the 30 FPS Web floor remain open. |
