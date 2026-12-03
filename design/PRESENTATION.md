# Presentation · Screens, world art and feel

[Game bible](../GAME-BIBLE.md) · [Magic](MAGIC.md) · [Build order](../PLAN.md)

## Camera and visual direction

A stylized, illustrated dark-fantasy world in 3D, viewed from an elevated three-quarter camera. Keep figures and effects legible at the default exploration zoom. A slight zoom toward an inscription or speaker can draw attention, then return control facing the previous direction. Both exterior views lower the camera and align it with a narrow passage between façades. Keep the mouse heading and movement controls intact and return to the chosen framing on exit. Generated windows facing these passages use shallow sills. The map is a separate navigation screen showing explored places and known leads. Preserve existing useful camera settings during the transition. Develop the campaign with existing figures as stand-ins and approve the player, Halden and the first creature together at gameplay scale before expanding the character set.

Book I uses an elevated third-person follow camera on the road and outside in town. Mouse motion turns the camera and traveller together in Look. The player walks forward, backpedals and sidesteps without turning away from that heading. Q cycles Look, Cast and Select. A primary click handles casting and selection.

Build camera clearance from the generated scenery and keep exterior walls and roofs opaque. Test the traveller’s head, torso and feet. In tight streets, shorten the follow distance or move to the side while keeping the horizon upright and allowing a wider field of view at short range. Derive doorway guidance from the building footprint. Crossing the threshold opens the fitted overhead room view.

The approved colour and brush reference is the [Alderwick river Push study](../studies/river-push/alderwick-push.gif). Use clustered olive and ochre crowns, warm timber and plaster, a quiet teal river and distinct silhouettes at the exploration camera. Assign surface profiles by material. Broad broken marks describe foliage, fine directional marks describe architecture, and chipped low-chroma marks describe old stone. Anchor the strokes to surfaces during camera movement. Water follows the channel, with broken bank reflections and pale moving glints. Let mud and reeds overlap the waterline. Preserve room visibility and the day/night cycle.

Keep miniature silhouettes and brush-shaped texels, with short ramps between texels, soft shadow edges and stronger contact shading. Wind moves near leaves and bends grass from its roots. Derive gusts from position so plant groups move together while individual leaves flutter. Keep local spell waves in the grass. Reduced motion holds decorative wind and water still. Use shared deterministic material textures, instanced foliage and distance-based detail. Thin the marks across every tree in a grove at the middle distance, then drop the individual marks. The browser may lower render resolution and vegetation detail after sustained slow frames, then recover after sustained headroom. Keep pre-rendered illustrations for the opening and story readers. Use procedural meshes nearby and generated sprite sheets for distant residents.

An authored Push opens three strands between caster and target. At contact the strands pull taut, fragments follow the displacement and the Keth glyph briefly stamps the ground. The road traveller recoils and the struck object rocks and settles. Scope the size of the visible crest to the compiled impulse. Keep the leading edge clear at the elevated camera and preserve the target and landing point throughout the cast.

The Age of Embers is inhabited and prosperous. Its darkness comes from the disappearance of familiar sights and sounds. Ordinary mornings use warm timber, dull iron, linen, wet moss and smoke. The First Tongue introduces engraved contours and a brief pale response to proximity. Keep continuous full-strength magical glow for effects that are actually sustained.

Draw people as solid figures with matte cloth, leather, hair and skin in local colors. Use normal lighting and ground contact to read depth. Reserve luminous outlines for supernatural effects. Entering a building switches to its own overhead room view with a close framing, visible doorway and furnished perimeter. Crossing back over the threshold restores the exterior framing. Render the map as a drawn landscape with irregular banks, paths and legible landmarks. Smoke marks a burning hearth. Local ambience follows the river, working yards, birds and occasional dogs, with quieter outdoor sound inside rooms.

Generate the traveller, Halden and Sister Ilyen from joined mesh cross-sections and articulated limbs. Drive the gait from travelled distance. Blend starts, stops and facing changes, and keep the support foot on the ground during each step. Use the same material and lighting direction for people and scenery. Evaluate the rig at exploration scale before expanding it to the remaining cast.

Furnish rooms around the work that happens in them. The inn groups its hearth and seating apart from cask storage and cellar access. The mill leaves an aisle between grain sacks and the millstone. The forge has a stone floor, an anvil and iron stock. The shrine's aisle, pews and altar form its own layout. Lay worn paths where people regularly walk, keeping working yards and thresholds clear of tall grass.

