# Aetherweave production milestones

The [Master Bible v2.1](Aetherweave_Master_Bible_v2.1.md) owns milestone dependencies and acceptance. [Status](../STATUS.md) owns live checks and next actions. The G00–G10 sections below retain earlier test criteria, scope and evidence for traceability. Their proposed road-first production sequence is superseded.

| Milestone | Earlier work and scope |
| --- | --- |
| AW00 and AW00-C | G00 bootstrap, migration and inventory are baseline evidence. Reconcile current systems, story, source, builds and verified work. |
| AW01 | G01 and G01-D player, camera and motion, G01-C and G02/G02.6 spell authoring, SR-01 and SR-02. Carry forward the verified SR-03/G02.8 save gate. |
| AW02 | G03 and SR-04/05 field, duel and Emberhart. Native regressions and human reviews remain open. Web work resumes once the native game is ready. |
| AW03, AW03-V and AW03-C | Build the minimum narrative systems alongside AW04. Apply the hybrid Illustrated Fantasy calibration to shared assets and start casting, movement and composition proofs with supported spells in the Playground. |
| Developer Playground | Reuse Stillwater, Weavers’ Field and Emberhart. Build bounded respawning, configurable encounters and a larger traversal environment independently of the campaign. |
| AW-R | Add the separate Return ledger before the first campaign use, preserving existing snapshot and reward behavior. |
| AW04–AW06 | Produce the chronological village/witch, apprenticeship/departure and wilderness/tablet slices in order. |
| AW07–AW09 | Adapt compatible G04–G08 material into the Alderwick/Veilgate arc, then Mereth and Academy admission. AW09 owns the Book I release gate. |
| AW10–AW13 | Later Books remain deferred until their production gates and owner decisions. |

Mark existing verification against its actual build. Windows, Web, source and human evidence stay distinct. Refer to the [reconciliation](RECONCILIATION.md) for the current system inventory.

## Working method

