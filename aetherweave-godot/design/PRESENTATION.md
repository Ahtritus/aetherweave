# Presentation · Screens, world art and feel

[Master Bible v2.1](../docs/Aetherweave_Master_Bible_v2.1.md) · [Active art direction](../docs/ART-DIRECTION.md) · [Magic](MAGIC.md) · [Build order](../docs/PLAN.md)

## Camera and visual direction

A stylized, illustrated dark-fantasy world in 3D. Book I develops an elevated third-person follow view outdoors. Keep the traveller visible below and slightly to the left of the reticle. Retain the existing angled outdoor view as a compatibility option. The map shows explored places and known leads. Approve the traveller, Halden and the first creature at gameplay scale before expanding the character set.

The outdoor camera starts about six metres back along an elevated boom. Each relative mouse movement adjusts orbit heading and bounded pitch. At the upper aim limit, tilt the view above the horizon while keeping the camera boom above the traveller. Ease toward them over about a quarter second with a level horizon. Reduced motion applies the same low sensitivity directly. The reticle continues to aim into the world during a turn. Keep the horizon level, keep the field of view fixed through sprinting and dodging, and let the camera recover smoothly once it clears a wall. Preserve the outdoor heading through rooms and reading. Home returns to the scene's starting heading.

Give the follow view a single centered reticle throughout outdoor gameplay. Place interaction and cast feedback in the HUD, clear of projected world markers. Give dodge a brief split in the view with a wake along the travelled path. Use similar refraction around authored Force contact, tracing the recipient and fading in place. Reduced motion skips both distortions.

Keep exterior walls and roofs opaque. Check the view along narrow lanes, beside eaves and across the door threshold at the player's actual height. Derive doorway guidance from the building footprint. Crossing the threshold opens the fitted overhead room view and makes the pointer available for interaction.

The approved baseline is muted natural colour with vivid magic. The following ink treatment is a historical approach and a candidate source of accents for AW03-V. Magic carries the strongest colour. Build ordinary fire, water, sky, windows and people on black, paper white and a few purposeful grey bands. The Stillwater palette presets vary the colour of those materials while preserving the ink values. Use a heavier contour on the shaded side of a figure, sparse hatching on timber, broken ink wash under eaves, screentone in broad midtones and open paper around focal silhouettes. Anchor marks to the animated surface. Distinguish grass, stone and moving water by stroke direction, density and rhythm. The earlier river Push study supplies composition and motion references.

Free Aether gives active glyphs, enchanted objects and manipulated matter localized colour. Magic can light nearby ordinary surfaces. Its colour recedes with its influence. The earlier ink prototype used a continuing Aether source for persistent colour accents. Match filled cel shapes, dimensional particles and rotating glyphs to the same ink silhouettes. See the [forge prototype](INK-PROTOTYPE.md) for pass ordering and acceptance.

Stillwater uses captured relative mouse look after a scene click, matching the main game. Escape releases the cursor. Subsequent scene clicks cast. Elemental hits receive a brief surface contact mark, outward wave and element-specific sparks or droplets through the shared collision-event renderer.

The manga edition now owns the rendering of the ordinary Book I launch, caravan road and town on `feature/manga-prologue`. The `art=painted` query retains the earlier presentation for comparison. Both editions use the same chapter and saved-state contracts. Resource glyphs, concentric measurement marks and rotating polygon constructions accompany authored casts. Their transforms follow the compiled working's origin and direction, and their lifetime follows its visual event.

The December manga panels and casting animation set the visual target for Stillwater. Frame a close, readable traveller against a pale road leading through dark timber, foliage and layered ridges. Break up broad forms with leaf silhouettes, cloth folds, missing masonry, irregular paving and material-specific pen marks. Use deeper blacks at the edge of the frame and lighter values toward distant landmarks.

Use curved, uneven silhouettes for natural objects and leave structure visible under the ink. Bake fine brush marks and irregular joins into mipmapped surface textures. Reserve heavy blots for local clusters and keep faces readable. Measure the Stillwater display study at 2560 × 1440 against a 10 ms frame budget. Report the rendered buffer size, average FPS and 95th-percentile frame time. Auto resolution can reduce pixel cost during sustained stalls.

