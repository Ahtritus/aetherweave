---
name: aetherweave-godot
description: "Use pinned Godot 4.6.3 and GDScript for portable 3D geometry, shaders, animation, Blender GLB integration and Windows/Web builds."
---
# Aetherweave Godot

Read `VERSION`, `docs/TOOLCHAIN.md` and the relevant G00–G03 item. Keep one Standard/GDScript codebase, Compatibility and single-thread Web. Resolve APIs against the pinned Godot 4.6 version. Render asset tests on the native and Web targets before accepting visual claims.

- Use explicit GDScript types at resource and node boundaries, preserve loadable resource IDs and run current tests against the real project tree in an owned checkout. Fixed-tick physics and typed domain data own outcomes. Runtime quality settings affect presentation only.
- Use procedural Godot geometry for gameplay colliders, repeatable layouts and runtime response. Use Blender for authored topology, UVs, rigging and keyframed animation. Hand off a GLB with stable origins, named clips and metre-scale geometry. Keep source rig control bones separate from the exported deform skeleton. Inspect result with `$godot-3d-prop-integration`.
- Use shared Compatibility materials, stable object/world-space ink coordinates and geometry/particles for effects. Keep gameplay hit timing in simulation. Use `AnimationPlayer`/ `AnimationTree` to blend named clips and preview foot contact, transforms and animation transitions.
- See `docs/TOOLCHAIN.md` for the headless pipeline smoke and for isolated native/Web export commands. Use existing export presets and keep website publishing outside local checks.
