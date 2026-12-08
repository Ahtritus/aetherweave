# AETHERWEAVE — Narrative and Gameplay Rebase

**SUPERSEDED as active direction.** Earlier narrative rebase input retained for provenance. Specific proposals carry forward only where reconciled in the Story, Plan and decision register. [Master Bible v2.1](Aetherweave_Master_Bible_v2.1.md)

**Status:** Proposed narrative/design direction for incorporation into the existing game bible and gameplay storyline.  
**Scope:** Protagonist origin, childhood village, progression systems, first journey, discovery of magic, Alderwick, Mereth, Academy and long-term world structure.  
**Project:** `aetherweave-godot/` (primary); `aetherweave-3js/` (reference only).  
**Design principle:** The protagonist's unusual gift is comprehension, not raw magical power. Everything else must be earned.

---

## 0. Instructions to Codex

Treat this document as the latest creative direction for the narrative and early gameplay of Aetherweave. Reconcile it with the actual existing project documentation rather than creating a disconnected alternative storyline.

1. Inspect the current repository structure, README, game bible, world lore, character documents, gameplay storyline, magic-system specification, quest design, progression and implementation plans. Identify actual file names and current canon before editing. The expected documentation location is `aetherweave-godot/docs/`, but verify this locally.
2. Update all affected documents consistently. Replace the previous adult protagonist and established Surveyors' Guild apprentice premise with the young, unaffiliated village traveller described here. Preserve existing lore, terminology, characters, geography and systems wherever compatible.
3. Keep the existing Alderwick/Veilgate story and G00 vertical slice viable. Recontextualize the protagonist's involvement, and distinguish the eventual chronological opening from the current implementation order. Do not discard working Godot scenes, Blender assets or gameplay systems merely because the story changes.
4. Treat explicitly agreed narrative decisions as the new direction. Treat proposed names, exact spell grammar, stat formulas, dates, exam formats and unreconciled lore details as design proposals until checked against the current canon. Where an existing Word or place name conflicts, preserve the established lexicon or flag a decision rather than silently inventing new canon.
5. Update the development roadmap, quest dependencies and character art direction to reflect this rebase. Separate near-term vertical-slice requirements from future open-world expansions.
6. This pass is documentation and planning, not authorization to implement every future mechanic or rebuild the world. Do not edit the read-only `aetherweave-3js/` reference project. Avoid unrelated refactors. Report which documents changed, what old assumptions were superseded, what was retained, and any remaining contradictions or decisions requiring approval.

### Priority of information

- **Direction:** Explicitly agreed changes in this brief supersede conflicting earlier protagonist-origin and early-story assumptions.
- **Existing canon:** Unaffected world lore, established names, existing Word meanings, and the current plot remain authoritative where compatible.
- **Proposals:** Specific example quests, training mechanics, exam structure, numeric values, new names, and long-term content are design candidates rather than locked implementation requirements.

---

## 1. Core identity of Aetherweave

Aetherweave is an open-world, third-person, high-fantasy progression RPG built around discovering a magical language and creating spells through combinations of Words of Power. Its narrative begins as a coming-of-age adventure and gradually reveals the disturbing reality underneath its world.

The player starts as an inexperienced village boy, travels across a kingdom, learns to survive and use magic, enters a major academy, builds friendships and rivalries, explores societies and civilisations, and eventually confronts mysteries connected to the Sundering, the dead gods and the fundamental nature of Aether.

### Narrative pillars

| Pillar | Intended experience |
|---|---|
| Coming of age | Growing up, leaving home, independence, friendships, rivalry, identity, belonging and age-appropriate relationships |
| Progression fantasy | Earned physical and magical growth, discovery of Words, creation and mastery of spells |
| Open-world high fantasy | Towns, cities, academies, guilds, noble houses, arenas, trade, expeditions, warfare and diverse cultures |
| Eldritch mystery | Impossible phenomena, forbidden language, unreliable history, the dead gods and the nature of reality |
| Player authorship | The player can invent solutions and develop a personal magical and martial style rather than follow a fixed class build |

The world should feel alive, desirable and worth protecting before the deeper horror becomes dominant. Wonder and ordinary life must not disappear once the player encounters the supernatural.

Aetherweave can draw structural inspiration from progression fantasy, academy stories, and works such as *Lord of the Mysteries* and *Shadow Slave*, but its world, characters, magic language and plot should be original.

### Narrative promise

> A young boy leaves an insignificant village hoping to learn magic. Through training, discovery, friendships, rivalry and adventure, he becomes a Weaver capable of creating expressions others cannot imagine. The more he understands the language of Aether, the less certain he becomes that the world works the way humanity believes it does.

---

## 2. Protagonist — revised origin

### Starting identity

- Male protagonist, approximately fourteen to fifteen years old at the opening; preferably fifteen when leaving home.
- An orphan or a child whose parents are absent and presumed dead, raised by his aunt in a small rural village. The exact fate of the parents is not revealed early.
- Commoner, with no formal magical education, professional affiliation, guild apprenticeship or established combat class.
- Has learned basic reading, writing, practical village skills and some physical training.
- Has spent years hearing stories of the capital, Weavers, knights, distant kingdoms, ruins and the Royal Academy.
- Wants to leave home, see the wider world and qualify for the Academy's entrance examination at sixteen.
- Initially motivated by curiosity, independence, ambition and a desire to understand magic, not revenge, prophecy or a mission to save the world.

