# Aetherweave: progress review and proposed next direction

See [The Missing Reach and The Lower Sluice milestones](NEXT-MILESTONE.md) for the latest expedition and spell work.

Reviewed 30 November 2026. The review below records the baseline before the frontier-town build. The subsequent implementation is recorded here first; the original assessment is retained for context.

## Frontier-town implementation

The follow-up request expanded Alderwick into a walled medieval / early Renaissance frontier town. Implemented: thirteen establishments, eighteen named residents plus townsfolk, manor and watch, market and farm plots, an adventurers' guild, a dangerous forest route, two beast behaviors, and the Emberhart watchtower encounter.

The adventure now includes instant prepared casts, health, tonics, evade windows, telegraphed attacks, physical projectiles, monster parts, guild trade, a three-step contract chain, separate learned-spell and known-word rewards, Orin's pint-for-a-spell encounter, Bram's heirloom word, randomized caravan / market-fire events after the first contract, and local saved progression. Named recipes and authored projectile formulas share compiler instructions, effect profiles, impact rules, and costs. Projectile constructs dissipate on impact; they do not create inventory water or fuel.

The main view is a perspective camera tied to character facing. V switches to the orthographic overhead camera. W/S moves, A/D turns, Q/E strafes, and right-drag adjusts facing/pitch in follow view.

The town remains a handcrafted single-player prototype. Shops offer specific functional services; they are not a complete production economy. Active surviving enemies restart at their home positions on reload; defeated enemies, uncollected loot, inventory, knowledge, contracts, and prepared recipes persist. Conditional inscriptions, multiplayer, crafting chains, and a full living-world simulation remain future work.

### Presentation revision

Following play feedback about visual clutter, the interface now uses a visual-novel-style bottom dialogue/instruction panel, speaker portraits and grouped choices, compact top-left stats, and an unobtrusive prepared-spell strip. Permanent floating building, enemy and loot labels were removed; destination markers appear for ten seconds on request. The conversation opens before any transaction is selected.

The perspective camera now follows the character's facing: W/S move, A/D turn the character and camera together, Q/E strafe, and right-drag changes facing/pitch. The overhead camera retains its original directional movement. Camera angle smoothing takes the short path across the angle boundary.

Projectile and impact visuals are now distinct for aether, force, water and heat. Magic Missile uses a narrow dart with a violet trail and starburst; Force Push uses curved pressure fronts and expanding rings. Water splashes and fire/ember explosions use separate geometry and animation. These changes retain the shared spell mechanics and saved character state.

### Spell freedom and fantasy art revision

The levitate report exposed two targeting problems: utility casts fell back to an immovable training dummy, and distance-based conversation dismissal also cleared spell targets. Utility targeting is now explicit and independent of dialogue distance; people, beasts and the player are movable physical targets. Existing custom recipes are preserved, with an Edit action that retains their prepared slot identity. The saved recipe named levitate was inspected and contains an AWAY FROM SELF force; its direction was not silently changed.

Known words receive collision-free default keys, including during save migration and subsequent learning, while preserving player overrides. The composer has word tiles, quick-start phrases, live readings and a THEN action. Short forms such as MOVE TARGET UP have mass-aware defaults; quantities remain editable. Utility forces were repriced to make lifting a person achievable within the existing aether reserve, with the same shared force-cost rule in both runtimes.

The art direction now uses stylized fantasy proportions and painted procedural surfaces: curved tiled roofs and trusses, arched windows/door frames, warm window light, cloth banners and draped awnings, more shaped humanoids and faces, and mixed angular broadleaf/conifer woodland. This is a procedural art-direction pass rather than a finished authored asset set. Existing settlement layout and saves remain compatible.

## Original vision and development path

The original concept was a persistent fantasy sandbox with programmable magic, exploration, combat, peaceful professions, a player economy, and civilization shaped by inventions. Players would enter an existing society, with teachers and accumulated knowledge, rather than individually rediscovering everything. Peaceful life was one possible path. Adventure and becoming a warrior were also part of the vision.

The initial design discussion emphasized proving composable magic through practical problems such as moving water and building useful infrastructure. Implementation then progressed through:

