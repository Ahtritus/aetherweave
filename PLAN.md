# Aetherweave · Master development plan

Start with [AGENTS.md](AGENTS.md) for the session workflow and [STATUS.md](STATUS.md) for the handoff. This checklist is the completion record. The [game bible](GAME-BIBLE.md), [magic rules](design/MAGIC.md), [lexicon](design/LEXICON.md) and [presentation spec](design/PRESENTATION.md) define the intended experience. The [prototype review](PLAN-HISTORY.md) and [earlier expedition record](NEXT-MILESTONE.md) document the old game.

## How to use the checklist

Each ID describes one verifiable delivery. Work in listed order unless a recorded dependency permits an independent item to proceed. A checked box means implemented and verified. Record partial work and failed checks in STATUS, with the same ID. New sessions take the first ready open item, finish it through the normal player or developer entry point, check its box and advance the handoff. A milestone ends when all its boxes have evidence. Ranges, player counts and performance targets below are design or test targets until measured.

## M00 · Design and baseline

- [x] M00.1 Record Book I continuity, player loop and end states in the game bible. Specify the opening vocabulary, grammar, compounds, screens and art direction.
- [x] M00.2 Identify the existing game entry point and test suite. Preserve the prototype plan as history. Establish one active checklist and handoff.
- [x] M00.3 Specify the [procedural engine](design/SPELL-ENGINE.md), property-based world interactions, layered manifestation artwork, data-driven Grimoire and cross-component acceptance checks.

- [x] M00.4 Reconcile the bible, distinguish provisional continuity and document rendering options and a bounded gameplay study.
- [ ] M00.5 Capture Edric’s yard and approve its ink materials and moving humanoid in Follow view. See [prototype steps 1–2](design/INK-PROTOTYPE.md).
- [ ] M00.6 After M00.5, verify the composed fireball lifecycle, wall occlusion, local lighting, return to neutral and frame-time comparison through the normal launch. Record the step 4 evidence before wider rollout.
- [x] M00.7 Provide an independent local manga sandbox. Walk around a grayscale pond and trees with an articulated traveller, meet a villager and cast two coloured expressions that fade back to neutral. Verify the local route and keep Book I’s forge study open.
- [x] M00.8 Revise Stillwater against the manga reference panels and casting animation. Verify the closer traveller, varied ink materials and three Aether states in the playable clearing.
- [x] M00.9 Replace Stillwater’s blocky forms with brush-painted surfaces, organic silhouettes and finer character detail. Provide a fixed 1440p mode and measure frame rate while moving and casting against the 100 FPS target.
- [x] M00.10 Replace the near-bank tree and ground cover in the Stillwater study. Check anchored leaves, exposed roots, travelling wind, path clearance, reduced motion, adjustable density, equivalent camera captures and hardware render timings.
- [x] M00.11 Detail one stretch of paving, the adjoining rock bank and cottage. Check relief, masonry, roof construction and transitions in matched-camera captures and measure each pass.
- [x] M00.12 Refine the traveller, surface-specific ink, water and atmospheric depth. Check character silhouette and hand pose, a Firebolt in flight, the return to neutral and performance in motion before extending the slice.
- [ ] M00.13 Check the new Stillwater scene in unprompted play, compare the portrait to a skinned character study and profile the fixed 1440p moving route against the 10 ms target before extending the world.

- [x] M00.14 Bring the approved Stillwater rendering into the normal prologue, road and Book I town on a separate feature branch. Keep the painted route and Stillwater accessible together, verify authored Push and arrival, and add expression-driven geometric seals. Record performance limits and publication state.

- [ ] M00.15 Profile the manga town while walking, casting, entering rooms and returning outside. Reduce architectural and shadow draw cost and verify the moving route against the existing 33.4 ms budget on target hardware.

- [ ] M00.16 Give Stillwater captured mouse look with Esc release, add elemental contact splashes through the shared renderer, and deploy and verify the manga, painted and study routes online.

## M01 · Push a loose object using three Aethari words

