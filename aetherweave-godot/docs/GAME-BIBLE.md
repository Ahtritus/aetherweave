# Aetherweave · Game bible

**Book I · The Whisper Beneath — Godot design baseline, 4 December 2026**

This is the proposed successor design. It supersedes the older bible for the new project once adopted; it is not a record of implemented features. [STORY.md](STORY.md) owns chapter scripts and quests. [PLAN.md](PLAN.md) owns acceptance. Import the actual legacy magic and presentation contracts at bootstrap; where implementation, older lore and this direction disagree, record the conflict and reconcile rather than silently rewriting tests or inventing vocabulary.

## 1. Player promise and identity

The gods have fallen silent. Their words remain. You arrive as a travelling apprentice with little money, a journal and no authored spell. You discover three Words on a stone, move a beam, and shortly thereafter defend a caravan against something that should not exist. By the end of Book I you can read enough of an ancient working to decide the fate of a town. Eventually you may understand the language that once shaped reality itself.

Genre: third-person spellcrafting action RPG, single-player first. The main selling point is expressive real-time magical combat. The story supplies stakes and curiosity, exploration supplies knowledge and opportunities, and spellcrafting supplies new ways to fight and solve problems. Ordinary magic, professions, relationships and local political conflicts give the world texture and permit peaceful specialization. It is not exclusively a mystery game, a sandbox tech demo, or a conventional class-based RPG.

Core loop: encounter a need or threat → discover a Word, spell or property → prepare or author a working → test it → use it in battle or the world → observe consequences and learn → pursue a harder problem. A player can use a taught recipe immediately; experimentation remains a genuine advantage, never a mandatory text-entry exercise mid-fight.

Pillars: (1) expressive combat and spectacle; (2) discovery and compositional magic; (3) grounded world exploration and professions; (4) character-led narrative and consequences. Each main act should advance at least two pillars. A compelling encounter must exist within the first ten minutes (a playtest target, not a forced timer).

## 2. Cosmology and historical truth

Aether gives form to matter, energy, motion, space, time, consciousness and causality. **Bound Aether** is the stable relationship sustaining ordinary existence. **Free Aether** is available for manipulation and perceptible through colour. Mortals represent relationships with Aethari glyphs and speech. Words do not create arbitrary effects by being pronounced; they refer to relationships which the practitioner can shape within their knowledge and capacity.

The Firstborn were early Aetheric intelligences, not necessarily creators or omnipotent beings. They shaped existence instinctively, had limits and disagreed. Mortals learned some of their workings, then discovered that expressions could be recomposed. Control over knowledge became political. The Sundering broke ancient civilization and disrupted Free Aether circulation. Most gods vanished or died; ordinary colour gradually faded. Inhabitants perceive the colour of active Aether. Ink contours, hatching and screentones are the visual interpretation of the player, not physical outlines seen by NPCs.

Do not make any single religious explanation canon in Book I. The disputed possibility that mortals and gods jointly attempted to stabilize reality and destroyed the conditions for divine life remains a long-term mystery. Other accounts blame mortal ambition, divine suppression, sacrifice or war. Illustrations of divine conflict are historical retellings, not proof of the cause. No chosen-one prophecy is needed. Return is not a general rewind/save manipulation.

### Chronology (AS = After the Sundering)

| Era | Working account |
|---|---|
| Primordial Age / First Age | Existence stabilizes; Firstborn and biological life emerge. |
| Age of Accord | Divine and mortal societies exchange knowledge; civilization flourishes in colour. |
| Age of Fracture | Disagreement over access to Words, experiments and warfare intensify. |
| Sundering · 0 AS | Ancient civilization collapses; Free Aether circulation is disrupted. |
| Long Silence · 0–170 AS | Survivors preserve expressions in rites, songs and trades. |
| Age of Crowns · 170–490 AS | New kingdoms and institutions rise. |
| 490–684 AS | Trade, competing schools and regional politics develop; exact chronology remains open. |
| Present · 684 AS | Unequal access to knowledge; old workings still survive in ruins and ordinary objects. |

## 3. Geography and civilization