1. A spell workbench with a deterministic 47-word language, five actions, previews, validation, and simulated execution.
2. Keyboard shorthand sharing the compiler with written formulas.
3. A real-time practice clearing with movement, targeting, physical effects, aether costs, water delivery, and trading.
4. Alderwick: a Three.js village with buildings, residents, gathering, jobs, and commerce.
5. A casting palette, glossary, remappable word shortcuts, session-scoped named recipes, and a guided lamp quest.

These are implemented milestones, not a completed version of the original world simulation. There was no committed, comprehensive production roadmap in the project folder before this review.

## Baseline before the frontier-town build

| Area | Implemented | Limits |
| --- | --- | --- |
| World | Seeded building placement, six furnished buildings, ten residents, woodland, walking/running, targeting, collisions, interior cutaways | Local single-player session; the large map boundary is not equivalent to dense adventure content |
| Magic | Sense, Move, Hold, Transfer, Emit; range and aether checks; light, forces, heat and container-water transfers | Emit produces light only; no projectile, fireball, impact damage, burning, or free-flowing water system |
| Authoring | Shorthand and written formulas; custom word bindings; named recipes | All words are currently available; there is no character knowledge progression or acquisition system |
| Execution | Workbench supports variables, conditions, repetition and schedules; village supports direct action sequences | Workbench programs do not become persistent village inscriptions; the live palette rejects conditional and scheduled programs |
| Activities | Lamp lesson, resource gathering, ten resident delivery requests, journal, finite purses, aether exchange with stock-sensitive prices | Requests are authored fetch jobs; NPC relationships are written dialogue references, not a social simulation; no production-driven needs |
| Progress | Session inventory, coins, job completion, saved recipes | Reload resets gameplay, recipes, and bindings; no durable progression |
| Adventure | Movement and physical interaction foundations | No enemies, health, attacks, combat AI, dodge, loot, bosses, or dangerous encounter progression |

Validation: `npm test` passed all 19 tests on the review date. Tests cover compiler/runtime behavior, field effects, palette translation, seeded layout, jobs, commerce, and collision helpers. This review inspected source and prior design/build discussions; it did not perform a fresh browser playtest. The folder is not currently a Git repository.

## Diagnosis

The current repeated activity is gathering supplies and earning enough coins to buy more aether. Magic is often optional or adds steps to something that can be done with an interaction button. There is little opposition, risk, surprise, or new capability to pursue. The language is more developed than the situations that make using it exciting.

More buildings, dialogue, map area, or words alone would not address this feedback. The next experiment should make casting useful under pressure and reward the player with a capability they want to try immediately.

## Latest player direction

- Faster pacing and meaningful conflict/action.
- Magic in the foreground of ordinary play.
- Ready-to-cast named spells from mages, sages, scrolls, discoveries, or monster rewards.
- No requirement to understand a spell's construction before using a learned finished spell.
- Continued support for manually composing spells and saving them under names.

This revises the early invention-only emphasis: spells can be invented, taught, copied, and recovered. Invention remains valuable without being an entry requirement.

## Proposed magic model

Distinguish three things in character state:

1. **Learned spells:** permission to invoke a finished recipe, even when its underlying words are not understood.
2. **Known words:** the vocabulary the character can use to author or edit formulas.
3. **Prepared spells:** learned or self-authored recipes assigned to immediate combat inputs.

A teacher grants a reusable learned spell, rather than requiring the player to transcribe a formula. A recovered grimoire can teach a recipe; a consumable scroll is a separately identified item if introduced. Avoid making random loot the only source of an essential ability.

Named spells and manual formulas must use the same bounded instructions, targeting rules, resource checks, and effect execution. A learned recipe grants use of that recipe without granting unrestricted authorship of its unknown words. Store reusable target references and resolve them on cast, rather than permanently binding a saved combat spell to one enemy.

Examples of proposed spells:

| Spell | Immediate role | Potential authoring choices |
| --- | --- | --- |
| Magic Missile | Reliable ranged attack | Speed, strength, range, one shot versus a burst |
| Water Blast | Displace enemies and extinguish fire | Force, spread, reach |
| Force Push | Interrupt a committed attack and create space | Direction, force, duration |
| Fireball | Visible area attack earned as a reward | Travel, impact area, heat, resource cost |

