# Aetherweave · Book I: The Whisper Beneath

**Campaign script and quest specification — proposed 4 December 2026**

*What the world remembers is not always what the world needs.*

Read [GAME-BIBLE.md](GAME-BIBLE.md) for canon and mechanics, [PLAN.md](PLAN.md) for delivery. This is an authored target, not shipped content. Alderwick is retained; Rookford's restoration dilemma is merged into it. New character names and lines are proposed. Rewards and timings are tuning targets. Use stable scene/quest IDs and actual gameplay conditions, not a dialogue-only simulation of an encounter. Debug arena can test the mechanics before the campaign exists.

## 1. Chapter shape

The player is a Surveyors' Guild apprentice in western Varen in 684 AS. A flood destroyed the old crossing and homes twelve years earlier. The town rebuilt. Maeron accidentally awakened Veilgate, an ancient preservation construct using a pre-Sundering reference. The recurring pulses disturb the landscape, beasts and records. An independent recovery party wants access; the Crown would claim the discovery. The player becomes a capable Weaver while learning why a machine that repairs structures can be disastrous for people.

| Section | Target main-path time | Player experience | Major encounter |
|---|---:|---|---|
| Prologue / I — Words in the Stone | 8–12 min | Discover magic, bridge, first danger | Hollowfang on the caravan road |
| II — A Town of Ordinary Things | 15–25 min | Town, training, job, new spells | Caelan's nonlethal duel |
| III — The Bell That Rang Twice | 10–15 min | Mystery becomes crisis | East gate defence |
| IV — Things That Never Were | 20–35 min | Investigation and competing motives | Open Circle confrontation |
| V — The Last Command | 30–45 min | Forest, dungeon, revelations | Emberhart and Custodian |
| VI — What We Choose to Keep | 5–10 min | Choice, consequences, leave or stay | No compulsory fight |

Target approximately 90–150 minutes including travel and learning. First meaningful fight within 5–10 minutes in an ordinary run, not a hard timer. Optional quests expand play without blocking main story. The first 10 minutes, duel and two bosses are the key trailer beats. Do not artificially pad travel or require every job.

## 2. Direction and story rules

Use the manga presentation: a monochrome living world, selective colour for Free Aether and distinctly coloured effects. The prologue uses illustrated plates, ordinary dialogue uses portraits and short choices, combat is played in-engine, high-stakes sequences use camera framing and short in-world animations. Return control quickly. Avoid dialogue during an enemy windup or a forced camera that makes aiming impossible. Dialogue/cinematics suspend hostile inputs or occur at safe points. Critical evidence must be accessible if captions are skipped or audio is muted. All spectacle works with reduced motion and flash.

Never imply the player is a chosen god. NPCs have learned magic too. A named spell is inherited knowledge; authoring is a separate capability. The same compiled rule generates effects for NPCs, beasts and players where applicable. No scripted invulnerability masquerading as a normal spell; explicit anchors and phase protections are visible. Do not demand an unimplemented Word for any required objective. When a new mechanic is not ready, keep its quest milestone open, do not fake success with dialogue.

Return is localized, not time travel at chapter scale. Keep a pulse ledger with area, onset, altered matter/records, unaffected witnesses and surviving evidence. Living people can be trapped or hurt by the rebuilt structure; they are not arbitrarily erased by a global rewind. Rethael is recognized, not attuned or castable. The command, reference and anchor are device concepts. Repair uses a bounded modern reference to nonliving infrastructure, not uncontrolled restoration of people.

## 3. Prologue — The Age of Embers (S00)

Main menu: New Game, Continue when a valid save exists, Settings, Credits. Player chooses name/appearance, no fixed gender, then an illustrated reader. Next, Previous, timed play, skip, replay and captions. Both skip and watch reach identical character state; replay is non-mutating. Total reading time around 60–90 seconds.

**Plate 1 — Before the First Word.** Darkness, delicate currents of colour coalescing into geometry and stars.

> Before there were kingdoms, before there were stars, there was Aether. Without name. Without shape. Without end. From its endless currents, existence learned to hold a form.

**Plate 2 — Those Who Spoke.** Firstborn beside mortals, magnificent cities, streams and gestures of colour. Make the beings varied rather than a single benevolent pantheon.

> The first to awaken shaped mountains with thought and rivers with gesture. We called them gods. And when they spoke, the world obeyed. In time, they taught us to speak.

**Plate 3 — The Sundering.** Fractured illustrated city, contradictory silhouettes, battle imagery and broken geometry. Not a literal account of who caused it.

> But a word learned may become a word changed. What was given became coveted. What was sacred became contested. Then came the Sundering. The heavens fell silent, and the colour drained from the world.

**Plate 4 — The Age of Mortals.** Grayscale road, a lone traveller, a faint lamp of Free Aether.

> Six hundred and eighty-four years have passed. Kingdoms have risen from the ashes. The gods have not returned. Yet their words remain. Forgotten beneath stone. Preserved in song. Waiting to be spoken again.

