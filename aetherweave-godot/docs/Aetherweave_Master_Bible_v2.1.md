# AETHERWEAVE
## Master Game Bible, Technical Design and Codex Execution Charter

| Field | Value |
|---|---|
| Document ID | AW-MASTER |
| Version | 2.1.0 — integrated narrative, illustrated rendering and compositional combat brief |
| Date | 7 December 2026 |
| Status | Governing creative specification. Production roadmap amended 8 December 2026. |
| Primary project | `aetherweave-godot/` |
| Legacy project | `aetherweave-3js/` — read-only reference |
| Platforms | Native Windows is the active development and gameplay-quality target. Web is a secondary compatibility and demonstration target. |
| Engine | Existing Godot 4 project, GDScript, Compatibility renderer baseline; verify pinned version locally |
| Initial production scope | Chronological prologue + Book I; later Books define the north star, not current implementation scope |
| Audience | Project owner, Codex orchestrator, implementation agents, testers, future contributors |

> **The world is not a finished thing. It is a sentence that can be rewritten.**

This is both the creative bible and an executable project charter. It replaces conflicting older narrative and visual directions without discarding proven code, assets, tests or the existing release gates. It is not permission to implement every feature immediately. Read it completely, reconcile it against the real repository, then execute the active milestone according to the protocol below.

## Contents

- A. Execution charter, authority, versioning and reconciliation (0–5)
- B. Game vision, setting, history, characters and mystery (6–13)
- C. Return, checkpoint persistence and discarded worlds (14–19)
- D. Campaign, chapters, quests and progression per arc (20–27)
- E. Player systems, magic, combat, UI and accessibility (28–36)
- F. World authoring, visual direction, animation and audio (37–42)
- G. Technical architecture, data, persistence and quality (43–50)
- H. Milestone ledger, readiness gates and acceptance criteria (51–62)
- I. Controlled discovery, decision register and agent handoff (63–68)
- J. Reference manifest and application boundaries

---

# A. EXECUTION CHARTER

## 0. Standing instructions to Codex

You are the implementation orchestrator for Aetherweave. Your purpose is to deliver a coherent playable game, not an ever-growing collection of impressive technical demonstrations. Act as a senior game engineer and technical designer. Own the entire vertical slice from authored content through implementation, validation, rendered play and documented evidence.

1. Inspect the actual repository, current branch, working tree, instructions (`AGENTS.md` or equivalent), documentation, project settings, build/export scripts, existing assets, test suites and current milestone evidence. Never assume the path layout or implementation identifiers in this document are exact.
2. Reconcile this Master Bible with existing documents. Apply approved new creative directions, preserve unaffected prior canon and working systems, explicitly register conflicts. Do not create a second contradictory bible or throw away useful historical material.
3. Preserve the current Godot implementation and its functioning campaign/sandbox assets. Treat the Three.js project as read-only; do not port backwards, modify its files or count its test results as Godot evidence.
4. Complete the current milestone, verify it, record the evidence, and only then advance to the next eligible milestone. Do not bypass a gate just because a subsequent task is easier or more interesting.
5. Within the active milestone, independently identify and implement missing prerequisites, choose reversible low-risk details, and resolve routine bugs. Return to the parent milestone immediately after completing such a task. Record significant decisions and unverified assumptions.
6. Do not autonomously lock the ultimate cosmological truth, the witch's identity, final antagonist, protagonist's name/parentage, or ending. Do not invent new major feature families or replatform the project as a side effect of routine work.
7. Use rendered Windows builds to verify active production milestones. Preserve Web compatibility where practical and record incomplete Web acceptance explicitly. Headless tests alone cannot verify rendering, controls, save persistence, accessibility or actual play.
8. Work in small, reviewable increments; do not overwrite the owner's uncommitted changes, delete meaningful assets, force-push, publish builds, purchase assets or use unlicensed copyrighted material without authorization. Do not claim tasks, tests or playtests occurred unless they did.
9. If a gate depends on hardware, a human playtester or a decision you cannot obtain, mark it blocked with the exact evidence required; continue only eligible independent work, not dependent campaign expansion. Never mark it passed by assumption.
10. At every handoff, state the active milestone, changes, evidence, regressions, blockers, decisions, remaining tasks and next action. Persist this in the repo so the next session resumes from evidence, not conversation memory.

### What to do in the first session

- Perform a repository audit and create/update a reconciliation matrix. Identify the actual current milestone and map it to the milestone IDs in Part H; do not restart completed work.
- Rebase documentation and separate canonical campaign chronology from existing development launch and test scenes. Inspect the current build's precise spell vocabulary and schema before changing any names or grammar.
- Locate the outstanding Grimoire word tiles, Windows rendered Quick Weave retest, camera/accessibility, cloak/locomotion and performance/playtest gates. Continue the first unclosed gate with a focused implementation plan.
- If the documentation audit is complete and safe technical tasks remain, implement them in the same session where feasible. Do not build future campaign arcs before the prerequisite gate is met. Do not stop after a report if an authorized implementation task can be completed safely.

## 1. Authority and status labels

Use these labels consistently in all docs, tickets and decision records.

| Label | Meaning | Agent authority |
|---|---|---|
| LOCKED | Explicit user decision or verified prior canon unaffected by the rebase | Implement faithfully; change only with approval |
| DIRECTION | Approved creative/technical intent; details may evolve | Choose compatible reversible implementation details |
| PROPOSAL | Candidate names, story beats, formulas, or design solutions | Prototype or document where scoped; do not silently canonize |
| OPEN | Significant unresolved issue | Investigate; retain alternatives; seek owner decision only when blocking |
| VERIFIED | Observed on a specific build with evidence | Preserve behavior; invalidate relevant evidence after changes |
| REPORTED | Owner/previous session reported a result; not freshly reproduced | Use as baseline, not as a fresh pass |
| SUPERSEDED | Old direction explicitly replaced | Archive/reference; do not implement as current policy |

Authority order: (1) latest explicit user instruction; (2) this version's LOCKED and DIRECTION entries; (3) verified repository facts and compatible earlier canon; (4) proposals. Actual code is the evidence of implementation, not automatic proof of creative canon. Repository instructions concerning safety/build tooling still apply. If two higher-priority statements conflict, register the conflict, do not silently pick one.

### Changes introduced by v2.0

| ID | Change | Status |
|---|---|---|
| C-01 | Village childhood, aunt, witch apprenticeship, departure at 14–15, Academy admission around 16 | LOCKED direction |
| C-02 | Exceptional comprehension, not unlimited magical power | LOCKED |
| C-03 | Natural stylised 3D world, ~50–60% saturation; intensely vibrant magic | LOCKED |
| C-04 | Ink-brush/monochrome visual mandate retired; no requirement to simulate brush strokes | SUPERSEDED |
| C-05 | Checkpoint/death restoration has concealed narrative significance through Return | LOCKED direction |
| C-06 | Previous states leave persistent remnants; discarded worlds can become sources of later threats | DIRECTION; ontology unresolved |
| C-07 | Witch investigates restoration anomalies; protagonist is integral to her research and becomes her genuine apprentice | DIRECTION |
| C-08 | Death-dependent clues plus story-gated fallback for low-death players; no punishment or death grinding | DIRECTION |
| C-09 | Existing Godot systems, release gates and test evidence retained; old adult campaign premise no longer canonical | LOCKED direction |
| C-10 | Early journey → Alderwick/Veilgate → Mereth → Academy; exact route/names reconcile with repository | DIRECTION |
| C-11 | Authored story and encounters; bounded deterministic procedural systems support them | DIRECTION |
| C-12 | Five-stage expressive casting, locomotion layering, synchronised manifestations and environmental reactions | DIRECTION |
| C-13 | Ordered, typed expression composition and magical mobility as long-term combat goals | DIRECTION; exact semantics and implementation gated |
| C-14 | Muted fantasy remains baseline; compare illustrated hybrid and living comic on same assets | PROPOSAL / bounded investigation; owner chooses canonical style |
| C-15 | Optional gesture-based Quick Weave, not a replacement for existing controls | PROPOSAL |
| C-16 | Safe repository consolidation and build retention | DIRECTION; no unapproved destructive cleanup |


## 2. Documentation architecture and versions

Use the existing documentation structure where possible. Suggested responsibilities, not mandatory new filenames:

- Master Bible: stable cross-disciplinary contract, versioned changes and owner decisions.
- World/character lore: public beliefs, hidden author truth, chronology, locations and relationships.
- Campaign/quest specification: chapter graph, objectives, content IDs, dialogue and progression states.
- Magic specification: canonical lexicon, typed grammar, compiler contracts, supported recipes, unlocks and effect budgets.
- Technical architecture: code boundaries, save schema, deterministic generation, export profiles, test harnesses, asset pipeline.
- Roadmap and current milestone ledger: exact tasks, dependencies, acceptance criteria, status and evidence links.
- Decision/ADR register, open questions and clue ledger: tracked gaps, rationale, scope, dependencies and approval state.
- README / agent entrypoint: shortest current run/test/build instructions, active milestone pointer and links to authoritative docs.

Prefer updating existing files to duplicates. Establish a single owner for each category of information; other docs link or summarize without conflicting definitions. If this document is placed under `docs/`, make the README/agent entrypoint point to it. Keep the master version separate from game build version and save schema version. Semantic versioning: major for incompatible canon/architecture changes, minor for additive approved directions, patch for clarifications. Do not rewrite history: append a changelog entry with date, decision IDs, affected docs, migration impact and approval state.

## 3. Milestone execution cycle

For every milestone:

1. **Discover:** inspect actual dependencies; list existing vs missing capabilities and risks. Identify acceptance tests before coding.
2. **Plan:** create a bounded checklist with task IDs and dependencies; identify tests, content fixtures, visual/play route and performance impact.
3. **Implement:** smallest coherent change; reuse proven abstractions; preserve interfaces or provide explicit migrations.
4. **Verify:** run targeted tests, relevant regression suites, content validation, export/runtime checks, rendered route and performance measurements required by the milestone.
5. **Review:** compare actual evidence to acceptance criteria. Fix failures inside the same milestone; no gate weakening to obtain a pass.
6. **Record:** update status, build/commit, commands, test counts, device/resolution/route, evidence and outstanding caveats. Record decisions and any deferred tasks.
7. **Advance:** only if mandatory gates pass and any required human approval is present. Start the next eligible milestone while context/time allow; otherwise leave an exact resumable next action.

Statuses: `NOT_STARTED`, `IN_PROGRESS`, `BLOCKED`, `READY_FOR_REVIEW`, `PASSED`, `REOPENED`, `DEFERRED` (only for non-gating work). A milestone cannot be PASSED when a mandatory child gate is blocked. Independent child tasks may run concurrently using clearly owned files/contracts; integration and gate approval remain sequential. Invalidate prior evidence where touched behavior changes. Preserve unrelated historical evidence.

## 4. Avoiding scope drift

Every task belongs to an active milestone or a formally recorded dependency. Before expanding scope ask: What acceptance criterion is blocked? Is there an existing solution? What is the minimal intervention? Does this change a canon, public interface or data format? What is the test and rollback? Is it cheaper to defer?

If a missing feature is discovered, classify it as a blocker, enhancement, technical debt or future idea. Only blockers and narrowly scoped quality improvements enter the active milestone. Enhancements are written to the backlog with their intended milestone. Keep a work-stack entry for the parent task, perform the prerequisite, verify, close it and pop back to the parent. No speculative multiplayer, networking, world engine rewrite, unlimited procedural world, marketplace, AI NPC service, or new renderer research unless separately approved. Do not refactor unrelated stable systems for aesthetic code preferences.

## 5. Definition of success

Aetherweave succeeds when a new player can enter a believable world, discover its language, create a spell, use it to solve an actual problem, learn from an encounter and want to continue the story. Technical success means those actions work reliably on supported devices without save corruption, unreasonable stalls or inaccessible controls. Neither test count nor content area alone demonstrates success.

---

# B. GAME VISION AND WORLD

## 6. Product identity

Aetherweave is a single-player, narrative-led, third-person fantasy action RPG. The player starts as a rural child with unusual perception and grows into a traveller, student, researcher and capable Weaver. Magic is a compositional language, not just a predefined spell list. Combat is real-time, expressive and increasingly mobile; exploration and everyday life are important. The tone progresses from intimate coming-of-age fantasy through adventure, academia and politics into cosmic horror. The game is built as connected semi-open authored regions, not a gigantic seamless world at first.

Five pillars: **Discovery** (knowledge earned through play), **Creation** (compose useful magic), **Growth** (visible physical, intellectual and social progression), **Wonder** (a beautiful inhabited world), **Mystery** (discoveries revise previous understanding). Protect these from feature bloat. The player learns to speak reality's language and eventually questions why reality can be spoken to at all.

Creative inspirations include the intelligent ability interactions and journey of Hunter × Hunter, the quiet ancient wonder of Frieren, school/research and modular magic progression fiction, the cosmic mysteries of Lord of the Mysteries and Shadow Slave, the experimental learning of Death After Death, and the accumulated consequences of regression/worldlines explored in Omniscient Reader's Viewpoint. The village mentor setup draws on progression fantasy, including Elydes. Borrow broad design principles, not characters, terminology, specific scenes or plot structures. Aetherweave's identity rests on its own grammar, its own restoration ontology and its own relationships. It is not an adaptation of any existing work.

## 7. Aether and reality