**Entry point:** existing local game and compiler. **Dependencies:** M00. **Outcome:** a tuned, reusable Push with identical named and composed casts.

Use the engine contract's registration and compile stages for M01.1 and its instantiation and property checks for M01.2. Exercise the recipe after renaming it to verify that its behaviour is independent of its display name.

- [x] M01.1 Add stable definitions for Keth, Torr and Tov with translation, family and eligibility. Add a pure normalizer for their three-word phrase. Automated fixtures must resolve “push the selected object away” and identify a misplaced or missing word. Keep this item small enough to finish and test independently.
- [x] M01.2 Connect the normalized phrase to the existing field, targeting and aether accounting. Through the normal game entry point, push a loose object for 5 aether at up to 6 m. Verify rejection on a fixed object, out-of-range target and insufficient reserve with zero spend. Verify learned and authored versions agree.
- [x] M01.3 Make a durable, versioned recipe and chapter-save contract. Open an old seed, preserve recipes, key bindings and progress, then start a separate Book I character. Save, reload and repeat a write. Verify old and new saves remain selectable and rewards cannot duplicate.

## M02 · Read and compose at the bridge

**Depends on M01.** Deliver a complete greybox road encounter before polishing town assets.

- [x] M02.1 Build the forest road, caravan, pillar, loose beam and crossing. Show the destination, obstruction and walkable route in the exploration camera. A new character starts here from the normal launch screen.
- [x] M02.2 Implement inscription and Grimoire views for three original glyphs. Inspect, decipher, attune, assemble, preview cost, name, equip and cast Push with pointer and keyboard. Validate focus recovery, empty draft and invalid target.
- [x] M02.3 Give Halden and the crew a working crossing. Move the pebble, push the beam within reach, see the crew repair it and reach town. Retry after running dry. Reload before and after completion and receive the payment once.
- [ ] M02.4 Observe a fresh player on the route. Record whether they choose the beam, recognize the cost and understand why it moved. Fix a documented blocker and replay the route. If a fresh participant is unavailable, keep the observation open and continue independent work.

- [x] M02.5 Deliver eight-slot selection and aimed mouse casting through the bridge HUD. Verify selecting never spends aether, repeated clicks cast the active spell, remapping works and existing four-slot saves keep their assignments. [Casting in play](design/CASTING.md)
- [x] M02.6 Deliver Quick Weave for saved-name search and raw attuned phrases. Check Tab completion, valid Enter-to-equip, invalid feedback, cancel, independent sprint and a remappable open action. Compare one temporary Push to the named spell on the same target.

## M03 · Establish the visual identity and arrival

**Depends on the M02 playable route.**

- [x] M03.1 Produce one finished visual slice from wagon to pillar. Review silhouettes, mobile objects, target cue and legibility of each original glyph at 1280×720. Capture the approved framing and record asset provenance.
- [x] M03.2 Add the illustrated Age of Embers opening, captions, sound control, skip, replay and transition into the road. Verify identical character state when watched and skipped.
- [x] M03.3 Dress the Willow Inn, forge, mill and shrine using the presentation spec. Walk from the town gate to each by its silhouette or signage. Verify navigation and occlusion at two zoom levels in daylight.
- [x] M03.4 Add free-cursor Select, Cast and Explore modes to the road and town. Hover reads the visible subject, Select pins it without spending aether, Cast releases magic, and Explore drags the view without acting on the world. Compare hover-only and pinned details in the browser. Verify keyboard switching, click-versus-drag, and focus recovery.
- [x] M03.5 Give buildings a dedicated overhead interior view on entry. Walk across a doorway in both directions and verify framing, collision, an interior interaction and return to the exterior camera.
- [x] M03.6 Refine player and NPC art, map and ambient world presentation. Review natural-looking people at playing scale, a legible illustrated map, chimney smoke, and localized water, wildlife and work sounds with mute. Record art and sound provenance.
- [x] M03.7 Make the Grimoire lead with assembling a working by meaning. Open it from the stone, distinguish deciphered and attuned glyphs by light and label, and inscribe and ready a new Push without typing a formula. Open a legacy recipe and confirm advanced editing still works.
- [x] M03.8 Unify K, V, G and field casting around one visible equipped working. Verify prepared selection, library search, temporary phrases, return to field, cancelled input and one spend per cast. Review the HUD, dialogue and magic screens together in the in-app browser.
- [x] M03.9 Stage Halden's caravan conversation and the bridge handoff. Ask about the cargo and road, follow the lead to the stone, watch the crew take the beam and build the deck, and hear Halden's response. Verify that reload during the handoff completes the repair with one payment.
- [x] M03.10 Give failed casts a short, legible response. Show the actual cost, reserve and local way to recharge. Verify rejection applies no effect or spend and ordinary aim failures give a reason.
- [x] M03.11 Make selection, casting and survey accessible with one mouse button or trackpad. Q toggles Select and Cast, primary drag pans without spending, and the compact HUD has a scenery toggle.
- [x] M03.12 Give the caravan and standing stone illustrated, player-paced story readers with glyph or reply actions. Record image provenance.
- [x] M03.13 Remember topics by speaker and topic, retire read replies, keep their journal entries across reload, and leave repeatable services available.
- [x] M03.14 Revisit the opening storyboard’s vertical scroll and review the music against the road, town and combat scenes.