Fade to black. Title: **Western Varen · 684 AS — The road to Alderwick.** Wind and birds, wagon noise. Camera settles behind traveller. Control begins. No long explanation of controls; one unobtrusive prompt at a time.

## 4. Act I — Words in the Stone

### S01 / B01-MAIN-001 — The stranded caravan

**Start:** road spawn. Proposed legacy-compatible start 100 vitality, 10 ae, 18 crowns, 3 tonics, empty hotbar; verify against actual source. Survey letter is a quest item. The roadworkers Nessa and Iven argue near a crossing. Wagon carries Mereth lamp glass and shrine salt. Halden waves the player over; walking and interaction are taught by context.

**Halden:** “You're heading to Alderwick too? Afraid you'll be waiting a while.”

**Player choices:** “What happened to the bridge?” / “What are you carrying?” / “I'm with the Surveyors.”

**Halden:** “That depends on which bridge you're asking about. The one that collapsed last night, or the one that hasn't stood for twelve years.”

**Player:** “What do you mean?”

**Halden:** “Three bell strikes. Then the exact same three again. The old cuts on that stone lit up. Ask the roadwrights if you think I'm losing my mind.”

Survey letter: *Confirm the position of the eastern crossing. Two recent surveys disagree. Record material observations and independent testimony. Do not alter disputed ancient inscriptions without authorization.* The Guild doesn't know of Veilgate.

**Objective:** inspect the crossing and standing stone. Record Halden's testimony if discussed; otherwise offer it later. Inspect first and speak later is valid. Journal retains the letter, witness and location. No payment yet.

### S02 — The first Words

At the moss-covered stone, the player can decipher three carved glyphs, then attune them; visible colour and labels distinguish state. Teach the meaning tiles Force, Push, Selected object and the explicit phrase `Keth Torr Tov`. Preview: 5 ae, 6 m maximum, moves eligible loose target away from caster. The player names, prepares and equips their own recipe, then casts at pebble. Show force seal and pressure, physical movement, settling, short reaction.

**Halden:** “Where did you learn that working?”

**Player:** “I didn't. I put the words together.” / “From those marks on the stone.” / “I'm still figuring it out.”

**Halden:** “You wrote it yourself? Well, Weaver. Think you can do something about that timber?”

Optional practice may be skipped by moving beam first; success must still trigger recognition after the visible effect. Never punish name choice. Invalid target or reserve failure explains cause and does not spend. Standing stone replenishes road reserve to retry, not a portable infinite charge. Objective points at beam, stakes and actual walkable approach.

### S03 — A crossing made whole

Player pushes loose timber within crew reach. Nessa and Iven carry it, lower it and build decking. Reward +6 crowns once; marker points toward town. Legacy visual handoff is preserved. If early cast or reload occurs, resume handoff from state, never duplicate reward. Halden mentions Willow Inn, Elara's account of repeated bell, and marks under bridge. Submerged older foundations are optional survey evidence, not one of the later required three clues.

### S04 / B01-MAIN-002 — Teeth in the Greywood

**Start:** repaired bridge, crew preparing to leave. Show birds scattering, harness noise and low growl. A Hollowfang emerges on the road beyond cover, pale Aether fractures moving along its fur. One beast first, not a pack. Halden is a practical practitioner with a taught Firebolt; he grants a reusable recipe but not unknown words. He offers a finite encounter cell/charge so bridge spending cannot strand the player. Exact reserve tuned to permit several casts, retry and a miss. A safe short practice target is available without extra story grind.

**Halden:** “Behind the wagon. Keep your eyes on its shoulders.”

**Player:** “What is that?”

**Halden:** “Something that should have stayed in the woods. You moved a timber; now try pushing it when it lunges. And here—an old road working. Don't change the words until you know them.”

**Encounter:** initial distance gives time to equip. Beast crouches, growls and marks direction, then lunges, then recovers. Firebolt uses a real collision projectile; Force interrupts if eligible. Teach dodge (C) without freezing combat indefinitely. Crew retreats behind wagon, safe cover. Player may repel through damage/interrupts, protect crew until the beast retreats, or retreat with them and let the watch escort them after retry choice. No instant one-hit death. No scripted target hit independent of aim. Victory or assisted retreat leaves a guaranteed physical clue: crystalline residue at claw marks, not a random drop or mandatory kill reward. Inspect to add journal observation. Repeat defeat resets hostile state at road camp with knowledge retained.

**Halden after:** “Wolves I know. That was no ordinary wolf. Put that in your survey.”

**Completion:** caravan reaches town. Record road_encounter_resolution, first offensive learned recipe, residue observation, crew safe. One reward if tuned; no double payout. First playtest should measure actual elapsed time to first cast and fight.

## 5. Act II — A Town of Ordinary Things

### S05 / B01-MAIN-003 — The Willow Inn

Enter by east gate. Watch guards, market, smith hammer, mill and shrine landmarks establish everyday activity. Waystone or map points to inn. Walk across arch to overhead room, not a teleport menu. Elara greets the traveller.