World **Elyr**, continent **Edrath**, kingdom **Varen**, capital **Mereth**. Regional borders and distances remain provisional. Build a small authored valley before a giant seamless world. Later regions connect through routes and travel, not empty square kilometres.

| Region | Identity / future activity |
|---|---|
| Western Marches | Farms, wooded valleys, river kingdoms, crossings and local magic. Alderwick is in western Varen. |
| Central Basin | River Sere, cities, imperial ruins, academies, bureaucracy. |
| White Reach | Glacial observatories, mining towns, ice and celestial research. |
| Eastern Steppe | Oral traditions, martial and movement schools. |
| Southern Coast | Ports, merchant republics, banks and schools, naval magic. |
| Fracture | Unstable physical relationships and hazardous late-game exploration. |

Varen is the reduced remnant of a former empire. Workshops and farms use late-medieval/early-Renaissance tools alongside surviving enchantments. Literacy and instruction are uneven. An ordinary miller may know a powerful inherited recipe but not its composition. Wealth buys instruction, cells, treatments and coloured lamp glass. An old woman may hold a rare word without institutional recognition. Most townspeople are not combatants. Combat-capable NPCs use the same workings and limitations as players; no invulnerable narrative magic unless an authored ancient construct has explicit capabilities.

### Institutions and interests

| Institution | Public purpose | Narrative tension |
|---|---|---|
| Crown / provincial houses | Maintain roads, security, tax and supply | Control strategic old infrastructure. |
| Surveyors' Guild | Map and reconcile contradictory observations | Evidence must survive political pressure. |
| Royal Athenaeum | Study inscriptions and teach | Access to dangerous knowledge, competing schools. |
| Registry | Account for damage and license high-risk workings | Safety vs monopoly; not all rules are malicious. |
| Church of Silence | Preserve testimony, ritual and memory | Reverence for the past vs responsibility to the living. |
| Independent Weavers | Share, teach and invent | Open knowledge vs untested dangerous expressions. |
| Adventurers' Guild / watch | Protect local roads and inhabitants | Practical responsibility and livelihoods. |

## 4. Book I continuity

Alderwick is the canonical starting town in this proposed revision. The old Rookford concept (flood, contradictory surveys, restoration dilemma) is folded into it. The historical Salt March/High River account is not the same Sundering: retain its useful charter disputes, mills, sluices and characters as optional adapted stories, not as contradictory world history. See original `ALDERWICK.md`, `NEXT-MILESTONE.md` and `PLAN-HISTORY.md` in the legacy checkout.

Twelve years ago (672 AS) a flood destroyed the old crossing and homes. The town rebuilt. Beneath the valley, a pre-Sundering preservation construct named **Veilgate** has an incomplete or stale historical reference. Maeron Vale, grieving the loss of his wife, reactivated a small apparently local restoration fragment while studying the crossing. He accidentally woke the regional system. It is replacing matter and records in bounded pulses using an obsolete pre-Sundering reference. The world it intends to protect and the present world are incompatible. It does not intend harm. Its Custodian defends the operation. Magical beasts have been displaced or destabilized; a splinter group of Weavers wants to claim the construct for its knowledge. Neither faction needs to be a caricature.

Player: an apprentice of the Surveyors' Guild sent to reconcile conflicting reports, not a chosen god. Flexible name, appearance and dialogue tone. No fixed gender or family history. Initial route retains Halden, stone, Keth Torr Tov, beam, payment, town and first night. Add an authored caravan defence immediately after the first utility working and a training duel in town. Full progression: arrival → local life/training → night disturbance and defence → investigation → Greywood and Emberhart → Veilgate/Custodian → outcome and aftermath. Details in STORY.

### Recurring cast