## M04 · Use and edit spells in town

**Depends on M02.1–M02.3.** M03 art can advance alongside functional work.

The player accepted M04 and the paired M03.14 and M05.11 follow-ups after manual testing. Automated results and the browser access limitation are recorded in [STATUS.md](STATUS.md).

- [x] M04.1 Give Maeron a demonstration and teach Min and Ghar. Preview, cast and compare five magnitude tiers on the same target. Attach Greater to essence and to form on a bench fixture and verify that size and intensity change independently. Save an edit and preserve its prepared slot.
- [x] M04.2 Make Edric's forge accept two routes, kindling fresh fire or reviving existing embers with an inherited working. The coal temperature completes the job. A repeat visit after reload shows the hot forge and one payment.
- [x] M04.3 Complete Elara's cellar with a portable light. Bind it to Self, sustain it while walking and release it. Verify anchor loss or empty aether ends upkeep. Give the player another reason to equip it outside the cellar.
- [x] M04.4 Restore the mill using water flow or a taught rotation working. Verify actual shaft motion, an NPC response and persistent completion. Let the gardener demonstrate Life through an inherited expression. The player can reach the inn after any one job.
- [x] M04.5 Finish HUD, journal, map and trade for this route. Buy, cancel, rest, replenish and revisit. Test a player who spends all starting crowns. Verify ordinary jobs and the night quest can be tracked independently.
- [x] M04.6 Verify a shared heat operation on a combustible prop using two different casts. Wet the burning prop and observe cooling or extinction. Check that an environmental vapour effect and attunement to Steam have independent state.

- [x] M04.7 Deliver the radial wheel and editable loadouts. Choose a binding compatible with one-button casting, and check previous active spell, center cancel, pointer and keyboard selection, optional solo slowdown and persistence of slot references.
- [x] M04.8 Deliver Quick Weave recipe extensions and Alt + scroll. Add Greater twice or Seek to an eligible base recipe, preview the updated quote and verify five magnitude tiers, attunement checks, original recipe preservation and ordinary zoom outside the overlay.

## M05 · Research and fight with authored magic

**Depends on working Grimoire, field effects and town services.**

