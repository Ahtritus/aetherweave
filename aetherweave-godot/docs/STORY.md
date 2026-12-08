# Aetherweave · Campaign and quest specification

**AW00 reconciliation · 8 December 2026**

*What the world remembers is not always what the world needs.*

The [Master Bible v2.1](Aetherweave_Master_Bible_v2.1.md) governs canon, scope and milestone gates. This specification records the approved campaign sequence and preserves the detailed Alderwick quest draft for AW07. The [clue ledger](CLUE-LEDGER.md) tracks reveals and fallback delivery. See the [plan](PLAN.md) and [status](../STATUS.md) for production and evidence.

## 1. Chapter shape

The protagonist is an unnamed commoner raised by his aunt. He notices Aether before he has words for it. His exceptional comprehension helps him see relationships between Words. Vocabulary, control, reserve and physical ability come through discovery, practice and training.

| Campaign stage | Approximate age | Narrative and playable milestone | Production gate |
|---|---|---|---|
| Prologue · Home village and first meeting | 8 | Establish his aunt, ordinary village life and a practical errand. A subtle Aether phenomenon leads to the witch, an observation lesson and the return home. | AW04, first chronological playable slice |
| Prologue · Apprenticeship | 8–13 | Learn observation, physical discipline and incomplete Words across selected episodes. The witch develops from observer to genuine mentor. | AW05 |
| Prologue · Absence and departure | 13–15 | Explore the empty cottage, compare inconsistent recollections, train independently and prepare to depart. His goals include education, travel and understanding anomalies. | AW05 |
| Book I · Wilderness | Around 15 | Discover the tablet's targeting Word, build the first valid Force Push and cast it on a movable obstacle. | AW06 |
| Book I · Alderwick and Veilgate | 15 | Apply the first working, learn foundations from Maeron and investigate a local restoration that introduces Return. | AW07, following any required AW-R integration |
| Book I · Mereth and admission | Around 16 | Reach the capital, prepare and complete a practical assessment. An examiner notices his approach to Words. Admission closes Book I. | AW08, release validation in AW09 |
| Book II · Academy and research | After admission | Study, practise, form relationships and compare incompatible accounts through research and expeditions. | AW10 |
| Book III · Professional Weaver | Young adulthood | Take professional assignments, meet martial orders and engage with regional conflict. A major fracture and rare external awareness deepen the mystery. | AW11 |
| Book IV · Remnants | Later | Investigate authored discarded realities and the witch's work. Required evidence establishes that restoration happened independently of observed player deaths. | AW12 and owner decisions |
| Book V · The last word | Later | Confront the consequences of restoration and obligations to people in different states of existence. | AW13 and owner decisions |

Book I's provisional title is *Beyond the Familiar*. *The Whisper Beneath* is available as the working Alderwick arc subtitle. The village-to-Mereth journey takes roughly three to four months in-world, including Alderwick. Use authored stops and clear time transitions. Keep the birthday, calendar, exact route and older draft date of 684 AS provisional.

### Current playable fixtures

| Entry | Role today | Reuse |
|---|---|---|
| Stillwater (`scenes/stillwater.tscn`) | Current Godot default. Adult Weaver, practice equipment, field systems, encounters and checkpoint study. | Preserve environment, characters, assets, inputs and verified save/recovery routes. Geographic placement remains open. |
| Weavers' Field (`scenes/showcase.tscn`) | Adult Weaver sandbox for Grimoire, Quick Weave, practice targets, field fight and rival trial. | Preserve normal input and repeatable routes for combat, rendering and casting comparisons. |
| Emberhart Trial (`scenes/emberhart_trial.tscn`) | Combat and performance fixture from the Field. | Preserve the three-phase prototype. Choose campaign placement only when earned player capability and pacing support it. |

Future Campaign, Weaver Sandbox and Combat Arena entries have separate progression and save contexts. The current checkpoint study provides implementation evidence for AW-R. Campaign mode and the persistent Return ledger are future work. Practice recipes, editor state, arena retries and benchmark inputs grant no campaign knowledge, rewards or anomaly flags. The sibling Three.js prototype is a read-only reference for earlier scenes and mechanics.

### Alderwick authoring draft

The quest draft below preserves Halden's caravan, the flood and crossing, Maeron's involvement in awakening Veilgate, contradictory surveys, the Open Circle and the preservation dilemma. Sequence, dates, dialogue, rewards, encounter phases, timings and ending variants remain authoring proposals. AW07 targets one complete local loop. Review these branches against pacing, earned abilities and the evidence gate before selecting content. The old caravan-first entry is available as an isolated future authoring setup with seeded state. The integrated campaign begins in the village.