**Elara:** “A surveyor? We had one last spring. Measured the whole square, bought three drinks and declared the well was in the wrong place.”

**Player:** “Was it?”

**Elara:** “Of course not. Though these days I wouldn't wager on it.”

Offer room, food, local jobs and question about bell. Paid room not required; free hearth fallback. Her cellar floor carried the repeated sound, but she was not near the bridge. The old bridge and flood are introduced as two distinct historical layers: recent rebuilt settlement atop ancient foundations. She introduces Edric, Anwen, Maeron and the watch.

**Objectives:** finish any one core job; complete or decline Caelan's tutorial duel; rest when ready. Maeron bench, Rowan, other jobs and Steam are optional. Let a player who refuses a duel progress with defensive lesson. No repeated forced menu conversations.

### B01-SIDE-001 / S06A — The Cold Iron

**Edric:** “Cold iron doesn't care what school you studied at. I need those coals hot enough to work.”

Forge goal: coal temperature reaches threshold. Edric offers inherited Banked Ember or authorable Fire working if eligibility verified. Same field heat profile drives condition. Practice kindling optional; wet it to quench. After heat, an anvil maker's mark briefly appears unlike Edric's own. Witness and location recorded. The fire remains functional on return; job pays once. Early completion acknowledged. Reward: crowns (tune), taught recipe if not learned, optional Steam research. No crafting economy required.

### B01-SIDE-002 / S06B — A Light Below

**Elara:** “Find the cask with the chalk mark. No, a lantern doesn't help if you leave it at the top of the stairs.”

Teach Hearth Light, Self/Bind/Sustain as supported; carry through cellar, reveal marked cask and a prior merchant stamp on adjacent timber. Release sustained cast. Use ordinary light intensity/coverage, not a spell-name gate. Hatch accessible before lesson; early solution acknowledged. Replenish at hearth if needed. Reward: crowns, repeatable service, shrine tablet use. No extra payout for reading shrine. Place surviving clue outside next pulse.

### B01-SIDE-003 / S06C — The Idle Wheel

**Anwen:** “The river used to know which way it was going.”

Restore motion by headgate/water flow or learned Miller's Turn. Shaft state determines completion. Brief reversal earlier in day is an optional witness clue; investigation later uses a new physical observation, not replaying the same paid job. Reward: crowns and recipe when taught. Mill remains running on reload except explicit new pulse state; resolve state layering rather than resetting completed job.

### B01-SIDE-004 / S06D — The Weight of a Word

Maeron near east gate. Compare Min and Ghar (five magnitude tiers per source), same puck; show light intensity vs radius separately. Bench has its own charge, not exploitable for infinite field aether. Grimoire edit retains slot. Maeron asks for findings and recognizes stone glyphs but evades questions about old marks. Teach supported attunements, no forced assignment. Rowan watches.

**Rowan:** “Can you teach me that?”

**Player:** “It's only three words.” / “Watch the order.” / “Ask Maeron to show you.”

**Rowan:** “Then why doesn't everyone know how to do it?”

If player demonstrates, Rowan later practises moving a pebble; if not, they learn with Maeron independently. Track relationship, not gate. Show ordinary people acquiring knowledge and using a working.

### B01-SIDE-005 / S06E — Fire and Water

After forge, Edric asks about brass vane. Read gauge; use Quenching Water and an authored fire bolt at copper boiler. Correct temperature/pressure turns vane; failed trial explains what is missing. Attune Vanyr (Steam) after valid experiment, author a Steam working and use at sooted shrine lantern. No free material creation; preserve environmental vapour vs compound attunement distinction. Reward: knowledge and new application, not required story advancement. Bram's Life demonstration / seed job is a separate optional lead when supported.

### S07 / B01-MAIN-004 — The Weaver's challenge

At watch yard, Roderic offers defensive practice. Caelan Vey, a travelling combat Weaver, is curious about the newcomer. The player is offered a friendly nonlethal match, can train instead or decline. No victory required for main progression. Loan any required recipe, target range and a finite training reserve. Training spell/words granted must respect knowledge rules.

**Caelan:** “You wrote your first working on a roadside stone? Knowing the words is one thing. Knowing which one to use when somebody is trying to hit you is another.”

**Player:** “Show me.” / “I could use the practice.” / “Not today.”

**Roderic:** “No killing. No spells past the yard. Stop when I call it.”

Arena: two low cover objects, escape boundary, clear spectators out of projectile paths. Caelan opens with visible glyph formation and slow Firebolt; next uses force or a supported defensive barrier. He has a finite reserve and recovery. Player can dodge, Push during telegraph, use cover, Firebolt or Waterbolt. No compulsory advanced barrier if unsupported. Optional round two tests authored magnitude or another prepared working. Win: respectful surprise. Loss: specific actionable feedback, not humiliation; no loss of crowns or progress. Decline: Roderic demonstrates dodge and cover on target; loan essential working later during defence. Reward: practice knowledge, optional learned defensive recipe with actual permissions, relationship flag. Later ally dialogue varies.