The owner accepted the hill route as the baseline for another refinement pass. Start the next session with an uninterrupted Windows playthrough of the revised village prologue. Check escort recovery, piggyback contact, hill wayfinding and save/resume before adding the first day as an attendant. [Session handoff](HANDOFF.md#next-session--village-hillside-baseline--8-december-2026)

Run three concurrent development tracks with rolling priorities of roughly 60% campaign, 30% Playground and 10% verification and maintenance. Start with the first village errand and movement, then the observation lesson and return. Grow the Playground from its existing Field and trial, using the shared spell and encounter systems. Record a milestone and expected observation for each change. Use normal play paths to verify releases. Keep prior tests, source, assets, saves, recovery points, evidence and deployments. Reopen only affected gates and record the blocker, measured behavior and next step.

Record paths, commands, exit results, scenario, expected and observed outcomes, engine, hardware and render settings. Capture rendered gameplay for player-facing milestones and distinguish automation from independent play. Verify the Windows export during native production. Record outstanding Web checks in the gap register for the secondary release phase. The historical G-series Web requirements below describe their original acceptance scope.

## G00 · Clean project and migration inventory

**Outcome:** independent Godot 4 project, tested export pipeline, audited references. No port of the entire town yet.

- [x] G00.1 Inspect legacy git status, branch, history, README, AGENTS, STATUS, PLAN, GAME-BIBLE, historical files and actual design specs. Inspect entry points, compiler/engine/field, live adapter, spell profiles, quests/save tests, road, town, Stillwater shaders/models/rig and credits. Record a source commit and dirty-state inventory without resetting/stashing/changing it. Preserve a read-only reference checkout/worktree. New project in separate workspace/repo or isolated directory with its own project root; don't overwrite the public release.
- [x] G00.2 Create migration inventory with source path, behaviour, test, asset provenance, reuse/port/rebuild/defer decision and new owner. Locate exact MAGIC, LEXICON, SPELL-ENGINE, CASTING, PRESENTATION and INK-PROTOTYPE files if available. Copy them to the new project with provenance and annotate conflicts; don't reconstruct missing rules from memory. Catalogue old saved schema and examples. Run legacy tests/build if environment permits, record actual results and compare to historical status.
- [x] G00.3 Select a stable standard Godot 4 version with GDScript, Compatibility renderer and matching web/Windows export templates. Pin version, record executable and exact install prerequisites. Set up project.godot, input map, folders, version control exclusions, main scene and debug arena entry. No C# or required native extension. Create new AGENTS.md/STATUS.md using legacy workflow, new IDs only.
- [x] G00.4 Establish headless test runner, minimal CI or local scripts, export_presets.cfg (Web single-threaded and Windows Desktop), no secrets. Build both, serve Web over HTTP; launch on actual Chromium and native Windows, validate WASM asset loading and browser console. Note if platform not available; keep relevant checks open. Verify capture on user click, Escape release and audio gesture. Keep legacy Pages unchanged.
- [x] G00.5 Export portable golden fixtures for compiled normalized spell plans, invalid grammar/attunement/target/range/reserve, costs, magnitude and property effects from actual JS tests. Include exact expected results and source revision, units, numeric tolerances and fixture generator where feasible. Tests should not require the JS app during ordinary Godot runtime. Do not assume source snippets cover all words.
- [x] G00.6 Record a repeatable old Stillwater comparison route (fixed buffer, camera, movement, cast sequence, enemy-free baseline), with CPU/GPU/quality and frame timing. If old runtime unavailable, preserve historical numbers and mark comparison blocked, not measured. Document new target device(s), web baseline and portability risks.

## G01 · Stillwater: movement, art and physics foundation

The optional Weavers' Field exercises six compiled working shapes, a two-wave fight and directional dodge refraction. [Showcase acceptance](goals/GOAL-01.md#spell-and-combat-showcase)

**Depends on G00.** First recognizable playable scene. Minimal greybox before expensive visual polish.

- [ ] G01.1 Create scaled pond, stone path, bank, cottage, clearing, movable pebble/beam, training wall, target markers, player spawn and boundaries. Use stable IDs and property data. Collision, pathing, slope and water boundary tests; no blocking invisible props. Recreate legacy scene composition rather than invent unrelated art.
- [ ] G01.2 Implement CharacterBody3D walking, sprint, dodge, movement-relative orientation, idle and stop. Camera-relative WASD, independent mouse yaw/pitch, visible traveller, centered reticle, camera collision/recentering. Verify 720p and 1080p window, trackpad/mouse, multiple continuous rotations, moving and turning simultaneously, pitch reversal, first click capture-only, pause, Esc, loss of focus, re-entry. No cast while capturing.
- [ ] G01.3 Implement reusable camera ray and caster-to-target validation, pinned object option, hover/interact prompt, line-of-sight and fixed vs movable target fixture. Physics queries separated from pure magic; collisions use layers/masks. Check cover from either side and camera-offset aim.
- [ ] G01.4 Recreate monochrome ink surfaces, detailed organic grass blades, flowers, exposed roots, layered leaves and wind; use MultiMesh/batching/spatial culling/LOD or equivalent. Texture/style detail stays anchored to world surfaces. Define shared Compatibility shader fallback; no mandatory postprocess unavailable on web. Prove neutral world and independent density/resolution controls.
- [ ] G01.5 Articulate traveller with reusable rig, clothing layers, readable face/hair at close range, cape movement, walk/run/dodge/cast poses and smooth transitions. Use imported licensed assets or procedural mesh/rig as appropriate; don't mistake temporary capsule/flat cards for final fidelity. Localized water, cottage architecture, shadows, ambient life and pond keeper. Compare against original Stillwater images/source.
- [ ] G01.6 Add basic HUD, accessibility (remappable movement/aim/cast, mouse sensitivity, reduced flash/shake/motion, captions, volume), UI focus and pause. Show actual render size, frame times and quality; test browser and desktop. Profile movement, not only spawn. Record visual compromises and actual performance.

## G02 · Shared spell compiler and field runtime

**Depends on G00 fixtures, G01 target interface.** Preserve the invention premise before content expansion.

- [x] G02.1 Define typed/versioned word/recipe/plan data and pure GDScript parser/normalizer/validator, stable word IDs and aliases. Port Keth Torr Tov. Distinguish syntax, unsupported composition, missing word, unknown attunement, incompatible target. Match golden plans including quantity/range and defaults. No arbitrary code or name-driven dispatch.
- [x] G02.2 Implement explicit knowledge states (discovered, deciphered, attuned, learned recipe), permission to invoke taught recipe and edit known words, and stable character, slot and save IDs. Verified that learning a recipe leaves its words at their existing states, a rename retains the learned recipe, and an authorized edit retains its prepared slot. The campaign checkpoint restores knowledge and permission by character and recipe revision. [Grimoire permissions](evidence/story-foundations-03/README.md) · [Checkpoint restoration](evidence/story-foundations-04/README.md)
- [x] G02.3 Implement cast request, preview, eligibility, quote, reserve commit, execution and effect events. Keth Torr Tov costs 5 ae, 6 m max, pushes eligible movable target away. Match fixture tolerances. Fixed, 6.001 m, invalid line of sight and insufficient reserve reject with no spend/effect; named and authored versions agree. Success consumes once.
- [x] G02.4 Port Firebolt and Waterbolt from actual supported grammar and effect profiles. Travel from caster, collision, miss consumes cost once, occlusion, impact property effects, water extinguishes compatible fire, temporary projectile water is not inventory creation. Implement health/damage rules only as needed. Test learned vs authored and renamed recipe parity.
- [ ] G02.5 Shared visual execution consumes compiled parameters/events. Formation glyphs, manifestation, travel, real impact, aftermath and release; distinct Force, Fire, Water looks. Show wet marks, burn effects and local colour/light; return ordinary scene to neutral. Verify collision feedback and reduced flash/motion in both render targets.
- [ ] G02.6 Grimoire meaning tiles, explicit phrase input, reading, diagnostics, costs/range/target/upkeep, inscribe and ready, edit, 1–8 equip, K prepared, V Quick Weave, center reticle cast. Test menu cancel/focus, invalid text, selection never spending, one action per click, keyboard-only menu navigation. Use same compiler for all entry points.
  - [x] Verify the K prepared picker through keyboard focus, cancellation, equip, Grimoire handoff and safe pointer recapture in Windows and served Chrome. [Prepared picker route](evidence/story-foundations-11/README.md#prepared-picker)
- [x] G02.7 Port Min/Ghar and five magnitude tiers with separate essence strength and form size. Verified timed and sustained Light, self binding, initial and upkeep prices, release, anchor loss, depletion and checkpoint cleanup. The Windows pack rendered the authored light on the Stillwater path. Served Chrome verified authoring, motion, upkeep, release and load. [Light and magnitude evidence](evidence/story-foundations-13/README.md)
- [x] G02.8 Add versioned save foundation and checkpoint, browser storage detection/recovery, native local files, atomic backup strategy, tests for malformed/old versions and idempotent rewards. Save knowledge, recipes, slots and flags; clear transient objects on load. Separate test and campaign slots. Old JS save import is optional, untouched; document fresh campaign and any migration adapter independently. [Stillwater checkpoint study](evidence/story-foundations-04/README.md)

## G03 · Combat vertical slice: Stillwater Arena

**Depends on G01/G02.** Goal: make the game's most important 5–10 minutes fun, not a feature checklist demo. This is the engine decision gate.

- [ ] G03.1 Build combat loop: health, aether, tonics, stamina/cooldown only if justified, tell → windup → committed attack → recovery, dodge window, hit feedback, defeat/retreat and safe retry. A free non-magical recovery/escape option prevents zero-aether deadlock. Tune with measured play.
- [x] G03.2 Hollowfang uses a physical lunge and Sporewisp uses a locked, compiled projectile. Verify shape-based tells, misses, dodge, interruption, cover, pathing around stone, reserve recovery, reset outside the lane, defeat and retry, and victory with an ordinary loadout. [Beast evidence](evidence/story-foundations-07/README.md)
- [x] G03.3 Hostile Weaver with limited reserve, shared formation glyphs, a physical dodge and a compiled Water Wall. Verify windup interruption, recovery, flanking, low-reserve recovery, and simultaneous contacts from both casters. [Counterplay evidence](evidence/story-foundations-08/README.md)
  - [x] Friendly spar from Weavers’ Field. Verify nonlethal win and loss, independent rival reserve, retreat, rematch and return to the field. [Spar evidence](evidence/story-foundations-05/README.md)
- [x] G03.4 Shared Ring, Revolve and Bind for authored Fire and Water. Verified stationary and following anchors, an empty center, swept contacts, expiry, release, cost, upkeep and depletion. Both manifestations render in Compatibility. [Ring evidence](evidence/story-foundations-09/README.md)
- [x] G03.5 Heat, wetness and cooling use the shared field. The pond quenches fire and conjured Water wets dry terrain. The compiled Water Wall intercepts projectiles from both sides and protects against Fireball splash. Verified with prepared workings, authored variants and the ordinary duel. [Field evidence](evidence/story-foundations-09/README.md) · [Duel evidence](evidence/story-foundations-08/README.md)
- [x] G03.6 Create the compact Emberhart trial with a telegraphed charge, directional wave, phase-specific hazards, and recovery. Verify retreat, defeat and retry, reduced effects, victories with prepared Fireball and authored Water, and a guaranteed once-per-session trial reward. [Emberhart evidence](evidence/story-foundations-06/README.md)
- [ ] G03.7 Polish action spectacle: layered seals, element-specific geometry and particles, strong impact/audio, brief optional camera impulse/hit-stop, environment response, safe flash and simultaneous casts. Use stable event IDs, hard budgets and cleanup. Compare powerful vs small spell with distinct dynamics not only scale. Ensure reticle, tells, character and hazards remain readable.
  - [x] Verify a compact Firebolt impact and a wider Greater Fireball rebound with a pressure wave. Exercise the limits for particles, spell lights, decorative accents and audio, ordered presentation IDs, and reduced-motion dodge and cleanup. [Combat feedback and timing](evidence/story-foundations-10/README.md)
- [ ] G03.8 Gate: compare Stillwater with old Three.js matched baseline and new combat route with fixed resolution, same hardware/settings. Capture median/p95/p99 frame times, cold load/package size, memory, draws, gameplay results. Targets: 1080p 60 FPS native on agreed capable device; Web 720p/1080p smooth, 30 FPS lower-spec floor and 60 FPS on suitable device; no hidden resolution difference. Actual target hardware stated. Profile moving, turning, several casters and boss. If budget missed, document bottleneck, improve or explicitly reconsider migration before bulk port; no invented results.
  - [x] Verify the short native Stillwater route with a fixed 1920 × 1080 render texture and same-process readback. Record a 16.63 ms median and 17.81 ms p95 on GTX 1650.
  - [x] Isolate rendering cost in the Web Stillwater study at 1280 × 720. Hiding the visible characters raised moving cadence to 42.99 callbacks per second. The full scene remains below target. [Performance evidence](evidence/story-foundations-11/README.md)
  - [x] Compare the skinned Weaver and Keeper separately at 1280 × 720. Hiding the Weaver raised moving cadence to 38.3 callbacks per second, against 15.9–17.0 with both visible. Hiding the Keeper alone measured 15.8. [Character split](evidence/story-foundations-11/README.md#character-and-world-isolation)
  - [x] Isolate the skeletal update and test animated shader skinning. Holding the pose raised the moving browser cadence from 17.93–18.61 to 36.41 callbacks per second. The first animated shader prototype reached 28.90–29.16 with the skinned Weaver visible. [Skeletal rendering evidence](evidence/story-foundations-12/README.md)
  - [x] Repeat the default skinned 720p Stillwater movement route on the current Web pack. The two runs reached 31.98–35.12 callbacks per second on Vega 8 with p95 at 33.5–49.9 ms. The matching Windows pack measured 16.73 ms median and 19.85 ms p95 at 1080p on GTX 1650. [Current export timings](evidence/story-foundations-12/README.md#current-windows-and-web-packs)
- [ ] G03.9 Run an unprompted participant through movement, spell switch, duel, beast and authored edit. Record if they understood cause/cost and chose to modify a spell unaided. Get user review of visuals and feel. Proceed to story only after explicit migration/quality decision; retain old game as playable fallback. If participant or user review unavailable, leave open and do independent improvements.

## G04 · Book I road and arrival

**Depends on G03 gate decision.** Use a normal standalone chapter entry. A brief context handoff supports the existing road scope before production of the full village and wilderness sequence.

- [ ] G04.1 Main menu entry, continue, captions/sound/reduced motion and a separate standalone save context. Use the player-paced Age of Embers reader and a short journal recap for the traveller's home, first working and Mereth goal. Reader skip and replay preserve entry state.
- [ ] G04.2 Forest road with Halden and crew, conflicting reports, river crossing and standing stone. Use S01–S03. Seed journal provenance and the three first-working attunements. Compose, practise on the pebble, then Push the timber with the 5 ae/6 m reference profile and a local charge for retries. Workers build the deck visibly and pay once. Test early inspections, mid-handoff reload and a viable route at low reserve.
- [ ] G04.3 Caravan defence S04. Provide an accessible practice target and reserve separate from spent bridge charge. If Halden teaches Firebolt, grant its exact recipe permission. Keep Hollowfang charge, interrupt, dodge, defence, repel and crew retreat routes viable. Guarantee the physical clue. Target 5–10 minutes from the standalone road entry to the first fight and test slow readers, defeat and retry.
- [ ] G04.4 Travel into Alderwick, town waystone, map, readable silhouette/signage and objective handoff. Safe spawning and return. Test regular launch from road to inn in browser/native with no teleport fixtures.

## G05 · Alderwick living hub, jobs, duel and research

**Depends on G04.** Prioritize a few good activities over a full economy.

- [ ] G05.1 Handcraft town (Willow Inn, forge, mill, shrine, east gate, square, market, watch, homes, path to old arch). Use prior layout as reference, optimize visibility/occlusion and dense foliage. Real doors/interior overhead framing, camera return and collision. Walk all required paths at day/night and both graphics tiers; no world expansion before moving-town profile.
- [ ] G05.2 Elara introduction, repeatable services vs unique dialogue, quest journal, map and separate tracking, prior bell witness, survey evidence. Use stable topic IDs, record read conversations across reload, no repetitive story replies. Dialogue choices focus and input safe. Rest/free hearth, finite cells with confirm/cancel, depleted purse route.
- [ ] G05.3 Ship jobs Cold Iron (fresh heat or Banked Ember), A Light Below (taught/own sustained Light, early cellar solution), Idle Wheel (water/headgate or Miller's Turn). Property-driven completion, real world state and one payment. At least one unlocks night; remaining jobs independent. Give concrete pulse hints with location.
- [ ] G05.4 Short Maeron lesson for Aether terminology and Fire, Water and Launch attunement. Verify the player can author both basic bolts by departure independently of extra jobs or duel result. Preserve the optional Min/Ghar bench and separate light intensity/radius exercise, Rowan demonstration and Bram's supported growth lesson.
- [ ] G05.5 Caelan's nonlethal duel and Roderic's training. Teach dodge, cover, interrupt, prepared switching; loan usable recipe and reserve independent of job choice. Loss allows progression with different dialogue. No lethal outcome in town spar. Optional medicine-cart encounter and guild tracking only after core duel works.
- [ ] G05.6 Steam research: Edric's boiler, Quenching Water and authored fire; gauge explains unsuccessful trial, attune Vanyr on success, author/use Steam on shrine lantern. Parent order independence, unknown parent feedback, once-only knowledge; not required for finale. Ice/Magma/advanced compounds are separate later backlog.
- [ ] G05.7 Port requested spell wheel and selected cast shortcuts, cancel and equip-only behaviour, safe mouse recapture and optional solo slowdown. Persist remaps; prevent Shift sprint/cast conflicts. Quick Weave supported magnitude/Seek extensions only after actual eligibility and source definitions verified.
- [ ] G05.8 Profile real moving town route, inside/outside, multi-caster training, day/night, render presets at fixed buffers. Correct first bottleneck, record actual budget. Verify fresh player finds landmarks and edits spell if interested.

## G06 · First night and town defence

**Depends on G05 core jobs, G03 combat.**

- [ ] G06.1 Rest triggers two identical sequences of three bell strikes and a bounded pulse with suspended rain, silence and altered masonry. Use captions, a visible boundary and a skip-safe reduced-motion treatment. Record the unidentified Rethael trace as evidence. Maeron responds after the earlier foundations lesson. Save before and after and test interrupted playback.
- [ ] G06.2 Stage breach at east gate: one authored encounter with small waves and NPC allies using same field effects. Evacuation, cart obstacle and civilian protection objectives. Player may cast, use Push, carry instruction to watch or clear route. Roderic/Edric/Maeron contribute, no irreversible loss due to exploration delay. Show consequence and guarantee next lead. No large crowds before budget is proven.
- [ ] G06.3 Debrief with Sister Ilyen and Elara, three independent investigation leads, journal records evidence locations and witness boundaries. Track prior bridge/forge/mill clues; ensure quiet/reduced audio path, recovery from defeat and skipped cinematics.

## G07 · Investigations, rival faction and Greywood

**Depends on G06.**

- [ ] G07.1 Against the Current: inspect reversing millrace and emergent channel, stabilize via learned utilities or worker assistance. Record observation and untouched witness location. Reuse existing mill state rather than awarding same job twice.
- [ ] G07.2 House That Wasn't There: altered foundation, light and Push/assistance route, consistent reference evidence. Clear traversal and exit without resource lock.
- [ ] G07.3 A Place for the Missing: Mara's account, unaffected chalk trace, trapped Lysa, rescue or watch evacuation. No child disappearance through arbitrary retroactive erasure. Track rescue independently of clue. Any two of three clues unlock route; all three enrich journal. Test all 6 orders, two-clue pairs, early observations, optional missing rescue fallback.
- [ ] G07.4 Maeron confession, old survey, anchor/reference explanation with limited knowledge. Give Veyra/Open Circle conflict and optional mage confrontation at old arch; choose dialogue, nonlethal defence or evasion. Necessary clue survives fight/retreat/negotiation. Caelan assistance if appropriate, not mandatory duel victory.
- [ ] G07.5 Greywood route: distinct Hollowfang and Sporewisp encounters, cover, optional Rootbound only if budget and mechanics justify. Camps/checkpoint and resource route. Alternate path/evasion; at least one authored spell can solve encounter differently. Journal guidance, death recovery, rewards once.
- [ ] G07.6 Emberhart in its grove (reuse G03 boss). Phase tells and fire hazards, defeat or supported stabilization, no need for a specific authored recipe. Optional arena bypass via surveying route only if clearly staged; record beast outcome and town reactions. Guaranteed gate clue, not random drop. Verify all paths and post-boss save.

## G08 · Veilgate and the last command

**Depends on G07 and required combat primitives.**

- [ ] G08.1 Build old arch and compact dungeon: entrance, relay corridor, sentinels, survey chamber, boss arena and exit. Readable route, cover, physical anchors, safe rest and reticle aim. Show latent Free Aether through compatible rendering. Fight/evade/disable ordinary obstacles. No need for unreleased magic.
- [ ] G08.2 Custodian phases: protection, restoration anchor, reconfiguration, last command. Each phase changes counterplay and telegraphs; implement health and objective gates without name-dependent effects. Attack tells reflect legal compiled expressions. Provide ordinary taught loadout, optional authored solutions, and non-destructive disable route. Retry checkpoint, clean reset, no duplicated reward.
- [ ] G08.3 Read the command, reference and anchor from collected clues and local inscription evidence. Let the traveller recognise Rethael at the device and record it in the journal without changing cast permissions. Explain the costs of repair, containment and destruction. Make all three selectable through ordinary manipulation or an accessible equivalent.
- [ ] G08.4 Implement each ending as one atomic outcome; restore safe town, preserve completed discoveries, clear transients. Visible mill/crossing/notice and affected resident/inn responses; follow-up faction interests. No duplicated payout or contradictory choice on reload. Rescue fallback resolved before commitment.
- [ ] G08.5 Rowan final scene, Halden's onward passage or directions to Mereth, distant construct hook, standalone credits and later exploration. Outcomes inform dialogue while leaving the route and Academy eligibility available. Test all endings, any two clues, peaceful and combat paths, duel results, early jobs, depleted resources and save/reload.

## G09 · Complete Book I release

**Depends on G08.**

- [ ] G09.1 Full fresh unprompted standalone Book I run from menu to ending on desktop and web. Target 90–150 minutes for the chapter and first fight within 5–10 minutes from the road entry, subject to pacing. Measure the eventual integrated opening separately. Record detours, dialogue fatigue, time-to-cast and player understanding.
- [ ] G09.2 Audit shipped lexicon: for each supported word, source, eligibility, examples, cost, field effect, diagnostic and obtainable unlock. Only expose supported composition; note missing 35-word legacy coverage and planned later scope. Test compiler limits for clauses, branches, children, simultaneous effects, sustain and invalid inputs. If THEN/On Impact ship, frozen hit point, exactly once, never on miss; no runaway loops.
- [ ] G09.3 Quality pass: camera, spell lifecycle, town/forest/dungeon/night, subtitles, contrast, readable tells, reduced effects, UI sizes/remaps, keyboard/trackpad, audio mute, save corruption/storage failure. Verify actual WebGL 2 browsers (Chromium and Firefox, Safari if available), Windows packaging, browser reload and page origin changes. Test no mandatory install for web. Report unsupported combinations.
- [ ] G09.4 Release reproducible build with version, commit, save schema, licences, asset provenance, known issues, measured hardware and loading budgets. Static web deployment preview with all assets and MIME/cache settings. itch.io HTML5 ZIP root index and native archive; validate unpacked fresh machine. Do not publish or overwrite legacy site without authorization. Steam demo/store work only after decision; no promises of platform approval.
- [ ] G09.5 User accepts quality, performance tradeoffs and release scope; tag candidate, keep old Three.js stable, decide whether to switch main public link. Maintain rollback route and separate saves. End with verified chapter, not endless infrastructure rewrite.

## G10+ · Expansion backlog (not release scope)

- [ ] G10.1 Research breadth: Ice/Magma, THEN/On Impact (if deferred), supported ring essences, conditional logic, more field targets and martial lessons. Each new capability needs actual word definition, source, compiler fixture, bounded execution, authored use, UI and visible effect on both platforms.
- [ ] G10.2 Additional Alderwick life: Missing Seal/fair, Lower Sluice, High River adapted without contradictory Sundering, professions, teaching, economy, side quests and travel. Do not import obsolete canon wholesale.
- [ ] G10.3 Integrate the village and wilderness opening, then follow The Broken Road to Mereth and Academy entrance. Use the [campaign dependencies](STORY.md#1-chapter-shape) to scope each production increment. Keep portable saves, controller support and native enhancements after web parity. Handle Steam/itch release operations and platform validation on their own scope.
- [ ] G11.1 Authoritative command boundary and deterministic outcomes across visual settings; 2-player host/client cooperative expedition, reconnect, exactly-once casts/rewards, shared rituals. Browser transport chosen after verifying platform constraints.
- [ ] G11.2 2–8 participants, latency, late join, persistence, permissions, recipe attribution and teaching. Public town only after measured capacity and safety limits; late arrivals use Aetheric Echoes.
- [ ] G12.1 Regional economy, world state and Book III+ only after small shared-world success. No MMO scale promise; staged capacity tests, backups, server costs, consent/permissions and bounded PvP precede expansion.

## Stillwater art review gates · 6 December

G01-B established the Living Ink environment and shared Blender asset library. The earlier Living Painted World and Living Manga gates retain their historical evidence. The current story-readiness work continues through G01-C and G01-D. [Environment checklist](goals/GOAL-01B.md#living-ink-environment-and-asset-library) · [G01-C](goals/GOAL-01C.md) · [G01-D](goals/GOAL-01D.md)

- [x] Preserve the played technical build as a visual benchmark.
- [x] Verify the integrated illustrated scene at matched seed, lens and camera positions.
- [x] Verify performance, recordings, browser input, authored spells and combat after the art pass.
- [ ] Obtain player review of the new visual standard before campaign work.
- [ ] G01-B Palette. The Stillwater material palettes and matched viewpoints are ready for review. Choose the permanent default after visual, gameplay and platform review. [Refinement checklist](goals/GOAL-01B.md#palette-refinement)
- [ ] G01-B Character and manifestation. Review the Weaver, pond keeper and Duskfang, then play staff casting and the new close-range snap. [Character and manifestation checklist](goals/GOAL-01B.md#character-and-manifestation)
