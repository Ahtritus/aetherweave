---
name: aetherweave-combat
description: "Design or verify Hollowfang and later Aetherweave combat, including readable telegraphs, interrupts, collision, recovery and retry."
---
# Aetherweave combat

Read `docs/goals/GOAL-01.md` and `docs/GAME-BIBLE.md` §6. Keep The First Weaver on the single-Hollowfang normal-launch route. Wider encounter goals are tracked in `docs/PLAN.md`.

- Trace idle/approach → readable tell → windup → committed lunge → contact or miss → recovery. Use explicit transition causes so LOS, range and interruption cannot flicker or re-fire. Give the player a cue without hue or audio.
- Verify deliberate miss, dodge timing, interruption, blocked contact, successful ordinary loadout and authored alternative. Use shared spell permission/field execution for hostile Weavers when within scope. Keep visual reaction independent of simulation and test low-quality/reduced effects.
- Verify depleted reserve still leaves a recovery or exit and defeat/retry resets transient AI, motion, physics and sustain without erasing durable rewards or knowledge. Exercise the whole route alongside fixed-tick tests with state/position evidence.
- Use `$game-ai` for state/perception patterns and `$aetherweave-playtest` for evidence. Keep cover, legal targets and movement in the actual scene under test.