**Caelan win for player:** “You saw the opening. Good. Next time I won't leave it there.”

**Caelan loss for player:** “You're looking at my hands. Look at the seal before the spell leaves them.”

**End of act:** at least one job complete, duel resolved (including declined), inn rest available. No force to finish all side content. If player avoids combat practice, the night defence introduces controls again. Journal can track night separately from jobs.

## 6. Act III — The Bell That Rang Twice

### S08 / B01-MAIN-005 — The first night

Rest. Fire dies down, rain begins. Three bell strikes, silence, exact repetition. Player can investigate outside. An affected street segment suspends rain and lantern motion; sound attenuates inside, normal rain beyond boundary. A silver-violet pattern appears on changed masonry, Rethael recognized by the journal. The spell isn't in usable Grimoire. Time resumes locally. Use player-paced checkpoints and short choreography; captions state repetition, boundary visible under reduced effects. Don't trap player in timed cinematic. Save before and after; replay scene safely if interrupted.

**Maeron:** “Did you hear it?”

**Player:** “The bell?”

**Maeron:** “No. Beneath the bell. Something is speaking.”

Reveal title **BOOK I — THE WHISPER BENEATH**. The mystery is now an imminent danger, not a lore lecture.

### S09 / B01-MAIN-006 — Hold the eastern gate

A watch horn, dogs and frightened townsfolk. The pulse has opened paths and displaced magical beasts. Captain Roderic calls for help. This is the first team combat spectacle: Edric projects heat, Maeron maintains a local ward if supported, watch uses mundane weapons/cover. NPCs use legal bounded effects; no giant crowd required. Other townsfolk move to shrine.

**Roderic:** “Get the people out of that lane. The gate won't hold if the cart stays there.”

**Player objective alternatives:** (A) help repel two or three small waves with watch allies; (B) Push the cart out of evacuation lane and escort people, then use watch lever/ward objective; (C) deliver warning/assist civilians and allow the watch to finish the defence. All reach a consistent town-safe state. Aether cache and recovery point visible; no secret timer punishes exploring. Active encounter may have clear immediate tactical danger, not offscreen irrevocable deaths. On defeat, recover at inn/watch checkpoint; repeat only unfinished encounter. If necessary, retry an assisted defence, not automatic cutscene victory.

Stage beats: charge from gate → ranged Sporewisp visible windup → brief final pressure near obstacle → retreat/repel. Telegraphs remain readable amidst ally spells, limited concurrent effects, real impact and environmental response. No enemy attacks beyond active encounter boundary or through cover. Respect reduced effects and audio off. Show civilian safe and changed lane state. Reward once; record defence contribution and ally remarks. Rowan helps carry supplies, not combat.

### S10 — Records and witnesses

Sister Ilyen at shrine confirms bell mechanism now bears unfamiliar cuts. She keeps independent notes outside altered building. Elara compares inn account to old crossing reports. Maeron asks for observations but seems to know more. Three leads appear independently: millrace, abandoned home, missing daughter. Player can rest and recover before pursuit. Previous daytime clues give dialogue context, not instant completion.

**Ilyen:** “A bell may lie about the hour. A record may lie about a name. We must not let either tell us whom to forget.”

## 7. Act IV — Things That Never Were

Any two of the following three investigations open Veilgate route. All three enrich journal and decision context. Each records evidence type, pulse boundary and unaffected witness. No ordering-dependent failure. Rescue remains a separate objective if skipped; Roderic evacuates before finale, with explicit visible confirmation. A clue recorded early can be recognized when lead unlocks.

### S11A / B01-INV-001 — Against the Current

Anwen watches water running upstream through a channel that intersects a newer wall. Pulse volume includes the wheel and short channel, not witness platform or gauge log. The old channel geometry imposes a contradictory route. Player inspects direction and glyph, uses Force/Water/rotation as supported to make wheel safe, or assists mill workers with mundane mechanism. No duplicating earlier mill job payout. Compare Anwen's log outside pulse to now altered channel.

**Anwen:** “The river isn't changing its mind. Something is telling it where it used to be.”

**Evidence E-MILL:** Return restores physical relationships; glyph match, gauge and eyewitness survive. Completion: safe wheel state, independent clue, lead to old arch. Reward: journal and optional trade discount/coin tuned separately.

### S11B / B01-INV-002 — The House That Wasn't There

Elara leads player to street where an ancient foundation intersects a post-flood house. Recently destroyed street and much older masonry are explicitly different: the restored portion is pre-Sundering, not magically reviving the 672 AS house. Residents initially mistake the appearance for the old house, then player establishes otherwise. Inspect two mismatched wall courses; use Light through an obscured interior and Push debris or use a watch-provided lever. Safe route in/out and nearby charge. Old glyph panel survived in reappearing foundation. Elara was in inn beyond this pulse.

**Elara:** “I thought it was the house that used to stand here. Look at the stone. It's older than anything I remember.”

**Evidence E-HOUSE:** Return replaces present matter with a historical configuration; reference predates town. Journal records both old account and correction. Completion: survey rubbing and clear exit. No mandatory fighting inside.