He should be inexperienced, physically believable for his age, sometimes impulsive and occasionally naive. He is neither helpless nor an adult warrior in a smaller body. He can grow in confidence, skill, judgment and reputation over the course of the story.

### Family and inheritance

His parents left a small box or collection of belongings in his aunt's care. Its principal item is an incomplete handwritten journal with two Words of Power. A letter addressed to someone in the capital and a small unexplained object are optional additions from the earlier proposal; retain them only if they serve the plot.

The protagonist has spent years examining the journal. He feels that the two Words have intelligible meanings despite having received no formal instruction. He has tried writing, speaking and combining them, but has never produced a complete, reproducible spell.

The journal should motivate curiosity without explaining his parents' identities, the full magic system or the nature of his abilities. Avoid confirming a chosen-one prophecy, divine ancestry or legendary bloodline early. Inheritance, unusual perception, exposure to Aether and other explanations can remain possibilities. The actual source of his gift is a long-term mystery.

### The unusual gift

The protagonist can perceive faint Aether and intuitively recognise aspects of an unfamiliar Word's meaning or its relationship to other Words. He does not initially have the vocabulary to describe these experiences and assumes other people experience something similar.

His gift does **not** grant unlimited Aether, automatic knowledge of every Word, perfect translations, instant casting, physical strength, immunity to magical consequences or guaranteed success. It allows him to notice relationships and form hypotheses that other people might need extensive study to discover.

He still needs exposure to the Words, experimentation, understanding of syntax, sufficient reserves and control, physical training, instruction, practice and experience. An incorrect interpretation may fail or have unintended consequences.

His ability to understand individual Words and independently construct new expressions is unusual. **He must not fully realise this before entering the Academy.** Alderwick can contain subtle hints from Maeron and others, but the major social and institutional revelation happens in Mereth or at the Academy.

---

## 3. Narrative chronology and time passage

| Approximate age | Stage | Purpose |
|---|---|---|
| 14–15 | Village prologue | Movement, physical skills, family, journal and unusual perception |
| 15 | Departure and early journey | Travel, exploration, survival, discovery of the missing Word |
| 15 | Alderwick | First substantial adventure, magical foundations and local horror |
| 15–16 | Road to Mereth and capital arrival | Exploration, preparation, social exposure and independent practice |
| 16 | Academy entrance | Tests, admission and recognition of unusual comprehension |
| 16–20 | Academy years | Education, friendship, rivalry, tournaments, research and expeditions |
| 20–23+ | Wider world | Independent life, factions, other kingdoms, politics, conflict and deeper mysteries |
| Later | Long-term climax | Higher Words, ancient civilisations, the Sundering and cosmic horror |

These ages beyond the agreed opening and admission age are approximate, not a fixed level curve or a commitment to content length. The journey from the village to the capital is intended to span approximately three to four months in-world, including Alderwick and intermediate travel. He can depart at fifteen years and roughly eight to nine months if the examination is shortly after arrival, or arrive early and spend time preparing. Confirm the calendar and route against existing geography.

Do not require players to play every day of those months. Use meaningful playable routes, settlements, rests, quest transitions and carefully signposted time passages. Avoid arbitrary level-gated years or forced waiting. Major story milestones can advance time; open-world activity should remain flexible.

---

## 4. The village prologue — learn to move, live and train

The starting village is small, rural and peaceful. It should establish a home and relationships rather than be destroyed as a compulsory inciting incident. It can remain visitable in later arcs, allowing the player to return and experience how both the protagonist and the village have changed.

### Environmental and social design

Include a modest home, village centre, nearby fields, streams, forest paths, a simple training ground, and a small number of distinctive villagers. A retired soldier, guard or another plausible local mentor can teach basic martial movement. Travellers or merchants can reinforce the protagonist's curiosity about the wider world. These NPC roles are proposals; use existing characters if suitable.

The village is not a magical academy. Ordinary people have practical knowledge, stories and beliefs about magic, but should not conveniently explain advanced Words or the protagonist's condition.

### Suggested tutorial quests

| Activity | Mechanics taught | Possible progression |
|---|---|---|
| Deliver food or supplies | Basic movement, interaction, navigation | XP, stamina |
| Race a friend or run a familiar route | Sprinting, stamina management | Speed, stamina |
| Cross a stream or climb a tree | Jumping, vaulting, balance | Agility, dexterity |
| Carry water, firewood or sacks | Interaction, carrying and exertion | Strength, endurance |
| Train at a wooden dummy | Punches, kicks, timing, targeting | Strength, dexterity, martial mastery |
| Spar with a mentor | Block, dodge, recovery, movement in combat | Agility, endurance, martial mastery |
| Gather herbs and pack supplies | Inventory, simple gathering and crafting | XP, dexterity, knowledge |
| Read and experiment with the journal | Journal interface, incomplete Words, curiosity | Intelligence or relevant knowledge |
| Investigate peculiar lights near the forest | Environmental observation and latent Aether | Perception/Arcana proficiency where appropriate |