| Section | Target main-path time | Player experience | Major encounter |
|---|---:|---|---|
| I — Words in the Stone | 8–12 min | Apply the first working at the bridge, first danger | Hollowfang on the caravan road |
| II — A Town of Ordinary Things | 15–25 min | Town, training, job, new spells | Caelan's nonlethal duel |
| III — The Bell That Rang Twice | 10–15 min | Mystery becomes crisis | East gate defence |
| IV — Things That Never Were | 20–35 min | Investigation and competing motives | Open Circle confrontation |
| V — The Last Command | 30–45 min | Forest, dungeon, revelations | Emberhart and Custodian |
| VI — What We Choose to Keep | 5–10 min | Choice, consequences, leave or stay | No compulsory fight |

The older standalone draft estimated 90–150 minutes including travel and learning, with a first fight 5–10 minutes from the road start. These are historical sizing estimates. Measure the full campaign opening separately. Combine overlapping visits and tie each required investigation to a new finding. Optional quests can expand play while keeping the main path reachable.

## 2. Direction and story rules

Use the [muted natural-colour baseline](ART-DIRECTION.md) with approximately 50–60% environmental saturation, faint Free Aether and vivid active effects. The illustrated comparison requires owner review of gameplay footage. Illustrated plates are candidates for the optional historical reader. Keep dialogue and authored action brief, with clean handoffs back to player control. Stage dialogue at safe points or suspend hostile input. Preserve critical evidence with captions skipped, audio muted or effects reduced.

Never imply the player is a chosen god. NPCs have learned magic too. A named spell is inherited knowledge; authoring is a separate capability. The same compiled rule generates effects for NPCs, beasts and players where applicable. No scripted invulnerability masquerading as a normal spell; explicit anchors and phase protections are visible. Do not demand an unimplemented Word for any required objective. When a new mechanic is not ready, keep its quest milestone open, do not fake success with dialogue.

Veilgate's proposed pulses affect bounded areas and alter structures or records. The [pulse record](CLUE-LEDGER.md#alderwick-pulse-record-proposals) tracks the affected area, surviving records and witnesses. The protagonist records and recognizes the higher Word, provisionally called Rethael. Return remains unavailable to player casting. The proposed repair replaces a device reference for nonliving infrastructure. Veilgate's relationship to larger restorations remains open.

