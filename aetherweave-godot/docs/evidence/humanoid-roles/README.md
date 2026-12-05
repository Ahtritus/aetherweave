# Playable humanoid roles

Press F1 in Stillwater to compare the Weaver and Keeper. Press F6 to enter Weavers' Field, then F1 to compare the player and rival. The rival enters after the Hollowfangs. Each role uses the same Blender-authored skin and bone conventions. The Weaver wears navy and brass, the Keeper has silver hair with an earth-and-green outfit, and the rival uses violet and silver. A smoothed shoulder mantle, rolled binding and reshaped hair improve the silhouette. The Keeper uses the short mantle while the two casters use the weighted back cloak.

[Windows build](../../../builds/humanoid-roles/Stillwater-Humanoid-Review-Windows.zip) · [Web build](../../../builds/humanoid-roles/Stillwater-Humanoid-Review-Web.zip) · [Archive hashes](packages.json)

[Weaver comparison](weaver-comparison.jpg) · [Keeper comparison](keeper-comparison.jpg) · [Rival comparison](rival-comparison.jpg)

The Blender asset uses 24,757 triangles, 73 joints, four weights per vertex, 11 textures with a 512 px edge limit and 13 in-place clips. The native role probe checks the same in-game cameras, live right-hand staff alignment and the rival's anticipation clip. Switching models preserves health, reserve and position. The rival continues to use its established launch point and locked aim. The player staff test measures the grip-to-crown distance and checks that casting plays the release clip. [Native role probe](roles-native.log) · [Player staff and casting probe](staff-contract.log) · [Source regressions](source-tests.txt) · [GLB audit](../../../assets/library/characters/humanoids/weaver_humanoid_pilot.json)

The standalone Windows executable reached Stillwater startup. Both archives passed the byte comparison and contain the same resource pack. [Windows smoke test](windows-smoke.log) · [Archive hashes](packages.json)

Chrome served the final resource pack. It verified F1, mouse capture, movement and the F9 cast route in Stillwater. In Weavers' Field it switched on the skinned player and verified slot selection, jump, Fire Disc, Water Wall and dodge. Both successful routes reported zero console errors. Earlier screenshot requests stalled in Chrome DevTools. The successful runs disabled screenshots and used the native plates for visual review. First F1 activation through the input harness took 6.8 seconds in Stillwater and 7.6 seconds in Weavers' Field, including the key and state round trips. [Stillwater Chrome report](chrome-final-stillwater/web-benchmark.json) · [Field Chrome report](chrome-final-field/web-showcase.json)

## Frame pacing

The capture-free Stillwater route ran at 1280 × 720. Windows used Godot Compatibility on a GTX 1650. The Chrome runs used separate fresh profiles with screenshots disabled and the same packed scene. The benchmark resets the encounter, walks forward and invokes the same casts. Reported memory is the engine's estimate.

| Platform and appearances | Median | p95 | p99 | Estimated video memory |
|---|---:|---:|---:|---:|
| Windows, procedural Weaver and Keeper | 18.00 ms | 28.25 ms | 39.85 ms | 75.7 MB |
| Windows, skinned Weaver and Keeper | 19.62 ms | 30.09 ms | 37.46 ms | 89.8 MB |
| Chrome, procedural Weaver and Keeper | 62.3 ms | 102.3 ms | 136 ms | 84.2 MB |
| Chrome, skinned Weaver and Keeper | 202.4 ms | 517.3 ms | 863.7 ms | 94.1 MB |

The skinning option remains a review toggle. The measured frame times leave both platform targets open. Chrome took about 26.3 seconds from navigation to readiness in both Stillwater runs. The cause of the long browser frames needs a separate frame breakdown. [Windows procedural](native-procedural.log) · [Windows skinned](native-skinned.log) · [Chrome procedural](chrome-final-procedural/web-benchmark.json) · [Chrome skinned](chrome-final-stillwater/web-benchmark.json)

Blend Swap's human and male collections informed the anatomy review. The three shortlisted CC0 base meshes require sign-in to download. The playable asset extends the tracked Quaternius skin, hair and animation sources. The roles still share facial topology, arm and hand proportions and the basic hair shape. Distinct facial sculpting, tailored clothing and better planted footwork remain open. F1 keeps the procedural rigs available for comparison while the player reviews the candidate and browser skinning cost. [Human collection](https://blendswap.com/3d/human) · [Male collection](https://blendswap.com/3d/male) · [Rigged Man Basemesh](https://blendswap.com/blend/20895) · [Human Male Basemesh](https://blendswap.com/blend/4345) · [Generic Male Basemesh](https://blendswap.com/blend/8395)