- [x] M05.1 Run the Steam experiment at the forge from clue through vane movement. Show an informative failed attempt, retry and attune Vanyr. Save a new steam expression and use it away from the lab.
- [ ] M05.2 Ship the Ice and Magma experiments and full lab interface. Verify parent order independence, unknown parent feedback, idempotent unlocks and a distinct field application per compound.
- [ ] M05.3 Implement Ring, Revolve and Bind together. Compare stationary and caster-following fire, clear center, crossing the perimeter, ordinary expiry and sustained upkeep. Preview initial and continuing cost. Record a control and motion check in both camera modes supported by the build.
- [ ] M05.4 Deliver a forest encounter with a lunging creature, a ranged windup, cover and safe recovery. Reach the far exit through at least two routes including one authored spell. Check a miss, interrupt, dodge, defeat and retry.
- [ ] M05.5 Implement Then and On Impact with bounded execution. A two-clause spell uses its frozen impact point, triggers once on hit and never on miss. Save, reload, equip and cast through the ordinary interface.
- [ ] M05.6 Audit all 35 regional words against the lexicon. For each record a discovery source, one working expression, cost and observable field effect. Verify that inferred and explicit forms read correctly, invalid combinations explain the fault and every required word remains obtainable after the night event.
- [ ] M05.7 Register a second compatible ring essence and use the Grimoire to swap it into the fire-ring phrase. Verify the same anchor, geometry and swept contacts, different gameplay properties, procedural preview, layered icon and distinct particles/material. Check both normal and low effects settings.
- [ ] M05.8 Exercise the compiler diagnostics and runtime limits in the engine spec. Verify recognized unsupported form, conflicting motion, missing attunement, insufficient reserve and exhausted child budget yield distinct readings and bounded work.

- [ ] M05.9 Deliver optional hold-to-weave word bindings. Build the fire ring through a live sequence, release to equip and click to cast. Compare it to a typed phrase. Test conflicting keys, cancel, invalid sequence and focus loss.
- [ ] M05.10 Exercise compiled targeting and gestures on projectile, area, directional, self, object and multi-point fixtures. Check charged release, channel end, toggle cancellation, switching with a bound working active, shared upkeep at exhaustion and cancellation before placement commits. Play the Veilgate casting encounter in the casting spec and save the improvised spell from recents.
- [x] M05.11 Clear stale hostile health displays when the player disengages or returns to town. Make Force Push recognize eligible movable wolves without permitting pushes on fixed scenery or invalid targets.
- [ ] M05.12 Prototype a taught martial technique beyond the starter dodge. Define its practice encounter, timing, recovery and counterplay. Verify it works without aether and its lesson survives reload.

## M06 · The Whisper Beneath

**Depends on M02–M04.** Investigation can begin while the M05 combat and research work finishes.

- [ ] M06.1 Stage the first night at the Willow Inn. Deliver the repeated bell, frozen rain, still lanterns, Rethael and Maeron's response. Test early bedtime, prior meeting with Maeron, muted play, reduced motion and reload after the scene.
- [ ] M06.2 Author the reversed millrace, abandoned house and missing daughter investigations. Track witness location and pulse boundary. Verify each two-clue pair unlocks Veilgate, collecting all three deepens the journal, and any ordering gives coherent dialogue.
- [ ] M06.3 Build one Veilgate expedition with a readable route, combat or evasion, recoverable failure and a decipherable construct. Reuse previously learned words to distinguish its command, anchor and historical reference.
- [ ] M06.4 Deliver repair, containment and destruction. Explain each cost before commitment. Revisit the inn, affected resident and journal in each outcome. Reload each ending and verify a single durable result with no duplicate reward.

## M07 · Release a complete solo chapter

**Depends on M01–M06.**

