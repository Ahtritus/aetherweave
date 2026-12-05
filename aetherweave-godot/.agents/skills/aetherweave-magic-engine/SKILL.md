---
name: aetherweave-magic-engine
description: "Preserve Aethari grammar, learned and authored spell parity, reserve accounting, and field execution when changing Aetherweave magic."
---
# Aetherweave magic engine

Read the relevant sections of `design/LEXICON.md`, `design/MAGIC.md`, `design/SPELL-ENGINE.md`, `design/CASTING.md` and the G02/G03 acceptance items. Compare `tests/magic_legacy.json` and current tests before adding a capability.

- Keep parser and normalization, attunement/recipe authorization, validated cast and reserve commit, field physics, presentation and saves separate. All cast entry points converge on a versioned compiled plan. Preserve stable word and slot IDs across edit/rename. A learned recipe grants that expression without attuning its component words.
- Baseline `Keth Torr Tov` uses 5 ae, up to 6 m, eligible movable target and impulse away from caster. Test boundary, fixed item, insufficient reserve, occlusion and duplicate gesture. Rejections consume zero. A legal launch that misses consumes once and fires no contact child.
- Use SI units, y up, and fixed physics ticks. Separate initial cost and upkeep. Exercise swept contacts, empty ring center, moving anchor, release, expiry, insufficient reserve and anchor loss when changing supported sustained workings. Derive magnitude and effects from registered capabilities.
- Record both compiled-plan parity and actual field consequences, including nominally identical learned/authored and renamed cases. Use presentation events for formation, cast, contact and cleanup.