| Character | Role and motivation |
|---|---|
| Halden Mercer | Caravan master; protect crew and deliver Mereth lamp glass and shrine salt. First witness and practical introduction to combat. |
| Elara Wren | Willow Inn keeper; hospitality, remembers guests, wants the town safe. |
| Edric Voss | Blacksmith; craft, heat, Steam, shelter during defence. |
| Maeron Vale | Retired scholar/artificer; teaches Min/Ghar, incomplete knowledge, responsible for reactivation; seeks restitution without owning the player's choice. |
| Captain Roderic | Watch; teaches positioning and duty to civilians. |
| Sister Ilyen | Shrine keeper; independent records and witnesses, cares about living people and remembrance. |
| Rowan | Young apprentice; learns from player and embodies teachable knowledge. |
| Anwen | Miller; local livelihood and river mechanics. |
| Bram | Gardener; inherited Life working, ordinary knowledge. |
| Ivo | Cell merchant; honest quote, limited stock, recovery alternative. |
| Sera | Guild contact; contracts and safety. |
| Caelan Vey | Proposed recurring rival; talented travelling combat Weaver, challenging but fair. Optional duel, later assistance. |
| Mara / Lysa | Proposed mother and daughter; present-day lives at stake in local pulse. |
| Veyra of the Open Circle | Proposed field scholar leading an independent recovery party; wants ancient knowledge available outside the Crown. Can be reasoned with; some followers resort to force. |

Names introduced in this revision are proposed canon choices. All dialogue is adaptable for length and player tone. Avoid exposition dumps. Show a character doing something ordinary before making their fate matter.

## 5. Narrative physics: Return and evidence

- Each restoration pulse has a bounded volume, identifiable onset and end. Matter/records within may be replaced; witness memory outside survives. Ordinary living people are not arbitrarily deleted by the Chapter I simulation; physical reconfiguration can trap, injure or displace them. Contradictions arise from actual locations and timing. Do not imply the entire world rewound or that loading a save is magic.
- A localized suspension of rain or movement is a visible side effect of a pulse. Outside its boundary, clocks, water and witnesses continue. The repeated bell results from a reconfigured mechanism repeating its physical action, not a global rewind. The exact ancient mechanism is discovered through evidence.
- Veilgate has three readable conceptual components: command (restore), reference (what to restore) and anchor (where). These are narrative/device concepts, not invented new Aethari syntax. Ordinary learned workings manipulate physical relays/anchors and a survey interface. Hearing Rethael grants recognition, not attunement or cast permission.
- Any two of three independent investigation chains open the route to Veilgate; the third deepens understanding. Missing-person rescue remains accessible independent of clue order, with a clear NPC evacuation fallback before the finale. No arbitrary hidden countdown kills a character because the player explored.
- Repair, containment and destruction all stop the immediate crisis. Repair limits the reference to surveyed contemporary nonliving infrastructure and installs safeguards. Containment isolates regional anchors and leaves the knowledge. Destruction ends the system and its protective functions. None resurrects people or rolls back inventory. Show concrete costs before choice, persist one irreversible Book I resolution, allow exploration afterward.

## 6. Combat design

Elevated third-person, centered reticle, real-time aiming and physical projectiles. No targeting-by-name damage shortcuts. Projectiles collide, can miss, and are blocked by cover; spells have windup, recovery, range and resource cost. Utility targeting resolves the aimed or explicitly pinned eligible entity; self resolves to caster. The player should be able to react to a readable tell without reading a wall of text. A spell can be interrupted before commit with no effect; a committed cast pays once even if it misses. Defensive options include dodge, cover, interruption, barriers, spacing and non-magical actions. Never require a specific custom spell name or rare drop to advance.

| Encounter family | Tell / behaviour | Counterplay |
|---|---|---|
| Hollowfang (affected wolf). Duskfang is the Stillwater individual. | Shoulder-drop tell and directional lunge. Duskfang also bares its teeth before a shorter snap at close range. | Sidestep/dodge, Push during windup, projectile, cover or escape. |
| Sporewisp | Visible charge and straight/spread bolt | Cover, timed interruption, heat, ward or reposition. |
| Rootbound (optional) | Root lines on ground, slow reach, healing in wet soil | Break line/roots, dry heat, keep moving, avoid territory. |
| Rival Weaver | Visible formation glyphs, limited reserve, stagger/recovery | Read element, interrupt, dodge, ward, reposition, exploit recovery. |
| Ancient sentinel | Predictable scripted expressions, anchor dependency | Fight, evade or physically disable relay. |
| Emberhart | Charge, directional wave, fire hazards, instability | Read tells, use environment, defeat or stabilize. |
| Custodian | Force/bolt/ward, restoration and arena shifts | Fight or interrupt anchors, use ordinary workings, reach instruction. |

