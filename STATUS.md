# Aetherweave · Development handoff

**Updated 2 December 2026.** **M01 complete.** Active milestone **M02**. Next ready checkbox **M02.1** in [PLAN.md](PLAN.md).

## Next session

Start M02.1 at the Book I `road` checkpoint. Build the forest road, standing stone, wagon, loose props, damaged bridge and the route to Alderwick through the game view. Keep the prototype reachable through its own launch choice. M02.2 and M02.3 add the playable inscription, crossing and reward.

## Existing prototype

Baseline commit **0361091**. The normal entry is index.html served by serve.cjs. It runs a Three.js local adventure with aimed casting, a grimoire, a field simulation, inventory, dialogue, saved quests and localStorage by seed. The game already distinguishes a taught expression from the words needed to edit it. The previous Alderwick includes a millrace, watchtower, sluice and charter investigation. Their existence does not demonstrate Book I completion.

| Work area | Existing places to inspect |
| --- | --- |
| Parsing, field effects, resource accounting | compiler.js, engine.js, field.js, engine.test.cjs, field.test.cjs |
| Grimoire, shorthand and casting controls | village/palette.mjs, village/word-keys.mjs, village/casting-keys.mjs, village/spell-creation.test.mjs |
| Runtime and research bench | village/live-magic.mjs, village/spell-workshop.mjs, village/live-magic.test.mjs |
| Saves, characters, rewards and quests | village/adventure.mjs, village/adventure.test.mjs, village/world.mjs |
| Normal play, camera, HUD and effects | index.html, village/game.mjs, village/game.css, village/camera.mjs, village/effects.mjs |
| Town art, placement and story | village/town.mjs, village/sprites.mjs, village/art.mjs, village/town-story.mjs |
| Prototype playtest record | [README](README.md), [expedition notes](NEXT-MILESTONE.md), [archived plan](PLAN-HISTORY.md) |

## Verification and open questions

- **Baseline.** On 2 December 2026, `npm.cmd test` passed 66 of 66 tests, with zero failures and zero skips. This measures the existing prototype. Browser paths for the new opening are planned work.
- **Continuity.** Use the caravan/Veilgate Alderwick. Begin with Keth Torr Tov and reserve Rethael for the first night. The lexicon uses the latest Aethari draft's fundamentals and parent combinations.
- **Working design decisions.** Initial Push cost and reach, pulse boundaries, clue threshold, finale outcomes, trial conditions and performance targets are the first testable versions. Adjust them against play evidence in their owning specs.
- **Open observations.** Independent discovery of spell editing by a first-time player remained unverified in the old prototype. Capture that observation with the new bridge and town loops. The reference performance device and final character art are selected during the visual milestones.

### M01.2 browser evidence

- **Assisted fresh play.** Codex in-app browser, 1105 × 840 CSS px, seed `26120203`, normal launch from `npm.cmd start` on port 8128. Used WASD, interactions, Grimoire tiles and hotbar casting. Elowen taught the inherited Push before attunement. Slot 3 moved the crate away, showed the Force contact effect and reported “Pushed Wooden crate · −5.0 ae” as the reserve went from 50.0 to 45.0. Aimed at the fixed well and got “Village well is fixed in place.” Aimed at the same crate after it settled beyond reach and got “Walk closer. Push reaches 6 m.” Both attempts left 45.0 aether. Read the inscription, composed the three tiles, saw “Aether cost · 5.00 ae” and “Instantaneous · reach 6 m,” then saved and renamed `Slide the Crate`. After reloading, slot 4 retained that name and its cast moved the reset crate away with the same effect and feedback, spending 45.0 → 40.0.
- **Assisted low-reserve reload.** Codex in-app browser, 1105 × 840 CSS px, separate seed `26120204`. Prepared inherited Push, used a normal Light cast in the palette to spend 45.90 aether, then reloaded with 4.1 aether. Pointing at the reachable crate triggered “Not enough aether. Draw from the well, buy a cell from Ivo, or rest at the inn.” The crate stayed in place and the reserve stayed at 4.1. Both browser runs used the prototype town's Elowen lesson and loose crate. The caravan crossing and unprompted player observation belong to M02.

## Completed work

Document verification on 2 December 2026 resolved 53 local references, found 47 unique checklist IDs, confirmed M01.1 as the first open item, checked all 35 regional words against 154 distinct lexicon entries and compared the archived plan with the original at the baseline commit.

| Date | Item | Evidence and handoff |
| --- | --- | --- |
| 2026-12-02 | M00.1 | GAME-BIBLE.md and design/ specify the setting, playable chapter, gameplay, Aethari vocabulary and grammar, research, presentation and later shared-world design. |
| 2026-12-02 | M00.2 | Preserved the prior plan as PLAN-HISTORY.md. Added the incremental PLAN, these handoff notes and AGENTS session instructions. Baseline test result above. |
| 2026-12-02 | M00.3 | Added the procedural engine contract and linked it to the bible, magic and graphics specs. M04.6 and M05.7–M05.8 verify world interaction, cross-essence rendering and runtime limits. |
| 2026-12-02 | M01.1 | [compiler.js](compiler.js) registers `keth`, `torr` and `tov` and normalizes text and word IDs to a versioned, caster-relative impulse with an aimed-object recipient. [village/aethari.test.mjs](village/aethari.test.mjs) verifies the translation, name independence, eligible aim default, and indexed missing, misplaced and unknown word diagnostics. `node --test village/aethari.test.mjs` passed 4/4 and `npm.cmd test` passed 70/70. Automated grammar evidence. Live casting and browser verification are pending M01.2. |
| 2026-12-02 | M01.2 | [engine.js](engine.js), [field.js](field.js) and [village/live-magic.mjs](village/live-magic.mjs) compile and execute the same versioned impulse for preview and cast. [village/adventure.mjs](village/adventure.mjs), [village/game.mjs](village/game.mjs) and [village/palette.mjs](village/palette.mjs) expose the lesson, recipe, attunements, preview and reticle. [village/aethari.test.mjs](village/aethari.test.mjs) verifies equal movement and spend at exactly 6 m, rejects at 6.001 m, and checks clearance, reserve, revalidation and recipe reload. `node --test village/aethari.test.mjs` passed 7/7 and `npm.cmd test` passed 73/73. Assisted in-app browser evidence above. [README](README.md) records the controls. |
| 2026-12-02 | M01.3 | [Launcher](village/launch.mjs) selects the campaign and seed. [village/saves.mjs](village/saves.mjs) migrates version-2 snapshots without rewriting the source and stores each campaign independently. Assisted in-app browser at 1105 × 840 on prototype seed `26120203` retained `Slide the Crate` in slot 4, `KET`, 40.0 aether and the practice objective. Selecting the same seed in Book I created 18 crowns, 10.0 aether and empty slots. The Book I snapshot reloaded and appeared in the Book I seed list. [village/saves.test.mjs](village/saves.test.mjs) verifies migration with a remapped word, slot and rune, repeat writes, stale-write rejection and one reward after reload. `node --test village/saves.test.mjs` passed 4/4 and `npm.cmd test` passed 77/77. The Book I road scene is M02.1. |

## Update format

For each completed item append a dated row with its ID, actual change and evidence. Update the top pointer and replace the “Next session” paragraph with the next concrete action. For interrupted work add **In progress**, **Last verified** and **Resume with** under the pointer, keeping its PLAN checkbox open.