These are design examples, not currently valid compiler recipes. Projectiles, impacts, area targeting, damage, and the required energy/resource semantics need explicit compiler and runtime support. Do not disguise a separate hardcoded combat ability system behind the existing language.

Understanding a spell should let players adapt it: a short cheap missile, a broad push, or a more focused blast. Any efficiency advantage should come from actual parameters and tradeoffs. Casting a recipe by name should have the same outcome and cost as manually casting that exact recipe.

Use hotbar keys or direct inputs for prepared spells. Retain K for searching and composing. Typing a sequence should not be required for every attack. Choose the single-player palette pause/slowdown behavior explicitly before tuning enemy timing; a future multiplayer world would need a different approach.

## Proposed next playable milestone: Alderwick's broken ward

Target a compact 10–15 minute adventure using the existing village as a home base. All encounter names, timings, and counts below are proposed scope, not established lore or final balance.

- A village mage provides Magic Missile and Force Push immediately. Let the player cast within the first 30 seconds.
- A damaged ward near the east road explains a visible local threat. Present the first danger within roughly a minute, with a safe place to retreat.
- A short road encounter introduces two readable behaviors: a creature that winds up a charge, and a ranged creature that fires a dodgeable shot. Add health, a clear attack warning, hit feedback, and a quick evade.
- A nearby rescue or ward repair grants Water Blast. The next encounter immediately provides a reason to use its displacement or extinguishing effect.
- A small ruin contains one tougher enemy encounter and a Fireball recipe reward. Give the player a nearby opportunity to try the new spell before returning home.
- Return to the mage for a brief, optional introduction to inspecting a recipe and saving a variation.

The repeating adventure loop becomes: prepare a spell, encounter a threat, respond with magic and movement, recover knowledge or resources, then try or customize the new capability. Village jobs and peaceful activities remain available around that loop.

Keep scope to one short route, two enemy behaviors, one tougher encounter, four useful named spells, and two explicit interactions: water extinguishes fire; sufficient knockback interrupts a windup. Avoid a full fluid, combustion, or destructible-world simulation for this milestone. A few authored encounters can test the experience before investing in dynamic encounter generation.

## Implementation order

1. **Prove one fight.** Add reusable projectile/impact execution, health/damage, one enemy windup, targeting, immediate casting, movement/evade, and visible feedback. Make one fight enjoyable before extending the quest chain.
2. **Prove learning and invention coexist.** Add learned-spell/known-word separation, a teacher, prepared slots, and a shared recipe path for named and manual casts. Include a safe place to inspect and change a recipe.
3. **Build the short adventure.** Add the second enemy behavior, two interactions, quest state, deterministic spell rewards, and a tougher encounter. Tune travel and combat pacing together.
4. **Preserve the result.** Save progression, learned recipes, known words, authored recipes, and prepared slots locally. Define reload behavior for an active encounter; avoid saving an inconsistent half-executed cast.
5. **Playtest the whole loop.** Only expand the world or start multiplayer work after the small adventure gives players a reason to continue.

Save/load should ship with the complete milestone even if it follows the first combat experiment. Keep existing spell and economy checks passing; add behavioral checks for hit resolution, rejected-cast costs, learning permissions, rewards granted once, and persistence of earned knowledge.

## Acceptance criteria

- A new player can cast a useful named spell without entering a formula or reading the glossary.
- Within two minutes, an encounter asks for an action or positioning decision.
- Enemy attacks are readable and avoidable; a player can explain why a hit landed.
- At least two spells solve a situation differently, rather than only changing damage numbers.
- Learning a spell gives an immediately useful capability and persists across reload.
- A self-authored equivalent and its named recipe use the same effects and costs.
- A recipe taught without its words can be cast, but does not unlock arbitrary editing with unknown words.
- The player reaches a satisfying small climax and wants to try another spell or variation.

If the first fight is dull, revise controls, timing, impact, and spell choices before adding enemies or map area. The next milestone's purpose is to establish an engaging magical adventure loop on the foundation already built.

## Evidence

- Original concept attachment supplied in the earlier design chat.
- Prior Codex chat: "Explore Aetherweave game design", including the workbench, clearing, village, and palette build reports.
- Current `README.md`, `index.html`, `compiler.js`, `engine.js`, `field.js`, and `village/` sources and tests.
- Current user feedback requesting faster pacing, conflict, and learned named spells.