AI chooses from legal compiled recipes and obeys resource/timing constraints. Ancient devices use explicit power sources and bounded abilities; no infinite invisible cheating. Start with finite-state behaviour and simple navigation, not a full NPC simulator. Human fights are nonlethal during training; hostile encounters offer surrender or evasion when appropriate. Combat encounter victory can be defeat, retreat, rescue, disabling or objective completion.

Feedback: distinct attack silhouettes, impact sound, brief local hit-stop/camera impulse only when appropriate, readable enemy state, damage/interrupt feedback, aether rejection diagnostics, recoverable death at safe checkpoint. Make reduced flash, shake and motion settings functional. Effects must never hide enemy telegraphs, required clues or the aiming reticle. Do not use a single oversized health bar as the entire boss design.

## 7. Aethari and procedural spell engine

The legacy contracts and test fixtures define actual vocabulary and execution. Import `design/MAGIC.md`, `design/LEXICON.md`, `design/SPELL-ENGINE.md`, `design/CASTING.md`, `design/PRESENTATION.md` and other relevant files from the repository, if present. This document specifies invariants, not a replacement 154-entry lexicon or new grammar. Unsupported capabilities must give a clear diagnostic; never silently approximate a spell with a different effect.

### Knowledge model

1. Discovered glyph: recorded observation. 2. Deciphered: meaning known. 3. Attuned: authoring permitted. 4. Learned spell: permission to use an immutable recipe revision even without all words. 5. Prepared slot: reference to saved recipe or learned working. 6. Mastery: future practice/efficiency progression only after balanced; identical compiled recipe remains identical in equal caster state. Recognition of Rethael is not casting permission.

### Compilation and execution

Player input (tiles, text, shortcut, named recipe) → normalize and validate word eligibility/grammar → produce versioned typed compiled definition (Essence, Form, Behaviour, Target/anchor, Logic, parameters, costs and timing) → resolve aim and runtime eligibility → commit transaction → emit simulation events → presentation consumes events. A named and manually authored equivalent share all paths after normalization. Renaming cannot change cost, effect, AI or visuals. Never `eval` input. Use stable IDs, explicit units, deterministic defaults, and bounded instruction/child/spawn/step/energy limits. A failed validation, unsupported form or invalid utility target has no state change or spend; once an actual projectile launches, a miss is valid expenditure. Freeze impact positions for impact children; never trigger them on misses. Terminate sustained effects on release, anchor loss, scene transition or reserve exhaustion, according to the contract.

Initial `Keth Torr Tov` (Force Push, selected movable target): legacy 5 ae, 6 m reach, caster-relative push. Validate exact boundary and reject fixed objects. The old bridge began with 10 ae, 18 crowns and three tonics; practice + beam uses 10 ae, so recharge before mandatory combat. Provide the road charge and a starter offensive spell as a usable inherited recipe, not unexplained free authorship. Other Book I recipes: Firebolt, Waterbolt, Hearth Light, Miller's Turn, Lift, optional Water Wall; exact word sequences/costs from legacy tests or explicitly documented balance proposals. Min and Ghar modify magnitude; preview form size vs essence intensity independently. Vanyr (Steam) attunement via forge experiment. Ice/Magma, ring/revolve/bind, Then/On Impact, advanced logic only when registered and tested. Existing experimental English grammar must not be confused with Aethari aliases; preserve mappings through migration.

World properties are shared: movable/mass/fixed, temperature, wetness, flammability, vitality, resistance, volume and other registered capabilities. Apply effects through common operations and physics interfaces, not a per-quest spell-name check. Temporary projected water/heat is not conserved inventory resource; conserved transfers have explicit source and sink. Compounds and interactions (water + heat → vapour, wet + electricity, freezing + force, growth + bind) are roadmap features, not automatic promises. Discovery of a compound is distinct from an environmental reaction. Test real property outcomes, visual feedback and failure cases. Bound VFX and simulation independently. Quality settings may omit particles, never collisions or damage.

