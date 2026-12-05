---
name: aetherweave-world-generation
description: "Build and verify seeded Stillwater geometry, terrain dressing, navigation and persistent authored landmarks in Aetherweave."
---
# Aetherweave world generation

Read G01 in `docs/PLAN.md`, `docs/goals/GOAL-01.md`, and `docs/GAME-BIBLE.md` §§8–9. Goal 01 uses seed 71 for the ink clearing and a readable normal path through the grove to the arch.

- Establish authored traversal, spawn, pond/bank, path, arch, rigid props and sight lines first. Keep the trail and thresholds clear at all dressing densities. Keep collision and gameplay positions stable across quality tiers.
- Derive independent seeds from stable region/cell IDs and subsystem purpose. Exercise same-seed rebuilds, changed generation order, several alternate seeds, path connectivity, collision, and one reachable recovery route. Store durable state separately from generated decoration.
- Use `ArrayMesh`/`SurfaceTool` for deliberate shapes, `MultiMeshInstance3D` in cullable groups for repeated vegetation, and distance tiers for foliage marks. Keep branch/leaf and blade-root wind anchored to the surface. Preserve authored quests and persistent state when rebuilding a cell.
- Use `$procedural-gen` for algorithm patterns and `$aetherweave-godot` for the local Blender/GLB and Godot workflow. Compare screenshots from the opening and path viewpoints and frame timing while moving.