Aether is the substrate through which matter, life, movement and relationships can be influenced. Ordinary inhabitants encounter its effects, while practitioners learn to channel it. Modern scholarly taxonomy (proposed where not already canonical): Bound Aether (associated with matter), Free Aether (environmental), Internal Aether (accessible within living beings), Active Aether (currently manipulated), Residual Aether (traces). These are categories of observation, not necessarily the ultimate ontology. Aether can be perceived through training or unusual sensitivity. The ordinary world is naturally coloured; the restrained palette is primarily a visual direction, not proof that literal colour was removed in the Sundering.

The ancient language is Aethari. Words, glyphs, gestures, intention and inscription may be alternate or complementary methods of expressing magical relationships, subject to the actual grammar. Modern Weavers often inherit working formulas without understanding their components. Advanced scholarship uncovers how components combine. The protagonist's comprehension makes his approach unusual, not infallible.

## 8. Historical framework

Existing baseline names: Elyr (world), Edrath (main continent), Varen (retain prior meaning after checking), Mereth (capital destination), River Sere, White Reach, Western Marches, Central Basin, Eastern Steppe, Southern Coast. Current-era baseline is 684 AS (After Sundering); specify whether this anchors the age-15 adventure or the childhood episode after reconciling dates. Do not accidentally make the boy age seven years without changing the year. Earlier names/boundaries, Firstborn lore and existing factions should be retained where compatible. Exact calendar and boundaries remain open.

Proposed timeline:

| Period | History |
|---|---|
| Before the Sundering | Ancient Aether civilisation; Firstborn and gods appear in conflicting historical traditions; language and infrastructure more sophisticated than the present |
| 0 AS | Sundering, divine silence/disappearance, ruined infrastructure, Aether disruptions, lost knowledge |
| 0–80 AS | Survival, migration, rebuilding |
| 80–220 AS | Successor settlements and states |
| 220–400 AS | Rediscovery of fragments of magical language |
| 400–550 AS | Formal scholarly and martial institutions emerge |
| 550–684 AS | Commerce, state competition, renewed ruin exploration |
| Current era | The boy's journey and emerging anomalies |

Public belief: the gods died or fell silent; the Sundering is a historical catastrophe. Author-level possibility: the catastrophe involved an enormous Return and may never truly have ended. Do not state this as proven early. Maintain separate layers for established author truth, institutional belief, rumors, what the protagonist knows and what the player has actually learned.

## 9. Geography and civilisation

- Western Marches: forested frontier, agricultural communities, smaller trading settlements, old ruins. Suggested home region.
- Central Basin: trade and political concentration, river routes, major city/Academy and formal institutions.
- White Reach: northern mountains, glacial valleys, remote monasteries and preserved ancient sites.
- Eastern Steppe: grasslands, travelling peoples and distinct martial Aether traditions.
- Southern Coast: ports, merchants and foreign traditions; potential later expansions.

The Book I route is home village → woodland/wilderness tablet → Alderwick → Veilgate-related local investigation → intermediate roads/settlements → Mereth → Academy entrance. Stillwater's canonical placement is not assigned by this document; keep it usable as the existing development environment. Confirm real geography, kingdom name, routes and Veilgate details from earlier docs. Author a route map with in-world travel times, playable segments and time skips, not a full continent mesh.

Most people are not powerful Weavers. Show farms, markets, crafts, trade, local justice, healing, public infrastructure, religion, social inequality and practical low-level magic. Institutions include academies, royal courts, Weaver orders, Surveyors' Guild or equivalent existing guild, knightly orders, religious traditions, merchant guilds and independent practitioners. The protagonist starts unaffiliated; do not accidentally restore the prior adult Surveyors' Guild apprentice origin. Guilds remain viable later employers. Rival factions should have comprehensible goals and material constraints, not be uniformly evil or benevolent.

## 10. Protagonist (LOCKED direction)

Male commoner, raised by his aunt, orphaned or with absent parents; exact family history/name remain open. He is not initially a chosen hero, noble, reincarnated god or omnipotent prodigy. He has heard stories of the wider world and is curious about cities, travellers and magic. As a child he notices faint unusual currents around objects, plants, heat, movement and water, initially lacking the word Aether. He can intuit relationships between Aethari components that others need prolonged study to understand.

His gift is comprehension. It does not grant automatic knowledge of every Word, free energy, high reserve, instant casting, immunity, perfect interpretation, physical strength or plot protection from all consequences. He trains physically and intellectually. He makes errors, sometimes excels, and sometimes loses to a more practiced opponent. His true unusualness becomes clear in Mereth/the Academy, not in a grand childhood prophecy.

Proposed timeline: age ~8 first witch encounter; 8–13 apprenticeship through selected episodes; ~13 disappearance; 13–15 independent practice; 14–15 (preferably 15) departure; three to four months in-world to Mereth including Alderwick; examination at ~16; Academy years and young adulthood thereafter. Later ages are flexible. Use date anchors and time skips, not years of filler. Provide grounded motivation beyond finding the mentor: curiosity, education, travel, growing independence and understanding the anomalies.

The aunt is a meaningful relationship and home anchor. Avoid mandatory village destruction or family tragedy merely to force departure. The village can be revisited if the world structure later supports it. A possible family illness or unusual incident motivates the witch encounter; exact family member and resolution are OPEN. Do not implement irreversible backstory without approval.

## 11. The village witch

An enigmatic independent practitioner lives near the village. She is known as a witch, herbalist, healer or eccentric; local views vary. She knows far more than her public role suggests, yet her true age, power, affiliation and identity are not locked. She studies historical contradictions, impossible recollections and Aether patterns that imply reality has been restored before. She notices that the child exhibits residual Aether patterns and intuitive understanding inconsistent with his apparent experience.

At first she observes him as a researcher. Gradually a genuine mentor/apprentice bond grows. She teaches observation, balance, physical discipline, language fragments, safe experiments and independent thinking. She does not hand over full high-level spells or explain cosmic truth. She can test whether he is discovering relationships or recalling them. Her lessons contain double meanings visible only on later replay. She must remain a person with choices, fears, commitments and affection, not a plot dispenser.

Around thirteen, the boy finds her cottage/residence unexpectedly empty. An incomplete journal, preserved items, warning, or recommendation may remain; exact contents are to be reconciled with prior inheritance/journal lore. Her absence is not a simple missing-professor mystery. Villagers offer inconsistent recollections, and records may contradict themselves. At first these could be explained as ordinary memory errors. The boy is among the few who remember clearly. He spends time preparing to leave, not immediately embarking on an obsessive rescue quest. Her later purpose is to understand, survive or intervene in the restoration phenomenon; her exact methods, fate and culpability are OPEN.

## 12. Other recurring characters and arcs

Maeron (Maeron Vale if confirmed): local experienced practitioner at Alderwick, introducing conventional magic, practical limits and local anomalies. Contrast with the witch's unusual teaching. Do not turn him into a second omniscient mentor. Preserve established Veilgate involvement if compatible.

Childhood peers and a practical martial mentor: recurring social anchors, training and a different life path. Academy peers: noble, merchant, martial and common backgrounds; a recurring rival with a credible motivation and distinct combat style; classmates who become allies/researchers/opponents later. Professors: conflicting academic theories, some conventional and some unconventional; no universal conspiracy. Later: professional Weavers, knights, surveyors, political actors, ancient intelligences and affected civilians. Give major characters goals, limitations, relationship trajectory, knowledge level and narrative flags. Names beyond confirmed canon stay provisional. Build only the cast needed for the active milestone.

## 13. Mystery pacing and clue ledger

Maintain a table with `clue_id`, scene, observable evidence, first interpretation, possible true explanation, what the player/protagonist knows, eligibility gates, later payoff, fallback and status. Never place a clue solely because it sounds mysterious without tracking an intended resolution or an explicit open dependency. Examples:

| Clue | Early interpretation | Possible later meaning | Payoff |
|---|---|---|---|
| Familiarity with an unfamiliar Word | Talent | Residual memory or anchored consciousness | Books II–IV |
| Inconsistent cottage memories | Gossip, time, unreliable witness | Partial reality restoration | Books III–IV |
| Veilgate and Return inscription | Ancient dangerous language | Primordial restoration | Books III–V |
| Two versions of a ruin inscription | Scholarly error | Residue of abandoned states | Books II–IV |
| Enemy reacts to a repeated approach | Odd intuition | Knowledge survives Return | Book III/IV |
| Places that seem to remember catastrophes | Haunting | Remnants of discarded worlds | Books IV–V |

Reveal slowly. Early game must work as compelling fantasy even if the player never guesses the cosmic premise. Never use early UI or dev naming to spoil Return. Keep secret author lore and player-facing descriptions separate.

---

# C. RETURN, CHECKPOINTS AND DISCARDED WORLDS

## 14. The hidden premise (author-only)

Return is a primordial Word of Power associated with restoring an established state of reality. Ordinary magic acts within the world; primordial expressions may alter the conditions under which the world exists. Death/retry and checkpoint restoration are normal game mechanics at first, but selected restorations have canonical significance. The boy does not consciously cast Return every time he dies. Something invokes or reflects this phenomenon independently of his conscious control. Why he is involved is a central mystery.

The current preferred model is **restoration with persistent discarded remnants**. A restored state becomes the active reality, but the superseded state does not disappear cleanly. Its people, memories, events, Aether patterns or even entire places may persist in an inaccessible or deteriorating form. Some remnants may continue as damaged worlds. Over many restorations these remnants accumulate, interact or intrude into active reality. They can eventually produce catastrophic beings, environmental anomalies and apocalyptic events. Whether they are literally full surviving universes, compressed echoes or another ontological structure is OPEN. Do not establish a multiverse engine, universe count, or moral judgment as canon prematurely.

Conceptual model:

```mermaid
flowchart LR
    A[Established state / anchor] --> B[Events and player choices]
    B --> C[Death or qualifying restoration]
    C --> D[Return]
    D --> A
    D --> E[Discarded remnants]
    E --> F[Residual Aether / memories]
    E --> G[Possible decaying worlds]
    G --> H[Later intrusions and threats]
    F --> I[Protagonist partially remembers]
    I --> B
```

The game never needs to simulate all these worlds in real time. Authored clues, deterministic event records and later authored echo regions can embody the concept. An abandoned world can contain people who continue living after the protagonist's death; its tragedy need not be reducible to a generic monster origin. Preserve ambiguity and humanity. This is cosmic horror about the consequences of restoration, not a direct reproduction of another novel's worldline system.

## 15. Gift, witch, gods and the Sundering

The leading hypothesis is that the boy's comprehension is partly residual learning. His consciousness or Aether retains traces that ordinary restoration erases. Prior Returns may predate the player's first observed death. His apparent familiarity with words could be recollection of experiences he has never consciously had in the current history. This supplements his real learning and diligence, never replaces player agency. He cannot automatically recover high-level spells from erased states.

The witch studies the phenomenon before meeting him. His anomalous perception and residual patterns make him relevant to her research. Teaching incomplete expressions tests how he understands missing relationships. Her affection complicates the research: she must decide how much to reveal, whether to protect him or pursue answers, and how to act if her investigations endanger him. She disappears after making a significant discovery or attempting to step beyond the restoration process. Her inconsistent existence could indicate that she is outside the current state, not that she was simply abducted. Exact role, method, fate, ethical culpability and prior contact with the boy remain open.

Proposed cosmological sequence: an unknown pre-Sundering catastrophe → ancient attempt to restore reality at enormous scale → incomplete restoration or growing residue → divine silence, fractured infrastructure and altered Aether → modern world built on the aftermath. Perhaps the world has escaped an apocalypse more than once and the Sundering remains in progress. Gods may have been protectors, advanced beings, natural laws, containment structures or something else; do not choose a final theory without owner approval. Return's source, limits, cost and purpose are open. The late story should ask whether continued restoration is protecting the world or perpetuating an ever larger catastrophe.

## 16. Revelation schedule

The numbers are tuning targets, not hard mandatory unlocks. Track qualifying restorations and deaths separately. Use story phase eligibility plus appropriate local conditions. Players who die many times in an early fight must not trigger late spoilers. Low-death players must receive the same essential narrative at the right chapters via other evidence.

| Phase | Approximate returns | Eligible story point | Optional clue / required fallback |
|---|---:|---|---|
| Normality | 0–9 | Prologue, early Book I | Ordinary checkpoint UI, no meta text, no sinister effect on every load |
| Familiarity | 10–20 | Late Book I or Book II | Brief, ambiguous déjà vu after a repeated event; otherwise an unfamiliar place feels known |
| Contradiction | 20–35 | Book II | Anticipated dialogue, a dream or remembered injury; alternatively conflicting archives or the witch's journal |
| External awareness | 35–50 | Book III | Skilled individual detects residual Aether; fallback discovers a stable external record of a restoration |
| Recognition | ~50+ | Late Book III / Book IV | A rare knowledgeable or sentient opponent recognizes previous attempts; if no repeat occurred, recognizes older residual deaths or other evidence without lying about a specific attempt |
| Revelation | Story-gated | Book IV onward | Discarded realities and Return's nature become undeniable; major story reachable at zero optional deaths |

Never imply a specific player death count if it is not true. A sample encounter for repeat attempts: an enemy remembers the boy's earlier tactic, speaks differently when he returns, or says, "There you are again." Later: **"How many times have you died?"** If the player has no observed retries, the scene instead exposes impossible historical memories or an event that proves restoration occurred before the player's recorded experience. Do not require deliberately killing the protagonist to reveal the mystery unless a separately approved story event demands it. No compulsory death just to satisfy a threshold.