These are example quest designs, not a mandatory grind checklist. Provide enough tutorial exposure for the player to understand controls, and allow optional training for those who want to prepare further. Avoid repeated fetch quests whose sole purpose is stat inflation. Introductory tasks should have local meaning and readable feedback.

### Physical skill unlocks

- Basic locomotion, sprint, jump, crouch or vault as supported by the actual movement system.
- Unarmed attacks and a basic block or guard.
- Dodge or short physical dash with stamina cost, recovery and sensible limits.
- Optional wall kick, climb or ledge vault if compatible with traversal design.

A true mid-air double jump is better introduced later as an Aether-assisted technique, rather than allowing the completely untrained boy to jump off nothing. This is a proposed design distinction, not a requirement to implement advanced traversal in G00.

### Departure trigger

After completing the essential opening tasks and preparing provisions, the protagonist leaves with his aunt's knowledge. The scene should be emotionally significant without mandatory tragedy. His initial equipment is modest: a small backpack or satchel, clothes, travel cloak if appropriate, food, water, bedroll or simple supplies, a knife or basic weapon, money and the inherited journal. The letter is conditional on its adoption in canon.

---

## 5. Progression architecture — attributes, skills, XP and knowledge

Aetherweave should permit character growth from ordinary physical effort through advanced magical experimentation. There is no fixed starting class. The player can lean toward Weaver, martial fighter, knightly Aether-user, hybrid, researcher or another playstyle through actions and choices.

### Core attributes (proposed working definitions)

| Attribute | Primary purpose |
|---|---|
| Strength | Physical force, melee damage, carrying and lifting |
| Magic | Magical output and potency; distinguish from the size of the Aether reserve |
| Arcana | Understanding, precision/control, magical efficiency and complexity handling |
| Intelligence | Learning, research, memory and non-magical knowledge tasks |
| Dexterity | Fine control, weapon handling, precision and crafting |
| Stamina | Physical exertion budget for sprinting, dodging and strenuous actions |
| Endurance | Sustained effort, physical resilience and resistance to exhaustion or environmental strain |
| Agility | Balance, evasive movement, aerial control and movement transitions |
| Speed | Movement pace and acceleration within animation and balance constraints |
| Perception | Awareness of surroundings, hidden details and latent Aether; may be an additional or derived attribute |

Exact stat names, dependencies, scales and formulas must be reconciled with the existing project. Distinguish Magic from Arcana, Stamina from Endurance, and Speed from Agility to avoid duplicate attributes. If the existing implementation already has a coherent resource model, extend it rather than adding redundant systems.

### Progression layers

1. **Character XP:** Quests, meaningful discoveries, challenging encounters and accomplishments yield general progress. Level-based rewards or allocatable points are possible, but no fixed numerical progression has been agreed.
2. **Attribute proficiency:** Relevant training and meaningful use contribute to growth. Sprinting builds physical conditioning; sparring builds physical combat aptitude; deliberate magical practice builds control. Do not reward meaningless repetition indefinitely.
3. **Skill mastery:** Individual martial techniques and constructed spells improve through practice, successful application and instruction. Improvement can affect execution speed, cost, consistency or control, not only damage.
4. **Knowledge:** Words, grammar, history, research notes, techniques and discoveries are learned through observation, experimentation, teachers, texts and artefacts. Knowledge is not automatically granted by character level.
5. **Modifiers:** Equipment, training outcomes, quest rewards, conditions and magical effects can provide permanent or temporary modifiers. Distinguish these clearly from base attributes and from Words used as spell modifiers.

Use both quest-based rewards and activity-based development, with diminishing returns, meaningful challenge and anti-grind constraints. Repeatedly punching an invulnerable wall or running in circles should not be the optimal progression strategy. Accessibility alternatives should not force dexterity-heavy minigames for essential advancement.

### Character panel

Provide a readable view of attributes, current and maximum resources, progress/proficiency, active modifiers, known martial techniques, discovered Words, saved spells, spell mastery and affiliation/reputation when relevant. Early UI should expose physical systems first and reveal magic-related information as the protagonist gains the vocabulary to understand it. Show discoveries as distinct from confirmed knowledge and mastered skills.

Do not display a numerical prophecy-like “legendary comprehension” stat that spoils the mystery. The gift should be experienced through gameplay and narrative, not explicitly announced in the starting character sheet.

---

## 6. Aether perception and the deeper world

The protagonist has always noticed subtle things: threads around living plants, ripples over water, concentrations near old stones, luminous traces or distortions in apparently empty space. He does not initially know that they are Aether.

Use the existing living-ink visual identity: a predominantly monochromatic/soft grayscale illustrated physical world, finely detailed foliage and geometry, with selective colour for latent and active Aether. Preserve current art direction where compatible. Avoid turning every scene into a uniformly glowing magical overlay.