### S11C / B01-INV-003 — A Place for the Missing

Mara waits at shrine; Lysa was drawing near affected lane, not erased from history. Mara outside pulse remembers, school roster inside changed structure lost pages, independent shrine record remains. Player investigates unaffected wall fragment with chalk drawing, hears a muffled voice from an accessible sealed service chamber. Use Light to see route and Push a loose barrier or request watch help. No unlimited reach or moving fixed masonry with starter Push; use movable obstruction and safe interaction.

**Mara:** “They keep telling me the house has always looked like that. I know my own house.”

**Player:** “When did you last see her?”

**Mara:** “Before the bell. She was drawing on the wall. There must be something of her there.”

**Lysa when rescued:** “The stairs went away. I couldn't find the door.”

**Evidence E-LYSA:** Restoration threatens living people by changing structures around them; witness location and records explain contradiction. Completion: reunion and safety, no random loss. If player opens route with other two clues, leave rescue marker and explicit watch fallback; before departure show or report Lysa safely evacuated. Do not grant player rescue credit if NPC did it. Third clue remains obtainable from witness after evacuation.

### S12 / B01-MAIN-007 — The scholar's confession

Any two independent evidence flags allow meeting Maeron (near east gate or inn if first encounter). Reveal old survey and incomplete ancient inscription. He attempted to restore a small crossing after losing wife in flood; the fragment awakened a regional preservation network. He understood local operation but not reference/anchor. He does not know the ultimate truth of Sundering.

**Maeron:** “I thought I had found a way to restore what was lost.”

**Player:** “You activated it?”

**Maeron:** “A fragment. Three lines. I understood perhaps half of what I was reading.”

**Maeron:** “My wife died when the old crossing collapsed. I wanted to see the road again. Nothing more.”

**Player:** “What is it restoring?”

**Maeron:** “Everything it remembers.”

He gives survey map, explains old arch and the direction to Veilgate. Player may condemn, reassure or stay professional; none blocks route. Maeron volunteers help with a contemporary survey and safeguards, but cannot fight the Custodian alone. Objective: old arch and Greywood route. Ensure rescue fallback before leaving for final expedition.

### S13 / B01-MAIN-008 — The right to know

At old arch, independent Weaver circle's recovery party led by Veyra has arrived. They fear the Crown/Registry confiscating ancient knowledge. Veyra is pragmatic, not evil. One impatient follower attempts to claim the inscription before the player records it. An argument escalates only if player challenges or refuses cooperation; no required murder.

**Veyra:** “Do you know how many people can afford a single hour at the Athenaeum? If we walk away now, this inscription will belong to someone with a seal and a title.”

**Player options:** share a copy after agreeing to stop pulses first; refuse access and seek safe passage; ask why they came; defend against aggressive follower; evade by surveyed side path.

Optional mage duel/hostile encounter: two or fewer opponents initially, cover, visible seals, Force/Fire/Water within actual known profiles, finite reserve, recovery. Caelan may appear as neutral mediator/ally if prior flags allow, but not required. Nonlethal surrender or disengage possible; aggressor learns danger from nearby pulse. Gate clue guaranteed through environmental rubbing; no branch blocks chapter because a human refuses dialogue. Record open_circle_resolution (cooperate, resisted, evaded), not simple good/evil points. Veyra's later view depends on outcome.

## 8. Act V — The Last Command

### S14 / B01-MAIN-009 — Into the Greywood

Use a compact authored route with a safe camp, low walls and alternate forest footpath, recognizable landmarks, old watchtower and old arch beyond. Reuse historical prototype encounters where actual ported behaviour matches; no assumption legacy route belongs to new canon. Show displaced animals and black root growth as local effects, not global Sundering explanation.

Encounter A: one Hollowfang with charge and follow-up, second only after readable first. Push interrupt or dodge and Firebolt. Path to retreat visible. Encounter B: Sporewisp on ridge or gap, telegraph and projectile, cover and alternate approach. Strong Light disruption only if ported/verified; else Force/heat or movement. Optional rootbound territorial creature with ground binding and wet regeneration only after supported mechanics. At least one authored route changes actual outcome or difficulty, not just appearance. Provide a safe route around major fights if player favors survey skills. Map tracks main objective independently of Guild jobs.

Camp checkpoint: replenish sufficient reserve and tonic within tuned limits; repeatable fail-safe does not provide unlimited in-combat casts. Defeat returns to safe checkpoint, not town if excessive backtrack. Permanent discovery and completed encounter flags retained; hostile unfinished encounter reset; transient effects cleaned. Clue trail points to grove and sentinel path.

### S15 / B01-MAIN-010 — Emberhart, the burning grove

**Visual hook:** a huge stag with burning antlers in a detailed monochrome grove. It bends foliage, light travels through its fractures, hooves strike ink dust. Camera briefly frames the beast from safe entry, then returns control. It is a displaced living creature suffering instability, not a malicious god. The final route is accessible through either defeating/repelling the beast, stabilizing it if supported, or a clear optional survey bypass. The ancient gate clue is a fixed landmark rubbing beyond the grove, never a random boss drop.

