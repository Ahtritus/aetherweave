# Weavers' Field physics

The field resolves impacts, sustained contact, impulse and statuses on Godot's fixed physics tick. A half-metre surface map stores moisture, heat and persistent scorch on the meadow and the trees rooted in it. Water cools the marked area and dries over time. A wet actor takes reduced heat damage, loses its burning status on Water contact, and retains wetness briefly. Burning flesh continues to take damage after the initial hit. The prototype models local heat transfer and fuel consumption through scorching. The surface map is a bounded approximation and does not track branch-level propagation or vegetation destruction.

| Slot | Working | Base effect |
|---|---|---|
| 1 | Fireball | 27.6 impact damage with splash and burn |
| 2 | Water Slash | 19.9 impact damage with wetness and knockback |
| 3 | Fire Circle | 6 damage per second along the ring, with residual burn |
| 4 | Water Wall | 0 damage. Intercepts projectiles and wets crossing actors and nearby ground. |
| 5 | Force Push | 12 N·s on a loose body at full strength. A combatant takes up to 3.36 damage and is staggered. |
| 6 | Ice Spear | 28.8 impact damage |
| 7 | Fire Disc | 6 damage per second anywhere inside the disc, with residual burn |

Projectile damage, delivered heat and impulse scale by `min(1, (8 m / travelled distance)²)`. Point-directed Force uses a 3.5 m full-strength radius and its existing 6 m reach. Targets in splash use an additional centre-distance falloff. Standing inside a disc accrues exposure every tick. A hollow ring applies it along the perimeter. **Min** halves the Essence magnitude and **Ghar** doubles it. Area costs, upkeep and geometry remain separate compiled parameters.

**Space** jumps when grounded. The launch speed is 5.35 m/s, with no repeat in the air. Low attacks can miss below the collision body. The vitality bar follows actual health and zero vitality ends control until retry. The Weaver's staff, grip and casting anchor are on the right hand. Force uses pale air fronts and impact particles.

## Reference review

The game-oriented listing describes particle fluids and surface waves. The academic skill covers Navier–Stokes and vorticity methods. The interface skill focuses on animation, interruption and velocity continuity. The implementation uses the existing moving fluid shaders for presentation and a separate material response model for gameplay. [Fluid Simulation Physics](https://mcpmarket.com/tools/skills/fluid-simulation-physics) · [Fluid Dynamics](https://www.skillsdirectory.com/skills/fourteen1416-fluid-dynamics) · [Fluid Design](https://github.com/kemiljk/fluid-design)

## Verification

- [Fire Disc](fire-disc.png) · [Water on scorched ground](wet-scorched-field.png) · [Jump and staff grip](airborne.png). These are source-side renders from the normal showcase scene with compiled casts.
- [Godot source suites](verified-tests.log) verify the centre of the disc, sustained burn, water quenching and residual scorch, inverse-square falloff, scaled Ice Spear damage, rotation on a pushed body, jumping, landing and the zero-vitality gate.
- [Chrome export check](chrome-jump/web-showcase.json). Space lifted the player 1.00 m at the sampled frame. The check also equipped Fire Disc, dodged laterally and raised a Water Wall, with no game console errors.
- [Windows packaged benchmark](windows.log) completed at 1280 × 720. The first run reached a 6.65 s p99. The repeat measured 16.62 ms median, 17.73 ms p95 and 26.31 ms p99 over 455 samples. The first stall's cause remains unconfirmed. [Repeat log](windows-repeat.log)