### Three proposed states of perception

| State | What the player experiences |
|---|---|
| Physical sight | Ordinary material world, available from the start |
| Aether sight | Faint currents, concentrations, spell traces and other magical phenomena; initially involuntary or immature, later more deliberate |
| Veiled perception | Rare glimpses of impossible reflections, contradictory geometry or something underlying physical reality |

The last state may connect to an existing mirror world, Veil or deeper plane if supported by current lore. Do not canonize the topology, name, origin or nature of that plane based solely on this brief. Do not equate ordinary Aether sight with access to the deeper realm.

Early scenes can foreshadow these phenomena through small inconsistencies. The protagonist cannot initially distinguish ordinary magic from genuinely anomalous experiences. As he travels, he learns the term Aether and begins to recognise what is ordinary for a trained mage and what is not.

---

## 7. The wilderness journey — the first successful spell

Between the village and Alderwick, the player encounters a partially buried or weathered stone tablet near an ancient structure. Among its inscriptions is a Word that feels structurally related to the two Words in the inherited journal.

### Proposed initial lexicon

| Word | Meaning | Acquisition |
|---|---|---|
| Keth | Force | Inherited journal |
| Torr | Push | Inherited journal |
| Tov | Selected target/object | Ancient stone tablet |

These spellings and exact categories were used in the earlier discussion. Verify them against the existing formal lexicon. The essential story dependency is two inherited incomplete components plus one discovered targeting component, not the provisional spelling or order of the tokens.

### First spell cinematic

1. The boy notices the inscription and brushes away dirt or moss.
2. He feels that the unfamiliar symbol has a meaning he can partially grasp.
3. He retrieves the journal and compares the inherited Words with the newly discovered one.
4. He realises that the missing component specifies what the force should act upon.
5. He combines the three components. The Aether around him responds visibly for the first time in a coherent way.
6. A nearby stone or another suitable object moves from the released force. His reaction is wonder and disbelief, not confident mastery.
7. The player regains control and is introduced to the spell construction interface, reproduces the expression and casts it at a safe target.

Conceptual expression: **Force + Push + Target → Force Push.** The first successful cast is authored as a short in-engine cinematic or equivalent scripted sequence, while the next cast is player-driven. The cutscene should demonstrate the same construction logic the player will use. Avoid suggesting that all future spells require these three exact categories if the existing grammar permits other forms.

### First practical use

A safe environmental puzzle, such as displacing a small obstruction or moving an object, demonstrates that magic is useful beyond combat. Then an optional or carefully staged encounter teaches the distinction between aiming, casting, recovery and resource consumption. Do not require a massive boulder displacement that implies advanced output from an untrained child.

Afterwards, the protagonist has a meaningful tool, not a complete arsenal. Force Push can open routes, interact with physics objects, stagger enemies or create distance according to its strength and the target's resistance.

### Knowledge and interface contract

Keep the existing dynamic spell construction system central. Players discover Words, examine their meanings and combine them into expressions; viable expressions are constrained by grammar, targeting, control, resources and the rules of the world. Save and reuse expressions where supported. A failed experiment should provide understandable feedback without revealing every undiscovered combination in advance.

The protagonist's intuitive insight should enable experimentation, but the player should still have to perform that experimentation. Avoid replacing the core mechanic with a linear list of recipe unlocks.

---

## 8. Alderwick — first substantial magical adventure

Alderwick (verify spelling and canonical location against the repository) remains the first major town and the primary near-term vertical-slice target. The protagonist is now a young traveller passing through on his way to the capital, not a trained Surveyors' Guild apprentice on an assignment.

### Entry and continuity

Preserve established characters, events and mystery logic where possible. Earlier discussions referenced Halden's caravan, the contradictory bridge, the Willow Inn, a repeated bell, Caelan's duel, Veilgate and Maeron, the local mage. Verify these names and details in the existing bible before editing. Do not invent an alternate Alderwick plot if the existing one already works.

An interrupted route or stranded caravan can give the protagonist a reason to enter town, remain temporarily and become involved. He may take practical work, explore out of curiosity, help people or investigate what blocks the road. His role and authority must be credible for a fifteen-year-old outsider. Adult NPCs should not automatically defer to him or entrust him with tasks merely because he is the player.

### Narrative objectives

- Introduce real spellcasters and practical magical terminology.
- Establish that Aether and Words of Power are known concepts in wider society.
- Provide early combat, puzzles, exploration and the consequences of using magic.
- Introduce distinctions between learned spells, magical research and martial Aether use.
- Establish Maeron as the first experienced mage with whom the protagonist has substantial contact.
- Reveal the existence of higher Words without granting immediate mastery.
- Present the first localised horror mystery and foreshadow deeper cosmology.

### Condense the arc

Maintain the town's atmosphere, core mystery, key characters and satisfying resolution. Reduce unnecessary errands, repeated route traversal and investigative steps that do not reveal something new. A concise critical path with optional side content is preferable to padding. Avoid reducing Alderwick to a single magical tutorial or deleting its strongest narrative beats.

### Maeron and the gift

