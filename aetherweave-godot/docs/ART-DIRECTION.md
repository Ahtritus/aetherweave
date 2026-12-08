# Aetherweave art direction

The [Master Bible v2.1](Aetherweave_Master_Bible_v2.1.md#39-visual-identity--approved-baseline-and-bounded-illustrated-rendering-experiment) sets the baseline for Illustrated Fantasy. The childhood village reference calls for richer natural colour, especially teal canopy shade, moss and warm windows. Keep latent Aether restrained and active magic vivid. Use the current Stillwater and Playground scenes for comparison. [Village, character and movement references](REFERENCES.md#village-production-references)

| AW03-V profile | Scope |
| --- | --- |
| A · Muted Fantasy | Calibrate natural colour and material contrast, with clear magic silhouettes. |
| B · Illustrated Fantasy | Add selective contours, restrained hatching, stylised shadows and authored magical accents on the same assets. |
| C · Living Comic | Test a predominantly grayscale environment with vivid active magic and clear illustrated silhouettes. |

Use matched geometry, rigs, camera, lighting where feasible, spell and movement route, resolution and preset. Review close and gameplay distance, foliage in motion, shadows, reduced effects and overlapping telegraphs. Record matched moving footage and frame pacing on Windows and Web. Owner selection follows footage review. Author youthful silhouettes for childhood around eight, adolescence and later adulthood as their slices become eligible. Keep the adult Weaver and the slate-cloaked Traveller available as development and later production assets. [Preliminary Windows comparison](evidence/aw03-v/README.md) · [Reference register](REFERENCES.md) · [Asset pipeline](ASSET-PIPELINE.md)

## Village and Playground refinement

Both modes start with the Playground's Living Ink profile at 55% world saturation. Keep active spell pigment at full strength. Preserve the village's cottage, canopy and character detail through shading and texture rather than increasing mesh counts across the scene. The shared Blender leaf crowns use rounder contours at their existing near and mid tiers. The Playground uses the same branched silhouettes and the shared rock library.

The village uses pale plaster with broken brush marks, damp staining and exposed masonry, plus varied cottage scales and facing. Neutral daylight and softer lamps preserve shadow depth without bleaching the walls. Cluster grass and meadow flowers at the verges and the edges of the fight lane. Use patches of exposed soil and cooler distance haze to separate the planes. The sun halo is painted into the sky shader so its colour and brightness stay independent of ground lighting. Treat the moon and stars as separate night-sky studies when that scene exists.

## Historical art and palette reviews

The following dated study notes preserve known controls, settings, asset names and comparison evidence. Their proposed literal relationship between ordinary colour and Aether is superseded. Keep drain as a local presentation capability for unusual phenomena, subject to its own review.

## Full Colour art review

### Regional colour

Let outdoor materials, distance haze and directional light establish a region. Use a green canopy with yellow-green openings in forest, blue and teal depth with pale reflections around water, warm ash and ember tones for volcanic land, and indigo and violet layers around gravity. Keep path and character values legible under each grade. The Eldritch preview fades scene pigment and active Aether toward grayscale over time. In Stillwater, **B** or **F10** cycles the four authored grades, the drain and the original look. The same world geometry makes differences in colour and depth visible. [Regional review](evidence/traveller-colour/README.md)

### The Traveller

The campaign begins with a rural boy of fourteen to fifteen. Give him a youthful face and jaw, a slighter build and natural adolescent proportions. His posture and movement convey limited experience and growing confidence. Worn boots, layered rural clothes, a simple travel cloak, a small satchel and his parents' journal explain what he took from home. Keep shoulders, hands and stride consistent with a boy who has done village work and some training. His starting silhouette should read from the existing elevated follow camera.

| Story stage | Visual progression |
|---|---|
| Village, wilderness and Alderwick | Practical cloth, an identifiable satchel and journal, restrained gear. The first Force Push uses the gameplay rig and effect language at modest scale. |
| Mereth and early Academy | The same recognisable face and silhouette with better-fitted travel clothing or student equipment as acquired. Posture and handling grow more assured. |
| Later Academy and adulthood | Gradual changes in stature, face and build, with equipment and wear reflecting training, choices and reputation. |

The skinned Weaver, procedural variant and existing traveller turnaround remain production references. The older-looking model's charcoal hair, cloak shape, equipment attachment and essence-responsive eye material can inform later appearances or be adapted when scheduled. Reuse compatible skeletons, animations, cloth and attachment points. Start with one teenage concept and review gameplay-scale movement, contact, framing and casting before choosing how many age meshes or animation variants are needed. Current foundation reviews use their existing models and checkpoints. [Playable model and reference notes](evidence/traveller-colour/README.md)

The current review opens at 100%. The mountain meadow reference guides blue-green daylight and pale ridges. The autumn forest guides warm canopy light against coloured shade. The cavern sheets guide teal and indigo depth and light framed by dark silhouettes. Keep the colour differences in the scenery, light and materials so they read in motion. Full Colour softens surface hatching and uses a lighter outline treatment. The older 60% Living Ink palette is available through P for comparison. [Reference board](LIVING-INK-REFERENCE-BOARD.md) · [Matched review plates](evidence/bright-stillwater/README.md)

## Aether is Colour

Stillwater is an ink illustration in 3D. Bound Aether leaves stone and timber close to charcoal. Circulating Aether gives leaves, grass and skin restrained pigments. Free Aether shows through violet traces on the pond. Channelled Aether brightens the Weaver's staff crown during casting, and active spells carry the most vivid colour. This is visual direction for the established lore.

The supplied woodland reel guides density, wind, terrain composition and distance. Team Cherry's areas guide distinct colour fields and coloured shade. Vector illustration guides silhouette economy and the separation of large values. [Hollow Knight reference](https://www.hollowknight.com/) · [Silksong reference](https://hollowknightsilksong.com/)

Living Ink is the 60% comparison preset in the current build. Atmospheric Colour strengthens distance and natural pigments. Full Colour uses the brighter scene swatches and shading described above. Pure Ink keeps the ordinary scene monochrome, with active spells in colour. A region depleted of Aether can drain all channels, including spell colour. The inspector keeps the world saturation slider and offers independent pigment controls for inert matter, architecture, terrain, vegetation, characters, latent Aether, enchanted equipment and active magic. [Earlier matched renders](evidence/aether-is-colour/README.md)

The Living Ink swatches start with charcoal `#454B4D`, stone `#77766D`, earth `#A39B88`, trail `#C1B7A1`, parchment `#E1DDCF`, forest `#465D52`, grass `#657B68` and leaf highlight `#B0B9A3`. Water runs from `#344B58` through `#56717E` and `#718C96`. Sky and haze use `#B8C7CB` and `#DCE2E1`. The channel strengths are tuned controls layered over these swatches.

## Living Painted World reference palette

Stillwater uses continuous green meadow, dark teal tree interiors, waxy highlights, warm dirt and cool blue distance. Wind runs through the blades, branch tips and leaf edges. Keep ink and screentone visible on the traveller, keeper, masonry and interactive objects. Soft haze separates the wooded slopes from the trail and preserves a clear route to the arch. [Living Painted World comparisons](evidence/living-painted-world/README.md)

The previous build compared 50% and 70%. The richer table below is retained as a reference for Full Colour. [Previous matched captures](evidence/living-manga/art-refinement/README.md)

## Stillwater materials

| Role | sRGB | Role | sRGB |
|---|---|---|---|
| Grass | `#72B94F` | Sunlit grass | `#A7D16C` |
| Grass shadows | `#285B40` | Meadow | `#468B45` |
| Canopy shadows | `#173D35` | Canopy | `#28634A` |
| Leaves | `#408E50` | Sunlit leaves | `#79B963` |
| Leaf highlights | `#A8D68A` | Bark | `#594637` |
| Soil | `#897358` | Dirt path | `#CEB68A` |
| Moss | `#54824B` | Stone | `#777974` |
| Cobblestone | `#A39B88` | River | `#2C7487` |
| Deep water | `#194656` | Water surface | `#51A4B3` |
| Water ripples | `#8CCDD1` | Water highlights | `#D5EEE6` |
| Sky | `#8FC4DB` | Clouds | `#E8E6DC` |
| Distant mountains | `#6F8EAA` | Atmospheric haze | `#C4DFE8` |
| Sunlight | `#FFF1D0` | Cool shadows | `#344E60` |
| Cottage plaster | `#E3D6BD` | Timber | `#69503A` |
| Roof | `#785047` | Character cloak | `#34465C` |
| Character tunic | `#657B91` | Leather | `#634A36` |
| Ink outlines | `#17191B` | Skin, retained from the portrait study | `#C59272` |

Near grass catches a lighter green above its dark roots. Canopies combine lighter foliage with dense green shade and distinct bark. Dry earth takes warm light, with pockets of moss. The path uses pale cobblestone against that ground. Water grades from deep slate through teal to pale broken highlights, while the sky uses soft clouds over a blue field. Keep the distance cooler and quieter than the foreground.

## Magic

| Essence | sRGB | Essence | sRGB |
|---|---|---|---|
| Fire | `#FF6518` | Water | `#16C8FF` |
| Air | `#A5E8DC` | Earth | `#C88B38` |
| Metal | `#A8C3DA` | Lightning | `#FFE32B` |
| Ice | `#83DEFF` | Light | `#FFE9A0` |
| Shadow | `#6235A2` | Wood | `#85B83D` |
| Life | `#45F58A` | Force | `#6FA8FF` |
| Gravity | `#A65CFF` | Space | `#526BFF` |
| Time | `#E8BD68` | Mechanical | `#E69A45` |
| Movement | `#28D8DB` | Mind | `#F274CA` |
| Free Aether | `#A5A1FF` | | |

Active magic should be vivid, luminous and easy to separate from the world in every preset. Firebolt carries the strongest accent in the Stillwater study. Geometry, timing and silhouettes carry gameplay information alongside colour. Latent Free Aether shows up as restrained traces at local sources. The full magic palette reserves visual identities for future Essences. Stillwater uses the current Fire, Water and Force spell rules.

## Characters and manifestation

The Weavers' Field tests elemental silhouettes in combat. Give liquid thin curling edges and moving foam ridges, fire a hot core and a fragmented wake, and ice large facets with an icy wake. Let formation carry the repeating geometry. Make force visible as expanding pressure fronts. The dodge distorts the edge of the frame and keeps the reticle and central silhouette readable. [Showcase plates and fight](evidence/spell-showcase/README.md)

The Weaver is a field practitioner with a split-crown staff, a bound journal, leather fastenings and a weathered short cloak. A staff gesture gathers the formation around the crown, then the compiled working leaves on the reticle’s aim line. The keeper’s plain pole, apron, tools and older face mark a different life in the same landscape. Use face shape, posture and dress to distinguish characters at ordinary play distance.

Duskfang is the Stillwater Hollowfang. Give it the tight waist, deep ribs, weight-bearing forelegs and raised hocks of a wolf. Fur follows the cheek, shoulders, back and tail. Load the shoulders before a lunge and give the close snap a distinct jaw-led tell. Hold a recognizable recovery pose after a miss or interruption.

Draw precise seals at formation using Essence-specific symmetry, nested curls and Aethari strokes. During manifestation, let projectiles read through their energy silhouettes and let rings read through their circulating elemental mantle. Small runes near a ring's perimeter support the active effect and fade alongside the remaining energy and particles at release. The visual onset and release use their own envelopes. The field simulation still supplies the compiled plan and governs collision and duration. [Magic phase comparison](evidence/living-painted-world/magic-comparison.jpg)

## Regions, weather and eldritch colour

Ordinary regions use muted, painterly colour and warm or cool light suited to the place and time. Ruins can approach monochrome while holding traces of surviving magic. An anomaly can drain local material colour, cool the light and let occasional incompatible hues emerge. A player walking into a quiet part of the forest can see the disturbance in the environment before a scripted warning would appear. The Unwritten can extend that principle to contradictory surfaces and shadows.

The resolver accepts regional swatch replacements and a regional profile for saturation, lighting, temperature and distortion. Daylight and weather supply partial profiles, followed by narrative overrides and weighted Aetheric Exposure. Profiles can blend over time. A world-space radius can drain nearby terrain, water and actors. Campaign regions, weather and exposure can call these controls when their systems arrive. The inspector’s drain preview is a reversible test of the presentation layer.

## Godot colour handling

`data/living_ink.gd` is the source of truth for the sRGB swatches. Shader uniforms that carry authored colours use `source_color`. Godot Compatibility writes spatial shader output in sRGB. The ink shader paints chroma around the existing value ramps, with stronger pigment in selected materials and softer washes in the distance. Godot handles sRGB colours on light and material properties. Evaluate the rendered result because lighting, fog and contour ink all affect the final pixels. Active spell geometry and particles use the magic palette independently of the world’s saturation. [Godot shader colour inputs](https://docs.godotengine.org/en/4.6/tutorials/shaders/shader_reference/shading_language.html#using-source-color) · [Compatibility spatial output](https://docs.godotengine.org/en/4.6/tutorials/shaders/shader_reference/spatial_shader.html)
