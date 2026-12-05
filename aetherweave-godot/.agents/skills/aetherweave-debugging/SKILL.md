---
name: aetherweave-debugging
description: Diagnose Aetherweave Godot regressions, failed imports and exports, cross-platform differences, and intermittent input, physics or rendering behavior.
---
# Aetherweave debugging

1. Reproduce one failure with the pinned engine, checkout, input sequence, seed and starting state. Record the expected observation and actual output. For a Web-only failure, confirm the served bundle version and check response MIME, console and focus before changing gameplay code.
2. Find the first divergent boundary. Trace a single request from input and capture, through permission and compilation, target and reserve, physics and state events, to presentation. Log physics ticks and stable IDs. If a process exits zero, also check its positive completion marker and any script or render errors.
3. Compare the closest working case with one changed variable. Use a fixed seed, explicit state and a clean browser or native profile. For intermittent work, wait for a specific signal or bounded condition. Record event time and arrange a timeout that fails visibly.
4. State a hypothesis that predicts a test result. Remove diagnostic changes after confirming the smallest fix. Check the live entry point and affected adjacent behavior. If the fault depends on a renderer, a live physics or visual observation is required in addition to structural checks.

Use `$aetherweave-playtest` for the integrated route. Coordinate access to imports, exports and evidence with the lead, or reproduce in a scratch copy.