Maeron teaches practical magical fundamentals and a small number of foundational Words. He may notice that the boy's explanation of Force Push sounds unusual, but should not give him a definitive diagnosis, announce that he is a prodigy, or reveal the true origins of his perception. He could initially interpret the successful expression as intuition, coincidence or informal education. His full reaction should depend on what Maeron already knows in canon.

Example exchange, not locked dialogue:

> Maeron: “Who taught you that expression?”  
> Boy: “No one. I found the last Word on the road.”  
> Maeron: “The last Word?”  
> Boy: “I had the other two. I thought it needed something to act on.”

The exchange should suggest a discrepancy to the audience without explaining it to the protagonist.

### Higher Word: Return

Retain the Veilgate mystery and the higher Word of Return (previously called Rethael; verify existing spelling and meaning). The protagonist may perceive, recognise or partially intuit it during the climax. Recognition is not equivalent to control, safe expression or permanent spell availability.

He should leave with questions about what he witnessed. Do not make him capable of reversing arbitrary events or reality at this stage. If the existing plot requires an exceptional interaction with Return, preserve the scene while ensuring it is context-dependent, costly, incomplete or otherwise not a general-purpose unlocked ability.

### Departure skill envelope

| Category | Capability | Intended limit |
|---|---|---|
| Spell | Force Push | Modest force, environmental utility, staggering |
| Spell | Fireball | Basic offensive projectile, limited output and range |
| Spell | Water Sphere | Basic water manipulation, primarily defensive or utility-oriented |
| Perception | Aether Sight | Basic recognition of currents and traces; incomplete control |
| Martial | Unarmed combat | Basic punches, kicks, guard and timing |
| Martial | Dodge / dash | Physical evasion, stamina-limited |
| Traversal | Jump / vault | Grounded physical traversal |
| Optional traversal | Air Step | A small Aether-assisted second impulse, only if learned and balanced |
| Knowledge | Return | Encountered or partially recognised; not mastered or generally castable |

The three spells are the intended **baseline** repertoire at the end of the arc, not a hard prohibition on player experimentation with the Words they have discovered. Allow legitimate variations consistent with the magic system, but limit early access to additional Words and advanced output. Maeron should teach a small shared vocabulary sufficient to construct the fire and water expressions rather than simply hand the player a list of canned spells. Derive exact recipes from the current grammar and balance them with resource costs, timing and counterplay. Do not invent a separate progression path that bypasses the language system.

The optional Air Step can be an early discovery involving a force impulse beneath the body or another expression consistent with canon. It must not require unlocking an unsupported targeting grammar or grant unlimited flight. If deferred, ordinary jumping and dodging are sufficient for departure.

---

## 9. The road to Mereth — independent exploration

After Alderwick, the protagonist travels onward to the capital. He now knows that Aether exists, that people use Words of Power to perform magic, that spells can be constructed, and that certain expressions are considered higher or dangerous. He still does not know that his way of intuitively interpreting Words and forming new expressions is unusual.

This intermediate journey can include caravans, roadside inns, small settlements, forests, hills, ruins, simple dungeons, wildlife, bandits or other threats appropriate to the world. Introduce ordinary social and economic uses of magic, not only combat and horror. The protagonist can earn money, buy provisions, accept suitable contracts, refine his three basic spells and meet people with different experiences of the world.

Offer optional routes and quests. The journey should feel like leaving a small world and entering a larger one, rather than crossing a series of interchangeable combat zones. Do not force the player to learn a large new arsenal before the Academy; new Words and discoveries should remain meaningful.

The precise map, distances, travel durations, road names and settlements must follow the established geography. If the route is not yet designed, document it as an open world-building task.

---

## 10. Mereth — the capital and entrance examination

Mereth (verify canonical capital name) should be an important open-world hub, not just a doorway into the Academy. On arrival, the protagonist may need to find lodging, prepare for the entrance examination, understand city life and secure supplies or money. If the inherited letter is retained, delivering it can become a secondary narrative thread rather than a guaranteed admission shortcut.

### The capital as a living city

| Proposed district or institution | Activities |
|---|---|
| Academy quarter | Classes, research, libraries, dormitories, student societies |
| Arena district | Regulated duels, martial competitions, spectators and reputation |
| Merchant quarter | Equipment, crafting, trading and commissions |
| Guild quarter | Contracts, expeditions, apprenticeships and professional networks |
| Noble quarter | Patronage, social hierarchies, politics and rival houses |
| Royal district | Governance, diplomacy, military and state institutions |
| Temple district | Religion, theology and competing accounts of the gods |
| Old city | History, ruins, archaeology, hidden passages |
| Undercity | Informal economy, smuggling, secrets and forbidden research |

These districts are proposed functions, not a commitment to nine physically distinct map regions. Consider age-appropriate access: a fifteen-year-old traveller need not be admitted to every institution or adult arena circuit immediately. Student competitions, youth divisions, training matches or spectator participation can precede unrestricted professional combat.

### Entrance at sixteen

