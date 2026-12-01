# Aetherweave — The Missing Reach and The Lower Sluice

Historical prototype milestone. Current development follows the [master plan](PLAN.md) and [handoff](STATUS.md).

> **Session goal:** Ship one playable expedition from Elowen’s lesson to the old watchtower and back to Alderwick. Give the player a reason to edit a spell, at least two ways through the fight, and a visible change in town that survives reload.

Start from production commit `7784d48`. Run `npm start` and `npm test` in the repo. Use a fresh `?seed=` for playtesting. The deployed baseline has 47 passing tests, mouse aim, a field tutorial, custom recipes, and scarce aether. The tutorial was played through in the browser. The Greywood fights still need a playtest with the new controls.

## Implementation and playtest record

The expedition is implemented. The High River remains tracked when Sera’s contract opens. The HUD and journal can switch the marker between the two routes. Elowen teaches Lift and offers a separate HEAT lesson. The keeper’s note is sheltered by a wall, and the stones through the gap lead into flash range. The counterweight reveals black roots behind a copper grate. The flowing millrace, road lamps and Anwen’s dialogue use the saved river outcome.

The browser run on seed `113007` verified the field lesson, Elowen’s lessons, Guild acceptance, switching both ways, and a deliberate miss in the Greywood. A roadside tree hid a wolf and its warning ring during the run. The road verge was opened up, and the follow-up run showed the wolves on the road more clearly. The browser connection ended before a complete watchtower and return trip.

Automated verification covers both authored approaches, the real cover and walkable crossing across three seeds, directional flash and recovery, Lantern, miss and depleted aether, a lateral escape from the spore bolt, and the millrace state in old and new saves. A first-time player’s unprompted discovery of the grimoire edit remains unverified.

## 1. Play the route and fix what gets in the way

- Go from the millrace to Elowen, then through the east gate into the Greywood. Fight a wolf and a sporewisp using the controls available to a normal player. Check at least one deliberate miss, one interrupted attack, one successful dodge, and what happens when aether runs low.
- Record the specific problem before changing combat. If a miss feels like a dropped input, improve the feedback. If an attack lands before its warning can be read, adjust that enemy’s windup. If a normal loadout regularly runs dry, adjust that encounter or its access to replenishment.
- Open the Guild contract during the river quest and check what happens to the objective. `objective()` currently prioritizes the Guild chain once its contract starts. Keep both routes available and give the player an explicit way to resume the river quest if the Guild objective takes over.

## 2. Make an authored spell matter at the watchtower

- Reuse Elowen’s Lift lesson, the counterweight, and the existing sporewisp behavior. Build one readable approach with cover, a place to see the threat before entering, and a clear route to the mechanism. Use the existing projectiles and warning cues.
- Support two approaches. A heat barrage can clear the approach by chaining three `PROJECT HEAT` actions with `THEN`. A short flash can stop a sporewisp’s shot long enough to cross and use Lift. Keep the basic spells and dodging viable for players who arrive without a custom recipe.
- Give `EMIT LIGHT` a combat effect tied to brightness at the enemy, line of sight, and whether it faces the source. A strong pulse should briefly disrupt an attack. Ordinary Lantern light should leave the enemy’s behavior alone. Cap the effect and give enemies time to recover between flashes. Tune the numbers in the encounter.
- Put a practical hint in a keeper’s note or Elowen’s dialogue. Let the grimoire show the energy cost and relevant tradeoff, such as brightness versus duration or strength versus the number of shots you can afford. The player should be able to edit their recipe and try it again using the normal grimoire and hotbar.

Example recipes to tune during playtesting:

~~~text
EMIT LIGHT AT SELF WITH 800 lm FOR 0.25 s
PROJECT HEAT AT TARGET WITH 24 J FOR 0.22 s WITHIN 24 m THEN PROJECT HEAT AT TARGET WITH 24 J FOR 0.22 s WITHIN 24 m THEN PROJECT HEAT AT TARGET WITH 24 J FOR 0.22 s WITHIN 24 m
~~~

Both formulas compile today. The first currently emits light, and the second already fires successive shots along the player’s aim. An authored heat recipe requires `PROJECT` and `HEAT`. Check when the current teachers and rewards grant those words. Make an optional learning route available before the encounter if the barrage would otherwise unlock too late.

## 3. Give the player a reason to come back

- At the counterweight, reveal that a keeper closed the channel deliberately. Leave one concrete clue to what they were containing. Use a physical trace, a short inscription, or a resident’s recollection.
- Make the outcome legible on a walk back through Alderwick. The existing completion lights the road markers and unlocks a dawn charge at the counterweight. Add one town-side reaction, such as a flowing millrace with a miller’s line about what it has changed. Trigger it from the saved river state so it works on revisits.
- Preserve both the Guild chain and existing river saves. A player who restored the river before this milestone should see the completed town state without repeating the expedition or receiving a reward twice.

## Done when

- A fresh playthrough goes from the field lesson to Elowen, through the watchtower encounter, and back to a changed town. The visible objective leads to the next required action at each stage.
- Two materially different routes reach and lift the counterweight. At least one route uses a recipe the player can write, preview, save, equip, and cast through the regular interface.
- A novice playtester chooses to edit a recipe after seeing the encounter and can explain what the edit did. Record whether they found the option on their own. If they needed a direct prompt, improve the encounter clue and retest.
- Tests cover flash range and occlusion, ordinary Lantern behavior, and river outcome persistence. The existing suite passes. A browser check verifies the encounter, reload, and both new and previously completed saves.

## Follow-up delivered — The Lower Sluice

After reporting the restored river to Anwen, ask about the black roots to learn Water Wall and receive a filled waterskin. The catch basin beside the lower sluice is fed by the headwater and refills the waterskin. The grimoire previews dimensions, duration, water, and aether. More water makes a wider wall. More time gives a larger casting window at a higher aether cost. The wall intercepts projectiles from either side.

The windlass opens the keeper’s ledger case if the player catches all three root bolts in one attempt. A failed defense can be retried at the windlass. Return the ledger to Anwen and decide whether to open the channel under watch or seal the lower cut. The result persists in the scene, the journal, and Anwen’s dialogue, and the reward is granted once.

The Chrome runs used assisted travel between landmarks and controlled frame timing. A fresh seed went through aim practice, the written-light lesson, a custom flash at the watchtower, Lift, and a custom Water Wall before opening the channel. An older river save retried a failed defense, used the starter wall, refilled the waterskin, and sealed the channel. The wall was aimed and cast in both camera views, and both outcomes survived reload. The first run exposed a tutorial save bug. The light lesson now records completion when the millrace eye wakes. A first-time player’s unprompted discovery of spell editing still needs observation.

## Where to start in the repo

| Area | Files |
| --- | --- |
| Objectives, enemies, rewards, save state | `village/adventure.mjs` |
| Live casting, encounter setup, HUD, tutorial | `village/game.mjs` |
| Light, projectiles, collision, costs | `field.js`, `engine.js` |
| Recipe validation, shortcuts, and previews | `compiler.js`, `village/palette.mjs`, `village/word-keys.mjs` |
| Encounter layout, river scenery, spell feedback | `village/town.mjs`, `village/high-river.mjs`, `village/effects.mjs` |