- [x] M07.0 Ship the playable Book I opening as a public single-player release. Open directly at the storyboard, keep one run in memory through the road and Alderwick, and close the current story after one town job and the bell lead. Exclude developer entry points and verify the GitHub Pages build. This interim release can ship before M06.
- [x] M07.4 Polish the public opening after player feedback. Give the prologue and illustrated readers a cinematic palette, keep the three standing-stone glyphs and the next action in view, and guide the player from the first word tile through casting Push. Verify at desktop and short viewport sizes and publish to Pages.
- [x] M07.5 Restore the caravan's first-weaving reveal from the original opening draft. After the first successful practice or beam handoff, hear Halden recognize the traveller as a weaver. Let the traveller tell him where the words came from and carry his bell clue to Elara. Check failed casts, alternate cast order, dialogue dismissal and reload, and the existing bridge payment.
- [x] M07.6 Display town dialogue replies once and support solving the cellar before Elara's lesson. Verify the cellar hatch, a player-authored light, the taught working, insufficient light, one payment, and Elara's response when the job is already done.
- [x] M07.7 Play the deployed opening through its ending and polish the route. Let the first Push finish on screen before Halden speaks. Make the cellar light and cask legible and guide the player back to Elara. Distinguish the forge coals from practice kindling and make Edric’s report easy to find. Give Alderwick rooms furnishings and layouts that reflect their use. Recheck the changes with normal browser input.
- [x] M07.10 Give the authored Push a visible weave from caster to target, a directional break on contact and a settling beat. Capture the sequence in the live bridge scene.
- [x] M07.11 Compare an elevated perspective follow camera with the existing angled view on the playable river crossing. Turn and tilt with the mouse, verify camera-relative movement and authored Push, and check clearance around the wagon and standing stone.
- [x] M07.9 Compile reproducible surface brush profiles for the playable world. Check the bridge, town, interior and a player-authored Push at play scale against the approved river study.
- [ ] M07.8 Keep the traveller and doorway approaches legible beneath nearby eaves in the follow view. Reproduce the Willow Inn side path and the approach between the exchange and shrine, then verify the player can find and cross each doorway.
- [ ] M07.12 Verify the follow camera and shrine interactions in the narrow lane. Check facing, sidesteps, backpedalling, stopping and the procedural traveller's walk cycle.
- [x] M07.13 Let the pebble reveal lead directly to the beam task. Introduce Alderwick and the inn after the beam is placed and the crossing is ready.
- [ ] M07.14 Unify the playable world with procedural, surface-anchored paint, wind in nearby vegetation, soft lighting and a bounded browser detail budget. Check the bridge, town, inn, woodland, night and an authored spell under normal and reduced motion.
- [ ] M07.15 Match the requested spell-animation direction once the three reference clips can be reviewed. Check cast, travel, impact, sustain and release for the playable spell families, including indoors and with reduced motion.
- [x] M07.16 Make elevated first-person the Book I outdoor view. Verify pointer capture, centered aim, stable precision targeting, camera-relative movement, room entry and return, and an authored Push through the normal launch. Check keyboard and pointer wheel selection, cancellation without spending aether, and legacy hold bindings. Retain the angled view as a compatibility option.
- [x] M07.17 Replace the first-person outdoor framing with an elevated third-person follow camera that shows the traveller. Check normal launch, authored Push, camera clearance, wheel and precision input, and the room transition. Keep the angled view available.
- [x] M07.18 Refine follow-view aim and restore the dodge. Verify centered casting with captured and uncaptured mouse look, readable field prompts at desktop and narrow sizes, and the same dodge key and effect on the road and in town. Check a localized distortion on authored Push and reduced motion.
- [x] M07.20 Capture relative gameplay input through Pointer Lock. Check unrestricted yaw, center aim, capture-only first click, pause, retry and focus loss.
- [x] M07.21 Make fine mouse corrections respond immediately and extend vertical aim. Verify pitch reversal at both stops and both directions across the viewport under Pointer Lock.
- [x] M07.22 Restore field focus and mouse aim after menus. Verify keyboard dialogue and spell selection, Escape pause and resume, and keyboard recovery when the browser needs a fresh gesture.
- [x] M07.23 Keep camera input live on the first walk and make paused keyboard focus repeatable. Stress-test short and repeated movement, pause, menu and focus changes.
- [ ] M07.24 Verify continuous camera input during held W/S on the affected Windows trackpad in Opera or Chrome.
- [ ] M07.19 Soften the elevated chase camera. Check small mouse movements, deliberate turns, settling and centered aim.

