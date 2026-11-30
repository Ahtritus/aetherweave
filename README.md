# Aetherweave · Alderwick frontier
A single-player Three.js fantasy adventure with a walled town, a dangerous forest, and composable magic.

## Run
~~~sh
npm ci
npm start
npm test
~~~
Open [Alderwick](http://127.0.0.1:8128/?seed=7). The static server uses port 8128.
A seed selects a repeatable town layout and a separate local adventure save.

## Play
- Follow view: W/S move forward and back, A/D turn the character and camera together, Q/E strafe. Overhead view: WASD / arrows move. Shift runs; Space dodges; R drinks a healing tonic.
- Hover for a name and highlight. Click a person, beast, yourself or a movable prop to set the casting target. Lift shows a ground shadow, a rising ring and the height in metres.
- Use Sound in the toolbar to toggle the synthesized score and effects. Audio starts after the first interaction.
- Click a beast or press Tab to cycle nearby visible enemies. Keys 1–4 cast prepared spells immediately; the hotbar also works with clicks.
- F opens a nearby person's conversation, gathers herbs, or collects monster spoils. Read dialogue and choose services in the bottom panel; Escape closes a conversation. Talking does not automatically buy a shop's first item.
- K opens the casting palette. G opens the grimoire: inspect formulas, prepare learned spells, collect words of power, assign word shortcuts, and save your own recipes.
- J opens the journal; M opens the town/forest map.
- V switches between a character-aligned perspective follow camera and an orthographic overhead view. Right-drag turns the character and adjusts camera pitch; the wheel zooms. The follow camera stays behind the character, with a smooth turn and a small forward look offset.
- Dialogs pause the single-player world. Help (?) contains controls and a two-step new-adventure action.

The HUD uses one bottom dialogue/instruction panel and compact top-left stats. Names and choices share the dialogue panel; the hotbar is compact, and persistent building/enemy/loot text labels are hidden. Request a destination marker from the bottom panel to show it for ten seconds, or use the map. Spell visuals are resource-specific: an arcane dart and starburst, a force wave and shock rings, a water stream and splash, and a fireball with flame/ember trails and an explosion. Named and authored spells share those same visual rules.

## Your first adventure
Your field grimoire begins with Magic Missile, Force Push, and Lantern. Elowen in the square teaches the first authoring words and Lift. The nearby practice dummy is a safe place to try casting.

The medicine cart beside the square has lost a wheel. Sera can send outriders for six crowns, or you can study Lift with Elowen, select the cart and raise its bed for Alden. Either gets medicine through and drops the tonic price from six crowns to four. Clearing the wolves also restores supply. Once you accept Sera’s contract, missing the next 18:00 delivery leaves the inn funding a night nurse. A bed then costs eight crowns.

The village clock starts at 08:00 and advances two game minutes per second of simulation. Rest at the inn to reach the next morning. Ivo buys ten aether for a crown while he has rack space and sells sealed cells at prices that reflect stock and the road. Cells restock at 08:00. The clock, cart outcome, and remaining cells survive reloads.

Speak with Sera outside the Adventurers' Guild, southeast of the square. Hunt wolves beyond the east gate, collect two duskfangs, and return for Water Blast and a payment. Ada at Foxglove & Flint then needs a sporecap; her reward includes the word WATER. The final guild contract leads to the Emberhart in the old watchtower and rewards Fireball. Spare monster parts can be sold at the guild, which keeps supplies needed for unfinished contracts.

Orin inside the Crooked Hart will teach Ember Dart for a pint of ale. Bram trades his grandmother's word stone for three herb bundles from the northwest garden. Other townspeople provide food, rest, tonics, a reinforced coat, a silver focus, and a travelling cloak. After your first completed contract, market-fire and roadside-caravan events can appear.

## Spells and words
A learned spell is a reusable recipe you can cast without understanding its words. Authoring and modifying a recipe requires its words to be in your character's collection. A named recipe and the same manually authored formula use identical execution and aether costs.

For example, after studying with Elowen:
~~~text
PROJECT AETHER AT TARGET WITH 12 J FOR 0.2 s WITHIN 20 m
~~~
Save it with a name and prepare it in a slot. TARGET resolves to your current target each time you cast. Quick sequences PA, PF, PW, and PH project aether, force, water, and heat; the corresponding words still need to be learned for manual use. Existing light, movement, sensing, holding, and transfer shorthand remains supported.

Every known word starts with a default, editable key. Existing assignments are preserved when loading an older save, and new words get keys as they are learned. Full word tiles, quick-start phrases, a live spell reading and **Next action (THEN)** help assemble chains. Spaced keys are supported alongside compact legacy shorthand and full formulas. For example, with the default bindings, `M T U` means `MOVE TARGET UP`. Omitted force/duration use deterministic defaults scaled to the target's mass, so that simple lift also works on a person. Explicit quantities still override those defaults.

Use **Cast on** in K to choose yourself, a person, a beast or an object. Utility spells no longer silently select the anchored training dummy; closing a distant conversation does not clear your spell target. The player, residents and beasts participate in force/gravity simulation. Utility reach defaults to 10 m and can be authored up to 64 m with WITHIN; aether cost increases with distance. A force below an object's weight reduces its effective weight without lifting it, and the cast preview explains the required force.

For a self-lift that needs no target selection, use `MOVE SELF UP`. An explicit version is `MOVE SELF UP WITH 800 N FOR 2 s`. A chain can be `MOVE SELF UP THEN HOLD SELF`. A custom recipe's **Edit** button updates its formula/name while retaining its prepared hotbar slots. `TARGET` remains a reusable selection; SELF always means the caster. Explicit @object references remain available for deliberately fixed endpoints.

PROJECT is a bounded new primitive: 1–60 J, 0.1–2 seconds, at most 32 m. Its resource selects an explicit shared impact profile. Force interrupts windups; water extinguishes fire and wets targets; heat affects an area and burns dry targets. Shots travel through space, can miss, and collide with walls. These are temporary aether constructs, separate from conserved transfers between water containers.

## Persistence and scope
Progress saves in this browser's local storage, separately for each seed. Gold, inventory, learned spells, known words, custom recipes, bindings, prepared slots, contracts, defeated enemies and uncollected loot survive reload. Reload returns you to town; surviving enemies restart their encounter positions. An unavailable storage backend is reported in the HUD.

This is a handcrafted local adventure prototype. Multiplayer, durable world machinery, full NPC production/economy, and general crafting are not implemented. The separate spell workbench is an unrestricted simulation for experimenting with conditions and schedules; those programs do not run as persistent town machinery.

## Source layout
- village/town.mjs: establishments, residents, town/forest geometry and creature models.
- village/adventure.mjs: character knowledge, recipes, contracts, rewards, loot, persistence, and enemy behavior.
- village/game.mjs: scene, controls, cameras, HUD, interactions, events and live simulation.
- village/camera.mjs: character-relative input, follow-camera placement and angular smoothing.
- village/effects.mjs: distinct projectile, impact and utility-spell visuals and effect cleanup.
- village/word-keys.mjs: unique default key assignments and migration of existing overrides.
- village/palette.mjs: casting, shorthand translation and the grimoire.
- compiler.js, engine.js, field.js: deterministic compilation, shared projectile profiles/impacts, and live effects.
- village/world.mjs: seeded utilities and the earlier village's economy helpers.
- workbench.html: unrestricted experimental compiler workbench.
- clearing.html: the earlier practice clearing.
- PLAN.md: original review and the subsequent frontier-town implementation record.

Tests cover spell permissions, shared named/manual effects, collisions, evade windows, loot, reward idempotence, quest supply protection, saved knowledge/recipes, town access, and the original compiler/field/economy behavior.

