# Traveller and regional colour

**F1** switches to the rebuild in Stillwater or Weavers' Field. **B** or **F10** cycles Forest, Water, Volcanic, Gravity, Eldritch drain and the original Stillwater look. **F2–F5** retain the existing atmosphere controls.

[Windows](../../../builds/traveller-colour/Stillwater-Traveller-Windows.zip) · [Web](../../../builds/traveller-colour/Stillwater-Traveller-Web.zip) · [Editable Blender source](../../../asset_pipeline/source/characters/traveller.blend) · [Archive hashes](packages.json)

## The Traveller

The new appearance follows the supplied character sheet. Layered charcoal hair, a cut-down face, ivory linen, a fitted slate tunic, split coat tails, an uneven charcoal cloak and a visible hip grimoire define the starting silhouette. The book and satchel are separate meshes bound to the equipment bone. The staff still uses the hand socket and existing focusing crown. His iris pigment and focus shape key respond to the essence of a successful cast and relax afterward. Direct spell lighting and the eye effect both follow the Eldritch drain.

The Blender export contains 25,788 triangles, 73 joints, six textures limited to 512 px, 13 in-place clips and one facial shape key. Modelling reused licensed anatomy, boots and animations. The Traveller has new hair and pattern-cut garments. The existing capsule, movement, cast permissions and resource rules still govern play. [GLB audit](../../../assets/library/characters/humanoids/traveller.json) · [Normal scene verification](source-probe.log)

[Character comparison](traveller-comparison.jpg) · [Face and hair profile](face-profile.jpg) · [Playable motion](traveller-motion.mp4)

## Regional colour

These are fixed-camera studies on the playable Stillwater map. The regional swatches change the grass, tree, stone, water and sky materials alongside key light, fill and depth haze. Forest favours layered greens. Water puts pale reflections over blue and teal. Volcanic shifts rock and plant surfaces into warm ash and red-orange. Gravity puts indigo shadows under violet haze. Eldritch fades environmental pigments, active spell materials and the native spell light while preserving the underlying brightness differences. [Regional comparisons](regional-colours.jpg) · [Active Aether and drain](eldritch-comparison.jpg)

## Verification

The native source harness compared the fixed cameras and checked the staff spacing, facial bindings, successful cast and the recovery from the expression. It also verified the colour drain while a ring was active and the return to the original grade. All six regression suites passed. [Source results](source-tests.txt) · [Rendered counters](plates.log)

Chrome verified the packaged game, F1, movement, all six B states and the scripted benchmark casts. The two Chrome routes reported zero console errors. The standalone Windows executable reached Stillwater. The 6.33-second native recording shows motion, casting and a colour transition. The Windows and Web archives passed a byte comparison and share one resource pack. [Chrome with Traveller](chrome/web-benchmark.json) · [Chrome with procedural actors](chrome-procedural/web-benchmark.json) · [Windows startup](windows-smoke.log) · [Recording log](motion.log)

The capture-free benchmark runs used 1280 × 720 and the same scripted F9 cast route. Windows used the GTX 1650. In each skinned run, F1 switched both the player and Keeper.

| Platform and appearance | Median | p95 | p99 | Estimated video memory |
|---|---:|---:|---:|---:|
| Windows procedural | 59.8 ms | 82.2 ms | 84.7 ms | 75.7 MB |
| Windows Traveller and Keeper | 55.1 ms | 82.5 ms | 85.7 ms | 94.6 MB |
| Chrome procedural | 36.3 ms | 48.1 ms | 61.3 ms | 79.9 MB |
| Chrome Traveller and Keeper | 77.5 ms | 100.3 ms | 125.5 ms | 101.0 MB |

The Chrome navigation-to-ready times were 20.1 and 19.1 seconds. The skinned input round trip took 5.3 seconds on first activation. Both frame-rate targets remain open. The F1 candidate stays optional, and this comparison leaves the CPU and GPU contributions to the tail unresolved. [Windows procedural](native-procedural.log) · [Windows skinned](native-traveller.log) · [Texture and grayscale audit](audit.json)

Further character review covers run, dodge and casting deformations, facial likeness and clothing detail. The four progression stages remain design references. The colour studies establish the rendering controls for future regions and encounters.