The protagonist is eligible to sit the Academy examination at age sixteen. Define the examination calendar and admission rules later, including a route for talented commoners without a wealthy sponsor. The examination should not be a trivial cutscene or a guaranteed demonstration of superiority in every discipline.

Potential assessments include theoretical knowledge, magical history, Aether output and control, established expressions, practical problem solving and optional martial aptitude. He may underperform in vocabulary, theory, raw reserves, casting speed or familiar academic techniques because he lacks formal training.

The pivotal moment is a practical problem that is difficult to solve with the few expressions he already knows. He uses known Words in a new, legitimate arrangement rather than relying on a memorised recipe. The player should be allowed to participate in solving the problem; design the scene to accommodate more than one valid expression where feasible.

This is when an examiner or knowledgeable observer recognises that the boy's reasoning process is unusual. His peers may already know more spells, have stronger reserves and possess better equipment. The contrast is his ability to reason about the individual components without the expected training.

Avoid a spectacle where every examiner instantly declares him the greatest mage alive. The initial discovery can lead to interest, scepticism, further testing, opportunities, scrutiny or rivalries. His understanding of his own gift should develop over subsequent Academy experiences.

### The distinction between practitioners

A useful social model (not mandatory formal ranks): ordinary spellcasters can reproduce learned expressions; trained Weavers understand components and can modify or construct expressions with study; expert Weavers develop advanced expressions through research. The protagonist has an unusually intuitive starting point in that process. Other people must still be able to innovate. His gift should not imply that all teachers, researchers and rival students are incapable of creativity.

---

## 11. The Academy — a major open-world arc

The Academy begins at sixteen and can span several in-world years. It is a significant narrative setting rather than a second tutorial. It must coexist with exploration of the capital, expeditions, surrounding regions and other player activities.

### Proposed academic disciplines

| Discipline | Potential gameplay and learning |
|---|---|
| Aetheric Linguistics | Individual Words, grammar, expression construction and translation |
| Elemental Weaving | Material and elemental manipulation, interactions and practical casting |
| Martial Aether | Reinforcing weapons, armour and the body; knightly fighting disciplines |
| Runic Engineering | Enchantment, constructs and magical devices |
| Alchemy | Materials, potions, reactions and practical preparation |
| Ancient History | Pre-Sundering civilisation, historical interpretation and theology |
| Aetheric Theory | Principles, limits, efficiency, experimental research |
| Restricted Research | Carefully controlled access to dangerous concepts and higher Words |

Use the actual established magic system and world history to define curricula. Higher Words should not be handed out as ordinary beginner coursework. Classes can unlock vocabulary, offer experiments, enable optional challenges and grant instruction. They should not force every player to construct the same build.

### Social and coming-of-age progression

Recurring characters should grow alongside the protagonist: a well-trained aristocratic rival, another commoner, a martial specialist, a foreign student, a prodigious researcher, an unconventional teacher and others with distinct motivations. These are archetypes for development, not finalized NPCs. Avoid assuming that noble students are inherently cruel or that all commoners are virtuous.

Build rivalries around academic performance, magical philosophy, tournament outcomes, status, personal ambitions and conflicting values. Rivals can become friends, collaborators, political opponents or adversaries much later. Give relationships time to develop through choices, shared experiences and disagreements. Teenage friendships, insecurities and age-appropriate romantic storylines can coexist with the darker overarching mystery.

### Player freedom

The player should be able to attend classes, practise independently, research, accept suitable contracts, compete, explore the city, travel on sanctioned or independent expeditions, and return to familiar areas. Design scheduling and consequences without imposing a rigid real-time school calendar that punishes exploration. Decide which academic milestones are required for the main plot and which are optional.

A player may excel at martial combat, magic research, crafting, arena competition or a hybrid style without being first in every class. Reputation, relationships, institutional access and demonstrated capabilities should matter alongside XP.

---

## 12. High-fantasy world expansion

Preserve existing geography and the established world history. Earlier conversations used Elyr (world), Edrath (continent), Varen (starting kingdom), Mereth (capital) and a Sundering approximately 684 years in the past. Verify these against the current bible; do not lock a new date, nation name or map solely from this brief.

The wider continent should support surrounding kingdoms, empires, independent cities, northern clans, forest or frontier communities, and societies with differing histories and approaches to Aether. Potential contrasts include institutional academic magic, martial body reinforcement, military formations, alchemy and commerce, experimental research and oral traditions. Give each society internal diversity and political interests rather than treating geography as a single cultural stereotype.

Long-term activities can include noble-house conflicts, diplomacy, trade, crafting, guild progression, tournaments, arena careers, monster hunting, ancient ruin expeditions, warfare and leadership changes. The protagonist may develop relationships with influential figures and participate in significant political events as he grows older, rather than being immediately placed in command as a teenager.

Design neighbouring states and factions before committing to exact borders, armies or historical conflicts. Expansion beyond the starting region is a roadmap direction, not a requirement for the first vertical slice.

---

## 13. Horror and mystery — gradual escalation

The early story should retain warmth, wonder, adventure and humour. The horror develops through anomalies that are initially small, ambiguous and locally significant, eventually revealing a connected larger pattern.