### Casting UX and progression

Hotbar equips instantly; click/Enter casts. Quick Weave searches names or a valid attuned expression, with completion and no spend until cast. Grimoire offers meaning tiles first, explicit advanced wording second; live preview shows cost, range, target, timing, upkeep and actual effects. Editing keeps slot identity, learned originals remain available; temporary expressions are not secretly persisted as learned. Wheel supports one-button/trackpad; pause or slowdown solo only, never future shared time. Teach magnitude through a bench, then give a situation where editing solves a real problem. School names describe expertise, not classes: Elementalism, Kineticism, Vitalism, Artificing, Warding, Divination, Transmutation, later Necromancy, Illusion/Mentalism, Spatialism and Chronomancy.

## 8. Art, camera and sound

Monochromatic Japanese manga/ink-inspired, high-fidelity readable 3D, not voxel or flat blocky placeholders as final art. Surface-anchored brush marks, crosshatching, variable outlines, screentone shading, distinct materials, natural silhouettes and carefully framed depth. Near trees have branching boughs and individual moving leaves; grass consists of fine blades with coherent wind. Architecture uses readable stone relief, roof slates, exposed timbers; people have articulated silhouettes, sleeves, fingers where practical, expressive portraits and readable casting poses. Use actual scene geometry, instancing, LOD, spatial culling and baked far detail; do not generate costly per-leaf Node trees or runtime full-scene CPU meshes. Reference the old Stillwater modules and screenshots. Prioritize silhouettes, motion and close gameplay-scale fidelity over indiscriminate polygon counts.

Colour rule: ordinary world neutral; latent Free Aether faint; active effects saturated by Essence, with geometric seals and brush-like manifestation; ancient workings layered; colour fades after effects settle. Pre-Sundering memories may be fully coloured as deliberate narrative exception. Use shape, timing and sound as well as hue. An ambient toggle may reveal latent traces without exposing essential clues only by colour.

Every spell follows a lifecycle: formation (glyph and caster gesture) → manifestation (shape, motion) → release/travel → real contact/impact → aftermath (settle, lingering properties, cleanup). Sustained working adds a loop, anchor feedback and release. Distinguish Force pressure strands, Heat/fire sparks/burn, Water sheets/drops/wet marks, Light radiance; geometry, materials, timing and particle budget derive from compiled capabilities. Magnitude changes composition and dynamics, not just uniform scale. For big impacts use optional hit-stop, localized camera impulse, distorted ink, displaced vegetation and audio. Preserve readable counterplay. Browser fallback avoids compulsory screen-space/compute effects that Compatibility cannot support; use mesh/particle/material equivalents. Shader features validated in both exports.

Camera: elevated third-person follow with visible character; captured relative mouse look unlimited yaw, pitch limits without dead-zone lag, centered reticle, camera collision, immediate fine movement and W-forward independent of pointer travel. Capture-only first click, Esc release, restore after menus safely. Aimed cast from validated target/direction with camera-to-caster occlusion, not through walls. Walk, sprint, dodge, stop, cast and return from overhead interior smoothly. Optional angled camera later. Avoid mandatory right mouse or gestures unavailable to trackpads.

Sound: sparse world ambience (wind, water, wildlife, forge), distinct spell cues, local spatial audio, dialogue text/captions, night silence inside pulse. Web audio begins after user gesture; mute/reduced effects settings remain respected. Major scenes use in-engine staging and illustrated manga readers instead of expensive movie cutscenes. Player can skip/replay prologue without changing starting state. Do not require audio or a fast timed prompt to learn the repeated bell clue.

## 9. World simulation, persistence and economy