Arena: central open ground, two readable cover rocks, water source or wet area if verified, safe exit and boundary. Keep grass density from obscuring telegraphs. No infinite cover lock. Three phases triggered by health/instability progress and telegraphed transitions, not a hidden cutscene instant kill.

| Phase | Tell and attack | Counterplay / spectacle |
|---|---|---|
| I — The Hunt | Head lowered, front hoof, charge; antler sweep and directional Force wave | Dodge laterally, use cover, Push interruption only during eligible windup, attack recovery. Hoof impacts, leaves displaced. |
| II — The Burning Grove | Antlers flare, marked ground sectors ignite; slow projectile or expanding line | Reposition, quench compatible hazards with water, route through safe patches. Use real Heat/Wet properties and clear hazard limits. |
| III — The Fracture | Fractures widen, shorter windup but long exhausted recovery; bounded burst | Read tells, avoid burst, use window for final damage/repel or stabilization interaction with visible progress. |

Stabilization proposal: cool marked unstable growth/relay with supported Water property, interrupt its release with Force or interact during recovery; no arbitrary required recipe name or healing magic not shipped. Implement only when a full coherent route is tested. Basic learned Firebolt/Waterbolt/Push and dodge must remain viable. Combat reward once: rare research material and journal knowledge, optional new recipe only if actual unlock exists. Mercy outcome grants comparable progression. Bypass grants main clue, not boss loot. Retry starts clean at camp; no repeated rare rewards.

**After:** the grove settles; colour fades to a few latent traces. Player observes marks matching old arch. The machine's influence reaches living ecology. Do not explain all Aether origins here.

### S16 / B01-MAIN-011 — Veilgate entrance

Old arch opens through physical relay, read glyph and move reachable loose component or use accessible alternate lever. No Return casting. Corridor reveals pre-Sundering masonry identical to E-HOUSE; water/stone relations explain E-MILL. Unaffected niche holds intact survey reference notes. A sentinel scans and launches a predictable compiled projectile. Fight, evade, or disable exposed relay; all clear route. Safe rest before arena. Critical route marker visible even without effects. Loot is optional.

**Inscription reading (translated fragment):** *Preserve the foundation. Restore the relation. Maintain the boundary.*

Journal: command, historical reference, regional anchor are three separable parts. Ancient builders used a machine to apply Words at scale. The player recognizes Force/Light/target patterns from earlier workings. Colour grows toward core. No exposition from an omniscient narrator; observations and Maeron's notes support reading.

### S17 / B01-MAIN-012 — The Custodian of Veilgate

**Reveal:** enormous ancient stone mechanism with rotating frames, geometric seals and luminous fractures in underground chamber. Central reference core, three accessible anchor/relay positions, cover and exit. Player silhouette small but readable. No lengthy unskippable entrance. Custodian protects operation, not a speaking evil overlord. Distinct cues communicate action, not arbitrary health sponge.

| Phase | Behaviour | Player task |
|---|---|---|
| I — Protection | Telegraph projectile and pressure waves, ward around body with finite power | Dodge, cover, attack recovery, approach relay. |
| II — Restoration | Visible anchor link repairs damaged segments on bounded pulse | Interrupt or physically isolate restoration relay; ordinary damage remains useful after link breaks. No endless invisible healing. |
| III — Reconfiguration | Selected marked floor sections change into barriers / moveable cover, safe areas visibly reserved | Change position, use Force to reposition loose object, take alternate path, avoid charge. Collision must match visuals. |
| IV — The Last Command | Slow major activation around central instruction, escalating but readable seals | Disable remaining anchor or reach interface after opening, attack exposed core or use non-destructive isolate route. |

Combat route: damage and break relay protections, finish guardian. Technical route: interrupt and isolate linked relays while evading, leaving guardian inert and core intact. Both lead to same decision interface; destroying guardian is not the same as destroying Veilgate. Player can inspect all necessary panels using ordinary Words/interaction; no requirement for ring, advanced compounds or duel victory. Ensure no permanently missing recipe or exhausted resource lock; safe recharge before encounter and restart. Hit-stop optional; never desynchronize actual cast costs or enemy tells. Preserve completed exploration flags on defeat. Award once per resolved encounter, no duplicate loot via phase retry. Record method and whether guardian preserved, independent of chapter ending.

### S18 — The truth beneath

After danger ends, examine central instruction. It is trying to restore a nonliving regional configuration from before the Sundering. Modern town was never included in its reference. Device is operating with obsolete reference and boundaries rather than hatred. Journal compares two or three evidence lines; player gets basic conclusion with two, all three deepen human stakes. Maeron speaks via presence at safe chamber or later note, not remote telepathy unless supported.

**Maeron:** “It's doing precisely what it was made to do.”

**Player:** “Then the command isn't broken.”

**Maeron:** “No. Its memory is.”