Only exceptional beings remember across Return. Ordinary NPCs do not universally become meta-aware. Their inconsistencies are authored phenomena, not arbitrary game bugs. Avoid direct fourth-wall references, a visible death counter at the start, "you are in a videogame" dialogue or accusing the player of using checkpoints. Optional hints may be dismissed, never repeated endlessly, and may be disabled for accessibility if distracting. Preserve enough evidence for later payoffs.

## 17. Checkpoint behavior and event semantics

Distinguish:

- `CHECKPOINT_CREATED`: snapshot written; not a death or Return.
- `SESSION_RESUME`: exit/relaunch/continue same state; no Return.
- `PLAYER_DEATH`: actual gameplay death; count once per unique attempt.
- `DEATH_RESTORE`: committed restore following that death; qualifying Return if campaign rules allow.
- `MANUAL_ROLLBACK`: player intentionally loads an earlier snapshot; track separately; whether it canonically counts depends on a later approved narrative rule. Default: no story Return.
- `RETRY_NONLETHAL`: arena training/retry without death; no campaign Return by default.
- `SCRIPTED_RETURN`: explicitly authored event; separate counter/flags, valid only through content rules.
- `RECOVERY_RESTORE`: corrupted-save backup recovery or interrupted write recovery; never a narrative event by itself.
- `DEBUG_RESTORE` / sandbox retry: isolate from canonical campaign counters and rewards.

Count a death when it is committed to the run's durable event ledger; count a Return only when its distinct restoration transaction completes. A crash between death and restore must not double count. The exact UI, autosave frequency, manual save slots and schema reuse existing systems where possible. For deaths in pre-Return narrative stages (such as childhood), maintain ordinary accessible retry mechanics; avoid revealing or asserting they are canonically a Return until rules are decided. Never make a player replay lengthy dialogue or tutorials unnecessarily.

## 18. Persistent state contract

Keep rollback state separate from a run-scoped monotonic narrative ledger. Do not make the ledger global across new games or profiles. Restoring a snapshot affects the first category, not the second.

| Rollback snapshot | Persistent run ledger |
|---|---|
| Character transform, health, Aether, stamina | Run ID, ledger schema version, revision |
| Inventory, equipment, currency | Unique committed deaths/restoration IDs |
| Knowledge, spell recipes, prepared slots | Death/Return/manual-load counters, encounter-specific counters |
| Quest progress, dialogue state, rewards | Observed dialogue/encounter markers and eligible anomaly flags |
| Persistent region/encounter state, relevant RNG | Residual memory fragments (narrative-only), clue delivery history |
| Current checkpoint, snapshot schema version | Pending restore transaction and last committed transaction ID |

One-time rewards retain the established idempotency semantics; do not move rewards into a monotonic ledger if that breaks intended rollback economy. Residual knowledge is not a shortcut to mechanically unlocked spells, inventory, XP or quest rewards. Clue flags surviving Return must not allow a future-story event to be replayed before its prerequisite in the restored timeline. All anomaly predicates require both current story eligibility and persistent evidence. No hidden stat boosts or difficulty increases based solely on deaths. Do not let repeated reloads farm content.

Implementation approach: versioned run envelope or journal with atomic durable updates compatible with actual Godot/Web save backend; snapshot and ledger revisions linked via a run ID; idempotent restore transaction; backups capable of consistent recovery without cross-run contamination. Prefer a single atomic envelope where reliable; if separate files, implement a recoverable commit protocol and document durability assumptions. Use stable event IDs and bounded records (aggregate counters plus specifically needed recent/tactical markers). Do not store full world snapshots for every discarded timeline. Do not collect personal data or remote telemetry as a requirement.

Acceptance tests: save/load round trip; repeated attempts count once; normal resumes, manual rollback and recovery do not count as death Returns; crash/retry at each transaction boundary; restore an older snapshot without losing ledger; backup fallback; migration from existing versioned saves; new run isolation; sandbox isolation; one-time reward regression; story gates and zero-death fallback; actual Windows and browser refresh/relaunch persistence. If browser storage durability differs, report the actual limitation and design explicit recovery/exports rather than claiming equivalence.

## 19. Late-world gameplay and ethics

Later Books may feature authored remnants: places with conflicting histories, echoes of a previous encounter, ruined versions of familiar settlements, entities aware of overwritten events. The player can compare inscriptions, navigate stable rules in unstable spaces and confront consequences of past restoration. These are authored puzzle/encounter modules, possibly parameterized by recorded actions, not endless generated timelines. No mandatory permanent penalties, bad endings or increased difficulty solely for dying. Moral questions should arise from informed narrative decisions, not from punishing normal gameplay or accessibility choices.

---

# D. CAMPAIGN AND GAMEPLAY BY ARC

## 20. Campaign structure and scope

The long-term structure is Prologue plus five Books. Working subtitles: Prologue — The Witch of the Western Marches; Book I — Beyond the Familiar (earlier title The Whisper Beneath retained as an alternative or local arc subtitle); Book II — The Language of the World; Book III — The Broken Continent; Book IV — The Things That Remain; Book V — The Last Word. Titles are proposals; reconcile naming without losing existing docs. Initial production goal is a polished first journey and Academy admission, not a finished 50–80 hour saga. Proposed aspirational durations: prologue 1.5–3h, Book I 6–10h, Book II 12–18h, Book III 15–25h, Book IV 10–15h, Book V 6–10h. They are scope signals, not promises; prioritize pacing and capacity. First playable narrative slice is 20–30 minutes. A shorter excellent release is preferable to filler.

## 21. Prologue — home, mentorship and departure

| Arc | Narrative | Player gameplay | Gate / outcome |
|---|---|---|---|
| P1 Ordinary village | Aunt, home, childhood friends, wider-world stories | Move, sprint, jump, explore, interact, carry supplies, optional small race | Player understands controls; establishes home |
| P2 Meeting the witch | A plausible personal need or unexplained event leads to her residence | Follow a path, observe subtle Aether, dialogue, first perception puzzle | Mentor relationship; no mature spell access |
| P3 Apprenticeship | Selected sessions across several years | Balance, physical training, sparring, observation, journal annotations, incomplete Words | Recognise Keth and Torr, understand relationship but lack stable target |
| P4 Empty residence | Witch disappears around thirteen | Explore cottage, examine preserved items, talk to villagers, notice contradictions | Journal/warning/inheritance; first subtle clue, no explanation |
| P5 Independent growth | Time skip; boy grows into a traveller | Meaningful training, local help, route planning, gather/pack supplies, farewell | Depart around 15, limited kit, no unrestricted magic |

The initial 20–30 minute slice should prove P1–P2: 0–4 min home; 4–9 village traversal and a meaningful errand; 9–14 forest edge and subtle phenomenon; 14–20 meet witch; 20–25 interactive lesson; 25–30 return home and establish the next objective. Duration flexible. If the player can complete it sooner, do not artificially prolong it. Use a youthful rig, basic animation, no unnecessary cinematic asset dependency. Subsequent episodes use age variants or clear authored time transitions, not a real-time calendar grind. No compulsory destruction of the village. Early combat is physical training and avoidance, not a sequence of magic bosses.

## 22. Book I — the first journey

### I.1 Wilderness: independence

The boy departs home with practical clothes, satchel/journal, small supplies and limited equipment. Travel is dangerous but not relentlessly hostile. Teach reading paths, terrain, resting and resource awareness. Provide escape and avoidance. Travel time is three to four months in-world to Mereth, represented by authored playable sections and time skips. A long empty road is not content. Do not require a complete survival simulation: food, rest and supplies should serve quests and atmosphere unless a more extensive system proves valuable.

### I.2 Missing Word: the first true weave

The witch taught two fragments, provisionally Keth (Force) and Torr (Push), whose combination the boy understands but cannot direct externally. He finds an ancient tablet with Tov (selected target/object; exact compiler semantics must match repository). He recognises its relationship. A short in-engine sequence can show the first unstable effect, then the player explicitly constructs Keth + Torr + Tov through the Grimoire and casts Force Push to solve an obstacle. Give clear targeting feedback, meaningful impact and a safe place to experiment. Repeated failures must be recoverable; not enough Aether, invalid recipe and unavailable Word are different states. Do not unlock every domain or unrestricted target at this moment.

### I.3 Alderwick: conventional magic

First substantial settlement outside home. Maeron teaches what Aether is, practical limitations and foundational Words; use existing names, spell repertoire and prior quests where compatible. He contrasts with the witch without explaining her identity. Proposed local loop: solve a Force utility problem → learn basic Fire/Water (plus Light where supported) → investigate a disturbed site → training/dodge/cover → local quest with a meaningful outcome. Provide lodging, trade, travellers and social texture without building a full simulation. Integrate Veilgate investigation from prior canon; preserve its role as local mystery, revise protagonist's involvement from unaffiliated teenager rather than professional adult.

### I.4 The field and road: applied magic

Existing Hollowfang, Sporewisp and rival Weaver encounters can be adapted here, subject to pacing, difficulty and narrative review. Hollowfang teaches attack tells, dodging and retreat. Sporewisp teaches persistent hazards, visibility and ranged interactions. Rival introduces intelligent pressure, interruption and repositioning. Do not make all three mandatory consecutive arena fights. Use environmental routes, NPC context, rewards and safe alternatives as appropriate. Emberhart three-phase prototype stays a benchmark until a credible campaign place and earned capability exist. Stillwater/Weavers' Field remain testable and may be repurposed; do not equate them automatically with Alderwick.

### I.5 Veilgate and Return

Alderwick's deeper investigation or a later road event introduces an ancient higher Word, Return. It should feel familiar and wrong without becoming a player-controlled time spell. One brief anomaly can reveal a different state of an inscription or an impossible restoration. Distinguish observed/recognised from understood/constructible/mastered. Return must remain unavailable through normal compiler permissions. Preserve earlier Veilgate/mirror-world details if consistent; do not lock their ontological relationship to discarded worlds yet. End local conflict in a satisfying way while leaving the deeper question open.

### I.6 Mereth: the wider civilisation

Capital arrival shows markets, guilds, noble and common districts, magical services, scholars, architecture and differing beliefs. Scale is conveyed through vistas, representative neighborhoods and NPC density, not empty square kilometers. Player prepares for Academy admission, works through short meaningful activities, learns prerequisites and makes social contacts. The player should be able to explain why the protagonist wants to enter the Academy even without the witch mystery. Calendar reaches the eligibility age of about sixteen; use natural time passage rather than forced waiting.

### I.7 Academy entrance

A multi-part playable exam (proposal): physical route, Aether perception, theory, constrained spell construction, applied obstacle and duel. Assess outcome and legal spell execution rather than requiring a particular recipe whenever multiple solutions are supported. Give retries and remedial training. The protagonist is unusually good at comprehension but not necessarily top of all tests. An examiner recognizes his unconventional method. Conclude with Academy admission, a glimpse of greater knowledge, and a satisfying end to Book I. Do not require Book II production to complete the Book I experience.

Book I critical path: home → departure → missing Word → player-built Force Push → Alderwick → foundational magic → local mystery/Return encounter → journey to Mereth → admission. Some side quests can occur in flexible order. Knowledge and quest prerequisites must prevent skipping the first spell discovery accidentally or unlocking advanced effects too soon. Avoid one-off scripts that duplicate the underlying compiler.

## 23. Book II — Academy and research

| Arc | Narrative | Gameplay and progression |
|---|---|---|
| II.1 Student life | New friends, rivals, class and institutional tensions | Hub exploration, dialogue, selected classes, equipment, scheduling by story milestones |
| II.2 Grammar and disciplines | Conventional teaching vs his compositional approach | Domain/operation/target/modifier unlocks, control, elemental interaction, inscriptions and research exercises |
| II.3 Unorthodox student | Innovative solutions challenge academic expectations | Multi-solution assignments, sandbox laboratory, naming and saving recipes, utility puzzles |
| II.4 Rivalry and duels | Competitive growth; rival has their own agenda | Timed casting, interruption, counters, dodge, cover, arena tournaments, melee/magic hybrid |
| II.5 Expedition | Supervised ancient ruin excursion turns dangerous | Group encounters, traversal, hazards, inscriptions, resource decisions, meaningful retreat |
| II.6 Contradictions | Records and memories become inconsistent | Archive comparison, journal clues, optional déjà vu, lore puzzles |
| II.7 Forbidden thesis | Aethari may express laws, not merely energy | Research outcome, intellectual disagreement, preparation for professional expedition |

Academy is an authored hub with library, classrooms, dormitories, practice grounds and selected surroundings. Not a school attendance simulator; each activity introduces gameplay, relationships or meaningful lore. Character choices shape relationships and specialization without irreversible traps. Age progression happens through milestones/time skips. Early manifestations of Return remain ambiguous. Do not expose the author's full theory through a textbook.

## 24. Book III — professional life, martial orders and the broken continent

The young adult undertakes professional assignments: escort, survey, investigation, settlement support, containment, political negotiation. Regions widen. Join or work with appropriate guilds and orders; exact factions are canon-dependent. Show Aether knights and differing martial traditions, body/weapon reinforcement and advanced mobility. Conflicts over ancient knowledge, infrastructure and resources introduce consequences without simplistic good/evil factions. Expeditions enter dead cities with contradictory inscriptions and impossible spatial behavior. A major fracture reveals that the Sundering may be ongoing. A knowledgeable opponent or corrupted scholar can begin acknowledging previous deaths, within the eligibility rules. Introduce the mature duel experience through gameplay, not a cutscene. Emberhart or another major boss can be placed here if the difficulty and narrative fit.

## 25. Book IV — remnants and the witch's truth

