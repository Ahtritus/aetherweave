# Casting in play

The [Master Bible's casting contract](../docs/Aetherweave_Master_Bible_v2.1.md#411-casting-motion-and-manifestation-architecture-v21) governs the five phases, locomotion layering and release timing. Current sandbox entry points remain authoring and readiness fixtures. The standalone road controls below are proposals for reuse at AW07.

[Magic and grammar](MAGIC.md) · [Spell engine](SPELL-ENGINE.md) · [Presentation](PRESENTATION.md) · [Delivery checklist](../docs/PLAN.md)

At the broken bridge, equip Push, bring the beam under the reticle and click or press Enter. At Veilgate, the same controls let you improvise a fire ring, equip Push again and push a creature through the flames while the ring persists. Every input route uses the same expression, proficiency, targeting, aether, cast time and recovery rules.

In the follow view, a movement key, Enter, or the first scene click captures mouse look. Small mouse movements adjust aim immediately. The chase camera eases toward the new direction and settles when the mouse stops. Use browser Pointer Lock for continuous relative motion. If capture fails, pause and let the player retry with Resume. Primary click or Enter casts at the center of the view. Escape pauses or resumes when no panel is open. Restore capture when a dialogue or panel closes. If the browser needs a fresh gesture, Enter or the next WASD press restores mouse look after returning. Tab reaches the field controls. In the optional angled view and overhead rooms, Q switches the primary click between Select and Cast. An aimed object takes priority over a pinned target in those views.

The field shows one ready working and its prepared slot when assigned. **K** opens the prepared slots for fast selection. **V** and double-tap Shift search the whole Grimoire and accept an attuned phrase for immediate use. **G** is the durable library and place to compose, inscribe and assign slots. Readying a working preserves the player’s selection or casting controls. Equipping leaves the reserve intact until an explicit field cast. A successful temporary working appears in the Grimoire's recent workings. A rejected cast with a low reserve shows the required and available aether and where the player can replenish.

## Campaign progression and disclosure

Open with the physical vitals and techniques the traveller understands. The character panel can show attributes, current and maximum resources, XP and proficiency, active modifiers, known martial techniques and their mastery. Add Aether reserve, spell mastery, discovered Words, saved expressions, reputation and affiliations as the relevant systems become meaningful. Treat display fields and formulas as design candidates. Let the player's reading and experiments express his intuition in play, without a numerical gift rating.

The journal records provenance and distinguishes a sighting or hypothesis from a confirmed meaning. At home the two inherited Words can be read beside notes about the unexplained traces. The tablet supplies the missing targeting tile and leads into the first composer exercise. In an integrated run the player reconstructs and casts, then reuses the expression at the bridge. The standalone road route guides composition from its starting journal state. Label Discovered, Deciphered and Attuned in text as well as with glyph style. Keep recognised higher-Word clues in journal evidence and out of authorable tiles.

Preview shows inferred terms, target, cost and a specific correction for an invalid draft. Retain the draft on failure and offer tile, keyboard and explicit phrase input. Provide non-timed instructions and accessible alternatives for essential tests. As the player reaches Maeron and later the Academy, open the deeper vocabulary and research tools through experience. [Growth model](../docs/GAME-BIBLE.md#character-growth) · [Knowledge model](MAGIC.md#research-and-professions)

## Choosing a working

| Surface | Input and result |
| --- | --- |
| Hotbar and Prepared | 1–8 select a prepared slot. K opens assigned slots and shows the ready working. Select a row or press its slot key to return with that working ready. In Cast, click to release it at the current aim. |
| Spell wheel | Hold Shift and tap Q to open the wheel and cycle through filled entries. Point toward a choice or tap Q again. Release Shift to equip, or cancel to retain the current spell. Wheel choices can equip directly without taking a hotbar slot. Space and Backslash remain available as hold-key alternatives. Offer optional solo slowdown. Multiplayer time continues. |
| Quick Weave | Double-tap Shift to search by spell name or word, enter raw Aethari, or extend a saved expression. Tab completes, Enter equips a valid selection or draft, Escape restores world input. Show the translation, target mode, initial cost, upkeep and any word-level error. Equipping spends no aether. |
| Grimoire | Choose words by meaning with a live translation. An inscription opens directly to its relevant words. Name and inscribe the working, then assign or ready it. Advanced editing provides the raw phrase, numbers and logic. Recent successful improvised expressions can be inspected and permanently saved here. Editing a named recipe preserves slot references. |

For **Quick Weave**, a saved Aethari bolt named **Fire Bolt** selects normally. Entering **Fire Bolt + Greater + Greater** copies its expression into a draft and amplifies its essence. **Fire Bolt + Seek** adds Kyren when known. Seek keeps the target marked at release, steers at a bounded rate and still hits intervening cover. Validate the resulting composition with the normal knowledge and magnitude rules. On rejection, keep the draft and highlight the cause. Equipping a temporary spell preserves the original recipe and prepared slots. Keep the current session's recent successful casts available after combat. Naming one in the Grimoire makes it durable.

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
| Multiple points | Place each endpoint in order and preview the resulting shape. Commit on the final valid point. Escape discards pending placement without spending. |

A click in Cast mode casts an ordinary working. A held channel pays upkeep until release, interruption or exhaustion. A chargeable working previews its rising strength and cost, then commits on release. A bound persistent working can outlive a selection change. Show each active working, its cost and a stop action in the HUD. Selecting an active toggle and clicking again stops that instance. Several workings share one reserve and the engine's active-effect budget. Keep the order of upkeep charges deterministic at exhaustion. The short-duration basic fire ring still expires on schedule. Add Aev to sustain it through a longer fight.

## Controls and input focus

| Action | Proposed default |
| --- | --- |
| Move, aim, sprint, dodge | WASD, mouse, hold Shift, C |
| Third-person look and aim | Move the mouse to turn toward the centered reticle. Home recenters. |
| Angled mouse mode, zoom and survey | Q switches Select and Cast, backtick cycles all modes, primary drag pans, scroll zooms, Home recenters |
| Interact, consumable, journal, map | F, R, J, M |
| Equip and cast | 1–8, primary click in the follow view or Cast, Enter |
| Prepared, Quick Weave, Grimoire | K, V or double-tap Shift, G |
| Spell wheel | Hold Shift, tap Q to cycle, release Shift to equip. Point at a spell if desired. |
| Rune combos in town | Shift+backtick |
| Magnitude and live weaving | Alt + scroll, hold Tab |
| Cancel | Escape dismisses the foremost input mode before opening the menu. A primary drag surveys when no placement gesture is active. |

All actions are rebindable. Honor existing player bindings during migration and expose conflicts with the proposed defaults. Two brief Shift taps open search. A held sprint does not count as a tap. Playtest tap/hold thresholds and provide a remappable single-key palette action. In text fields, Tab completes or navigates. Holding Tab starts weaving only in gameplay. A release that equips, confirms a menu choice or dismisses a panel cannot also cast. Losing focus cancels a pending gesture and releases a held channel. Offer keyboard selection for wheel items and buttons for magnitude changes.

## Veilgate playtest

Use a development loadout for this stress route. With three wolves approaching, select and aim a projectile, switch to Push, then select Ice Wall on the wheel and place it between the player and the pack. Use Quick Weave to equip the improvised fire ring, cast, and switch back to Push. Move a wolf through the perimeter, observe the ring's expiry or upkeep, and save the improvised recipe from recents after combat. Check the caster's reserve, world contacts, slot assignments and original saved spells. Repeat one cast through two different input routes and compare cost and recovery. Alternate bindings and low-effects settings must leave these outcomes reproducible.