The HUD and conversation use dark timber, brass rules and pale ink. The Grimoire opens like a parchment field book with a word reading opposite the draft. The casting overlays share its typography and use the same name and glyph as the ready working in the HUD. A deciphered inscription remains muted. Attuned strokes hold a steady amber light and carry a readable Attuned label. Keep dialogue close to the scene with a portrait, named speaker, and explicit replies. Show bridge work through foot travel, carrying, settling the beam and laying boards.

Keep the exploration HUD to compact vitals, the current objective, one ready working, and occasional world cues. Open the hotbar, mouse modes and navigation tools on demand. A scenery toggle hides the HUD while leaving movement available. A failed cast shows a short message near the field controls with the cause and a practical recovery step. Use illustrated, scrollable readers for longer conversations and discoveries such as Halden’s story and the standing stone. Keep meaningful actions at the foot of the reading and preserve keyboard access and journal entries.

The public prologue fills the screen with its illustrated plates over a warm charcoal field. Captions and navigation stay legible over the image. Players can step through the plates with the arrow keys, and reduced motion skips the fade. At the standing stone, keep all three glyphs and the next action outside the scrollable prose. First-spell composition highlights one word at a time, with an explicit typed phrase as an alternate input. Creating the spell readies it and switches the road pointer to Cast mode for the pebble exercise.

Keep the field visible for the pebble and loose-beam casts. Once the crew finishes the crossing and the deck holds under Nessa’s weight, Halden recognizes the traveller as a weaver. The player can tell him what they found at the stone or ask where to go. The exchange introduces the east gate, Willow Inn and Elara.

Asking a story topic displays the answer once in the conversation and files it in the journal under its speaker. Use the transient field notice for feedback outside the conversation. When the last available topic is read, leave the response on screen with a Continue action and return to movement on dismissal. Completed conversations leave the interaction prompt until new information is available. Trades, rest, refills and retryable requests remain available. Picking a topic records what the traveller heard. It does not select a story branch.

| Scene | Composition and landmarks | Change the player can perceive |
| --- | --- | --- |
| Prologue | Illustrated plates for creation, Radiance, Sundering and recovery. Work toward the road's morning light. | Player-paced captions, optional timed play, skip and replay. The plate and caption scroll independently of the navigation. Scrolling pauses timed play. Wind and a low resonance carry across the cut. |
| Forest road | Wagon leads the eye to a broken bridge. A distinct pillar stands off the walking line. Crew, beam and opposite bank fit in one exploration shot. | Birdsong recedes near the inscription and the river remains audible. Catch light on three carved glyphs in their reading order. Let the first Push lead directly to the beam. Show Halden’s reaction after the repair and retain the exchange in the journal. |
| Alderwick daylight | Inn sign, forge chimney, millwheel and shrine bell each have a distinct silhouette and approach. Dress places with evidence of work. | Mark the working coals beside Edric when tracking the forge. Give his report priority over checking the fire bed when he is in reach. A repaired wheel visibly drives its shaft. |
| Willow Inn cellar | Leave the stairs, cask and approach visible under dim ambient light. Use a larger cask opposite the stairs and an on-screen cue for the current light working. | Sufficient spell light reveals the chalk and the name Winter Press. The objective points back to the stairs and Elara after the find. |
| Willow Inn and square at night | Warm windows frame a dark street. Give the bell and river a clear sound direction. | Same camera before, during and after the pause. Suspended droplets and still flames convey the event with audio muted. |
| Veilgate | Stonework cuts across later foundations. Repeated glyph bands point to the reference, anchor and damaged command. | Separate the ancient reference and present town by shape, placement and material. Mark the changed inscription after intervention. |

At the Book I east gate, the entry sign names the four town landmarks. Willow Inn and the mill are on the south side of the road. Edric’s forge and the Shrine of the Last Light are on the north side. At the default road zoom, the composition places the wagon beside the traveller, the inscribed face of the standing stone up-road, and the timber and river farther along the same diagonal. The inn has a willow-branch sign, the forge a broad stone chimney, the mill a side-mounted timber wheel, and the shrine a belfry and a lower bronze bell above its door. [Asset provenance](../village/assets/BOOK-I-ART.md)

## Screen contracts