Survey interface shows old reference, current surveyed crossings, the affected anchor and safeguards. Let player read consequences before commitment, cancel to inspect, return safely. Confirm Lysa and other evacuated civilians safe or explicitly rescued. No Return word becomes castable. No decision changes player inventory or resets past actions.

## 9. Act VI — What We Choose to Keep

### S19 / B01-MAIN-013 — The last decision

Three choices, presented with costs before commitment. No perfect ending or hidden best choice. All are available after core route; extra evidence changes clarity and dialogue, not mandatory access.

| Choice | Actual intervention | Immediate state | Future cost |
|---|---|---|---|
| A New Memory (repair) | Replace obsolete reference with surveyed contemporary nonliving crossing/infrastructure; limit scope and install safeguard | Pulses stop, protected modern infrastructure, controlled inactive/maintenance mode | Town must govern access; Crown/Athenaeum interest, ongoing responsibility, no resurrection. |
| The Long Vigil (contain) | Physically disconnect regional anchors, seal chamber | Pulses stop, ancient knowledge preserved, no public infrastructure benefit | Watch and residents maintain seal; future reopening possible. |
| Let the Past Rest (destroy) | Disable core irreversibly, isolate residual energy safely | Pulses stop, no old preservation mechanism | Irreplaceable knowledge/protection gone; town must maintain ordinary structures. |

Intervention uses ordinary workings and interface interaction with actual mechanical conditions. Do not gate choice on an arbitrary unknown phrase. Apply one durable transaction: ending ID, device state, safe spawn, resolved quest, receipts, journal and town variants. Cannot change ending after reload without a separate character or explicit new run. Confirmation communicates this. If interrupted before commit, return to safe decision scene. If after, resume aftermath without replay or rewards.

### S20 — Return to Alderwick

Walk out, see mill/crossing and people. Elara offers rest; Roderic's notice changes, Ilyen records names, Anwen comments on livelihood. Mara and Lysa safe, with player rescue vs watch fallback dialogue. Maeron admits accountability in all endings, not magically rewarded with spouse returned. Caelan/Veyra react to how player dealt with them and construct.

| Resident | Repair | Contain | Destroy |
|---|---|---|---|
| Elara | “A bridge worth keeping. Let's hope they remember the people using it.” | “A quiet night. I'll take it.” | “We built this town once. We'll manage again.” |
| Maeron | “This time we choose what it remembers.” | “Some knowledge can wait.” | “I woke it. I won't ask you to mourn it for me.” |
| Roderic | Announces restricted access and oversight | Watch rota and seal notice | Ordinary road patrol and repair notice |
| Anwen | Controlled maintenance benefit | Wheel runs under ordinary care | Ordinary work and material costs |
| Ilyen | Independent record safeguards | Keeps seal testimony | Memorial to knowledge and people, not divine curse |

Make outcome physically legible without three entirely separate town maps. At minimum show notice, crossing/mill effect, inn, one affected resident and journal. Remaining jobs remain coherent; no second night breach triggered by resting. Side research and free exploration continue.

### S21 — A new road

Outside Willow Inn, Rowan practises. If taught, they show a variant of the working; otherwise Maeron's lesson. Do not show an unimplemented Lift recipe as a promised player unlock; use a supported magnitude change or known variant.

**Rowan:** “Look. I changed one of the words. It does something different now.”

**Player options:** encourage curiosity / emphasize caution / ask them to write it down.

Halden prepares caravan to Mereth, hands Guild letter: contradictory surveys elsewhere, an old route briefly returning. The outcome informs the letter but does not change essential future access. Player may stay or end chapter. Distant mountain structure briefly illuminates in colour, no proof of divine survival. Fade to black: **The Whisper Beneath — Complete.** Credits and continue exploration. Book II hook: The Broken Road.

## 10. Optional content and rewards

Prioritize existing authored jobs, duel and Steam before adding new systems. Optional content must not undermine urgency with real hidden timers. After ending, some errands can move to aftermath.

| Quest ID | Title | Function / prerequisites | Reward and state |
|---|---|---|---|
| B01-OPT-001 | A Pint for a Word | Inn, Orin; buy drink or hear story, existing prototype inspiration | Taught reusable recipe, no underlying attunement unless explicitly taught; alternate affordable route |
| B01-OPT-002 | A Seed of Spring | Bram, Life demonstration | Growth lesson and visible plant; only if field property supported |
| B01-OPT-003 | The Medicine Cart | Sera/Watch, short forest contract | Lift/transport, protect/evade, supplies delivered and once-only reward |
| B01-OPT-004 | The Lantern Maker | After Hearth Light | Portable light experiment, sustained upkeep tradeoff, research or coin |
| B01-OPT-005 | A Weaver's Rematch | Caelan, after duel | Optional harder legal loadout and practice credit, no story gating |
| B01-OPT-006 | A Quiet Evening | Inn after job, or aftermath | Character stories and local traditions, relationship notes |
| B01-OPT-007 | The Missing Seal | Future adapted Turning Fair | Charter dispute and independent records, not original Sundering canon |
| B01-OPT-008 | The Lower Sluice | Future adapted river expedition | Water wall/ward and ledger, independent environmental outcome |

