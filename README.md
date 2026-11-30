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
- WASD or arrows move relative to the camera in both views. In follow view, click the world to lock the mouse and look around. Esc releases the cursor. Q/E also rotate the camera. Shift runs; Space dodges; R drinks a healing tonic.
- Hover for a name and highlight. Right-click a person or prop to mark it for a utility spell. Lift shows a ground shadow, a rising ring and the height in metres.
- Use Sound to toggle the recorded score and effects. The music changes between the prologue, town, forest and combat. Audio starts after the first interaction. See [audio credits](village/assets/audio/CREDITS.md).
- Press 1–4 to cast and equip a spell. Click a hotbar slot to equip it. Left-click or press Enter to cast the equipped spell. Projectiles travel along the reticle and can miss or hit a wall.
- Press F at the world prompt to interact with a nearby person, herb patch, or loot drop. Read dialogue and choose services in the bottom panel; Escape closes a conversation. Talking does not automatically buy a shop's first item.
- K opens the casting palette. G opens the grimoire: inspect formulas, prepare learned spells, collect words of power, assign word shortcuts, and save your own recipes.
- J opens the journal; M opens the town/forest map.
- V switches between a perspective follow camera and an orthographic overhead view. The wheel zooms. In follow view, movement and projectiles follow your aim.
- Dialogs pause the single-player world. Help (?) contains controls and a two-step new-adventure action.

The gold objective marker stays visible as you travel and guides you through the east gate for objectives outside town. Click it or press M for the map. New adventures start with the field lessons. You can replay them from Help.

## Your first adventure
Your field grimoire begins with Magic Missile, Force Push, and Lantern. Elowen in the square teaches the first authoring words and Lift. The nearby practice dummy is a safe place to try casting.

The medicine cart beside the square has lost a wheel. Sera can send outriders for six crowns, or you can study Lift with Elowen, select the cart and raise its bed for Alden. Either gets medicine through and drops the tonic price from six crowns to four. Clearing the wolves also restores supply. Once you accept Sera’s contract, missing the next 18:00 delivery leaves the inn funding a night nurse. A bed then costs eight crowns.

The village clock starts at 08:00 and advances two game minutes per second of simulation. Rest at the inn to reach the next morning. Ivo buys ten aether for a crown while he has rack space and sells sealed cells at prices that reflect stock and the road. Cells restock at 08:00. Aether stays spent until replenished. The town well and restored counterweight each hold one charge per dawn. A bed restores all aether and vitality. Sleeping by the inn hearth advances to dawn and lets you draw from the well again. The clock, charge use, cart outcome, and remaining cells survive reloads.

Speak with Sera outside the Adventurers' Guild, southeast of the square. Hunt wolves beyond the east gate, collect two duskfangs, and return for Water Blast and a payment. Ada at Foxglove & Flint then needs a sporecap; her reward includes the word WATER. The final guild contract leads to the Emberhart in the old watchtower and rewards Fireball. Spare monster parts can be sold at the guild, which keeps supplies needed for unfinished contracts.

Orin inside the Crooked Hart will teach Ember Dart for a pint of ale. Bram trades his grandmother's word stone for three herb bundles from the northwest garden. Other townspeople provide food, rest, tonics, a reinforced coat, a silver focus, and a travelling cloak. After your first completed contract, market-fire and roadside-caravan events can appear.

## The Lower Sluice

After restoring the millrace, follow the road lamps home and tell Anwen what you found under the counterweight. Ask her about the black roots to learn **Water Wall**, pick up a ten-litre waterskin, and track the lower sluice. The stone path past the watchtower leads to the windlass. Use the catch basin or speak to Anwen to refill your waterskin.