Handcrafted hub plus routes/regions. Use procedural detail for vegetation and surface variation, not procedural quest logic replacing authored stakes. NPC daily roles, limited jobs, basic shops, inns, rest and cells; no need for a full economy simulation in Book I. A job completes on the corresponding property/world condition (hot coals, lit cask, rotating wheel), pays once, and remains complete across reload. Support early completion, independent objectives and exhausted purse. Safe free hearth/well or local practice charge prevents progression softlocks. Combat retreat and defeat recover at safe checkpoints, retain durable knowledge and completed outcomes, never duplicate loot/payment. Tune starting and encounter reserves with explicit tests; no paywall or random essential drop.

Versioned saves: character, stable IDs, inventory, vitality/aether, known/attuned/discovered/learned states, recipes and bindings, quests/evidence/conversation topics, world outcomes and location checkpoint. Clear transient shots/sustained spells on load. Validate and atomically write with backup/recovery. Browser persistence is local to origin and storage availability; handle failures visibly, avoid claims of permanent saves across cleared site data or devices. Provide manual export/import later, not mandatory for G00. Legacy saves remain untouched and import is optional via a versioned adapter after fixtures; new Godot campaign begins fresh. Save outcomes must not reset because renderer changes. Public release should support durable saves once verified, unlike the legacy public tab-memory run.

## 10. Engine, platforms and performance

Use a new Godot 4 GDScript project, standard editor and pinned stable release. Shared Compatibility baseline for WebGL 2 and desktop. Single-threaded web by default. Higher desktop render options are optional after parity; no separate game design. Use built-in CharacterBody3D, collision/physics, navigation where justified, AnimationPlayer/AnimationTree, materials, particles supported by selected renderer, MultiMesh/LOD, input maps, Control UI and resource loading. Verify actual API support against selected version. Keep magic/state core free of scene node/render dependencies; adapt physics through explicit query/apply interface, renderer observes effect events, save data is versioned and platform-neutral. No new JS runtime dependency for core. Test against legacy normalized definitions and toleranced field behaviours, not exact engine physics integration where algorithms differ. Document each deliberate divergence.

Goals: 1080p native 60 FPS target on named suitable hardware; web aim for smooth 720p/1080p, at least 30 FPS floor on agreed lower-spec hardware and a 60 FPS target on suitable machines. These are design targets, not measured results. Compare actual buffer, route, quality, hardware and frame timings, not just viewport. Profile median/p95/p99, draws, memory, package size, cold load and shader stutter; measure moving and combat, not idle only. No automatic dynamic resolution hidden in comparison. The old Vega 8 study measured 57 FPS at 720p spawn, 47.5 moving/casting, 42.1 at 1080p and 33.9 at 1440p in different conditions; optimized town 33.6 at 742×418 buffer. Treat as historical reference, not controlled benchmarks. Reproduce matched tests first. Reject a migration if web accessibility or core play regresses beyond an agreed trade-off; improve or review scope before bulk port.

## 11. Release and long-term progression

First release candidate is complete solo Book I, with optional local jobs and research, accessible web build and native Windows build, one or more tested quality presets, safe saves, 3 endings, no required network. Target main route 90–150 minutes after pacing validation; shorter vertical slice first. Browser link for instant testing; itch.io web/native alpha; Steam native demo/full version later. No monetization or store integration in the core game until a fun playable chapter. Do not commit to huge open world, PvP, multiplayer or MMO before validation.

Future arcs: II The Broken Road (control of ancient infrastructure); III The War of Words (knowledge as state power); IV The Forgotten Empire (lost civilization); V The Last of the Firstborn (divine fate); VI The Second Creation (whether laws should change). Each widens scale with knowledge, not arbitrary stat inflation.

Future cooperative progression: serializable cast commands, authoritative server for gameplay and economy, stable entities and receipts, shared rituals combining knowledge, 2-player expedition then 2–8, then persistent town only after measured capacity. Private introductions feed shared town; personal knowledge, attributed research and recipes; public outcomes recorded once; late arrivals use Aetheric Echoes to access essential discoveries. Territorial permissions, Aetheric Resistance and bounded persistent enchantments prevent unrestricted world editing. Cross-platform multiplayer is a future target, not a promise. Retain the solo authored route and avoid building server infrastructure until Book I proves gameplay.