No paid random loot, grinding or rare essence drop is needed for main quest. Named offensive recipe on road, defensive training options, Light/Heat/Water/Force and safe recovery are all accessible even when only one town job completed. Each investigation with missing required utility offers a relevant learned recipe or worker/lever assistance. Essential words never exclusive to optional boss reward. Extra mastery unlocks broader solutions, not mandatory damage escalation.

## 11. Implementation contract: quest graph and state

Use data IDs for quest definitions and explicit predicates/events in state layer. Dialogue lines have stable speaker/topic IDs; retain read text, offer repeatable services separately. Objective tracking does not implicitly switch due to opening a side quest. Show journal lead and route marker, not permanent floating labels. Each completion records receipt and world change atomically; keep presentation separate from state. Physical changes occur visibly or restore on load. Recovery and retry never duplicate durable reward.

```text
S00 -> MAIN-001 -> MAIN-002 -> MAIN-003
MAIN-003: one core job (SIDE-001/002/003) + MAIN-004 resolved
       -> MAIN-005 (rest/pulse) -> MAIN-006 (defence) -> investigation
INV-001, INV-002, INV-003 in any order; count unique clues >= 2
       -> MAIN-007 (confession) -> MAIN-008 (old arch)
       -> MAIN-009 (forest) -> MAIN-010 (grove/bypass)
       -> MAIN-011 (entrance) -> MAIN-012 (Custodian)
       -> MAIN-013 (ending choice, evacuation confirmed) -> aftermath
```

Proposed stable data fields (not a final serialization schema):

```yaml
quest_id: B01-INV-001
state: available | active | complete
activation: night_defence_resolved
objectives:
  - id: observe_reversal
    predicate: evidence_location_recorded
  - id: stabilize_wheel
    predicate: wheel_safe_or_worker_assisted
completion:
  requires: [observe_reversal, stabilize_wheel]
  grants: [E-MILL]
  receipt_id: B01-INV-001-complete
```

Record independent flags: crossing_repaired, road_encounter_resolution, learned_firebolt, inn_introduced, core_jobs_completed (set), duel_result, first_pulse_seen, rethael_recognized, defence_resolution, evidence_ids (set), lysa_safety (pending/player_rescue/watch_evacuated), maeron_confession, open_circle_resolution, emberhart_resolution, custodian_resolution, veilgate_outcome (unset/repair/contain/destroy), reward_receipts (set), aftermath_seen. Stable event IDs and safe checkpoints. Actual source schema names may differ; document mapping. Never store a Node reference as durable ID. Use evidence IDs distinct from quest receipt. Story pacing is not wall-clock based.

### Pulse ledger (minimum)

| Pulse | Affected region | Observable alteration | Outside / surviving evidence |
|---|---|---|---|
| P0, before arrival | Crossing segment | repeated mechanical bell signal through network, old stone marks | Halden on wagon approach, Guild surveys outside valley |
| P1, first night | street strip near shrine/inn approach | repeated bell, local suspended rain, masonry changed | inn witnesses outside strip, normal weather beyond boundary, captions |
| P2, investigation | mill channel and wheel | reversed flow / old channel geometry | Anwen on platform and gauge log beyond volume |
| P3, investigation | house foundation | ancient wall intersects newer structure | Elara at inn, survey rubbing and unaffected exterior |
| P4, investigation | lane/service chamber | doorway replaced, child trapped, local roster altered | Mara outside lane, shrine copy, chalk fragment outside boundary |

P2–P4 occurred during/after P1 disturbance in separate bounded areas; investigations can be visited in any order. Do not run a real-time irreversible timer for discovering them. Debug inspect volumes and evidence. Ensure P1's visible rain effects never imply global rewind.

## 12. Acceptance and pacing checks

- Normal launch, skip/watch, first cast and first fight with actual controls; no required debug teleport. Time to first fight target measured with first-time player.
- Bridge spend leaves player with viable combat reserve. Test miss, failed cast, defeat/retry, safe retreat and completion; no repeated reward.
- Any one town job, all three jobs, early cellar, empty crowns, no duel, duel loss/win; night unlock coherent. NPCs cast same bounded rules, menus not consuming input.
- Muted/reduced effects night scene, meeting Maeron early or not, save/reload before/after. Compare actual pulse boundaries and evidence.
- All 6 investigation orders and all 3 two-clue pairs; independent rescue/fallback, confession and route. Open Circle negotiation/fight/evasion, beast fight/bypass (stabilization only if supported). Test resource depletion and ordinary prepared spells.
- Custodian direct and technical routes, all three endings, one durable state, no required Rethael casting, town visible consequences and free exploration. Save/reload each phase checkpoint and ending.
- Record first unprompted player reaction to spectacle, combat readability, authorship, character attachment and decision understanding. Compare browser/native; performance targets and new content remain open until verified.