Impossible spaces, unstable distances, altered memories, familiar places with incompatible histories. The player uses stable Aethari rules to navigate authored anomalies. Primordial words reveal that language describes relationships and states, not just elements. Investigate the witch's research and recover reliable evidence of her role; whether she survives in a discarded reality remains open. Encounter entities or entire environments derived from damaged discarded states. Horror derives from recognition, implications and uncertainty, not solely grotesque monsters. A required story reveal establishes that checkpoint restoration is real independent of player death history. The gods' fate and the restoration mechanism become central. No arbitrary removal of player control, saves or accessibility features for the sake of horror.

## 26. Book V — the last word

The climax concerns whether the world can be repaired, whether restoration must continue, whether remnants can be reconciled and what the protagonist owes to people in different states of existence. Advanced magic enables complex environmental and combat solutions but has rules and costs. Final choices arise from understanding and relationships, not a death-count score. Exact antagonist, cosmological explanation, ending structure and final spells remain OPEN. Do not implement future plot until the corresponding story and production gates are approved.

## 27. Quest and encounter authoring contract

Every quest has a purpose beyond XP: character, exploration, learning, conflict or revelation. Define stable ID, chapter, prerequisites, start trigger, objective conditions, alternatives, fail/retry behavior, completion/one-time reward, dialogue state, effects on knowledge/world, checkpoint semantics, accessibility, content validation and test route. Example: repair a waterwheel using physical repair, an artisan, redirecting water or a compatible force effect, with reasonable differences in cost or durability. Implement only meaningful supported alternatives; never promise any arbitrary magical solution unless the world runtime can evaluate it.

Author dialogue with speaker IDs, conditional variants, concise choices, knowledge-aware responses, repeat behavior and localization-friendly keys. Cutscenes should be skippable/replay-safe where feasible, and return input/camera control cleanly. Use authored NPC schedules and behaviors only where visible to the player. Fail soft for nonessential quests. Keep player path readable via dialogue, map and environment, with optional objective markers. Design each critical-path obstacle with at least one guaranteed reachable legal solution and recovery if prerequisites are absent.

---

# E. PLAYER, SPELLCRAFT AND COMBAT

## 28. Gameplay loop and progression

Explore → discover words/lore/relationships → understand → construct → apply in exploration or combat → master → unlock new opportunities. A useful old spell should remain relevant: Force Push moves a crate, interrupts an enemy, redirects an object or supports advanced movement if legal operations permit. Avoid replacing every spell with a numerically stronger identical one.

Use classless or flexible progression. Existing stat architecture takes precedence over speculative formulas. Candidate attributes: strength, agility/dexterity, endurance, vitality, Aether capacity, control, comprehension and focus. Meaningful training, quests and successful use develop capability; cap repeated low-value farming with diminishing returns/context. XP and levels may exist as clear feedback but should not automatically unlock unknown words. Distinguish physical capability, magical knowledge, resources, skill/mastery and social standing. Never equate academic Circle with absolute power. Seven Circles are a proposed institutional classification (simple directed effects → complex sustained forms → battlefield control → large-scale or conceptual magic), not seven mandatory levels.

## 29. Magic grammar and permissions

Aethari words must feel like a coherent invented language, not obvious English abbreviations; keep exact existing canonical lexicon and UI meanings after audit. No wholesale renaming that invalidates saves/tests. Keth/Torr/Tov are the proposed early expressions, mapping to existing semantics rather than overriding code blindly. Modern conventional casting often uses inherited complete formulas. The player can compose words into a typed expression. Conceptual slots: domain/essence, operation/behavior, target, form, modifiers, condition, duration, constraints. The actual compiler decides valid structures. Distinguish target (self, entity, object, area, direction) from spatial form (projectile, ring, beam, barrier) even if legacy data groups them; do not migrate a schema without a justified need and tests.

Domains intended over the full saga: Fire, Water, Air, Earth, Metal, Electricity, Ice, Light, Shadow, Wood, Life, Force/Movement, Gravity, Space, Time, Mind; mechanical interactions as supported. Operations: create, move/push/pull, bind, shape, rotate/revolve, sustain, disperse, absorb, transform and later primordial operations. Modifiers: lesser/greater, stacked magnitude where legal, time/duration, sustain, area, repetition, targeting constraints. Introduce only a small subset per chapter. Return is a restricted higher Word; no unrestricted restoration through normal spellcraft until a separately approved mechanic. Exact word inventory, synonym rules, energy costs, stacking limits, glyphs and phonetics must live in a versioned catalog.

Word states: unknown → encountered → recognised → understood → constructible → mastered (or mapped equivalent). Recipe construction requires known components, valid grammar, story/skill permissions and applicable target; cast additionally requires current resources, cooldown/commitment, state and range. Knowledge discovery must never imply auto mastery. Ordinary UI should present legal choices while allowing useful experimentation and clear compiler diagnostics. Aether sight: ordinary subtle visual clues, focused perception of environmental currents, later refined diagnostic ability; define cost/toggle and accessibility without requiring color vision.

Examples (illustrative, not guaranteed valid in current compiler): Force + Push + object; Fire + Create + projectile; Fire + ring + sustain; Water + rotate + area; Light + self + sustain; Earth + shape + barrier; Air + push + self. Preserve existing verified Fire/Water Rings and timed/sustained Light as working recipes in development builds. Gate their campaign availability by story.

## 30. Compositional engine contract

No giant switch statement of hand-coded spell combinations. Use authored reusable components and typed procedural synthesis. Data-driven does not mean arbitrary unbounded simulation. Suggested architecture, adapt existing implementation:

```text
Lexicon + recipe tokens + character permission context
    -> parser / typed syntax or expression representation
    -> semantic compiler (compatibility, target, constraints)
    -> validated compiled spell / effect graph
    -> cost, resource and capability evaluation
    -> runtime executor (target acquisition, effects, lifetime)
    -> physics/combat/environment state changes
    -> events consumed by visuals, sound, UI and quests
```

One authoritative compiler/permission path for Grimoire, prepared picker, Quick Weave, enemy spells where appropriate, save restore and tests. Presentation cannot authorize spells independently. Compiled recipes are immutable during a cast; stable IDs/version references enable save migration. Do not persist raw engine nodes, callables or arbitrary executable user data. Validate data and limits even when a recipe comes from a save or debug authoring tool. Errors classify unknown words, incompatible composition, unavailable ability, insufficient resource, invalid target and runtime interruption separately. Preview uses the same evaluated recipe/cost logic as execution, not a parallel approximation.

Runtime operations should expose clear effect interfaces (damage, status, impulse, hazard, illumination, shield, environmental state) and bounded lifetimes. Apply deterministic authored interaction rules (e.g. water suppresses fire; force deflects eligible projectiles), not full fluid/thermodynamic simulation. Ensure order, priority, ownership and cleanup are specified. Reject or constrain self-amplifying loops, unbounded recursion, spawn counts, duration stacks, simultaneous sustained effects and overlapping damage ticks. Cap physics queries, particles, active hazards and per-caster/scene budgets; gameplay must not depend on render quality. Performance degradations reduce cosmetic complexity first, never hide critical tells or change collision/hazard truth. Document which combinations are actually supported versus planned.

### 30.1 Ordered spell expressions and interaction contracts (v2.1)

Distinguish three layers: (1) existing word composition; (2) ordered expression composition, in which a validated output or relationship feeds a compatible operation; (3) independently cast real-time action chains through movement, timing and persistent effects. Do not make arbitrary token permutations valid or implement a recipe per pair. Preserve canonical grammar, compiler, permission rules and saved recipes. Examples, not approved vocabulary: create water then freeze it; bind an anchor then pull self; displace then bind versus bind then displace. Define typed handles for eligible entities, locations, temporary formations and relationships with lifetime, ownership, invalidation and target checks. Check order, resource budget, permissions, execution limits and failure semantics before commitment; for sequential effects, specify what happens if later steps fail after earlier steps executed. No unbounded recursion, self-amplification or hidden free casts. Keep one deterministic authority for world changes; emit presentation events. Version/migrate any new schema only when the minimal tested prototype needs it.

A bounded proof may demonstrate one actually supported order-dependent pair (or a clearly sandbox-only experimental operation if no compatible pair exists). Test reversed order, invalid order, incompatible/stale handles, locked words, insufficient Aether, interruption, cleanup, save roundtrip, and deterministic results. Do not unlock Space, Return, unrestricted multi-cast, or a general graph editor to prove this. Later combinations follow the narrative unlock map.

## 31. Grimoire, prepared picker and Quick Weave

The notebook becomes a Grimoire. It records words, meanings, discoveries, named recipes, mastery, journal and research. Progressive disclosure: village notebook shows observations/incomplete fragments; first successful spell introduces construction; later unlocks reveal richer controls. Word tiles clearly identify role, permission, compatibility and selected state. Support mouse and keyboard traversal, focus order, readable tooltips, error feedback, cancel/back, undo/edit where scoped. Recipe names persist. Quick Weave supports composing a draft during gameplay, casting, then naming/saving a recent draft, with clear resource and interruption behavior. Prepared slots support fast repeat casting. All share the existing compiler and permissions. Do not introduce a separate recipe schema to build a prettier screen. Validate both platforms; browser focus/pointer lock must transition cleanly between gameplay and UI.

### 31.1 Optional gesture Quick Weave

Investigate a compact ordered node-path input in a separate sandbox option. Select or drag through discovered words; show their order, meaning, compatibility, cost preview, undo, cancel and explicit commit. Invalid drafts must never spend resources or bypass permissions. Keep existing mouse/keyboard selection, prepared slots, naming/reload, one-primary-button usability and pointer capture. A node path is merely an input adapter to the same compiler and draft model, not a parallel magic system. Never require gestures or reaction-speed drawing for accessibility. Define how focus, aiming and movement behave while constructing; no accidental cast or stuck input on UI exit. Use stable, limited node groups, not dozens of overlapping nodes. Treat interface adoption as optional after comparative playtest.

## 32. Movement and camera

Use elevated third-person camera (behind and above), not first-person. Exploration permits orbiting to see the protagonist's face; movement direction drives body orientation. Aim/combat uses camera/crosshair direction, with body/upper-body alignment and smooth turn transitions. Central crosshair indicates expected cast target; use camera ray/aim solution and verify muzzle/character line-of-sight to avoid shooting through near walls. Collision-aware camera boom, recenter, adjustable sensitivity, invert options, smoothing, FOV and reduced motion. Pointer lock/capture on deliberate user input in Web; Escape releases/opens appropriate menu; resume recaptures only through valid gesture. Handle focus loss, window resize, UI click and recenter without snapping or stuck input. Preserve single-primary-mouse-button plus keyboard accessibility; no action requires a secondary mouse button. Existing key mapping from the README should be verified, not hardcoded from this spec: WASD/arrows, mouse look, Shift sprint, C dodge, click/Enter cast, G Grimoire, slots 1–5, Home recenter, Backspace release, F inspect, R retry/tonic, Escape close/release. Avoid key conflicts; rebind and document.

Movement progression: grounded child locomotion/jump/sprint → physical dodge, basic melee and vault as needed → Aether-assisted jump/dash → advanced momentum, midair casting and aerial redirection → mature controlled aerial combat. Do not add flight to the prologue. Use acceleration/deceleration and grounded/air states; fixed physics updates and explicit input buffering where appropriate. Stamina, collision, recovery and cancel windows should be legible. A camera-only change must not introduce accidental movement/casting. Use existing character controller and animation state machine as baseline.

### 32.1 Movement as a magical expression

Physical locomotion remains the baseline. Later, a legal self-targeted Force impulse can request a dash or assisted leap; a valid binding plus pull can request grapple movement; advanced spatial magic may request displacement or exchange only when unlocked. These are candidate applications, not promised compiler support. All requests enter the existing character/physics authority with explicit acceleration, direction, cost, grounded/air eligibility, collision sweeps, safe landing/destination, interruption, recovery, momentum and cooldown rules. No position writes from VFX, no clipping through walls, no infinite airborne resource loops, no grapple to unloaded or invalid anchors. Level design must not be invalidated by premature mobility unlocks. Early Book I stays grounded with modest movement and casts; Academy introduces stronger traversal; professional and later Books earn midair and spatial capabilities. Prototype only one legal self-targeted movement expression in sandbox when scoped. Camera tracks without stealing aim; motion reduction retains collision/timing truth.

## 33. Combat philosophy and systems

Combat is intelligent, mobile and readable. Avoid stationary projectile spam and enemies whose only distinction is health. Use telegraphed attacks, spatial hazards, cover, dodges, melee, guarding where supported, cast commitment, interruption, sustained magic, recovery and resource trade-offs. Light casts can support movement; heavier spells require commitment. Later magic can alter momentum or redirect attacks. Knights channel Aether internally and through weapons, using speed, reinforcement and precision to pressure Weavers. Hybrid builds should have credible trade-offs. Do not make every enemy omniscient or every cast a guaranteed hit.

Enemy definition: role, perception, move set, tells, attack timing, target rules, navigation, resource behavior, reactions, vulnerabilities, disengage rules, difficulty profile and cleanup. Boss phases alter decisions, not only health. Existing Hollowfang, Sporewisp, rival Weaver and Emberhart serve as test fixtures. Example mature duel: knight charges; Weaver dodges diagonally, binds/redirects a legal target, uses cover, repositions and countercasts; all actions governed by real systems, not pre-rendered choreography. Replayable duels test spell switching, dodging and readability. Do not implement advanced interactions not supported by the current compiler merely to match a cinematic reference.

