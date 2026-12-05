# Playable skinned Weaver

[Windows](../../../builds/skinned-weaver-playable/Stillwater-Skinned-Weaver-Windows.zip) · [Web](../../../builds/skinned-weaver-playable/Stillwater-Skinned-Weaver-Web.zip) · [Matched appearances and atmosphere](appearance-and-atmosphere.jpg) · [Six source suites](source-tests.txt)

The served Chrome export kept pointer capture and reserve intact when F1 activated the skin. The automated approach, lateral dodge, seven assisted cast attempts, victory and retry passed with zero console errors. The recording shows the actual game camera. The Windows package also reached the scene-ready marker. Both packages contain the same resource pack, SHA-256 `FFC6D0B388A6AC65EA6EB8C113DB88CF3FF78B0FE736356AEE7C77161E4AF6AC`. [Actual gameplay](browser/stillwater-gameplay.webm) · [Browser encounter](browser/web-encounter.json) · [Windows startup](windows-smoke.log)

Press **F1** with the Grimoire closed to switch appearances. Both views use the same CharacterBody movement, jump, dodge, reserve and damage rules. The skinned rig maps actor states to blended in-place clips. Its right-hand attachment owns the visible staff and provides the grip and crown to the shared field. The probe verifies the staff spacing, casting clip and return to the procedural reference. [Stillwater capture](stillwater-skinned.png) · [Probe log](skinned-probe.log)

The skinned cloth and opaque surfaces use the existing Living Ink pigment and local drain controls. The character retains texture and normal detail, with restrained silhouette shading. Stillwater retains the experimental 60% Living Ink and its three atmosphere profiles. Compare **F3** woodland mist and **F4** twilight for layered silhouette and atmospheric value separation, with active magic as the strongest colour accent.

Formation has fewer intersecting lines at ordinary intensity. Particles rise with heat, fall with water and ice, and keep their direction with Force. Native spell lights carry the essence tint. Browser Compatibility uses existing coloured geometry, particles and mist.

The rig uses clip transitions with AnimationPlayer. Foot placement, staff alignment during rapid turns, casting blends for sustained workings, and the character's costume silhouette remain candidates for art and feel review. The movement controller and AI still require their own play review before accepting G01-D. [G01-C](../../goals/GOAL-01C.md) · [G01-D](../../goals/GOAL-01D.md)

## Matched frame timing

At 1280 × 720, separate capture-free Windows source runs on GTX 1650 measured 33.36 ms median and 35.07 ms p95 with the procedural rig, and 33.30 ms median and 35.48 ms p95 with the skinned rig. The engine estimated 50.4 MB and 72.6 MB of video allocations, respectively. [Procedural log](native-procedural.log) · [Skinned log](native-skinned.log)

One sequential cold Chrome pass per appearance on Vega 8 measured 20.1 moving callbacks/s with the procedural rig and 11.0 with the skinned rig. The medians were 49.9 and 83.3 ms, and the p95 values were 83.3 and 116.9 ms. The same Web pack and movement route were used. F1 activation preceded the skinned motion sample. The run establishes a pacing regression for this sample and leaves its CPU and GPU contributions unresolved. [Procedural timing](timing-procedural/web-study.json) · [Skinned timing](timing-skinned/web-study.json)