Prepare Water Wall in the grimoire, then click its hotbar slot to equip it. Turn the windlass and aim at the ground to line up the blue outline with the bronze seam. Cast as the first bolt leaves its vent. Catch three bolts in one attempt to recover the keeper’s ledger. Bring it to Anwen and choose whether to open the lower cut with a watch on the grate or seal it while she studies the roots. The gate, channel, Anwen’s dialogue, and journal reflect your choice on later visits.

Inspect Water Wall in G to write your own version. The starter spell uses 4 L for 4 seconds and raises a 2.8 m wide wall. Litres set the width, and seconds set how long it holds. Both increase the aether cost. Try a 5-second version to cast earlier in the windup. The wall stops spells from either side and leaves room to move or shoot around the end.

~~~text
WARD WATER AT TARGET WITH 5 L FOR 5 s WITHIN 8 m
~~~

## Spells and words
A learned spell is a reusable recipe you can cast without understanding its words. Authoring and modifying a recipe requires its words to be in your character's collection. A named recipe and the same manually authored formula use identical execution and aether costs.

For example, after studying with Elowen:
~~~text
PROJECT AETHER AT TARGET WITH 12 J FOR 0.2 s WITHIN 20 m
~~~
Save it with a name and prepare it in a slot. PROJECT follows your reticle in Alderwick. Utility spells use your marked object when their formula says TARGET. Quick sequences PA, PF, PW, and PH project aether, force, water, and heat. Learn the corresponding words to write the formulas yourself.

Every known word starts with a default, editable key. Existing assignments are preserved when loading an older save, and new words get keys as they are learned. Full word tiles, quick-start phrases, a live spell reading and **Next action (THEN)** help assemble chains. Spaced keys are supported alongside compact legacy shorthand and full formulas. For example, with the default bindings, `M T U` means `MOVE TARGET UP`. Omitted force/duration use deterministic defaults scaled to the target's mass, so that simple lift also works on a person. Explicit quantities still override those defaults.

Use **Cast on** in K to choose yourself, a person, a beast or an object. Utility spells no longer silently select the anchored training dummy; closing a distant conversation does not clear your spell target. The player, residents and beasts participate in force/gravity simulation. Utility reach defaults to 10 m and can be authored up to 64 m with WITHIN; aether cost increases with distance. A force below an object's weight reduces its effective weight without lifting it, and the cast preview explains the required force.

For a self-lift that needs no target selection, use `MOVE SELF UP`. An explicit version is `MOVE SELF UP WITH 800 N FOR 2 s`. A chain can be `MOVE SELF UP THEN HOLD SELF`. A custom recipe's **Edit** button updates its formula/name while retaining its prepared hotbar slots. `TARGET` remains a reusable selection; SELF always means the caster. Explicit @object references remain available for deliberately fixed endpoints.

PROJECT is a bounded new primitive: 1–60 J, 0.1–2 seconds, at most 32 m. Its resource selects an explicit shared impact profile. Force interrupts windups; water extinguishes fire and wets targets; heat affects an area and burns dry targets. Shots travel through space, can miss, and collide with walls. These are temporary aether constructs, separate from conserved transfers between water containers.

## Persistence and scope
Progress saves in this browser's local storage, separately for each seed. Gold, inventory, learned spells, known words, custom recipes, bindings, prepared slots, contracts, defeated enemies, uncollected loot, waterskin contents, and the lower-cut choice survive reload. Reload returns you to town. Surviving enemies restart at their encounter positions and a running windlass defense can be retried. An unavailable storage backend is reported in the HUD.

This is a handcrafted local adventure prototype. Multiplayer, durable world machinery, full NPC production/economy, and general crafting are not implemented. The separate spell workbench is an unrestricted simulation for experimenting with conditions and schedules; those programs do not run as persistent town machinery.

## Source layout
- village/town.mjs: establishments, residents, town/forest geometry and creature models.
- village/adventure.mjs: character knowledge, recipes, contracts, rewards, loot, persistence, and enemy behavior.
- village/sluice.mjs: the lower-sluice quest, root volley, and channel decision.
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

