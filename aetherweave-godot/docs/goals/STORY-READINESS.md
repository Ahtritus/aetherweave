# Foundations for Book I

Finish the reusable game systems in Stillwater and Weavers’ Field. The live AW01 and AW02 gates are in [Status](../../STATUS.md). The finish line is a verified Godot play build that can support the first Book I route and an explicit decision to start producing it. Use [PLAN.md](../PLAN.md) for detailed acceptance and [STATUS.md](../../STATUS.md) for current evidence.

| Checkpoint | Evidence required |
|---|---|
| [ ] SR-01 · Player and controls | The skinned Weaver opens in Stillwater and Weavers’ Field. Verify movement, collision, camera, pointer capture, controls and reduced effects in both releases. Resolve gameplay-scale rig and cloak issues. G01 and G01-D. |
| [ ] SR-02 · Spellcraft and feedback | A player can learn, prepare, author and revise workings. Both authored and taught spells use common validation, costs and field behavior. Formation, interruption, travel, impact and release read in normal play. G01-C, G02 and G03.4–5. |
| [x] SR-03 · Durable player state | Verified a versioned checkpoint that restores knowledge, recipes, slots and progress without replaying rewards. Covered old and malformed data, backup recovery and fresh browser profiles. [G02.8 evidence](../evidence/story-foundations-04/README.md) |
| [ ] SR-04 · Combat | Complete the readable beast, Weaver duel and compact Emberhart trials. Demonstrate dodge, cover, interruption, resource use, defeat and retry on normal routes. G03.1–7. |
| [ ] SR-05 · Release decision | Verify the Windows and served Web play routes and the existing frame budgets at measured sizes. Record independent play, the user’s review and the explicit migration decision. G03.8–9. |

## Verified increments

- [x] SR-02 · Verify Quick Weave on the final Windows and Web packs. The rendered Windows fixture and served Chrome covered selection, permission checks, cast commitment and inscription. [Quick Weave evidence](../evidence/story-foundations-14/README.md)

- [x] SR-01 · Make the skinned Weaver the launch default. Verified the Windows benchmark and the normal browser route through both scenes. Other player and performance checks in SR-01 remain open. [Default Weaver evidence](../evidence/story-foundations-01/README.md)
- [x] SR-02 · Bind projectile seal lifetime to the cast. Verified formation, launch, interruption, reserve and cleanup. [Formation evidence](../evidence/story-foundations-01/README.md#formation)
- [x] SR-02 · Verify heat projectile travel, contact and sustained fire release. Verified steered motion, pause safety and the reduced-effects combat route. [Travel and release evidence](../evidence/story-foundations-02/README.md)
- [x] SR-02 · Separate learned recipes from attuned vocabulary in the practice Grimoire. Verified renaming, editing and saving, parity for all seven plans, and matched Water, Ice and Force contacts. [Taught and authored evidence](../evidence/story-foundations-03/README.md)
- [x] SR-04 · Play a friendly Weaver spar. Verified win, loss, retreat, rematch and the rival’s separate Aether reserve. [Spar evidence](../evidence/story-foundations-05/README.md)
- [x] SR-04 · Complete the Emberhart prototype. Verified three phases, a charge interrupt, wave interception by Water Wall, Water quenching fire, two victory routes and safe retreat, defeat and retry. [Emberhart evidence](../evidence/story-foundations-06/README.md)
- [x] SR-04 · Complete Hollowfang and Sporewisp in Weavers’ Field. Verified the ordinary sequence through both beasts, real cover, interruption, dodge, reserve recovery, and clean defeat and retry. [Beast evidence](../evidence/story-foundations-07/README.md)
- [x] SR-04 · Complete the rival Weaver’s defenses. Verified the rival’s Water Wall, dodge and recovery, the player’s flank and interruption, and contacts from concurrent casts. [Duel counterplay evidence](../evidence/story-foundations-08/README.md)
- [x] SR-02 · Author Fire and Water Rings through the Grimoire. Verified shared moving and stationary anchors, wetting and quenching, release, reload, the natural pond, and Water Wall occlusion. [Ring and field evidence](../evidence/story-foundations-09/README.md)
- [x] SR-02 · Author Light with independent strength and radius. Verified all five legacy magnitude tiers, moving self anchor, upkeep and release, expiry, depletion and checkpoint cleanup. [Light evidence](../evidence/story-foundations-13/README.md)
- [x] SR-04 · Distinguish light and strong impacts and cap concurrent effects. Verified real Firebolt and Greater Fireball contacts, reduced-motion dodge, bounded particles, spell lights and audio, and retry cleanup. [Combat feedback](../evidence/story-foundations-10/README.md)
- [x] SR-05 · Verify the fixed 1080p Stillwater route on Windows and isolate the Web bottleneck. Full Web, larger native fights, device coverage and firsthand review remain open. [Rendering evidence](../evidence/story-foundations-11/README.md)
- [x] SR-05 · Verify the current skinned Weaver on the short Stillwater route. Both default movement runs met the 30 callbacks/s Web floor at 720p on Vega 8. The current Windows pack verified exact 1080p rendering at 16.73 ms median on GTX 1650. [Current platform evidence](../evidence/story-foundations-12/README.md)

Continue SR-02 with matched manifestation phases and first-cast pacing. Complete SR-04’s measured combat tuning and action feedback, then verify the release and play-review gates. [Current handoff](../HANDOFF.md)

AW04 is the first chronological village and witch production slice. G04 road and arrival material may feed AW07 after the preceding campaign milestones and required readiness gates. [Milestone mapping](../PLAN.md)
