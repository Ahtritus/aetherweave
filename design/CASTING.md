# Casting in play

[Magic and grammar](MAGIC.md) · [Spell engine](SPELL-ENGINE.md) · [Presentation](PRESENTATION.md) · [Delivery checklist](../PLAN.md)

At the broken bridge, equip Push, aim at the beam and right-click. At Veilgate, the same controls let you improvise a fire ring, equip Push again and push a creature through the flames while the ring persists. Every input route uses the same expression, proficiency, targeting, aether, cast time and recovery rules.

The cursor stays visible. In the default layout, left-click pins an eligible subject, right-click releases the ready working, and right-drag pans past a short movement threshold. Enter releases the ready working when the world has keyboard focus. For object workings the subject under the cursor takes priority over the pinned target. Free-aimed projectiles follow the cursor. The optional Cast mode lets left-click cast, and Explore lets left-drag pan without acting on the world. The modes are available in the field controls, and backtick cycles through them. Leaving Explore returns the camera to the traveller.

The field shows one ready working and its prepared slot when assigned. **K** opens the prepared slots for fast selection. **V** and double-tap Shift search the whole Grimoire and accept an attuned phrase for immediate use. **G** is the durable library and place to compose, inscribe and assign slots. Readying a working preserves the player’s selection or casting controls. Equipping leaves the reserve intact until an explicit field cast. A successful temporary working appears in the Grimoire's recent workings. A rejected cast with a low reserve shows the required and available aether and where the player can replenish.

## Choosing a working

| Surface | Input and result |
| --- | --- |
| Hotbar and Prepared | 1–8 select a prepared slot. K opens assigned slots and shows the ready working. Select a row or press its slot key to return with that working ready. Right-click releases it at the current aim. |
| Spell wheel | Hold Q, point to a saved spell and release Q to equip. Release in the center or cancel to retain the current spell. Tap Q to swap with the previous active spell. Wheel choices can equip directly without taking a hotbar slot. Customize wheels for combat, defence, exploration, artificing or gathering. Offer optional solo slowdown. Multiplayer time continues. |
| Quick Weave | Double-tap Shift to search by spell name or word, enter raw Aethari, or extend a saved expression. Tab completes, Enter equips a valid selection or draft, Escape restores world input. Show the translation, target mode, initial cost, upkeep and any word-level error. Equipping spends no aether. |
| Grimoire | Choose words by meaning with a live translation. An inscription opens directly to its relevant words. Name and inscribe the working, then assign or ready it. Advanced editing provides the raw phrase, numbers and logic. Recent successful improvised expressions can be inspected and permanently saved here. Editing a named recipe preserves slot references. |

For **Quick Weave**, entering **Inferno Aegis** selects the learned recipe. Entering **Vael Ghar Thren Kaer Sae** equips a temporary expression. Entering **Fireball + Ghar + Ghar** copies the base expression into a draft and amplifies its essence. **Fireball + Kyren** adds Seek when supported and known. Validate the resulting composition with the normal knowledge and magnitude rules. On rejection, keep the draft and highlight the cause. Equipping a temporary spell preserves the original recipe and prepared slots. Keep the current session's recent successful casts available after combat. Naming one in the Grimoire makes it durable.

Two optional shortcuts work in the field. **Alt + scroll** steps the equipped working's essence through the five magnitude tiers, showing the new cost before casting. Apply learned tiers only. The override stays with that equipped working until reset to Normal or switched away. The camera does not zoom during the gesture. **Hold Tab** to enter live weaving. Assigned keys add words in order. With F for Vael and 2, 4, 5, 6 for Ghar, Thren, Kaer, Sae, the sequence F–2–4–5–6 builds the fire ring. Release Tab to equip a valid draft. An invalid draft gives feedback and retains the prior selection. Escape cancels. Word shortcuts apply only in weaving mode. Movement remains available on unclaimed keys.

## Aiming and activation

Derive targeting from the compiled expression's subject, anchor, geometry and required target slots. Derive activation from its supported lifetime and behaviours. Preview and live execution share eligibility, range and placement. An obstructed beam and an empty ground point give different feedback.

| Target mode | Player interaction |
| --- | --- |
| Projectile | Aim and click to launch. A shot follows its trajectory and can miss. |
| Area | Move a footprint over the ground. Click a valid placement to confirm. |
| Direction | Aim a vector. Click for a pulse or hold for a channel. |
| Self | Click to activate around the caster without acquiring an external target. |
| Object | Aim at an eligible object and click for a one-shot operation such as Keth Torr Tov. A continuous manipulation acquires the object, follows the manipulation input and releases it when the gesture ends. |
| Multiple points | Place each endpoint in order and preview the resulting shape. Commit on the final valid point. Escape or right-click discards pending placement without spending. |

A click in Cast mode casts an ordinary working. A held channel pays upkeep until release, interruption or exhaustion. A chargeable working previews its rising strength and cost, then commits on release. A bound persistent working can outlive a selection change. Show each active working, its cost and a stop action in the HUD. Selecting an active toggle and clicking again stops that instance. Several workings share one reserve and the engine's active-effect budget. Keep the order of upkeep charges deterministic at exhaustion. The short-duration basic fire ring still expires on schedule. Add Aev to sustain it through a longer fight.

## Controls and input focus

| Action | Proposed default |
| --- | --- |
| Move, aim, sprint, dodge | WASD, mouse, hold Shift, Space |
| Mouse mode, zoom, survey | Backtick or Field controls, mouse wheel, right-drag, Home to recenter |
| Interact, consumable, journal, map | E, R, J, M |
| Equip, cast, previous spell, wheel | 1–8, right-click or Enter, tap Q, hold Q |
| Prepared, Quick Weave, Grimoire | K, V or double-tap Shift, G |
| Magnitude and live weaving | Alt + scroll, hold Tab |
| Cancel | Escape dismisses the foremost input mode before opening the menu. Right-drag surveys when no placement gesture is active. |

All actions are rebindable. Honor existing player bindings during migration and expose conflicts with the proposed defaults. Two brief Shift taps open search. A held sprint does not count as a tap. Playtest tap/hold thresholds and provide a remappable single-key palette action. In text fields, Tab completes or navigates. Holding Tab starts weaving only in gameplay. A release that equips, confirms a menu choice or dismisses a panel cannot also cast. Losing focus cancels a pending gesture and releases a held channel. Offer keyboard selection for wheel items and buttons for magnitude changes.

## Veilgate playtest

With three wolves approaching, select and aim a projectile, switch to Push, then select Ice Wall on the wheel and place it between the player and the pack. Use Quick Weave to equip the improvised fire ring, cast, and switch back to Push. Move a wolf through the perimeter, observe the ring's expiry or upkeep, and save the improvised recipe from recents after combat. Check the caster's reserve, world contacts, slot assignments and original saved spells. Repeat one cast through two different input routes and compare cost and recovery. Alternate bindings and low-effects settings must leave these outcomes reproducible.