| Screen | Information and actions | Observable acceptance |
| --- | --- | --- |
| Exploration HUD | Vitality, aether, eight selectable prepared slots, active spell, ongoing workings and upkeep, one contextual interact prompt, optional tracked lead. Hover shows a short reading and Select pins the full details. | Walk from wagon to pillar using landmarks. The hover reading clears when the pointer leaves while pinned details remain available. An interact prompt clears on leaving reach. |
| Aiming and combat | Reticle, eligible target highlight, projected area outline, distinct blocked and out-of-reach indicators. Ground marker identifies the subject under elevated aim. | Switching between person, beam and ground changes the preview correctly. Failed casts state why. |
| Dialogue | Speaker name and portrait, readable dialogue, keyboard-selectable replies and exit. Name trade goods and prices before payment. | Cancel and resume a conversation. A click that advances a line cannot buy an item underneath. |
| Inscription | Original glyph, Aethari spelling, meaning if deciphered, source and state. Unknown tiles preserve glyph order. | At the bridge, inspect, decipher and attune using pointer or keyboard. Log still identifies the stone after travelling away. |
| Grimoire | Learned recipes, word library and selected expression. Select tiles to build a phrase, select a word to change its scope, undo, preview, name, inscribe, equip. Show translation under the phrase and distinguish automatic defaults. | Save a spell, change Greater from essence to form and read the difference. Editing a prepared recipe keeps its slot. |
| Quick casting and wheel | Select a prepared spell or hold the radial selector to equip from a wider loadout. Show actual bindings and active selection. | Selection and cancellation preserve aether. Aim and click to cast. |
| Quick Weave and live composition | Search or type a phrase, show the translation and quote, and equip on confirmation. In live weaving show the current word sequence beside the reticle. | Make a temporary variant, cast it and save it from recents. Return focus without spilling inputs into the world. [Casting in play](CASTING.md) |
| Research table | Clue and provenance, two or three parents, field condition, resources, observation, discovered word. | A failed trial explains what was seen. A successful trial unlocks exactly one word and shows where to try it. |
| Journal and map | Active leads, evidence, translations, unresolved questions and recorded outcomes. Map discloses known roads and discovered places. | Two distinct investigation paths lead to Veilgate. Switching tracked leads preserves both. |
| Settings, pause and save | Controls, remapping, audio, captions, interface scaling, reduced motion/flash, chapter replay and save selection. Communicate save failure and allow retry. | Pausing stops solo hazards. Dialogue and menus restore focus. Reduced effects preserve timing cues. |

In the Grimoire, place the word families on the left, the phrase and its translation in the center, and the preview with **initial cost, upkeep, range, duration and affected targets** on the right. At narrow widths, place the preview below the phrase. Advanced logic opens on demand. Focus the first invalid word after a rejected inscription. Keep the player's draft intact. Resting, speaking and casting each have distinct inputs or a clear interaction context.

## Effects and sound

Build manifestations and recipe icons from the traits of the compiled expression. The [procedural rendering contract](SPELL-ENGINE.md) specifies the five visual layers and the material, particle and motion differences between elemental rings.

Bring the prologue score in gently and leave more room for location ambience in town. Fade more slowly between safe scenes, then bring combat music in quickly when a threat engages. Lower the score during close readings and menus.

| Working or cue | Shape, motion and sound |
| --- | --- |
| Force Push | Short pressure arc travels toward the beam. Dust at contact and an audible knock confirm motion. |
| Orbit and Bind | Broken flame arcs show a readable direction of travel. A fine anchor glyph appears when the caster moves. The ground inside the ring stays visible. |
| Ice, Steam and Magma | Angular translucent slabs, rising wisps and slow bright seams remain distinct in grayscale. Show the material's gameplay boundary even at low effects settings. |
| Hostile windup | A pose change and ground shape precede the hit. Put the warning above clutter and pair it with a short sound. |
| Rethael | Repeat the three bell strikes with identical spacing. Suspend rain and ambient loops together. Resume the same motion. Caption the rhythm and the whispered word. |

## Review at normal play scale

Initial desktop-browser targets are 1280×720 and 1920×1080, keyboard and mouse. At the smaller size verify that dialogue choices, spell costs and the equip action remain reachable at enlarged UI scale. Support tab focus, visible selection, Escape/back and captions on the critical path. Use shape and animation as well as hue. Respect reduced motion for camera pulls, flash and sustained particles.

At each visual milestone record the route, viewport, browser, device or renderer, setting and representative frames or a short capture. Compare road/bridge, town day/night and a busy fight at the same camera distance. Proposed release budget on a named reference device: at 1280×720 low settings, at least 95% of measured frame intervals under 33.4 ms over a repeatable 60-second route after warm-up. Record asset transfer size, peak simultaneous effects and cold-load time under a stated network profile before setting asset budgets. Use instancing, distance-based detail and limited transparent particles when measurements identify the need.
