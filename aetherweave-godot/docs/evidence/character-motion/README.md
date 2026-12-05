# Gameplay checkpoint and character motion

The source workspace has two sibling projects. The active `aetherweave-godot` sources are untracked by the parent Git repository. The prior Git head is `6004e922580caca6fb218a3583f6fcda69e5d00a`. The root Git status showed 178 tracked deletions from the legacy relocation and three untracked directories for the relocated legacy project, Godot and attachments. The Godot source snapshot lives at `.tools/character-motion-source`. The Three.js sibling remained read-only.

| Package | Evidence |
| --- | --- |
| [Windows archive](../../../builds/character-motion/Character-Motion-Windows.zip) | Contains the EXE and the adjacent pack. [Native log](native/windows.log) · [Field benchmark](native/native-benchmark.json) |
| [Web archive](../../../builds/character-motion/Character-Motion-Web.zip) | Serve the extracted directory over HTTP. Verified in Chrome 158. [Web showcase result](chrome/web-showcase.json) |

The Windows and Web checkpoint packs both hash to `50F5132B3E4EF816E8FFC3181DF6520668E341A31F106B9BA2F88040F5E64861`. The gameplay checkpoint precedes the atmosphere study exports.

## Observed motion

The capture drives the ordinary arena and shows the Weaver running, jumping and recovering, then Duskfang approaching and attacking, then the rival mage casting. The production character rigs use fitted geometry attached to articulated joints. The motion pass increases detail in those fitted outlines, keeps the right-hand staff and makes the cloak and lower panels lag acceleration and turns. The result is an improved version of the existing procedural rigs. A future replacement with authored skinned character meshes and animation clips is a separate asset effort. [10.5-second encounter reel](motion.mp4) · [Capture log](motion.log)

The motion references were the loading, extension, flight and absorption phases of human jumping, phase differences and suspension in the canine gallop, and Red Dead Redemption 2's reference-driven approach to quadruped locomotion. Godot's animation blending, retargeting and spring-bone modifiers suit an authored skeletal pipeline. These fitted rigs have no compatible clip library to retarget in this pass. [Jump mechanics](https://pmc.ncbi.nlm.nih.gov/articles/PMC11511341/) · [Canine gallop](https://pubmed.ncbi.nlm.nih.gov/17210958/) · [GDC locomotion reference](https://media.gdcvault.com/GDC%2B2021/making_horses_gdc2021.pdf) · [Godot skeletal retargeting](https://docs.godotengine.org/en/4.6/tutorials/assets_pipeline/retargeting_3d_skeletons.html)

## Verification

- Six source suites passed. They cover the compiler, actors, field and damage rules, the Grimoire, the integrated Stillwater encounter and the palette. The integrated fixture exercised the assisted Firebolt route. [Source test log](source-tests.txt)
- The shipped Windows Weavers' Field benchmark reported 16.625 ms median and 19.371 ms p95 at 1280 × 720 on a GTX 1650, with 330 last-frame draw calls, 35,840 ground-cover instances and 156 canopies. Counts report allocated and density-enabled populations. They are not GPU-visible instance counts. [Native JSON](native/native-benchmark.json)
- Chrome passed pointer capture, jump, Fire Disc selection, dodge input and all six core spell slots. The browser report contains zero console errors. [Web showcase result](chrome/web-showcase.json)
- The preceding field physics packages remain available for direct comparison. Independent player assessment of movement feel and longer browser runs are open. [Earlier field checkpoint](../field-physics/README.md)