Environmental interaction tiers: Tier 1 authored objects and explicit effects (moving crate, lighting lamp); Tier 2 reusable hazards/elemental interactions; Tier 3 later limited structural/advanced physics. No fully destructible world requirement. Sound, silhouettes, impact, particle direction and animation communicate threat. Use hitstop/camera shake sparingly and optionally. Difficulty changes reaction windows, resource pressure or damage within consistent rules. Retreat/retry supported; no permanent penalty for deaths. Combat rewards do not bypass knowledge progression.

### 33.1 Combat choreography as emergent gameplay

The player should be able to dodge, recover, turn/aim, cast a light spell while strafing, interrupt an attack and move behind cover without a sequence of rigid unrelated animations. A heavy spell deliberately commits stance and time. Movement and magic use common action scheduling, compatible cancel windows and input buffering, not unlimited animation cancellation. Distinguish physical acceleration from teleportation. Example early route: evade Hollowfang's lunge, plant rear foot, palm-thrust Force Push, interrupt if legal, reposition and retreat or counter. Example mature route: evade knight, redirect a legal target, grapple to a valid anchor, redirect momentum midair, cast, land; future content only. Enemies and NPC allies may eventually combine compatible effects through shared ownership and interaction rules. Single-player remains the product; no multiplayer/networking work is authorized by a cooperative-looking reference.

## 34. Player feedback, HUD and accessibility

Minimal exploration HUD, context-aware combat health/Aether/stamina, status effects, prepared slots, aim indicators and interaction prompts. Character panel shows meaningful growth and knowledge; avoid dozens of noisy floating damage numbers. Use contrast, shape, icon and sound alongside colour; enemy tell and hazard edges remain visible under reduced effects and color-vision alternatives. Support subtitles (speaker, size, background), adjustable text scale, input remapping, camera sensitivity, reduced shake/flashes/bloom, pause where single-player gameplay permits, and usable keyboard focus. Test controls at actual play distance and target resolutions. A feature is not complete if essential interaction requires mouse-only selection or if Web pointer capture prevents leaving a menu. Never force rapid flashing as cosmic horror; provide a reduced-effects presentation.

## 35. Inventory, resources and economy

Keep initial inventory small and meaningful: practical equipment, supplies, journal, weapons/armor only as progression requires. Data-driven items with stable IDs and functional properties. Currency and trade support authored decisions, not grind. Staffs, clothing, gloves, rings and inscriptions may affect control or specializations; no requirement that all Weavers use a staff. One-time rewards, loot ownership, crafting inputs and rollback must be tested. No procedural loot rarity ladder, full crafting economy or hunger/thirst simulation until it supports a demonstrated gameplay need. Avoid mandatory micro-management in long travel.

## 36. Modes and canon progression

The native main menu offers New Journey, Continue Journey, Developer Playground, Settings and Exit. Campaign owns its age and story permissions, checkpoints and Return ledger. Developer Playground owns its own knowledge, saves and retries. Both modes use the same movement, compiler, casting, combat, enemies, environmental interactions, character assets, rendering and audio systems. Retain developer launch shortcuts and benchmark routes.

Build the Playground around Stillwater and Weavers’ Field. Expand toward a bounded 500 × 500 m test environment where practical, with open ground, forest, water, ruins and cover, vertical terrain and anchors. Include dummies, roaming creatures, rival Weavers and existing bosses. Provide bounded respawns and escalating waves with safe placements and cleanup. Developer controls cover enemy type and simultaneous limits, spawn frequency, difficulty, resources, invulnerability, available Words, spell knowledge, time of day and rendering profiles. Expose mechanics as they become available, with no requirement to build late-game magic for the Playground.

---

# F. WORLD, ART, ANIMATION AND AUDIO

## 37. Authored versus procedural world design

**Author meaning; generate repetition.** Use a hybrid approach, not a fully procedural continent or a fully hand-placed world. Story-critical locations, navigation routes, landmarks, dialogue, characters, combat arenas, puzzles, inscriptions, clues, major terrain silhouettes and reveals are authored. Procedural tools fill repeatable detail and variation under authored constraints. The same campaign seed and region version produce the same gameplay-relevant world, including after a checkpoint restore. Random decorations must not hide a critical path or prevent movement.

| System | Approach | Constraints |
|---|---|---|
| Regional layout, village, city, Academy | Authored | Deliberate landmarks, travel routes, identity and quest dependencies |
| Terrain | Authored height/shape plus seeded detail | Walkable routes, collision, water boundaries, authored vistas |
| Trees, foliage, rocks, clutter | Seeded procedural scatter | Biome masks, slope/density rules, exclusion volumes, LOD, no blocked paths |
| Buildings | Authored reusable modular kits | Believable interiors/doors where required; distinct landmark silhouettes |
| NPCs | Authored important cast, limited reusable population behavior | Meaningful schedules; stable IDs; no randomizing key story characters |
| Weather and ambient wildlife | Bounded seeded/state-driven systems | Respect authored events, accessibility and performance |
| Encounters and quests | Authored critical path; later optional parameterized contracts | Explicit goals, valid solutions, difficulty budgets, no repetitive filler |
| Spellcraft | Typed procedural composition of authored effect primitives | Compiler validation, finite costs, consistent interaction rules |
| Discarded realities | Authored variants/echo levels with limited procedural dressing | No infinitely branching full world simulation; stable clue and progression state |

Generation pipeline: region descriptor (seed, version, biome, authored anchors, masks) → chunk-level generation → deterministic placement and navigation constraints → render/physics instantiation with budgets → content validation and debug visualization. Prefer generating/baking expensive gameplay-relevant data offline or at load where measured viable; stream cosmetic variation in bounded work batches. Persist authored overrides and relevant generated mutations. Use stable entity IDs derived from region/anchor and generation version, not runtime node order. Use local RNG streams per subsystem; avoid one global RNG where adding a grass blade changes an encounter. Define migration rules before changing seeds or generation algorithms in shipped saves.

## 38. Streaming, LOD and environment fidelity

The player should see detailed grass blades, leaves, branches, ground materials, water and atmospheric effects near gameplay distance. Preserve fidelity across the entire route, not only the starting area. Use authored high-quality source assets with distance- and screen-size-based LODs, batching/instancing (e.g. MultiMesh where suitable), visibility ranges, culling, bounded chunk streaming and material reuse. Maintain consistent near-field fidelity as the player moves. Do not simply generate maximum-detail geometry for everything in the field of view. Offscreen objects near the player may need preloading; prioritize camera and player motion prediction only if profiling justifies it. Collision/navigation should use appropriate simplified geometry, not every rendered leaf.

Set explicit near/mid/far budgets based on measured target hardware; use hysteresis/fades where supported to avoid flicker/pop, prewarm shaders/assets where necessary, and monitor streaming spikes. Keep world generation deterministic independent of frame rate and camera orientation. Important NPCs, hazards and interactables never disappear due to decoration LOD. Validate the transition from a detailed starting zone to farther sections using a fixed route, screenshots and frame-time data; repeat after movement-speed changes. Do not claim quality from a single screenshot. Prefer baking/static lighting and sensible shadow distances on Compatibility/Web when needed. Native quality tiers may improve cosmetics without changing gameplay.

## 39. Visual identity — approved baseline and bounded illustrated rendering experiment

Aetherweave uses the hybrid Illustrated Fantasy direction for production calibration. Use faded natural colours, painted materials on conventional 3D assets, hard-edged silhouettes, selective ink outlines and restrained hatching. Maintain the subdued colours of vegetation, architecture, clothing, water and landscapes. Keep latent Aether subtle and active spells saturated and expressive. Prepare a practical shared calibration for owner review at gameplay distance. The muted and monochrome profiles remain available for controlled comparisons.

Implementation guidance: establish an art reference scene and calibrated palette/material rules; use ordinary-world material palettes or a supported selective render approach rather than globally desaturating magic too. A single saturation slider is an artistic starting point, not a requirement that every surface is mathematically 55% saturated. HSV saturation is bounded; perceived extra vibrancy can come from emissive energy, contrast and bloom rather than an impossible saturation value. Preserve neutral materials, skin readability, material contrast and distinct silhouettes. Test Godot Compatibility/Web features before adopting shaders or post-process effects. Where glow or advanced lighting is unsupported, use bounded additive/emissive geometry, gradients or particles. Light cast on surfaces should be credible and affordable; avoid many expensive simultaneous dynamic lights. Do not sacrifice combat readability for visual intensity. Include reduced bloom/flash, effects and colour-independent tells.

Visual progression: village is soft, warm, grounded; roads expand vistas and weather; Academy has crafted architecture and purposeful magical displays; later war/expeditions show larger contrast and energetic magic; discarded realms use carefully authored distortions, conflicting geometry and unusual colour relationships. Magic colour conventions (provisional): Fire orange/red, Water blue, Force cool blue, Light gold/white, Earth ochre, Life green, Shadow violet; use shape and motion to distinguish effects even where colours overlap. The muted palette is an art decision; do not rewrite cosmology to say colour literally vanished without approval.

### 39.1 Art experiment: three profiles, one scene

Compare A — Muted Fantasy (current baseline, ~50–60% environment saturation); B — Illustrated Fantasy (muted natural colours, selective thin outlines, restrained cross-hatching, stylised shadows, hand-painted textures); C — Living Comic (grayscale physical world, clean illustrated lines/hatching, vivid colour for active Aether). Use identical geometry, rigs, camera, lights where feasible, route, spells and resolution. Prefer conventional meshes/materials and inexpensive shader accents, textured ribbons and flipbooks, not individual procedural strokes across every surface. Independently tune palette, outline weight, hatch density and VFX contrast; avoid noisy foliage, unstable/shimmering screen-space edges, loss of small silhouettes or illegible night scenes. Compatibility/Web support must be verified; use graceful fallback or disable unsupported features. Test forest and settlement, close-up and gameplay distance, motion and shadows, day/night if available, casting and overlapping duel/boss effects. Capture matching frames and moving footage, frame-time distribution and memory; compare with baseline, not arbitrary screenshots. No asset rebuild or global renderer migration. Retain the current approved profile by default until owner review. B is the suggested candidate, not a settled replacement. Consider monochrome or stronger illustration for Aether perception and discarded realities later; this is a presentation hypothesis, not cosmological canon. Even if A wins, hand-drawn accents on spell trails, impact shapes and speed lines are worth a bounded test. No compulsory flashes; reduced effects must retain telegraphs.

## 40. Asset and Blender pipeline

Prefer reusable authored 3D assets over placeholder primitives for player-facing scenes. Use Blender for deliberate character, modular architecture, vegetation source meshes, props, rigging and animation assets where appropriate. Audit existing `.blend` and imported assets before rebuilding. Keep source assets distinct from runtime imports; export validated glTF/GLB or existing supported format, correct axes/units, transforms, skeleton, UVs, material slots, collision and animation names. Automate repeatable import/export/validation if it saves actual effort; do not require Blender for every CI run unless necessary. A generation script is not evidence of visual quality: inspect renders and in-game distance.

Asset register: stable ID, source path/URL, author, license, attribution, modification status, source/export files, LODs, dependencies and intended use. Use original, properly licensed or compatible open-source assets; verify licenses and redistribution before incorporation. No ripped commercial-game assets. Use consistent stylisation and proportions; avoid a random asset pack collage. Avoid storing duplicated huge binaries without need; follow existing repository conventions/LFS if configured. Preserve source files for future editing. Define simple fallback meshes/materials when missing assets block a test, visibly mark placeholders and schedule replacement before release.

## 41. Character design and animation

The protagonist ages through believable child, adolescent and mature silhouettes; do not just scale down the adult Weaver. Practical rural clothing, satchel, youthful face and posture, then travel cloak and later equipment. Reuse compatible rigs/animation retargeting where possible without sacrificing proportions. Keep existing skinned adult Weaver as development and later campaign asset. At gameplay distance assess foot sliding, root motion, turns, transitions, camera occlusion, cloak clipping, hand casting poses, and silhouette under effects. Support locomotion blend, walk/sprint/jump/landing, dodge, basic melee, casting while moving where legal, interruptions and recovery. Advanced movement uses a deliberate animation/momentum design, not teleporting between poses. Cloth/hair should look responsive using stable bounded simulation or authored secondary motion; disable expensive physics at distance. Facial detail matters in dialogue but should not block the early slice if a temporary, honest placeholder is acceptable. Never use a rendered hero shot as the only acceptance test.

### 41.1 Casting motion and manifestation architecture (v2.1)

Every cast conceptually passes Initiate → Gather → Shape → Release → Recover, with optional sustained/channel and interruption transitions. Phases may overlap or compress as allowed by gameplay. Use authored Blender skeletal clip families, layered locomotion/upper body via the existing Godot animation architecture, constrained aim/IK where appropriate and runtime parameterisation. Gameplay owns cast state, costs, timing, targets, collisions and effects; synchronise animation markers/VFX to authoritative release events, not render frames. Release exactly once; interrupted preparation must not spawn an effect or silently consume unintended resources. Never let animation speed alter damage or costs. Define movement permission and cancel policy by action profile. Foot planting, weight transfer, anticipation, torso rotation, hand alignment, recoil, recovery and cloak motion should read at ordinary gameplay distance.

Presentation resolver consumes validated spell properties and chooses reusable gesture family, commitment, VFX form, intensity, audio, camera impulse and bounded environment response. Palm thrust for Force, gathering/projection for Fire, circular shaping/sweep for Water, open palm for Light, outward sweep for Rings; bind/pull/lift and advanced variants only as supported. Do not animate every word combination separately. Light casts may blend with walking/strafe and compatible running; heavy casts can require planted stance and recovery. No mandatory animation lock for all spells. Mastery changes confidence, compactness and efficiency; visual progression must not silently change gameplay balance. Early casts have effort and small scale, not crude presentation. Illustrative gestures are not exact production clip counts or duration targets.