- [ ] M07.1 Play a new character from prologue to aftermath and one migrated character through the entry choices. Record browser, seed, observed actions and any assistance. Test all endings across runs, including a peaceful specialist route and an authored combat route.
- [ ] M07.2 Review town day/night, road, forest and Veilgate at the agreed screen sizes. Exercise keyboard focus, UI scaling, remaps, captions, reduced flash and low effects. Record screenshots, representative frame timings and cold-load conditions using the presentation spec.
- [ ] M07.3 Resolve progression, save-loss and unreadable-encounter blockers. Run the full suite, repeat the failing route and publish an in-repo release handoff with known issues, performance results and save version. Package a reproducible local build.

## M08 · Cooperative expedition for two, then a small party

**Depends on M07.** Keep the solo campaign playable as networking grows.

- [ ] M08.1 Extract serializable casts, stable entity IDs and a deterministic command boundary. Replay a recorded solo cast sequence across render-quality profiles with matching costs, hits and outcomes.
- [ ] M08.2 Run a local authoritative host and two clients. Synchronize position, aims, reserves and one shared target. Repeat a client command, disconnect during a cast and rejoin. Verify one effect and consistent state.
- [ ] M08.3 Build one cooperative intake ritual. A reader and a gate operator contribute different words. Preview, commit and cancel together. Handle a missing contributor without spending twice or stranding the party.
- [ ] M08.4 Run a 2–8 player expedition. Verify joining late, party formation, target ownership, readable spell effects and independent character rewards. Record measured latency and host capacity under a stated load.

- [ ] M08.5 Verify concurrent workings and cooperative ritual input on two clients. Opening the wheel leaves shared time advancing. Across hotbar, wheel, typed and live input, host-enforced timings, costs and recovery match. Rotation, casting and cancellation remain distinct.

## M09 · Persistent town, economy and shared history

**Depends on M08.** The 20–50 concurrent character range is a load-test target.

- [ ] M09.1 Persist characters, regional state and receipts on the host. Restart during a purchase, public repair and reconnect. Verify atomic updates, backups and restoration on a test world.
- [ ] M09.2 Add a town library, teaching and trade. Two players independently invent the same effect. Test named variants, publication credit, access to a private recipe, payment and teaching a recipient with limited attunement.
- [ ] M09.3 Run a regional construct event with defence, research and repair roles. Record one server outcome and visible aftermath. A new player visits the changed town, completes its Aetheric Echo and gains the essential words.
- [ ] M09.4 Load-test the town at 20 then 50 clients. Measure tick time, persistence lag and bandwidth on named hardware. Enforce limits on sustained effects, edits to shared land and simultaneous rituals. Correct the first limiting bottleneck before raising the target.

## M10 · Regional world and long-term sandbox

**Depends on M09.** Expand by tested player activities. Later milestones receive finer checklists as their predecessors produce evidence.

- [ ] M10.1 Add a second settlement, travel route and one culture-specific school. Ship its field job, mentor, compound, economic use and a story consequence carried between regions.
- [ ] M10.2 Give a guild a persistent workshop and one maintained public enchantment. Test resource consumption, permission transfer, loss of supply and recovery after restart.
- [ ] M10.3 Deliver one regional trade conflict with optional bounded PvP, a public chronicle entry and a playable civilian contribution. Rejoin after resolution and verify access to essential knowledge.
- [ ] M10.4 Exercise 50–200 simulated participants per region in increasing steps. Measure cross-region transfer, failover, backups, effects budgets and operational cost. Record a supported capacity before scheduling wider release.
- [ ] M10.5 Specify and playtest the next chapter from the bible's wider arcs. Add a bounded batch of higher Essences, schools or logic with an obtainable clue, usable spell, world interaction, UI reading and save compatibility for each. Use measured regional capacity and the completed chapter to decide the scope of the persistent MMO release.

## Evidence for every checkbox

Use deterministic tests for grammar, save changes, resource accounting and quest predicates. Verify player-facing work in the browser through the normal controls. Include actual and expected results for negative cases. A screenshot can establish presentation. A test can establish a state transition. A reported human observation identifies whether someone understood what to do. Track which kind of evidence was collected. Keep fixes and follow-up work attached to an item ID.
