# Stillwater architecture

The normal project entry is scenes/stillwater.tscn. runtime/session.gd owns one clearing, two actors, one field and one HUD. A field is local to an encounter. Players start with a prepared practice loadout and a small attuned vocabulary. The campaign knowledge graph and character saves are separate later work.

| Boundary | Owns | Contract |
|---|---|---|
| data and core/magic | Word IDs, group and magnitude syntax, permissions, prices and normalization | compile returns a versioned dictionary or a diagnostic. authorize_learned checks recipe and revision. authorize_authored checks all explicit and inferred attunements. Display names never enter compiler dispatch. |
| actors | Kinematic bodies, staff sockets, camera, movement, poses, AI | World uses collision mask 1, actors mask 2. The player emits cast_requested without selecting a target. aim_ray comes from the viewport centre. The independently animated staff supplies the grip and crown. Duskfang exposes directional and snap windups. |
| runtime/field | Cast validation, reserve, swept collision, contact, upkeep, release | Resolves camera intent against actual world physics, then launches from the caster. An invalid request spends zero. Flight can miss after spending. The field emits manifestation events from actual operations. |
| presentation | Grimoire, field HUD, per-event mesh/particle/light profiles and audio | Saved user expressions recompile on load. HUD reads actual reserve and entity health. Particles and shaders have no damage authority. |
| world | Seed-71 landscape, terrain collision, water, vegetation, architecture and physical props | A movable object is a RigidBody3D in group movable with entity_id metadata. Terrain is static and uses real colliders. Wind is evaluated on GPU. |
| runtime/benchmark | Repeatable assisted route and timing | F9 resets the practice encounter and measures wall-clock frame intervals. F8 prints a read-only field snapshot for platform smoke tests. |

All simulation distances are metres. Node references are transient. Only versioned editable names, phrases, slot selection and presentation preferences persist in user://grimoire.cfg. A clean browser profile has its own storage. Generated build directories and developer tools have .gdignore markers.

## Ink rendering

World objects retain their physical geometry and use separate ordinary and Aether materials. The world ink shader combines object-space pen marks, antialiased hatching, stipple, timber grain, wetness and a stepped light response. The soil variant adds weathered surface variation. Water, sky, cloth, skin and the distant woodland have separate surface rules. The contours CanvasLayer inks asymmetric luminance breaks on the rendered world before the HUD, with a high-chroma mask that preserves magical colour. It uses a single Compatibility screen copy and no depth or normal prepass.

`data/living_ink.gd` owns the authored sRGB material and spell swatches. `rendering/world_palette.gd` resolves the selected preset, a region profile, daylight, weather, narrative overrides and weighted exposure overrides. The settings feed the material shaders and the directional light and environment. Local drain uses a world-space falloff on terrain, water and actors. Region changes can replace named world swatches on their shared materials. The ink values still come from the material shaders, and palette changes reuse the existing meshes and texture samples. Aether uses separate manifestation materials, with restrained latent traces in the pond and at the bank. The `P` inspector is session-local and shares the Grimoire's modal input handling. [Art direction](ART-DIRECTION.md)

Grove and meadow batches share materials and elapsed wind values. The normal Stillwater scene uses the same session and atmosphere presentation as the earlier study. Landmark oak placements use an authored crown mesh with a cheaper companion for the surrounding grove. F7 swaps the crown mesh in the same batches, and the original bank study remains a separate scene. Both gameplay scenes can use the same ridge pine assets. The new bank grades the visual mesh into the pond while fixed terrain and the existing pond barrier determine traversal. The pond shader reads shoreline UVs, a directional wash and an analytic sky and oak reflection. Spell contact and nearby footfalls excite the existing disturbance ripple. [Shared asset library](../assets/library/README.md)

The traveller's fitted volumes and layered clothing are generated in GDScript. Portrait geometry defines cheek, brow, chin, eyes, ears and hair. Meshes attached to the same articulated joint bake into shared draws while animated cloth stays separate. The keeper has its own costume, staff and idle pose. The normal scene still uses the original field and compiler interfaces.

The Web renderer primes the seal, bolt and contact shader programs in a 64 × 64 offscreen viewport before player input becomes available. It retains one shared generated material to keep the programs alive after the samples are freed. Browser effects use their coloured meshes and particles with spell point lighting disabled. The Windows renderer still lights nearby surfaces from spells. Both platforms resolve costs, collisions and damage through the same field.

The field checks the path from the staff grip to the crown before formation and again before bolt launch. The projectile leaves the moving crown toward the reticle’s chosen point. A bound or stationary ring retains its simulation centre and shows its initial formation on the staff. `sigil_geometry.gd` caches the radial plates and the projected cube mesh for reuse. Formation and impact feed local refraction into the contour pass before the HUD is drawn.

## Verification boundaries

F8 provides the integration harness with a state snapshot. F9 measures a scripted arena route. The browser study disables the beast and follows the legacy input route for comparison. Engine-reported logical viewport size can differ from the physical output, so record both. Keep screenshot readback and recording outside measured timing runs. [Reproduction and checkpoint](HANDOFF.md)