Aether converges at hands or valid origin, forms the spell and moves with release. Geometry/inscriptions may represent the compiled expression where useful; avoid universal oversized decorative circles. Use brush-like ribbon trails, bounded particles, readable impact shapes, restrained camera impulse and optional high-contrast accents. Nearby grass, dust, water and eligible debris respond to a bounded event (position, radius, direction, intensity, lifetime). Use shader/particle responses and eligible physics objects; no full environmental simulation. Maintain silhouettes and impact/tell readability on reduced effects.

Initial quality benchmarks: Force Push (weight, release, environment); Fire projectile while strafing (layering, aim, uninterrupted movement); existing sustained Ring (sustain, readability, cleanup). If a recipe is not currently legal, use nearest supported fixture or defer; never bypass knowledge gates. Validate standing/moving casts, interruption before release, successful release, recovery/cancel timing, dodge transition, spell switch, invalid target, animation and hit sync, foot slide/cloak, crosshair, camera and actual Windows/Web routes. Keep prototype narrow, then re-use in campaign; do not build 25 clips or mature aerial choreography before proving the three benchmarks.

## 42. Audio and narrative presentation

Music evolves from intimate acoustic/piano motifs to travel ambience, scholarly curiosity, rhythmic duels and unsettling late harmonies. The witch's recognizable motif can recur altered in later anomalies. Natural audio (wind, water, leaves, footsteps, conversations) makes quiet regions alive. Spells communicate preparation, successful execution, invalid/unstable state, interruption, sustained energy and impact through distinct sound. Words may use short phonetic cues rather than full voiced narration. Reserve silence and restrained dissonance for horror. Use audio buses for music, ambience, effects, dialogue, master; expose volume/subtitles. Voice acting is optional and not a prerequisite for Book I unless approved. Keep audio memory and concurrency budgets; use pooled/limited effects. Music and sound assets require verified licensing.

---

# G. TECHNICAL ARCHITECTURE AND QUALITY

## 43. Repository and platform constraints

Expected root `aetherweave-master/` (verify actual), with `aetherweave-godot/` primary and `aetherweave-3js/` read-only. Godot 4.x GDScript; prior reported version 4.6.3, verify executable/project/export templates. Keep Compatibility renderer as shared baseline unless measured and approved changes justify another path. Maintain existing Windows native and Chrome/Web export workflow. Do not switch engine, introduce mandatory backend, networking, paid service or plugin without approval. Use project-local dependencies and documented setup; do not silently assume Blender, Windows GUI or a specific GPU is available on the agent host. Record missing capabilities and what a human needs to run. Keep deterministic test fixtures separate from release content and secrets out of the repo.

## 44. Modular boundaries and contracts

Map these responsibilities to existing files, not mandatory directory names or a blanket rewrite:

| Module | Responsibility | Boundary |
|---|---|---|
| Input/camera | Input actions, pointer lock, aim, menus | Requests actions; does not mutate spell knowledge |
| Player/actor | Movement, stats, animation state, resources | Validates actor state; owns movement/resource changes |
| Magic catalog/compiler | Word metadata, typed grammar, recipe validation and cost | Pure/testable where feasible; no scene/UI dependency |
| Magic runtime | Target resolution, effects, timing, interactions | Emits authoritative gameplay events; visuals observe |
| Combat/AI | Damage, hazards, tells, decisions, encounter lifecycle | No UI-based permission decisions |
| World/region | Authored scenes, seeded detail, loading, navigation, IDs | Region state and generation independent of camera FPS |
| Narrative/quests | Dialogue, objectives, event predicates, flags, progression | Uses domain events and state APIs, not arbitrary node hacks |
| Persistence | Snapshot + run ledger, migrations, backups, recovery | Single ownership of save semantics |
| Presentation | HUD, effects, audio, UI, animation | Cannot grant rewards, unlock words, change damage or count deaths independently |
| Tooling/tests | Validators, fixtures, replay/route runners, benchmarks | Explicit debug-only mode, no campaign contamination |

Use typed GDScript where practical, data Resources or existing validated formats, stable domain IDs, clear lifecycle and ownership. Avoid singleton proliferation; use existing autoloads only for real cross-scene services. Separate pure logic from scene-dependent operations. Signals/events should have explicit payload contracts, ordering where important, and lifetime cleanup; avoid invisible global event spaghetti. Do not duplicate the same source of truth in UI, save and runtime. Reuse components by composition, not premature universal abstraction. Explain architectural decisions with trade-offs and tests.

## 45. Data-driven authoring and validation

Catalogs should cover words, spell primitives/recipes, actor templates, enemy behaviors, items, quests, dialogue, regions, clues, story unlocks and difficulty profiles as needed. Use stable IDs rather than display names; references resolve during validation. Separate developer/author metadata from localization strings and player-visible content. Schema version and migration strategy for durable data; no arbitrary executable text in authored content. Avoid loading every future asset at startup. Define event contracts for spell cast/hit, interaction, quest objective, death and restore. Content build validation should detect duplicate IDs, broken references, incompatible recipes, missing prerequisites, quest cycles, unreachable critical path, missing localization keys, orphaned assets where meaningful, invalid spawn positions and invalid encounter budgets. Provide author-friendly diagnostics with source file and field.

Illustrative quest data contract (not an instruction to introduce JSON if Resources already work):

```yaml
id: book1.tablet.first_weave
chapter: book1
requires: [prologue.departed]
objective: construct_and_cast_legal_force_push
unlocks: [knowledge.target_word]
completion_event: first_weave_obstacle_resolved
reward_id: book1.first_weave.reward
checkpoint_policy: safe_after_completion
retry: recoverable
clue_ids: [early.language_familiarity]
```

Use existing event order and reward semantics; ensure a prerequisite word is granted before the objective requiring it. The sample expresses responsibilities, not a literal executable schema. Author reusable test fixtures for each critical path.

## 46. Save integrity and migration

Preserve existing versioned checkpoints, backup recovery and one-time reward verification. Save gate is reported closed; Return ledger addition is a new targeted change requiring regression/revalidation, not an excuse to redesign the whole save system. Audit actual on-disk/browser persistence and failure modes. Store only serializable domain state; reconstruct runtime visuals/effects on load. Define how active sustained spells, cooldowns, hazards and NPC encounter states are restored or safely reset. Write snapshots at safe boundaries; avoid half-completed quest/reward transitions. Record schema versions, run ID, catalog/generation version, and compatible migrations. Validate input types, limits and references; corrupted or future-version saves must fail safely and recover where supported. Preserve original files during migration until success. Never silently merge different campaigns or reset progress to hide an error. Test both existing saves and fresh runs, including browser refresh and backup recovery.

## 47. Performance and budget policy

Native Windows drives performance and gameplay-quality work during production. Prioritize significant stalls, crashes, memory growth, broken input, save failures and major gameplay regressions on the active Windows routes. Pause Web-specific fixes, profiling and polish until the native game is ready for release review. Keep Web acceptance open until verified against its own candidate and resume optimization at that point. Secondary platform work does not gate native campaign production or native release acceptance.

Reported baseline (not a fresh measurement): Stillwater short route in Chrome on Vega 8 at 720p produced 32–35 callbacks/s; Windows GTX 1650 at 1080p reported 16.73 ms median. Callback rate is not necessarily displayed FPS; median frame time does not establish sustained 60 FPS. Record metric definitions and do not compare incompatible measures. Full field, duel, Emberhart, browser 1080p and broader devices remain open.

Proposed minimum targets to ratify after baseline: Web low tier at 720p aims for sustained ~30 FPS on Vega 8-class hardware; Windows baseline at 1080p aims for ~60 FPS on GTX 1650-class hardware, with a stable 30 FPS fallback if needed. Web 1080p is measured and reported, not automatically a promise on every integrated GPU. Specify frame-time targets (33.3 ms at 30 FPS; 16.7 ms at 60 FPS), report p50/p95/p99, 1% lows or equivalent, worst stalls, memory, CPU/GPU bottleneck where available, active entities/effects, draw calls and route duration. Use explicit target resolution, quality preset, render scale, device, OS/browser, build hash, warm-up, repeated samples and fixed route/input. Do not change resolution/effects/hardware mid-comparison without documenting. Include cold-start and streaming stalls separately. Set approved gate thresholds in the ledger before declaring success; do not move goalposts to pass.

Benchmark routes: Stillwater traversal and camera; long field route with foliage transitions; rival duel (movement, cover, interruptions); all Emberhart phases with overlapping hazards and sustained spells; Grimoire/Quick Weave UI and cast; later village→wilderness→Alderwick campaign route. Capture readability footage/screenshots at peak effect overlap. Use 3 repeated runs where feasible; record duration (e.g. 2–5 minute stress routes, later longer soak) and any variability. If hardware unavailable, mark required run blocked. Headless timings do not replace rendered measurements.

Optimize after profiling: limit AI update frequency where appropriate, spatial queries, particle counts, effect overlap and active audio; pool costly repeated visual instances only when measured beneficial; use LOD/culling/instancing, simplified collision, bounded streaming work, shader prewarming and material reuse. Avoid per-frame allocations in hot paths where measured. Preserve gameplay-critical effects in low tiers. Do not add speculative optimizations before validating the actual bottleneck.

## 48. Tests, QA and evidence

Use existing test runner and conventions; avoid resetting reported 15 source suites. Test layers:

- Pure/unit: grammar, permissions, costs, modifiers, deterministic RNG, quest predicates, ledger and migrations.
- Integration: cast execution/lifetime/cleanup, resource consumption, damage/status/interrupt, knowledge unlock, one-time reward, save/restore, region transitions.
- Scenario: mouse and keyboard Quick Weave selection → cast → name draft → reload; enemy dodge/cover/retreat/retry; all boss phases; first Force Push; village departure; quest alternative outcomes.
- Content validation: catalogs/references, scene load, navigable paths, progression gates, valid fallback solutions and clue eligibility.
- Rendered manual or instrumented play: Windows export at fixed resolution for native milestones. Verify camera and input, UI focus, animation, spell effects, readability and performance on the actual candidate. Run the corresponding browser checks when Web acceptance resumes.
- Independent human play: no coaching; observe movement, aiming, switching spells, combat, editing a spell, recovering from failure; later observe narrative pacing, comprehension and engagement. Record confusion, completion, time, device and qualitative notes. Obtain owner visual/feel review when required. An agent cannot mark an independent human test as done.

Every gate record includes acceptance ID, date, commit/build hash, exact commands, result/test count, platform, device, resolution, quality tier, route, evidence path, limitations and reviewer if applicable. If tests fail, reproduce, fix root cause, rerun affected and relevant regression suites. No disabling assertions or replacing meaningful tests with superficial checks. Do not claim all tests passed if only a subset ran. Use automated screenshots/video captures and route logs if existing tooling supports them; never invent evidence. Accessibility and independent play observations are not replaced by an automated test score.

## 49. Build, release and branching discipline

Keep the current branch/worktree safe. Inspect status before editing; preserve user changes. Use small commits if authorized by existing workflow, coherent messages and milestone references. Parallel agents own separate tasks or worktrees with clearly defined integration; orchestrator resolves conflicts and reruns tests. No automatic force push, public deployment, tag or release without authorization. Export reproducible Windows and Web artifacts with documented engine and templates, correct resource inclusions, version/build ID and smoke test. Validate Web load/refresh, input, save persistence and browser console errors; native startup/input/save and clean exit. Keep artifacts and test logs out of source control where appropriate. Use CI if available; do not introduce a complex pipeline solely for its own sake. Define release notes, known issues, supported configurations and save compatibility before publishing.

## 50. Security, privacy and maintainability

Single-player offline-first; no requirement for account, analytics, remote AI or cloud save. Validate imported data and saves; restrict paths and avoid evaluating arbitrary strings. No secrets in code. If telemetry is later considered, require consent, minimal data and an explicit owner decision. Document dependency versions/licenses. Handle missing resources and invalid save records with clear recoverable feedback. Avoid hiding errors by broad exception swallowing. A future contributor should be able to reproduce a bug using the recorded build, seed, save fixture and route.

---

# H. MILESTONE ROADMAP AND RELEASE GATES

## 51. Baseline and immediate state (as reported 7 Dec 2026)

Existing foundation is playable, not a fresh empty project. The current Book I story milestone is behind release/playtest gates. Treat the following as REPORTED pending repo audit, not a claim that this document ran the tests.

| Area | Reported status | Remaining work |
|---|---|---|
| Player | Skinned Weaver default in Stillwater/Weavers' Field; movement, aiming, casting and reduced effects passed specific routes | Camera/accessibility both platforms; cloak/locomotion gameplay-distance review |
| Spellcraft | Grimoire/prepared picker/Quick Weave share compiler/permissions; Fire/Water Rings and timed/sustained Light playable | Grimoire word tiles; Windows rendered retest of exact latest Quick Weave build |
| Quick Weave | Latest Chrome route verified mouse+keyboard selection, casting, naming recent draft and reloading; all 15 source suites passed | Retain evidence; reproduce affected suite and same-build native route |
| Saves | Versioned checkpoint, knowledge/recipes/slots/progress restore, backup recovery, one-time rewards verified; gate closed | No reopen unless affected; future Return ledger triggers targeted save regression |
| Combat | Hollowfang, Sporewisp, rival Weaver and three-phase Emberhart playable; dodge/cover/interrupt/retreat/retry tests | Full field, duel, all boss phases under load; readability/frame pacing |
| Performance | Short routes: Vega 8 Chrome 720p 32–35 callbacks/s; GTX 1650 Windows 1080p 16.73 ms median | Longer controlled routes, Web 1080p, broader devices, repeated measurements |
| Narrative | Existing older story roadmap pending decision | This rebase supersedes old opening; independent player and owner feel review still required |