Campaign retries follow the [Return event contract](Aetherweave_Master_Bible_v2.1.md#17-checkpoint-behavior-and-event-semantics). Ordinary saves and resumes, genuine deaths, committed qualifying restorations, manual rollback, recovery and sandbox retries retain distinct meanings. An additive run ledger records persistent narrative evidence and residual awareness when AW-R is active. Inventory, quest rewards, learned Words and other mechanical progression retain checkpoint rollback semantics. Story phase and the right evidence govern reveals. Required alternate evidence carries even a zero-death run to the full story.

## 3. Campaign opening

### Home village

Open with a short, skippable illustrated account of the Age of Gods, Aether and the Sundering. Present it as a story passed down in the village and preserve the hidden causes and chronology. At about eight, the boy lives with his aunt and sister. They collect a loaf at the mill, hand it to their aunt and head toward the woods to play. The boy sees a green-gold wisp enter his sister and she becomes ill. She never sees the wisp. He remembers his aunt's directions and carries his sister piggyback up the winding path to the witch's hilltop cottage. The witch treats her, asks the boy what he saw and recognizes his unusual Aether perception. When he offers help in return, she takes him on as an attendant. His first task is a playable observation lesson at the old stone. The nature and motive of the wisp, the witch's name and the village name remain open.

Teach movement, interaction, sprinting and jumping through the childhood route. Later apprenticeship episodes build physical discipline and Aether perception. Optional activities include racing a friend, stream balance, carrying supplies, gathering herbs, dummy drills or supervised sparring. Train only mechanics supported by the active milestone. Later options such as wall kicks, climbing and Aether-assisted movement remain proposals.

The witch teaches him to observe relationships and interpret incomplete **Keth** and **Torr** fragments. He can annotate his notes and recognize faint traces near plants, water or stones. These lessons offer no dependable spell. Around thirteen he finds the witch's cottage empty. Notes, objects and conflicting village recollections leave ordinary explanations plausible. Keep the journal associated with the apprenticeship. Its original owner, any inheritance chain, a possible recommendation and the exact surviving items remain open. Selected episodes cover independent practice, provisions and a farewell to his aunt around fifteen. Establish several reasons to leave and keep the village intact.

### Wilderness and first Force Push

On the route to Alderwick, a weathered tablet by an old structure supplies **Tov**, Selected object. He brushes the tablet clear, compares it with the journal and realises the force needs something to act upon. A short authored in-engine sequence uses the same compiled `Keth Torr Tov` effect the player will use. A nearby loose stone shifts and he reacts with surprise. Return control and guide the player to reconstruct the expression from meaning tiles, preview it, ready it and cast on a safe movable target. The player then clears a small obstruction and can practise or avoid a light encounter. The caravan timber remains the next practical application.

Before discovery, the journal Words allow reading and incomplete drafting. Comparing the tablet and journal provides the explicit first attunement event before the authored cast. The effect confirms his working interpretation. Keep the cinematic and player reproduction checkpoint-safe. Skipping presentation preserves the discovery and opens the same player exercise. Stage sufficient local reserve for the authored demonstration, the player cast and retries. If the demonstration runs in the shared field, use the usual cast transaction and preserve the same handoff state on skip. The required interaction is player construction and a valid cast, with timing-independent instruction and a useful diagnostic on failure. [Magic acquisition contract](../design/MAGIC.md#book-i-acquisition-and-repertoire)

### The Age of Embers reader (S00)

Use illustrated sequences for public history, legends, dreams and time skips. Use in-engine cameras and the gameplay rigs for character scenes such as the illness, cure and departure. Keep brief environmental reveals in gameplay where the player can continue moving. Each major sequence establishes an objective or shows its consequence. Give the player control for the journey to the witch, apprenticeship tasks and the first successful spell.

The opening is replayable from the native menu. Replay is presentation-only. The illness and cure advance their checkpoints on either completion or skip. Future Return-aware scenes can read the narrative ledger when it exists to distinguish events that recur in the restored world from revelations the protagonist remembers.

| Sequence | Trigger | Playback and outcome |
| --- | --- | --- |
| S00 · Age of Embers | New Journey or Replay opening | Illustrated, timed and captioned. Completion or skip opens the village on New Journey. Replay returns to the menu. |
| Forest wisp | Bring the loaf home, agree to play and explore the fallen tree with the sister | In-engine. The boy sees the wisp enter his sister. Completion or skip commits `help_sister_across`. |
| Carry up the hill | Reach the bend after the encounter | The player carries the sister piggyback at walking speed. Interacting at the bend commits `bring_sister_to_witch`. Completing the cure grants one Strength and one Stamina point once per journey. |
| Cure and attendant offer | Speak to the witch with the sister in range | In-engine. Completion or skip commits `attendants_first_lesson`. |

Main menu offers New Game, Continue when a valid save exists, Settings and Credits. Character customization boundaries remain open. The optional historical reader supports player-paced navigation, timed play, skip, replay and captions. Watch, skip and replay preserve the same starting character and permissions. Target roughly 60–90 seconds.

**Plate 1 — Before the First Word.** Darkness, delicate currents of colour coalescing into geometry and stars.

> Before there were kingdoms, before there were stars, there was Aether. Without name. Without shape. Without end. From its endless currents, existence learned to hold a form.

**Plate 2 — Those Who Spoke.** Firstborn beside mortals, magnificent cities, streams and gestures of colour. Make the beings varied rather than a single benevolent pantheon.

> The first to awaken shaped mountains with thought and rivers with gesture. We called them gods. And when they spoke, the world obeyed. In time, they taught us to speak.

**Plate 3 — The Sundering.** Fractured illustrated city, contradictory silhouettes, battle imagery and broken geometry. Not a literal account of who caused it.

> But a word learned may become a word changed. What was given became coveted. What was sacred became contested. Then came the Sundering. The heavens fell silent, and the colour drained from the world.

**Plate 4 — The Age of Mortals.** Grayscale road, a lone traveller, a faint lamp of Free Aether.

> Kingdoms rose from the ashes. Weavers learned the old Words, and academies grew around what they remembered. The gods were gone. Their cities crumbled, their names faded, and their kingdoms became dust. But the Aether remained. And mankind learned to speak.

The reader presents an in-world account with incomplete knowledge of the Firstborn and Sundering. Check its date and wording when adapting the preserved narration. The integrated campaign fades into childhood village life. An isolated road fixture, if useful in AW07, may recap the aunt, apprenticeship, Mereth goal and established first working. Show one control prompt at a time.

## 4. Act I — Words in the Stone

### S01 / B01-MAIN-001 — The stranded caravan

**Start.** On the road the traveller encounters Halden's stranded caravan, with Nessa and Iven arguing by the crossing. The wagon carries Mereth lamp glass and shrine salt. For the standalone route, seed journal provenance and the first three attunements, with guided Force Push composition at S02. Seed only the reserve and supplies needed to validate the route. Legacy bridge values of 100 vitality, 10 ae, 18 crowns and three tonics are tuning reference. Integrated saves carry forward the player's valid exercise, recipe and actual resources.

**Halden:** “You're heading to Alderwick too? Afraid you'll be waiting a while.”

**Player choices** include “What happened to the bridge?” / “What are you carrying?” / “Can I travel with you when the road opens?”

**Halden:** “That depends on which bridge you're asking about. The one that collapsed last night, or the one that hasn't stood for twelve years.”

**Player:** “What do you mean?”

**Halden:** “Three bell strikes. Then the exact same three again. The old cuts on that stone lit up. Ask the roadwrights if you think I'm losing my mind.”

Halden has heard of two conflicting reports about the eastern crossing. The Guild's records become independent corroboration later. Halden asks for practical help, and the traveller wants passage, useful work and an explanation for the anomaly.

**Objective.** Inspect the crossing and standing stone. Record Halden's testimony and location when discussed, with the topic still available after early inspection. Payment follows the repair.

### S02 — Force Push at the crossing

The moss-covered standing stone carries related marks and offers a local practice charge. The earlier tablet supplied the missing Word. Review Force, Push and Selected object on meaning tiles. The standalone route guides composition of `Keth Torr Tov`. The integrated route can reuse the player's own saved expression. Preview shows 5 ae, 6 m and an eligible loose target moved away from the caster. The pebble offers low-risk practice for the beam. Show the seal, movement and settling.

**Halden:** “Where did you learn that working?”

**Player:** “Two words were in my journal. I found the third up the road.” / “I'm still figuring it out.”

**Halden:** “Think you can do something about that timber?”

Optional practice may be skipped by moving beam first; success must still trigger recognition after the visible effect. Never punish name choice. Invalid target or reserve failure explains cause and does not spend. Standing stone replenishes road reserve to retry, not a portable infinite charge. Objective points at beam, stakes and actual walkable approach.

### S03 — A crossing made whole

Player pushes loose timber within crew reach. Nessa and Iven carry it, lower it and build decking. Reward +6 crowns once; marker points toward town. Legacy visual handoff is preserved. If early cast or reload occurs, resume handoff from state, never duplicate reward. Halden mentions Willow Inn, Elara's account of repeated bell, and marks under bridge. Submerged older foundations are optional survey evidence, not one of the later required three clues.

### S04 / B01-MAIN-002 — Teeth in the Greywood

**Start.** With the bridge repaired, show birds scattering, harness noise and a low growl. One Hollowfang emerges beyond cover. Halden can teach his exact Firebolt recipe and offer a finite charge. Its underlying Words remain unavailable for authorship until taught. The baseline route supports Push, cover, dodge and crew-assisted retreat. Tune reserve for attempts and misses and offer a safe short practice target.

**Halden:** “Behind the wagon. Keep your eyes on its shoulders.”

**Player:** “What is that?”

**Halden:** “Something that should have stayed in the woods. You moved a timber; now try pushing it when it lunges. And here—an old road working. Don't change the words until you know them.”

**Encounter:** initial distance gives time to equip. Beast crouches, growls and marks direction, then lunges and recovers. Firebolt uses a collision projectile. Force interrupts during an eligible window. Teach dodge (C) without freezing combat indefinitely. The crew uses the wagon as cover. The player can repel the beast, protect the crew until it retreats, or retreat with them and accept a Watch escort. Victory or assisted retreat leaves crystalline residue at the claw marks for the player to inspect. Resume from a safe road camp snapshot with the spell lesson already recorded and unfinished hostile state reset.

**Halden after:** “Wolves I know. Write down what you saw before the rain gets to it.”

**Completion.** Caravan reaches town. Record resolution, residue observation, crew safety and the exact recipe revision if learned. Pay once if a reward is included. Measure time to first cast and fight for each entry path separately.

## 5. Act II — A Town of Ordinary Things

### S05 / B01-MAIN-003 — The Willow Inn

Enter by east gate. Watch guards, market, smith hammer, mill and shrine landmarks establish everyday activity. Waystone or map points to inn. Walk across arch to overhead room, not a teleport menu. Elara greets the traveller.

**Elara:** “Halden says you helped with the crossing. A surveyor measured this whole square last spring and declared the well was in the wrong place.”

**Player:** “Was it?”

**Elara:** “Of course not. Though these days I wouldn't wager on it.”

Offer room, food, local jobs and question about bell. Paid room not required; free hearth fallback. Her cellar floor carried the repeated sound, but she was not near the bridge. The old bridge and flood are introduced as two distinct historical layers: recent rebuilt settlement atop ancient foundations. She introduces Edric, Anwen, Maeron and the watch.

**Objectives.** Finish any one core job, meet Maeron for the short foundations lesson, resolve or decline Caelan's spar, and rest when ready. Put Maeron on the route between the inn and watch yard. Let job completion and spar resolution set the rest option directly. The magnitude bench, Rowan, extra jobs and Steam are optional. A defensive demonstration supports players who decline the duel.

### Maeron's foundations lesson

Maeron names Aether and Aethari, gives the traveller a way to recognise common currents and teaches the small shared vocabulary for basic fire and water working. The player uses known `Tov` with **Vael**, **Nyr** and **Draev** to preview and construct Firebolt and Waterbolt. A safe target teaches cost, collision and quenching. Early demonstrations or borrowed recipes can precede this lesson. Award attunements only through explicit instruction and practice. The lesson requires neither a duel win nor a paid job reward.

Maeron asks who taught the first expression. “I had the other two. I thought it needed something to act on.” Maeron registers the answer and moves to practical instruction. His interest foreshadows the Academy recognition without giving the protagonist a diagnosis.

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

**Caelan:** “Halden says you shifted that beam with a working. See if you can aim it while somebody's trying to hit you.”

**Player:** “Show me.” / “I could use the practice.” / “Not today.”

**Roderic:** “No killing. No spells past the yard. Stop when I call it.”

Arena: two low cover objects, escape boundary, clear spectators out of projectile paths. Caelan opens with visible glyph formation and slow Firebolt; next uses force or a supported defensive barrier. He has a finite reserve and recovery. Player can dodge, Push during telegraph, use cover, Firebolt or Waterbolt. No compulsory advanced barrier if unsupported. Optional round two tests authored magnitude or another prepared working. Win: respectful surprise. Loss: specific actionable feedback, not humiliation; no loss of crowns or progress. Decline: Roderic demonstrates dodge and cover on target; loan essential working later during defence. Reward: practice knowledge, optional learned defensive recipe with actual permissions, relationship flag. Later ally dialogue varies.

**Caelan win for player:** “You saw the opening. Good. Next time I won't leave it there.”

**Caelan loss for player:** “You're looking at my hands. Look at the seal before the spell leaves them.”

**End of act.** At least one job, the short foundations lesson and the duel decision are complete, then inn rest is available. If the player skips combat practice, the night defence reintroduces controls. The journal tracks night independently of jobs.

## 6. Act III — The Bell That Rang Twice

### S08 / B01-MAIN-005 — The first night

Rest. Fire dies down, rain begins. Three bell strikes, silence, exact repetition. An affected street segment suspends rain and lantern motion, with normal rain beyond the boundary. A silver-violet pattern on changed masonry gives the traveller his first trace of the higher Word. Log the trace as evidence. In Veilgate the repeated pattern and Maeron's interpretation let him recognise it as **Rethael**, Return. Time resumes locally. Use player-paced checkpoints, captions and visible pulse boundaries under reduced effects. Save before and after and support safe replay if interrupted.

**Maeron:** “Did you hear it?”

**Player:** “The bell?”

**Maeron:** “No. Beneath the bell. Something is speaking.”

An optional **THE WHISPER BENEATH** title card marks the local arc. Let the altered street and the Watch response establish the danger.

### S09 / B01-MAIN-006 — Hold the eastern gate

A watch horn, dogs and frightened townsfolk. The pulse has opened paths and displaced magical beasts. Captain Roderic coordinates the response and asks bystanders for practical help. Edric projects heat, Maeron maintains a local ward if supported and the Watch holds lanes with weapons and cover. Other townsfolk move to the shrine.

**Roderic:** “Get the people out of that lane. The gate won't hold if the cart stays there.”

**Player objective alternatives:** (A) help repel two or three small waves with watch allies; (B) Push the cart out of evacuation lane and escort people, then use watch lever/ward objective; (C) deliver warning/assist civilians and allow the watch to finish the defence. All reach a consistent town-safe state. Aether cache and recovery point visible; no secret timer punishes exploring. Active encounter may have clear immediate tactical danger, not offscreen irrevocable deaths. On defeat, recover at inn/watch checkpoint; repeat only unfinished encounter. If necessary, retry an assisted defence, not automatic cutscene victory.

Stage beats: charge from gate → ranged Sporewisp visible windup → brief final pressure near obstacle → retreat/repel. Telegraphs remain readable amidst ally spells, limited concurrent effects, real impact and environmental response. No enemy attacks beyond active encounter boundary or through cover. Respect reduced effects and audio off. Show civilian safe and changed lane state. Reward once; record defence contribution and ally remarks. Rowan helps carry supplies, not combat.

### S10 — Records and witnesses

Sister Ilyen at shrine confirms bell mechanism now bears unfamiliar cuts. She keeps independent notes outside altered building. Elara compares inn account to old crossing reports. Maeron asks for observations but seems to know more. Three leads appear independently: millrace, abandoned home, missing daughter. Player can rest and recover before pursuit. Previous daytime clues give dialogue context, not instant completion.

**Ilyen:** “A bell may lie about the hour. A record may lie about a name. We must not let either tell us whom to forget.”

## 7. Act IV — Things That Never Were

Any two of the following three investigations open the Veilgate route. All three enrich journal and decision context. Each records evidence type, pulse boundary and unaffected witness. Recognise previously recorded evidence when its lead unlocks so players can avoid repeating an inspection. The journal groups simultaneous leads and directs the player from the confession to the arch. Rescue remains separate. Roderic evacuates before the finale if needed, with explicit visible confirmation.

### S11A / B01-INV-001 — Against the Current

Anwen watches water running upstream through a channel that intersects a newer wall. Pulse volume includes the wheel and short channel, not witness platform or gauge log. The old channel geometry imposes a contradictory route. Player inspects direction and glyph, uses Force/Water/rotation as supported to make wheel safe, or assists mill workers with mundane mechanism. No duplicating earlier mill job payout. Compare Anwen's log outside pulse to now altered channel.

**Anwen:** “The river isn't changing its mind. Something is telling it where it used to be.”

**Evidence E-MILL.** The gate pulse restores a physical relationship. The glyph match, gauge and eyewitness survive. A safe wheel and independent evidence establish a lead to the old arch. Preserve the journal finding and tune any optional trade reward separately.

### S11B / B01-INV-002 — The House That Wasn't There

Elara leads player to street where an ancient foundation intersects a post-flood house. Recently destroyed street and much older masonry are explicitly different: the restored portion is pre-Sundering, not magically reviving the 672 AS house. Residents initially mistake the appearance for the old house, then player establishes otherwise. Inspect two mismatched wall courses; use Light through an obscured interior and Push debris or use a watch-provided lever. Safe route in/out and nearby charge. Old glyph panel survived in reappearing foundation. Elara was in inn beyond this pulse.

**Elara:** “I thought it was the house that used to stand here. Look at the stone. It's older than anything I remember.”

**Evidence E-HOUSE.** The restored wall predates the town. Record the old account and correction, then use the survey rubbing and a safe exit to complete the objective.

### S11C / B01-INV-003 — A Place for the Missing

Mara waits at shrine; Lysa was drawing near affected lane, not erased from history. Mara outside pulse remembers, school roster inside changed structure lost pages, independent shrine record remains. Player investigates unaffected wall fragment with chalk drawing, hears a muffled voice from an accessible sealed service chamber. Use Light to see route and Push a loose barrier or request watch help. No unlimited reach or moving fixed masonry with starter Push; use movable obstruction and safe interaction.

**Mara:** “They keep telling me the house has always looked like that. I know my own house.”

**Player:** “When did you last see her?”

**Mara:** “Before the bell. She was drawing on the wall. There must be something of her there.”

**Lysa when rescued:** “The stairs went away. I couldn't find the door.”

**Evidence E-LYSA:** Restoration threatens living people by changing structures around them; witness location and records explain contradiction. Completion: reunion and safety, no random loss. If player opens route with other two clues, leave rescue marker and explicit watch fallback; before departure show or report Lysa safely evacuated. Do not grant player rescue credit if NPC did it. Third clue remains obtainable from witness after evacuation.

### S12 / B01-MAIN-007 — The scholar's confession

Any two independent evidence flags unlock Maeron's confession at the east gate or inn. Reveal the old survey and incomplete ancient inscription. He attempted to restore a small crossing after losing his wife in the flood. The fragment awakened a regional preservation network. His expertise covered local operation, and the reference, anchor and cause of the Sundering remained beyond what he understood.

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

Camp checkpoint: replenish sufficient reserve and tonic within tuned limits. Restore durable knowledge and completed encounters from the selected snapshot. Reset unfinished hostiles and transient effects. Apply campaign Return eligibility through the separate run ledger when integrated. A clue trail points toward the old arch beyond the grove.

### S15 / B01-MAIN-010 — Emberhart, the burning grove

**Archived Book I encounter candidate.** The current Emberhart scene remains a benchmark. Allow direct survey passage to the fixed gate rubbing in the AW07 draft. The notes below preserve staging and alternate approaches for later review.

**Visual hook:** a huge stag with burning antlers in a grove. Light travels through its fractures and hoof strikes displace foliage and dust. The old monochrome staging remains a candidate for a later Aether anomaly, subject to art review. Briefly frame the displaced and unstable creature from safe entry, then return control. If placed in campaign, supported routes could include repelling, stabilizing or bypassing it. The gate clue stays on a fixed landmark.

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

After danger ends, examine the central instruction. It is trying to restore a nonliving regional configuration from before the Sundering. The modern town is absent from its obsolete reference. Compare evidence lines to establish what it is doing. The third clue deepens the human stakes. Maeron's presence or notes help the traveller connect the earlier trace to Rethael. Record recognition as journal evidence. The traveller works the machine's ordinary interfaces with local support and established techniques.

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

Halden prepares the Mereth caravan and offers passage or directions onward. Contradictory survey reports mention an old route briefly returning. The town outcome colours what he says, while passage and Academy eligibility remain available across endings. The traveller can stay to explore or leave. A distant mountain structure briefly illuminates, leaving an open question. The campaign follows the hook into the working route *The Broken Road*.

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

The main route remains viable through guaranteed knowledge, physical options and safe recovery. Maeron's basic lessons are available even with one town job and a declined duel. Investigations missing optional utility offer a relevant taught recipe or worker/lever assistance. Essential Words come from explicit lessons or discoveries. Extra mastery opens broader solutions.

## 11. Implementation contract: quest graph and state

Use data IDs for quest definitions and explicit predicates/events in state layer. Dialogue lines have stable speaker/topic IDs; retain read text, offer repeatable services separately. Objective tracking does not implicitly switch due to opening a side quest. Show journal lead and route marker, not permanent floating labels. Each completion records receipt and world change atomically; keep presentation separate from state. Physical changes occur visibly or restore on load. Recovery and retry never duplicate durable reward.

```text
Campaign entry: childhood home and first witch encounter -> apprenticeship
              -> disappearance and independent training -> provisions -> departure
              -> tablet -> first cast scene -> player reconstruction and cast
Isolated AW07 fixture, if built: brief context + seeded journal and first three attunements
Local draft -> MAIN-001 (crossing) -> MAIN-002 -> MAIN-003
MAIN-003: one core job (SIDE-001/002/003) + Maeron foundations + MAIN-004 resolved
       -> MAIN-005 (rest/pulse) -> MAIN-006 (defence) -> investigation
INV-001, INV-002, INV-003 in any order; count unique clues >= 2
       -> MAIN-007 (confession) -> MAIN-008 (old arch)
       -> MAIN-009 (forest) -> survey passage [MAIN-010 reserved for prior draft]
       -> MAIN-011 (entrance) -> MAIN-012 (Custodian)
       -> MAIN-013 (ending choice, evacuation confirmed) -> aftermath
Campaign continuation: aftermath -> Mereth route -> capital preparation
                     -> eligible at 16 -> practical assessment -> admission
                     -> early Academy recognition -> later arcs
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

Track first meeting, lessons, disappearance, apprenticeship notes, departure, tablet, optional cinematic and player cast as separate records. Carry Word attunements and learned-recipe revisions independently of quest receipts, prepared slots and practice mastery. Give each shipped local quest, observation, rescue/fallback, resolution and aftermath an independent record. Store the higher Word's trace and recognition as evidence without authoring permission. Track capital arrival, age eligibility, assessment, admission and self-recognition separately. Reuse stable source IDs, safe checkpoints and once-only receipts. Keep a resume test for each transition. An isolated authoring or practice save uses its own context.

See the [Alderwick pulse record](CLUE-LEDGER.md#alderwick-pulse-record-proposals) for authored boundaries and independent witnesses.

## 12. Acceptance and pacing checks

- Test the fresh chronological campaign route when integrated. If an isolated AW07 entry is built, validate it independently and verify that its seeded repertoire stays isolated. Compare reader skip/watch, first-cast skip and replay, and checkpoint resume before and after the player exercise.
- Bridge spend leaves player with viable combat reserve. Test miss, failed cast, defeat/retry, safe retreat and completion; no repeated reward.
- Check any one town job, all three jobs, early cellar, empty crowns, declined or lost duel and Maeron's lesson in valid orders. Confirm the basic fire and water expressions are authorable and night unlocks without optional research. NPCs follow bounded casting rules and menus preserve safe input.
- Muted/reduced effects night scene, meeting Maeron early or not, save/reload before/after. Compare actual pulse boundaries and evidence.
- If the AW07 draft's three-investigation branch is selected, test all six orders and all three two-clue pairs, with independent rescue/fallback, confession and route. Exercise the Open Circle alternatives selected for production, resource depletion and ordinary prepared spells.
- Custodian direct and technical routes, all three endings, one durable state, no required Rethael casting, town visible consequences and free exploration. Save/reload each phase checkpoint and ending.
- Record first unprompted player reaction to spectacle, combat readability, authorship, character attachment and decision understanding. Compare browser/native; performance targets and new content remain open until verified.

## 13. Campaign continuation: Mereth and beyond

### The Broken Road and Mereth

After Alderwick, the traveller follows trade routes toward the capital. Use distinct stops for rest, lodging, provisions and useful work, with optional contracts, ruins or wildlife encounters. Show how people use Aether in trade, craft, travel and defence. Offer time to refine the early workings, without requiring a new arsenal. The reappearing road and Alderwick's aftermath connect to contested old infrastructure. The route, named settlements and calendar remain open.

Mereth is a recurring open-world hub. Candidate functions include Academy libraries and residence, merchant workshops, Guild contracts, regulated arenas, noble patronage, Crown and Temple institutions, and exploration of the old city or undercity. Group functions into as few physical districts as serve play. Some activities have age or institutional access. Youth practice and spectator routes can precede entry to professional arenas. An inherited letter, if adopted, creates a lead and carries no admission entitlement.

### Entrance at sixteen

The candidate reaches eligibility at sixteen. The assessment needs an attainable route for an unsponsored commoner. Proposed components include theory, history, standard expressions, output and control, with optional martial aptitude. He may lag behind trained entrants in vocabulary, raw output, preparation and casting speed. A practical task lets the player construct a legitimate new solution with known Words. Accept multiple valid effects where feasible, with enough feedback and a retry path for essential progress. An examiner notices his reasoning and may respond with interest, scepticism or scrutiny. Admission and subsequent work help him understand his unusual comprehension. Exact rules, funding and success criteria remain open.

### Academy years and the wider world

The Academy is embedded in Mereth and a larger explorable region. Classes, independent practice, student societies, research, suitable contracts, competitions and expeditions coexist with travel and returns to earlier places. Academic milestones can advance a term without imposing a real-time schedule that punishes exploration. Optional tracks support martial Aether, Aethari linguistics, elemental weaving, runic engineering, alchemy, history and theory. Restricted research comes later and preserves higher-Word limits.

The sequence below gives the Academy arc a shape. Exact quests, course requirements and term lengths remain provisional.

| Period | Story and play |
|---|---|
| Early studies | Catch up on formal vocabulary and control. Meet peers through supervised work, sparring or study. Connect the examiner's observation to the protagonist's growing awareness of how he reads Words. |
| Developing specialism | Pursue a chosen field, compete or collaborate, and apply school knowledge in city work or expeditions. A rival, teacher or institution can disagree with the traveller's methods. |
| Advanced studies | Compare field evidence with incompatible historical records. Restricted research and faction scrutiny put pressure on friendships and players' choices about what knowledge to share. |
| Transition to independence | Carry relationships, reputation, research and decisions into the wider world. The extent of formal graduation and the link to later books remain open. |

A recurring peer group grows through shared work and competing priorities. Candidate roles include an aristocratic rival, a commoner peer, a martial specialist, a foreign student, a researcher and an unconventional teacher. Friendship, cooperation, rivalry and age-appropriate romance can develop over time. Skills, reputation and relationships matter alongside XP. Later arcs move toward professional orders, a major continental fracture, discarded realities and the consequences of restoration. Persistent consciousness and older residual learning are author-side hypotheses for the gift. The witch's identity, her fate and culpability, the protagonist's parents, the fate of the Firstborn, the nature of discarded realities and the final conflict and ending are open owner decisions. See the [Master Bible's working titles](Aetherweave_Master_Bible_v2.1.md#20-campaign-structure-and-scope) and [clue ledger](CLUE-LEDGER.md).