| Arc | Intended emphasis | Possible manifestations (illustrative) |
|---|---|---|
| Village | Wonder and unease | Unexplained lights, odd reflections or currents the boy cannot name |
| Wilderness | Discovery | Inscriptions, strange traces and subtle spatial inconsistencies |
| Alderwick | Local supernatural mystery | Existing Veilgate phenomena and the higher Word of Return |
| Capital | Social and institutional mystery | Conflicting historical records, disappearances, restricted knowledge |
| Academy | Intellectual and psychological horror | Impossible experimental outcomes, unsettling research and gaps in accepted theory |
| Wider continent | Historical and political consequences | Ancient forces or phenomena intersecting with human conflict |
| Late game | Cosmic and existential uncertainty | The Sundering, the dead gods, higher Words and the nature of Aether |

Preserve existing truths of the setting if already decided. Where they are not decided, distinguish between what the author knows, what the world's institutions believe, and what the protagonist has discovered. The suggestion that Words might communicate with something rather than simply command energy is an optional hypothesis, not an established revelation. Do not prematurely define the nature of the mirror world, the protagonist's parents or the ultimate antagonist.

Maintain a clue ledger recording each anomaly, its apparent explanation, the intended deeper connection (if decided), when it appears, and when it is resolved. Early clues should be meaningful in retrospect without requiring the player to guess the entire plot in advance.

---

## 14. Character art, animation and equipment continuity

The existing adult traveller concept should not be discarded unnecessarily. It may serve as a later-life appearance or as an asset to adapt. The initial protagonist needs a believable teenage silhouette, youthful face, less developed physique, practical rural attire, worn boots or other setting-appropriate footwear, a small backpack or satchel and modest travel equipment. Avoid an ornate mage costume or heroic armour before the story earns it.

Retain Aetherweave's living-ink visual direction, its detailed illustrated 3D environments, restrained physical-world palette and expressive coloured magic. Preserve the existing elevated third-person camera and targeting direction unless there is a separate approved gameplay change. The first spell cinematic should use the same character, environment and spell visual language as ordinary gameplay.

Over time, clothing, equipment, posture, facial maturity and reputation can reflect the protagonist's growth. Actual multiple age-specific models, animation sets and transitions are future production decisions. Reuse compatible skeletons, animations and assets where possible; do not rebuild Blender assets blindly. Avoid age progression becoming a blocker to validating the early gameplay loop.

---

## 15. Quest and knowledge dependency map

Use milestone flags or an equivalent existing state system so early tutorials, narrative and spell availability remain coherent. The following is a conceptual dependency graph, not a prescription for implementation identifiers.

```mermaid
flowchart TD
    A[Village: journal with two incomplete Words] --> B[Movement and basic martial training]
    B --> C[Prepare supplies and depart]
    C --> D[Wilderness exploration and tablet discovery]
    D --> E[Recognise targeting Word]
    E --> F[First Force Push cinematic]
    F --> G[Player constructs and casts first spell]
    G --> H[Arrive in Alderwick]
    H --> I[Meet Maeron and learn foundations]
    I --> J[Construct basic fire and water spells]
    I --> K[Investigate Veilgate and encounter Return]
    J --> L[Resolve Alderwick arc and depart]
    K --> L
    L --> M[Travel to Mereth and explore capital]
    M --> N[Eligible at age sixteen: entrance assessment]
    N --> O[Admission and discovery of unusual comprehension]
    O --> P[Academy and wider-world arcs]
```

Some branches may be reordered or made optional when consistent with the existing plot. Distinguish **encountered**, **recognised**, **understood**, **constructible**, and **mastered** Words or expressions. A narrative encounter with a higher Word must not accidentally unlock unrestricted casting. Ensure that saved games, quest rewards and tutorial transitions maintain this distinction.

### Knowledge states at major milestones

| Milestone | Knows / experiences | Still does not know |
|---|---|---|
| Village | Two inherited Words; strange visual phenomena | Aether terminology, functional grammar, nature of gift |
| First successful spell | Target component; basic expression construction | Wider magical theory, rarity of comprehension |
| Alderwick departure | Aether, foundational Words, basic spells, existence of higher Words | Full significance of gift, Return mastery, deeper cosmology |
| Capital arrival | Practical magic and broader social context | Why his method differs from formal training |
| Academy entrance / early years | Growing recognition of exceptional comprehension | Origin of gift, ultimate nature of Aether and Sundering |

---

## 16. Implementation roadmap and scope control

### Current development priority — G00 / Alderwick vertical slice

Keep the current Godot vertical slice as the primary engineering and gameplay-validation target, even though Alderwick is no longer the chronological start of the full game. For the present slice, represent the wilderness discovery and village history through a brief contextual introduction, journal state, or a small test sequence as needed. Do not require the entire village, road network, capital or Academy before Alderwick is playable.

Update the existing slice plan to reflect the protagonist's new age, background and motivations. Preserve working movement, camera, combat, spell construction, Aether rendering and environmental systems. Verify that the revised narrative does not conflict with existing quest triggers or the intended starting loadout. If the slice starts with more abilities for development/testing purposes, explicitly label the configuration as a slice/debug loadout rather than final campaign chronology.