Do not rename completed historical milestones or reset progress simply to adopt this master roadmap. Map existing IDs (G00 and subsequent gate IDs) to the following IDs. Mark overlaps and retain evidence. The labels below are stable cross-document references; exact repository task IDs can remain unchanged via a mapping table.

## 52. Milestone dependency matrix

Allocate approximately 60% of effort to chronological campaign production, 30% to the combat, magic and traversal Playground, and 10% to technical maintenance, performance and regressions. These shares guide scheduling. Work can proceed on all three tracks wherever their direct dependencies permit.

| ID | Outcome | Dependencies | Current disposition |
|---|---|---|---|
| AW00 | Audit and reconcile the foundation | None | PASSED for scoped audit and retention |
| AW01 | Close movement, authoring and input gates | Existing G00 baseline | PASSED for the verified candidate |
| AW02 | Full combat, load, independent play and owner review | AW01; verify relevant routes as systems are integrated | Open. Native issues remain active as relevant. Web checks deferred. |
| AW03 | Minimum dialogue, quest, interaction, and checkpoint infrastructure | AW00 and the verified foundations; develop alongside AW04 | In progress through the village route |
| AW03-V | Shared hybrid Illustrated Fantasy calibration for owner review | Existing Windows reference and conventional assets with painted materials, selective ink and restrained hatching | Windows comparison recorded. Apply and review one practical calibration in play. |
| AW03-C | Shared casting, locomotion and composition proofs | AW01; integrate Book I essentials when they become playable; verify affected AW02 routes | Open. Start in the Playground with supported spells. |
| Playground | Permanent developer mode, bounded encounters and traversal controls | AW01 and existing Stillwater, Field, spell and enemy systems | In progress independently of campaign chronology |
| AW04 | First narrative vertical slice: village and witch | Minimal AW03 systems for each beat; no AW02 combat or Web prerequisite | In progress |
| AW05 | Apprenticeship, disappearance, departure | AW04 | NOT_STARTED |
| AW06 | Wilderness, tablet, first true spell | AW05 | NOT_STARTED |
| AW07 | Alderwick, Veilgate, foundational repertoire | AW06 | NOT_STARTED |
| AW08 | Roads and Mereth, Academy entrance | AW07 | NOT_STARTED |
| AW09 | Complete native Book I release candidate | AW08 and all required native play, performance, accessibility and save gates. Reopen Web release work once the native game is ready. | NOT_STARTED |
| AW10 | Book II Academy production | AW09, owner scope review | DEFERRED |
| AW11 | Book III regional/professional arcs | AW10, approved scope | DEFERRED |
| AW12 | Book IV discarded realities and deeper revelation | AW11, approved cosmology decisions | DEFERRED |
| AW13 | Book V conclusion | AW12, approved ending | DEFERRED |
| AW-R | Return ledger and spoiler-safe narrative foundation | Implement before the first canonical Return or any content that reads the ledger | NOT_STARTED |

Continue AW04 as early as the movement, dialogue and checkpoint systems allow. A scene depends on the advanced casting and combat systems it actually uses. Use the Playground to develop expressive five-stage casting, gesture families, blended locomotion and upper-body motion, momentum-preserving dodge, illustrated trails and impacts, environmental responses, ordered combinations, optional gesture Quick Weave and compatible magical traversal. Integrate through campaign permissions as each mechanic becomes relevant. Preserve evidence for verified behavior and reopen affected gates when changes invalidate it. Independent player and owner review remain requirements for the milestones that call for them. Unrelated production can continue while reviews are pending.

## 53. AW00 — Reconcile and establish control documents

Deliverables: inventory of docs, scenes, systems, assets, tests and launch modes; canon reconciliation matrix; updated README/bible/quest/magic/art/technical/roadmap docs; current milestone ledger; decision and clue register. Record exact current engine and exports. Resolve conflicts: adult versus young origin; journal provenance versus witch; Stillwater versus canonical village/Alderwick; Book I subtitle; Aethari token semantics; monochrome versus muted colour; save reset versus Return persistence. Use aliases only when helpful; do not create duplicate contradictory sources. Acceptance: all updated docs link to authority; historical notes marked superseded; current runtime untouched except separately scoped fixes; all unresolved major choices flagged; current outstanding readiness gates mapped exactly. No old adult campaign introduction remains presented as the new canon.

### AW00-C — Safe repository and documentation consolidation

Inventory disk usage, Git tracked/untracked/ignored state, source versus generated artifacts, docs and evidence. Establish recovery point for tracked and irreplaceable untracked work; archive unique historical decisions and evidence before marking obsolete docs superseded. One governing Bible, lean agent instructions, architecture, current state/roadmap, lexicon, asset registry, test/performance evidence and decision/gap/clue registers (combine files where useful). No forced source directory reorganization. Do not delete ambiguous assets, source, tests, licenses, export settings, reference clips or the legacy project. Audit and present destructive inventory for owner approval before potentially irreplaceable deletion. Confirm obsolete generated exports/caches are reproducible and safely remove only approved/clearly regenerable clutter. Per platform retain latest development, last verified stable and previous verified build where available; external archive milestone builds if desired. Git-ignore generated outputs; automate retention safely. No history rewrite. Verify Godot load/import, relevant tests, exports and rendered smoke routes; preserve evidence and report disk usage before/after. Missing platform tests remain blocked. Cleanup must return to original AW00/AW01, not become a permanent side project.

## 54. AW01 — Close outstanding technical readiness

Deliverables and mandatory checks:

- AW01-A: complete Grimoire word tiles and validation/focus feedback, mouse/keyboard, accessible interaction. Shared compiler/permissions preserved. Test invalid, unavailable, valid and saved recipes.
- AW01-B: Windows rendered retest of the exact relevant latest Quick Weave build: mouse and keyboard select, cast, name recent draft, save/reload; rerun corresponding Chrome route if code changes. Keep source suite results and artifacts.
- AW01-C: camera, input and accessibility on both platforms: orbit/aim, pointer capture/release, focus loss, recenter, reduced effects, UI opening/closing, no secondary mouse requirement, key interactions. Document settings and issues.
- AW01-D: Weaver cloak and movement review at gameplay distance in motion, collision, turns, casting and dodge; fix material/animation regressions scoped to quality baseline.
- AW01-E: relevant source tests and smoke exports; save gate remains closed unless changes touch persistence; report exact evidence.

Gate: all mandatory items passed on required platforms or explicit owner-approved scope amendment recorded; no fabricated pass. A missing Windows run is BLOCKED, not PASSED. Do not replace actual tests with screenshot-only inspection.

## 55. AW02 — Full fight, performance and playability gate

Execute full field, rival duel and complete Emberhart routes on Windows at fixed resolutions and presets. Record 1080p repeated runs, sustained frame pacing, peak memory and readability. Establish approved performance thresholds from baseline. Verify tells, hit effects, hazards and cover under overlapping Fire, Water, Light and other supported effects, including reduced effects. Test failure, interruption, retreat and retry. Resume the outstanding 720p and 1080p Web checks in the secondary release phase.

Independent player: no tutorial coaching outside game; ask them to move, aim, switch spells, fight and edit/create a spell; observe rather than explain. Record successes, confusion, time, accidental behavior, accessibility and enjoyment. Owner reviews actual visual/feel footage or build. Acceptance: functional and performance criteria satisfied, issues triaged, independent player evidence and owner review recorded, no critical blocker. If review finds a fundamental usability problem, fix and retest rather than pushing story content on a broken baseline.

## 56. AW03 and AW-R — Narrative foundation and art reference

AW03 delivers the minimum dialogue, quest, interaction and story-event systems for the active campaign slice, stable content IDs and knowledge permissions, a basic journal, mode separation and an authored region descriptor. Verify one NPC objective, one-time reward handling, checkpoint recovery and scene transitions. Apply the shared art calibration and check foliage LOD and gameplay-distance readability on Windows.

AW-R deliverables: additive, versioned persistent run ledger as defined in C; separate event semantics; migration and crash/retry safety; anomaly predicates, zero-death fallback test fixtures and spoiler-safe UI. No actual late-game boss or worldline simulation required. Integrate before first relevant canonical retry. Revalidate closed save gate only for touched behavior. Acceptance includes all Part C persistence tests, Web and Windows rendered refresh/resume, sandbox isolation, no early spoilers and no reward duplication. This child milestone must pass before shipping a campaign that relies on Return. If owner has not decided manual rollback canon, implement separate tracking/default noncanonical behavior without exposing it.

### AW03-V / AW03-C acceptance and scope control

AW03-V: create three switchable profiles from section 39.1 in the existing fixtures, capture controlled comparisons, test performance and motion/readability, owner chooses a canonical style. If not yet chosen, preserve A; report pending choice, do not claim B/C approved. AW03-C: baseline and implement the smallest reusable presentation slice using section 41.1; compare the three quality benchmarks, test movement/cast transitions and synchronisation; scoped optional experiments for ordered composition/self-movement and node Quick Weave can use existing legal fixtures. Record each as pass/fail/deferred with justification and exact next integration milestone. No future spell domains, multiplayer, renderer rewrite or giant animation library. Owner visual/feel review is distinct from automated test success. Rerun affected readiness routes and compare identical device/preset/resolution. Independent playtest remains required. AW03-V/C cannot silently waive AW02 or AW-R. If an optional experiment fails, record why, revert or isolate it, return to parent milestone; do not delay narrative production to perfect a speculative future feature.

## 57. AW04 — First chronological narrative vertical slice

Open with the public Age of Gods account as a skippable, replayable illustrated manuscript. Establish the sibling relationship through the bread errand and the walk to the woods to play. Stage the Aether wisp entering the sister and the witch's cure in-engine with the gameplay rigs. The child sees the wisp and the sister cannot perceive it. Let the player carry her to the witch and then complete the attendant's observation assignment. Finishing or skipping a story scene commits the same campaign outcome. Opening replay leaves the campaign save alone. AW-R owns future remembered revelations across canonical Returns.

Build an authored village and forest edge, aunt and home, small cast, one meaningful errand, physical movement training and first meeting with the witch. Use a youthful protagonist variant, with a temporary figure for early play. Introduce subtle Aether perception and an interactive observation and word lesson. Target 20–30 minutes and test on the Windows export with no coaching. Verify that the player understands movement and objectives, reaches the witch and returns, can describe why the encounter matters, and can resume a checkpoint without gaining later abilities. Review route readability, palette, animation, tone and pacing with the owner. Track Web acceptance for the secondary release phase.

## 58. AW05 — Apprenticeship and departure

Author selected episodes and time skips (8–13, 13–15), simple physical training, journal fragments, meaningful bond with mentor, empty cottage and ambiguous memories, departure preparation and farewell. Verify date/age coherence and journal provenance. Keep the home village intact unless an approved story change demands otherwise. Acceptance: player understands the incomplete expression, cannot cast advanced spells, sees the passage of time, has a credible reason to depart, narrative/quest flags survive save/reload, no mandatory grinding or irreversible missed prerequisite. Departure leads to wilderness in the same campaign run.

## 59. AW06 — First true spell vertical slice

Author wilderness route and ancient tablet, targeting Word discovery, first effect presentation followed by player-built and executed Force Push, utility obstacle and safe experiment. Preserve exact compiler grammar; reconcile Keth/Torr/Tov names. Test legal/illegal/unavailable expressions, targeting, cost, tutorial recovery, checkpoint before/after reward, no premature unlock, keyboard/mouse and reduced effects. Acceptance: uncoached player can explain why the third Word matters and use the spell to advance; no one-off bypass of compiler; route and asset loading stable. Integrate departure to Alderwick transition. This is the primary demonstration of the game's unique mechanic.

## 60. AW07 — Alderwick and Veilgate

Reconcile existing local lore, Maeron and Veilgate; adapt or reuse assets and encounters. Provide one complete local story loop (practical task, foundational word/spell discovery, meaningful fight or alternative, local investigation, Return recognition). Include playable exploration, readable enemies, trade/rest only as needed. Use existing Fire/Water/Light and supported recipes with progression permissions, not full sandbox loadout. Acceptance: player can switch/create spells, solve supported utility tasks, handle a local threat, understand a satisfying local resolution and encounter Return without acquiring unrestricted restoration. Test all quest branches, one-time rewards, save recovery, full settlement route and combat performance. No assumption that Stillwater is already Alderwick.

## 61. AW08 — Mereth and Academy admission

Build authored route segments and intermediate content with purposeful travel, capital representative districts and admission preparation. Verify three-to-four-month timeline and age ~16. Build playable entrance assessment with legal alternative solutions where supported, reasonable retries, clear success and recognition of unusual comprehension. End Book I with admission and satisfying narrative conclusion. Acceptance: uninterrupted critical path from village to admission, all required words/skills reachable, no inaccessible exam requirement, scene/region transitions and save resume stable, performance across representative hub and combat routes. Book II remains unimplemented beyond necessary narrative hooks.

## 62. AW09–AW13 — release and future Books

AW09 Book I native release candidate: full fresh-run and migrated-save playthroughs on Windows, zero-death and repeated-death scenarios with no premature revelations, content validation, regression suites, accessibility, independent play and owner review, performance/soak, asset/license audit, release notes and known issues, versioned artifact and rollback plan. Resolve critical progression blockers and data loss before release. Revisit the deferred browser playthroughs, persistence, compatibility and optimization once the native candidate is ready. Freeze new mechanics while stabilizing. Publishing requires owner approval.