Stillwater uses a shared tree prototype for the near mesh, distant ink silhouettes and the sun-direction foliage footprint. Bake the environment reflected by the pond once and animate the ripples at runtime. Judge the traveller in motion from the follow camera and in a front three-quarter portrait. The hand socket, gait and cape response are the integration points for a future skinned character. A candidate is a MakeHuman core base adapted in Blender and exported as a rigged GLB. Check any separately sourced hair or garment against its own license. [Core asset license](https://static.makehumancommunity.org/about/license.html) · [Asset pack licenses](https://static.makehumancommunity.org/assets/assetpacks/faq.html)

Use the near-bank tree and the path verge in Stillwater as the vegetation study. At walking distance, forks and leaf-bearing twigs define the crown and sky holes. Keep blade roots fixed, shift wind phase across the bank, and leave the centre of the worn road open. Review the opening camera and close inspection views separately before repeating an asset across the scene.

Latent Aether uses sparse violet or cool blue traces tied to a source such as a weathered inscription by the water. In Stillwater, active casting builds around the Weaver’s staff crown through a luminous seal and a directional stroke, then resolves into sparks and local refraction. Let those active colours decay back to the scene’s preceding state, including any residual Aether present there. The comparison controls expose both states from the same camera.

Keep miniature silhouettes and brush-shaped texels, with short ramps between texels, soft shadow edges and stronger contact shading. Wind moves near leaves and bends grass from its roots. Derive gusts from position so plant groups move together while individual leaves flutter. Keep local spell waves in the grass. Reduced motion holds decorative wind and water still. Use shared deterministic material textures, instanced foliage and distance-based detail. Thin the marks across every tree in a grove at the middle distance, then drop the individual marks. The browser may lower render resolution and vegetation detail after sustained slow frames, then recover after sustained headroom. Keep pre-rendered illustrations for the opening and story readers. Use procedural meshes nearby and generated sprite sheets for distant residents.

An authored Push opens three strands between caster and target. At contact the strands pull taut, fragments follow the displacement and the Keth glyph briefly stamps the ground. The road traveller recoils and the struck object rocks and settles. Scope the size of the visible crest to the compiled impulse. Keep the leading edge clear at the elevated camera and preserve the target and landing point throughout the cast.

The Age of Embers is inhabited and prosperous. Its darkness comes from the disappearance of familiar sights and sounds. Ordinary mornings use grainy timber, dull iron, linen, wet moss and smoke. The First Tongue introduces engraved contours and a brief pale response to proximity. Keep continuous full-strength magical glow for effects that are actually sustained.

Draw people as solid figures with matte cloth, leather, hair and skin in distinct tonal values. Use normal lighting and ground contact to read depth. Reserve luminous outlines for supernatural effects. Entering a building switches to its own overhead room view with a close framing, visible doorway and furnished perimeter. Crossing back over the threshold restores the exterior framing. Render the map as a drawn landscape with irregular banks, paths and legible landmarks. Smoke marks a burning hearth. Local ambience follows the river, working yards, birds and occasional dogs, with quieter outdoor sound inside rooms.

Generate the traveller, Halden and Sister Ilyen from joined mesh cross-sections and articulated limbs. Drive the gait from travelled distance. Blend starts, stops and facing changes, and keep the support foot on the ground during each step. Use the same material and lighting direction for people and scenery. Evaluate the rig at exploration scale before expanding it to the remaining cast.

Furnish rooms around the work that happens in them. The inn groups its hearth and seating apart from cask storage and cellar access. The mill leaves an aisle between grain sacks and the millstone. The forge has a stone floor, an anvil and iron stock. The shrine's aisle, pews and altar form its own layout. Lay worn paths where people regularly walk, keeping working yards and thresholds clear of tall grass.

The HUD and conversation use dark timber, brass rules and pale ink. The Grimoire opens like a parchment field book with a word reading opposite the draft. The casting overlays share its typography and use the same name and glyph as the ready working in the HUD. A deciphered inscription remains muted. Attuned strokes hold a steady amber light and carry a readable Attuned label. Keep dialogue close to the scene with a portrait, named speaker, and explicit replies. Show bridge work through foot travel, carrying, settling the beam and laying boards.

Keep the exploration HUD to compact vitals, the current objective, one ready working, and occasional world cues. Open the hotbar, mouse modes and navigation tools on demand. A scenery toggle hides the HUD while leaving movement available. A failed cast shows a short message near the field controls with the cause and a practical recovery step. Use illustrated, scrollable readers for longer conversations and discoveries such as Halden’s story and the standing stone. Keep meaningful actions at the foot of the reading and preserve keyboard access and journal entries.

The optional Age of Embers reader fills the screen with illustrated plates over a warm charcoal field. Captions and navigation stay legible over the image. Players can step through the plates with arrow keys, and reduced motion skips the fade. In the wilderness, frame the journal's two marks beside the tablet's targeting glyph. Keep those marks and the next action outside scrollable prose. Stage the first successful Push with the same compiled visual cues as play. Return the camera to the normal follow view and guide the player through composition and the safe cast. The standalone road guide uses the journal recap and the same composer controls. [Campaign opening](../docs/STORY.md#3-campaign-opening)

Keep the field visible for the pebble and loose-beam casts. Once the crew finishes the crossing and the deck holds under Nessa’s weight, Halden acknowledges the traveller's help. The player can mention the tablet and journal or ask where to go. The exchange introduces the east gate, Willow Inn and Elara.

Asking a story topic displays the answer once in the conversation and files it in the journal under its speaker. Use the transient field notice for feedback outside the conversation. When the last available topic is read, leave the response on screen with a Continue action and return to movement on dismissal. Completed conversations leave the interaction prompt until new information is available. Trades, rest, refills and retryable requests remain available. Picking a topic records what the traveller heard. It does not select a story branch.

| Scene | Composition and landmarks | Change the player can perceive |
| --- | --- | --- |
| Village and wilderness | Familiar domestic scale, practical training spaces and a tablet off the wilderness path. | Sparse, source-local traces foreshadow Aether. Draw the eye from the two journal glyphs to the tablet's targeting glyph, then from the formation seal to the moving stone. |
| Age of Embers reader | Illustrated plates for creation, Radiance, Sundering and recovery. | Player-paced captions, optional timed play, skip and replay. The plate and caption scroll independently of navigation. Scrolling pauses timed play. |
| Forest road | Wagon leads the eye to a broken bridge. A distinct pillar stands off the walking line. Crew, beam and opposite bank fit in one exploration shot. | Keep the river audible and show the marks as a visual echo of the tablet. Give the pebble and beam different readable responses. Keep Halden's observations in the journal. |
| Alderwick daylight | Inn sign, forge chimney, millwheel and shrine bell each have a distinct silhouette and approach. Dress places with evidence of work. | Mark the working coals beside Edric when tracking the forge. Give his report priority over checking the fire bed when he is in reach. A repaired wheel visibly drives its shaft. |
| Willow Inn cellar | Leave the stairs, cask and approach visible under dim ambient light. Use a larger cask opposite the stairs and an on-screen cue for the current light working. | Sufficient spell light reveals the chalk and the name Winter Press. The objective points back to the stairs and Elara after the find. |
| Willow Inn and square at night | Bright windows frame a dark street. Give the bell and river a clear sound direction. | Same camera before, during and after the pause. Suspended droplets and still flames convey the event with audio muted. |
| Veilgate | Stonework cuts across later foundations. Repeated glyph bands point to the reference, anchor and damaged command. | Separate the ancient reference and present town by shape, placement and material. Mark the changed inscription after intervention. |

At the Book I east gate, the entry sign names the four town landmarks. Willow Inn and the mill are on the south side of the road. Edric’s forge and the Shrine of the Last Light are on the north side. At the default road zoom, the composition places the wagon beside the traveller, the inscribed face of the standing stone up-road, and the timber and river farther along the same diagonal. The inn has a willow-branch sign, the forge a broad stone chimney, the mill a side-mounted timber wheel, and the shrine a belfry and a lower bronze bell above its door. [Asset provenance](../../aetherweave-3js/village/assets/BOOK-I-ART.md)

## Stillwater palette

| Preset | Ordinary world | Aether |
|---|---|---|
| Pure Ink | Monochrome materials and lighting with the full ink value range | Vivid active manifestations and faint latent traces |
| Living Ink | Painterly material colour and tonal ink shading. 70% for the experiment, with 50% as the normal-region comparison | Intensely coloured active manifestations and faint latent traces |
| Full Colour | Authored natural hues at full strength with the same ink outlines, marks and stylized materials | Vivid active manifestations and faint latent traces |

Use Living Ink as the experimental default. Author colour by material over the existing tonal ramps for each surface. Preserve bold light–dark separation, screentones, cross-hatching, surface marks and the fade of both colour and contrast into distant woodland and ridges. Adjust environmental saturation through those material palettes. The development World Saturation slider runs from neutral at 0% to the authored colours at 100%. Active casts, impacts and sustained spells keep their own saturated colours. Latent Aether keeps its sparse, low-intensity traces. An active Firebolt takes visual priority over the surroundings in every preset.

Use the centralized material and magic swatches and tune their rendering against the matched plates. [Complete Living Ink art direction](../docs/ART-DIRECTION.md)

Let regions set a baseline for saturation, lighting and colour temperature. Narrative events can blend those values over time and introduce anomalous colour distortion. Give future Aetheric Exposure the same presentation controls so colour can drain gradually and return as exposure changes.

For campaign perception, maintain muted starter materials and use faint local changes for Aether traces. Render optional Veiled glimpses through a reflection or a geometry discrepancy, with a legible low-effects treatment. Palette intensity never grants a discovery. Present essential evidence through shape, placement and journal text independently of colour or sound. [Perception design](MAGIC.md#aether-perception)

| Setting | Colour direction |
|---|---|
| Ordinary civilization | Muted natural hues, warmer light and soft atmospheric tones |
| Ancient ruins | Near-monochrome materials with traces of surviving magical colour |
| Aetheric anomalies | Natural hues drain as unnatural colour, impossible shadows and unstable patterns emerge |
| The Unwritten | Object colour, geometry and shadows appear to contradict one another |

A forest losing its colour can signal danger through the environment alone, without a HUD warning or quest notification. The Stillwater experiment tests the visual transition. [Review and capture criteria](../docs/goals/GOAL-01B.md#palette-refinement)

## Screen contracts

| Screen | Information and actions | Observable acceptance |
| --- | --- | --- |
| Exploration HUD | Vitality, aether, eight selectable prepared slots, active spell, ongoing workings and upkeep, one contextual interact prompt, optional tracked lead. Hover shows a short reading and Select pins the full details. | Walk from wagon to pillar using landmarks. The hover reading clears when the pointer leaves while pinned details remain available. An interact prompt clears on leaving reach. |
| Aiming and combat | Reticle, eligible target highlight, projected area outline, distinct blocked and out-of-reach indicators. Ground marker identifies the subject under elevated aim. | Switching between person, beam and ground changes the preview correctly. Failed casts state why. |
| Dialogue | Speaker name and portrait, readable dialogue, keyboard-selectable replies and exit. Name trade goods and prices before payment. | Cancel and resume a conversation. A click that advances a line cannot buy an item underneath. |
| Inscription | Original glyph, Aethari spelling, meaning if deciphered, source and state. Unknown tiles preserve glyph order. | At the bridge, inspect, decipher and attune using pointer or keyboard. Log still identifies the stone after travelling away. |
| Grimoire | Learned recipes, word library and selected expression. Select tiles to build a phrase, select a word to change its scope, undo, preview, name, inscribe, equip. Show translation under the phrase and distinguish automatic defaults. | Save a spell, change Greater from essence to form and read the difference. Editing a prepared recipe keeps its slot. |
| Quick casting and wheel | Select a prepared spell or hold Shift and tap Q to cycle through the radial loadout. Let players point toward a choice while looking stays suspended. Show the current binding and highlight. | Shift release equips. Escape or ending at the center keeps the ready spell. Selection and cancellation preserve aether. |
| Quick Weave and live composition | Search or type a phrase, show the translation and quote, and equip on confirmation. In live weaving show the current word sequence beside the reticle. | Make a temporary variant, cast it and save it from recents. Return focus without spilling inputs into the world. [Casting in play](CASTING.md) |
| Research table | Clue and provenance, two or three parents, field condition, resources, observation, discovered word. | A failed trial explains what was seen. A successful trial unlocks exactly one word and shows where to try it. |
| Journal and map | Active leads, evidence, translations, unresolved questions and recorded outcomes. Map discloses known roads and discovered places. | Two distinct investigation paths lead to Veilgate. Switching tracked leads preserves both. |
| Settings, pause and save | Controls, remapping, audio, captions, interface scaling, reduced motion/flash, chapter replay and save selection. Communicate save failure and allow retry. | Pausing stops solo hazards. Dialogue and menus restore focus. Reduced effects preserve timing cues. |

In the Grimoire, place the word families on the left, the phrase and its translation in the center, and the preview with **initial cost, upkeep, range, duration and affected targets** on the right. At narrow widths, place the preview below the phrase. Advanced logic opens on demand. Focus the first invalid word after a rejected inscription. Keep the player's draft intact. Resting, speaking and casting each have distinct inputs or a clear interaction context.

## Effects and sound

Build manifestations and recipe icons from the traits of the compiled expression. The [procedural rendering contract](SPELL-ENGINE.md) specifies the five visual layers and the material, particle and motion differences between elemental rings.

Pull the projectile's brush trail from its actual flight path and let it fade into the impact. With reduced motion, keep the projectile and its contact cue visible and skip the trailing ribbon.

At the frost trough, the wet film takes on a crystalline edge as it forms. At the stone mould, the mineral charge flows through the glowing channel and sets into dull stone. Use each trial's measured progress to drive the change, and keep the finished repairs visible in the world after reload.

Bring the prologue score in gently and leave more room for location ambience in town. Fade more slowly between safe scenes, then bring combat music in quickly when a threat engages. Lower the score during close readings and menus.

| Working or cue | Shape, motion and sound |
| --- | --- |
| Force Push | Short pressure arc travels toward the beam. Dust at contact and an audible knock confirm motion. |
| Orbit and Bind | Broken flame arcs show a readable direction of travel. Four marks on the rim identify a bound ring. The center stays clear. Releasing a sustained ring ends contact immediately and leaves a quarter-second visual fade in normal motion. |
| Ice, Steam and Magma | Angular translucent slabs, rising wisps and slow bright seams remain distinct in grayscale. Show the material's gameplay boundary even at low effects settings. |
| Hostile windup | A pose change and ground shape precede the hit. Put the warning above clutter and pair it with a short sound. |
| Rethael | Repeat the three bell strikes with identical spacing. Suspend rain and ambient loops together. Resume the same motion. Caption the rhythm and the whispered word. |

## Review at normal play scale

Initial desktop-browser targets are 1280×720 and 1920×1080, keyboard and mouse. At the smaller size verify that dialogue choices, spell costs and the equip action remain reachable at enlarged UI scale. Support tab focus, visible selection, Escape/back and captions on the critical path. Use shape and animation as well as hue. Respect reduced motion for camera pulls, flash and sustained particles.

At each visual milestone record the route, viewport, browser, device or renderer, setting and representative frames or a short capture. Compare road/bridge, town day/night and a busy fight at the same camera distance. Keep paths and doorways readable under cool night fill, with windows and lanterns retaining their warm light. The cellar depends on the traveller's light. Keep repeated façade pieces in per-building batches so visibility checks can cull a single building at a time. Proposed release budget on a named reference device: at 1280×720 low settings, at least 95% of measured frame intervals under 33.4 ms over a repeatable 60-second route after warm-up. Record asset transfer size, peak simultaneous effects and cold-load time under a stated network profile before setting asset budgets. Use instancing, distance-based detail and limited transparent particles when measurements identify the need.
