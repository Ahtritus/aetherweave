# Bright Stillwater art review

[Windows](../../../builds/bright-stillwater/Stillwater-Full-Colour-Windows.zip) · [Web](../../../builds/bright-stillwater/Stillwater-Full-Colour-Web.zip) · [Old and new daylight](daylight-comparison.jpg) · [Three atmospheres](atmosphere-comparison.jpg) · [Character comparison](portraits-comparison.jpg)

The normal Stillwater and Weavers' Field entry points start in Full Colour at 100%. **P** still offers the previous Living Ink treatment. In Stillwater, **F2** is blue-green daylight with warm key light and blue-violet shade. **F3** uses amber woodland foliage and cooler shade. **F4** uses teal vegetation, indigo distance and violet-blue light. **F5** toggles haze, and **F1** compares the player rigs.

Changing atmosphere changes material swatches, the key light angle and tint, the ambient fill and distance haze. Full Colour uses a softer contour pass and less hatching on wood, masonry and characters. The shader uses rounded light transitions, leaf transmission, pale ridge planes and moving pond glints. Character geometry work in this pass focused on curving the procedural hair sweeps. The skinned pilot retains its geometry and uses softer silhouette and normal detail at full colour. Its larger silhouette, costume and anatomy are still open for an asset pass.

The scene framing uses the existing mountain meadow, autumn canopy and blue and green cavern references. The brighter meadow and distinct shadow colours also draw on the reference for lush, sun-dappled woods. [Reference board](../../LIVING-INK-REFERENCE-BOARD.md) · [Kena environment imagery](https://emberlab.com/bridge/)

The native art plates use the same 1280 × 720 gameplay camera as the previous skinned review. In the scene crop, mean RGB channel spread rose from 8.9 to 50.3 on a 0–255 scale. Daylight, woodland and twilight have visibly different light and shadow hues at the same 100% slider setting. [Image measurements](image-measurements.json)

All six Godot suites passed, including the new checks that the normal scene launches in Full Colour and Twilight changes material colour independently of saturation. The Windows package reached Stillwater startup. The served Chrome controls route opened the inspector at 100%, selected the 60% comparison, returned to Full Colour and verified capture, casting and authored persistence without console errors. Both archives contain the same resource pack and were checked against the unpacked files. [Source suites](source-tests.txt) · [Windows startup](windows-smoke.log) · [Chrome controls](web-palette/web-check.json) · [Archive hashes](packages.json)

Chrome verified daylight, woodland, twilight, haze and F7. The 1280 × 720 F9 sample recorded 60.6 ms median, 82.7 ms p95 and 98.9 ms p99 across 139 frames, with zero console errors. The browser performance target remains open. [Chrome atmosphere and benchmark](web-atmosphere/web-atmosphere.json) · [Twilight in Web](web-atmosphere/web-twilight.png)