### Next content increment — chronological prologue

After the core systems are stable, add the small village, essential movement and martial tutorial activities, inheritance/journal presentation, limited Aether perception and departure. Implement only the minimum attribute and progression foundations needed to prove the loop. Avoid building an elaborate school or continent-wide simulation before validating these systems.

### Next content increment — first magic and integrated journey

Build the wilderness route, tablet discovery, first successful spell cinematic, player-driven reconstruction, practical utility challenge and transition into Alderwick. Integrate the prologue and slice into a coherent opening campaign. Tune the pacing of the Alderwick critical path and ensure the planned spell repertoire is achievable through actual Words and grammar.

### Later milestones

Develop the onward road and capital arrival, Academy admission, capital activity systems, Academy social/academic arcs, then wider regional and political content. Advance the cosmic mystery through authored milestones and optional exploration. Sequence these based on actual production capacity and dependencies; no release dates or final content sizes are assumed.

---

## 17. Documentation update checklist for Codex

Map these categories to the actual files rather than creating duplicate documents unnecessarily.

| Existing documentation area | Required update |
|---|---|
| README / project overview | Revised premise, pillars, primary project and chronological vs development scope |
| Game bible | Origin, age, motivations, Academy trajectory, narrative identity, mystery pacing |
| Character bible | Aunt, parents' inheritance, teenage starting appearance, gift limitations, gradual maturation |
| World lore / geography | Preserve canon; define village-to-capital route and later expansion candidates separately |
| Gameplay storyline | Village → wilderness → first spell → Alderwick → Mereth → Academy |
| Quest design | Tutorial activities, departure, tablet encounter, Alderwick recontextualization, milestone flags |
| Magic specification | Initial Word discovery, first expression, knowledge states, early spell limits, perception distinction |
| Progression design | Attributes, XP, relevant use, mastery, knowledge and modifiers |
| UI / UX design | Progressive disclosure, character panel, journal, spell construction and feedback |
| Art / character direction | Teenage traveller, consistent visual style, reuse of existing assets |
| Roadmap / vertical slice plan | Keep G00 scoped to existing Alderwick work; record later prologue and Academy increments |
| Canon / decision log | Separate agreed decisions, proposals, contradictions and questions |

### Acceptance criteria for the documentation pass

- No remaining contradictory statement that the campaign begins with a twenty-five-year-old established apprentice.
- The protagonist starts at fourteen to fifteen, leaves around fifteen, and seeks Academy admission at sixteen.
- The journey is approximately three to four months in-world, subject to calendar reconciliation.
- He starts with two inherited incomplete Words, finds the missing targeting Word outside the village, and constructs Force Push in a short authored sequence followed by player interaction.
- Physical training and usage-/quest-based progression are integrated before magical mastery.
- Alderwick remains the first substantial adventure and retains its core mystery, local mage and encounter with higher magic.
- The early repertoire is small; recognition of Return does not equal mastery.
- The protagonist does not understand how unusual his comprehension is until the capital/Academy stage.
- The capital and Academy have a clear role within the open world rather than replacing the open world.
- The wider high-fantasy setting and gradual horror escalation remain consistent with the existing lore.
- All documents agree on the above, with provisional names, formulas and unresolved cosmology explicitly marked.
- The revised roadmap preserves the current G00 scope and does not silently commit to implementing future systems now.

### Required completion report

Provide a concise report after editing with: (1) changed file paths, (2) key canon changes, (3) existing material preserved, (4) conflicts or missing documentation found, (5) decisions kept provisional, and (6) recommended next development task. Note any changes that require gameplay or art implementation separately. Do not claim that the game or any asset has been modified if only documentation was changed.

---

## 18. Open design decisions — do not silently resolve

| Topic | Decision still needed |
|---|---|
| Protagonist identity | Name, exact birthday, personality boundaries, player customization |
| Village and family | Canonical name/location, aunt's identity, exact parental history, contents of inheritance |
| Calendar and travel | Route, distance, departure date and exam schedule |
| Words and grammar | Exact existing token spellings, targeting rules, recipes for basic fire/water magic |
| Aether perception | Interface, accessibility, unlock timing, relationship to the Veil or deeper plane |
| Progression | Base values, caps, growth curves, resource formulas, reward rates and skill mastery |
| Traversal | Physical dash vs Aether-assisted movement, timing of Air Step/double jump |
| Alderwick | Exact changes to existing quest chain, dialogue, Maeron's knowledge and Return interaction |
| Academy | Admission rules, funding, curriculum, exams, calendar and named peers |
| Wider world | Borders, neighbouring powers, political history, factions and content scope |
| Long-term mystery | Gift origin, parents, gods, Sundering and the true nature of Aether |

Do not allow these open decisions to block the documentation rebase where they are not required. Preserve existing established answers wherever found and flag only material conflicts. Aetherweave's central design commitment is the journey from an ordinary-seeming young traveller to an extraordinary creator of magic, with the player actively participating in that growth.
