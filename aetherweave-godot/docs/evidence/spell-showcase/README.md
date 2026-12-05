# Weavers' Field

Press **F6** in Stillwater to switch to the optional showcase. Two Hollowfangs approach the Weaver in an open meadow. After both are defeated, a rival appears, marks a line of aim and casts through the shared field. Return with **F6** or retry through the Grimoire. The main Stillwater encounter and Grimoire save keep their original entry and location.

| Slot | Working | Expression | Field behavior |
|---|---|---|---|
| 1 | Fireball | `Vael Orbis Draev Tov` | Spherical charge with splash and decreasing heat away from a ground impact |
| 2 | Water Slash | `Nyr Roth Draev Tov` | Crescent-shaped sweep with a wider collision front and water contact |
| 3 | Fire Circle | `Vael Cyr Thren` | Stationary ring with continuous contact along its edge |
| 4 | Water Wall | `Nyr Vard Seth Locus` | Temporary water sheet across the aim line. It intercepts shots from both sides and expires after 3.5 seconds. |
| 5 | Force Push | `Keth Torr Tov` | Push from the caster through the existing targeted impulse. Against a combatant it interrupts a wind-up. |
| 6 | Ice Spear | `Nyris Draev Tov` | Fast, long-reaching ice projectile with a narrow impact |

The presentation uses bounded meshes and procedural flow. Moving surfaces follow a divergence-free velocity field evaluated from two eddy scales. A midpoint backtrace advects the material detail through the velocity field. Geometry shapes the crescent, turbulent fire wake, pressure fronts and ice facets. Formation seals repeat self-similar rosettes to three levels, so distant glyphs retain a readable shape. This is render-time fluid motion. Authoritative hits continue to use Godot physics and the compiled plan.

The directional edge warp uses the same visual idea as the local Three.js dash, including peripheral shear, a rippling wake, cyan fringing and a clear centre. The effect composes with existing spell folds. The reduced-motion setting removes the dash warp and slows or reduces spell decoration.

## Rendered evidence

- [Six spell plates, a formation seal and the dodge comparison](showcase-plates.jpg)
- [Scripted fight through both waves](showcase-fight.mp4). The 22.6-second, 1280 × 720 recording uses compiled casts, the playable camera and actual enemy AI. It finishes with both Hollowfangs and the rival defeated and the player at 9.2 vitality. The recorder begins the encounter directly, and live play starts it on the first mouse capture. [Fight log](fight.log)
- [Godot regression suites](verified-tests.txt) and [native render log](plates-final.log). The ward test verifies projectile interception while active and a successful hit after expiry. Existing Stillwater combat and Grimoire checks also pass.
- [Windows showcase benchmark](windows-showcase.log). At 1280 × 720 on the GTX 1650, the packaged route measured 16.61 ms median, 18.62 ms p95 and 316 draws in its last frame. The Windows benchmark ran during the Web verification, and this is a single sample.
- [Archive manifest](archives.json). Both archive contents match the unpacked export files byte for byte.
- [Chrome showcase check](chrome/web-showcase.json). The served Web export opened directly on the field, took mouse capture, dodged sideways, equipped all six spells, and raised a Water Wall. Zero console errors were reported.