AW10 Book II: scoped Academy vertical slice → classes and research → duels/expedition → archive contradictions → complete Book II gate. AW11 Book III: professional contracts, martial orders, regional conflict, mature duel, rare external recognition and fracture; validate large fights before adding breadth. AW12 Book IV: approved cosmology decisions, authored discarded-state regions, alternative revelation routes, witch's truth, tested anomalies. AW13 Book V: approved final conflict and ending, tested choice outcomes, comprehensive campaign verification. Each Book gets its own detailed scope, content budget, milestone children and release gates when eligible. These are planning placeholders, not tasks to begin now.

---

# I. CONTROLLED DISCOVERY, DECISIONS AND HANDOFF

## 63. Gap discovery and autonomous task insertion

The plan intentionally does not identify every missing system. Codex must discover gaps during audit and play, then handle them without losing the main route.

```text
Active milestone -> blocked criterion -> inspect existing solution
  -> if missing, register Gap ID and parent task
  -> classify: local/reversible | cross-cutting/interface | canon/scope
  -> local: implement minimal solution + tests
  -> cross-cutting: write ADR + impact/migration plan; proceed only if within authority
  -> canon/scope: log alternatives and approval requirement; use reversible stub if safe
  -> validate gap closure -> update ledger -> resume parent task
```

Gap record fields: ID, date, parent milestone/criterion, observed evidence, impact, severity, current workaround, proposed minimal fix, affected contracts/data, test, owner/agent, status, dependency, return-to task. Example: AW06-G01 tablet discovery needs a durable knowledge-grant event; reuse existing quest reward if possible, otherwise add one narrow idempotent event and regression test, then return to the first-spell route. Do not build an entire generic event-sourcing platform for this gap. Time-box investigations by practical session scope; if blocked, record reproduction and the exact required dependency. A deferred gap must not silently invalidate a mandatory criterion. Review new gaps at every milestone checkpoint.

## 64. Decision authority and change control

| Decision type | Examples | Authority |
|---|---|---|
| Routine reversible | Local prop placement, animation blend tuning, fixing broken focus, adding a unit test | Agent, document significant changes |
| Bounded design | Quest objective phrasing, number of optional tasks, palette tuning within approved direction | Agent within milestone; record rationale and test |
| Cross-cutting engineering | Save migration, compiler schema, renderer feature, region ID strategy | ADR, compatibility impact, regression evidence; owner review if irreversible or scope-altering |
| Major canon | Witch identity, Return ontology, gods, parents, final antagonist or ending | Owner approval required; do not silently decide |
| Major scope | New engine, full procedural continent, multiplayer, mandatory backend, Book release scope | Owner approval required |

A change request records decision ID, existing behavior, rationale, options, selected proposal, impact on canon/data/tests/milestones, approval state and rollback/migration. Once approved, update authoritative docs and affected derived plans in the same change; preserve changelog. Do not ask for approval on every naming variable or bug fix. Ask only when the owner decision truly blocks a meaningful path; otherwise proceed with compatible reversible work. Do not use a temporary placeholder as permanent canon.

## 65. Open canon and design register (initial)

| ID | Question | Default / action until decided | Resolve before |
|---|---|---|---|
| O-01 | Protagonist name, parents, family history | Unnamed; aunt-raised, avoid divine bloodline | Final character writing/release |
| O-02 | Witch name, age, allegiance, true identity | Local mysterious mentor/researcher; no definitive answer | Final prologue dialogue for name; identity before Book IV |
| O-03 | First encounter begins with the sister's illness | The playable route takes her to the witch. The illness's cause remains open. | AW04 |
| O-04 | Journal provenance, recommendation, inherited items | Reconcile earlier inheritance with witch's notes; no contradiction | AW04/AW05 |
| O-05 | Village name, kingdom/Varen, Mereth route, exact calendar | Preserve repository names; anchor ages/dates explicitly | AW05/AW08 |
| O-06 | Exact Aethari lexicon and target semantics | Audit current compiler, map Keth/Torr/Tov without breaking saves | AW06 |
| O-07 | Stillwater and Weavers' Field canonical placement | Keep development fixtures | Before any story placement |
| O-08 | Veilgate/mirror-world connection to remnants | Preserve established local mystery; hidden answer provisional | AW07 clue design; Book IV truth |
| O-09 | Return invocation source, cost, pre-player deaths | Persistent remnants model direction; no ultimate answer | Book III/IV revelation |
| O-10 | Are discarded states full continuing worlds, echoes or both? | Author limited clues; no simulation commitment | Book IV production |
| O-11 | Witch's disappearance method, fate, culpability | Ambiguous absence and contradictions | Book IV production |
| O-12 | What happened to gods, Firstborn, Sundering? | Multiple competing beliefs, no false certainty | Book IV/V |
| O-13 | Final antagonist, choices, ending | Open; theme responsibility of understanding | Book V |
| O-14 | Canonical manual rollback and pre-apprenticeship death semantics | Track separately, default not narrative Return | AW-R or later approved revision |
| O-15 | Exact thresholds, resource/stat formulas, Circle names | Tune with playtests, not fixed by examples | Relevant milestone |
| O-16 | Release title, duration and target device budget | Working titles/durations; ratify performance in AW02 | AW09 |
| O-17 | Dialogue voice, controller support, localization breadth | Basic subtitles/remapping; scope separately | Before release claims |
| O-18 | Final illustrated profile | Muted A baseline; test B/C, owner selects | AW03-V review |
| O-19 | Ordered-expression grammar and handle semantics | Preserve current compiler; test one scoped pair | Before corresponding production feature |
| O-20 | Gesture Quick Weave and camera/input behavior | Optional sandbox experiment; retain existing interfaces | Before adoption |
| O-21 | Exact cast timings, animation profiles, movement cancel windows | Tune from three benchmark casts; no blanket lock | AW03-C/AW06 |


Add new entries as discovered. Each has owner, status, dependencies and evidence in the repo. Never allow an open late-game mystery to block today's camera bug. Never allow a local technical placeholder to accidentally settle a major mystery. The currently approved preference is that discarded realities persist in some form and may eventually cause apocalyptic threats; the exact mechanics are deliberately open.

## 66. Milestone record template

```yaml
milestone: AW01
status: IN_PROGRESS
parent: null
build_commit: <actual hash or uncommitted working tree identifier>
master_bible_version: 2.1.0
criteria:
  - id: AW01-A
    description: Grimoire word tiles and accessible authoring
    status: NOT_STARTED
    evidence: []
blocked_by: []
new_gaps: []
decisions: []
regressions: []
deferred_non_gating: []
next_action: <specific file/command/route or decision>
```

Evidence example fields: `criterion_id`, `build`, `command`, `date`, `platform`, `device`, `resolution`, `preset`, `route`, `actual_result`, `artifact_path`, `limitations`, `reviewer`. Use real evidence, not placeholder results. If tests run in multiple contexts, record them separately. Record when a change invalidates an earlier pass; reopen only affected gates. No milestone has passed merely because a checkbox in this document exists.

## 67. Agent orchestration and session handoff

If using multiple agents, designate one orchestrator responsible for the active milestone and integration. Delegate narrow tasks with inputs, file ownership, acceptance criteria, test commands and boundaries. Suggested roles when useful: gameplay/engine, content/narrative, art/animation, QA/performance. Do not spawn agents merely to create activity. Each returns actual diffs, test evidence and blockers; orchestrator reconciles interfaces and runs integration checks. Avoid simultaneous writes to shared compiler/save schemas. Do not let parallel agents independently invent conflicting lore. The orchestrator's next action is determined by the milestone ledger, not whichever subagent finishes last.

At end of each session produce a concise report:

```text
ACTIVE MILESTONE: ID / status
OBJECTIVE: one sentence
COMPLETED: task IDs and actual changes
EVIDENCE: commands, tests, build, rendered routes, metrics
REGRESSIONS / BLOCKERS: exact issue and needed action
DECISIONS / GAPS: IDs and scope
NEXT ACTION: first eligible unfinished task
DOCS UPDATED: actual paths
```

Persist it to the existing status/roadmap system (or create one canonical progress log if absent). The next session reads the master, ledger, last handoff and actual git status, then resumes. Do not require the user to paste every prior conversation again. Do not stop to request generic confirmation between ordinary completed tasks; advance to the next eligible milestone when gates allow. Human/owner gates and irreversible canon changes are exceptions.

## 68. Final instruction and next action

Use this document as the governing source of creative direction and production discipline. Preserve verified implementation, assets, tests, recovery points and evidence. Produce the chronological childhood-village slice and a permanent Playground. Apply the first shared Illustrated Fantasy and casting calibration to rendered gameplay for review.

The long-term story begins with a child learning to observe, grows into a traveller learning to weave, and ends with a person confronting the consequences of a world that can be rewritten. The long-term engineering mirrors this: compose reusable systems, test their interactions, and build each authored experience upon the last verified foundation.

**Start eligible campaign and Playground work immediately. Verify native Windows gameplay and record open Web acceptance separately.**

---

## Appendix J — Reference manifest and how to use it

Place original clips in a local `references/` folder outside game import/export paths (e.g. `aetherweave-master/references/`), or point to an equivalent accessible absolute path. Keep large videos out of Git unless explicitly approved; do not import them as game assets. Record observed time ranges and transfer the principle, not the source's copyrighted assets, character designs or choreography. If external links are inaccessible, record it and use the local clips; do not claim unseen content was reviewed. These are creative reference inputs, not acceptance proof, and do not authorize cloning or full feature implementation.

| ID | Local file / URL | Primary use | Do not infer |
|---|---|---|---|
| REF-01 | `1000215510.mp4` (~68 s, supplied clip) | Aether gathering/shaping/release, gestures, circles, environmental reaction and powerful spells | That early spells should be enormous or stationary |
| REF-02 | `1000215512.mp4` (~33 s, supplied clip) | Illustrated/comic linework, grayscale, hatching, hand-drawn effects and animation accents | That full grayscale or whole-world brush simulation is approved |
| REF-03 | `1000215529.mp4` (~48 s, supplied clip) | Ordered spell composition, node/gesture input, shared combat/traversal actions | That Blink/Grapple are canonical early words or multiplayer is required |
| REF-04 | https://www.instagram.com/reel/DglvKVERgAI/ | Earlier mature magical fight reference (previous discussion: Small Magic / patch_gg) | Specific mechanics beyond inspected evidence |
| REF-05 | https://www.instagram.com/reel/DgLyrJ-OJas/ | Earlier movement and fight reference (previous discussion: UNDEFEATED: Genesis) | Flight in Book I or a change to camera/control scheme |
| REF-06 | https://www.instagram.com/patch_gg/reel/Dgm7PUmACnp/ | Earlier assistant-suggested hand-casting reference | Mandatory tower destruction |
| REF-07 | https://www.instagram.com/patch_gg/reel/DglvG6yS_Q2/ | Earlier assistant-suggested Nadir / gravity dive reference | Early gravity magic |
| REF-08 | https://www.instagram.com/patch_gg/reel/DgnWRP1tLyg/ | Earlier assistant-suggested The Door / spatial seam reference | Immediate Space or Return implementation |

REF-01–03 are the primary local files, reviewed in the conversation. REF-04–08 are historical reference links, not freshly verified; labels are from earlier discussion and must be checked if accessible. REF-06–08 are optional supplementary references, not user-supplied clips. Optional: current in-game footage showing Stillwater, foliage LOD, movement and casting; existing Blender Weaver source if in repository; previously generated concept images only if still relevant. Prefer actual current build comparisons over generic inspiration boards. Keep a concise reference register: ID, observed segment, intended principle, milestone, non-goals, status. Avoid copying exact copyrighted artwork or animation.

## Changelog

- **Production amendment (2026-12-08):** Started parallel campaign and Playground production, prioritized native Windows, deferred Web optimization and removed dependency on unrelated technical gates. Narrative canon, unresolved mysteries and previous evidence carry forward.
- **2.1.0 (2026-12-07):** Integrated three recent gameplay/art references and earlier reel links, layered casting presentation, ordered expression composition, magical mobility, optional gesture Quick Weave, three-profile illustrated rendering investigation, and safe repository consolidation. Retained v2.0 narrative, Return and all original readiness gates. New visual profile and optional mechanics remain review-gated. No live repo audit or test run performed.
- **2.0.0 (2026-12-07):** Consolidated prior Godot foundation, chronological village/witch origin, Alderwick–Veilgate–Mereth–Academy route, five-Book vision, muted natural visual direction, Return and persistent discarded worlds, checkpoint ledger requirements, hybrid authored/procedural content, engineering contracts, milestone gates and controlled gap discovery. Existing save gate and reported test evidence retained. No repository was modified or tests executed in creating this document; all repository-specific facts require reconciliation.

## Provenance and scope note

Consolidated from the owner's December 2026 conversation directions, the earlier `Aetherweave_Narrative_and_Gameplay_Rebase.md` and prior game-bible/engineering context, plus the supplied current readiness report. The muted palette remains the approved baseline, with new illustrated/monochrome experiments explicitly review-gated; expensive procedural ink rendering remains superseded. Canonical Return supersedes noncanonical-only death assumptions. Specific story details, durations, numerical performance targets, class/stat formulas and module schemas labeled proposals are design candidates, not measured implementation facts. This document intentionally leaves late cosmological answers and significant identity decisions unresolved.
