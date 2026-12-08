# AW00 creative reference register

Reviewed on 8 December 2026 against [Master Bible v2.1, Appendix J](Aetherweave_Master_Bible_v2.1.md#appendix-j--reference-manifest-and-how-to-use-it). The three original MP4s supplied with the request were read from the user's Downloads folder. No `references/` directory was present at either the workspace or Godot project root. The clips are visual reference evidence for future experiments. Gameplay, performance and owner acceptance require evidence from Aetherweave itself.

## Inspection method

FFprobe measured the video stream durations below. FFmpeg contact sheets sampled the span of each clip at two-second intervals. The sequences listed in the table were examined at 4–6 frames per second, with 12 adjacent decoded frames inspected around 27.70s in REF-01, 7.22s in REF-02 and 41.12s in REF-03. Approximate timestamps refer to the supplied recordings and include their social-video edits. Review was visual. Audio, input timing and underlying game logic were unverified.

To reproduce an adjacent-frame sheet, seek to the timestamp, crop to the gameplay area if desired, and tile twelve decoded frames in order. For example, use the following for REF-01 with the original local file available in the current directory.

```powershell
ffmpeg -ss 27.70 -i 1000215510.mp4 -vf "crop=1080:1040:0:593,scale=270:260,tile=6x2:padding=2" -frames:v 1 ref-01-sequence.jpg
```

## Local videos

| ID and supplied file | Observed sequence | Application to Aetherweave |
| --- | --- | --- |
| REF-01 · `1000215510.mp4` · 67.83s | **16.00–19.75s.** A raised arm turns into an outward gesture. A small cyan figure or form appears near the caster, streaks ahead, then dissipates. A separate gold circle expands, with pale arcs and low haze trailing the motion. | **AW03-C.** Give Force Push a clear origin, release direction and follow-through. Let dust or foliage respond locally at impact. Keep enemy silhouettes legible as residual effects clear. |
| REF-01 | **23.00–28.75s.** A small violet sphere stabilizes near the raised implement by 24.25s. The pose and sphere survive an intervening cyan movement effect and debris burst. Near 27.70s, adjacent frames show a short high-contrast accent during the transition from raised implement to forward extension. The sphere then travels downrange before its separate violet impact bloom. | **AW03-C.** Make a Fire projectile legible in hand, in flight and on contact, with release aligned to the gameplay event. Preserve distinct silhouettes for cast and strafe. The example demonstrates visual phases at spectacle scale. Keep early casts small and use local accents that preserve visibility. |
| REF-01 | **37.00–42.75s.** Cyan traces subside as thin violet marks begin appearing vertically. A floor ring builds under the caster, followed by a transparent curved volume. The caster and approaching opponent remain visible inside. | **AW03-C.** Test the existing sustained Ring with a footprint that reads before the stronger manifestation, a stable active perimeter and cheap localized secondary marks. Use its own compiler-authorized radius and duration. |
| REF-02 · `1000215512.mp4` · 33.49s | **7.00–9.83s.** Thin contours describe white planes while the foreground sleeve carries denser cross-hatching. Around 7.22s, adjacent frames show the corridor edge and small impact marks before a brief black-and-white radial accent. Later, the near-hand effect changes through several rough-edged ink shapes. | **AW03-V.** Compare selective contours at depth boundaries, grouped hatching on near surfaces and a limited number of authored hand-drawn accents. Prioritize readable silhouettes and stable hatching while the camera moves. Use reusable shaded geometry and textured effects for the comparison. |
| REF-02 | **22.00–26.75s.** Colored tapered streaks and discrete flecks make direction and residual activity legible on sparse grayscale geometry. A brief white-line accent accompanies a burst, then separate blue and yellow traces move through the frame. | **AW03-V / AW03-C.** Test crisp directional envelopes and spaced residual particles. Compare the same cast paths in Muted Fantasy, Illustrated Fantasy and Living Comic. Use shape and timing alongside color to distinguish effect families. Keep strong monochrome and contrast accents bounded to the profile experiment or future Aether phenomena. |
| REF-03 · `1000215529.mp4` · 47.87s | **19.00–23.75s.** Neutral nodes appear near the raised hand. A cyan path resolves first, then a magenta path extends from its endpoint. The graph clears, followed by a body turn, a curving tether and a jump toward an opening. | **AW03-C.** Prototype optional Quick Weave gesture input only within the existing selection and permission flow. Show node acquisition, order, completion and rejection. Preserve keyboard and mouse access and rely on the compiler for acceptance. |
| REF-03 | **24.50–28.30s and 35.50–42.25s.** The recording explicitly reverses two ability orders in the second example. One demonstration aims at a ledge across a gap, with a visible tether ahead of displacement. The later example aims at an opponent. Adjacent frames around 41.12s show tethered forward motion and body rotation before the sampled burst and repositioning. | **AW03-C.** Specify supported handoffs between expressions, such as a validated target, anchor or direction, and define invalid or interrupted outcomes. For movement checks, keep the direction cue readable through pose changes and pass displacement requests through existing collision, resource, permission and progression rules. The showcased traversal and spatial exchange are outside early-campaign scope. |

Take the silhouette, timing, legibility and ordering principles into original work. Use Aetherweave's own gestures, glyphs, assets and spell vocabulary.

## Village production references

The eight supplied images are visual development references. The character sheets supply silhouettes, expressions and garment construction for original game meshes and Blender rigs. The local originals are stored under `.tools/references/village-production/` by image number and subject.

| Image | Production use |
| --- | --- |
| 1 · Wooded village | Frame the lane under deep teal canopy, with broken stone, irregular timber and plaster, warm window light and a bright patch of sky visible farther along. Keep moss, plants and wood visibly coloured. Compare composition and lighting with the illustration from the follow camera. |
| 2 · Casting illustration | Read the gather hand, extended release hand and braced legs independently. In moving casts, let the legs continue the stride while the torso coils and the release shoulder follows through. Use the two-stage colour hierarchy from the image with original Aethari marks, an identifiable core and a tapered wake. |
| 5 · Childhood Weaver | Model the child's proportions from this sheet. Keep the loose curls, freckles, rolled sleeves, patched trousers, wraps and modest rope-tied equipment visible from front and back. First clips cover idle, walk, sprint, jump and observing the reeds. |
| 3 · Alderwick Weaver | Preserve the features from childhood while lengthening the silhouette. Use the short worn mantle, layered split tunic, satchel, wraps and boots. Keep sockets ready for travel gear and the cast variants earned by this stage. |
| 4 · Academy Weaver | Carry forward the same hairline and face. The structured blue-gray coat, short shoulder mantle and gold edging signal an Academy uniform. Verify coat clearance during dodges, steps and a wide upper-body cast. |
| 6–8 · Supporting cast studies | Working read is aunt, witch and village worker. Use the aunt's apron and shawl, the witch's botanical kit and layered costume, and the worker's rope and practical vest. The worker's story identity remains open. |

## Additional movement reels

### Sister and opening additions

The sister's turnaround sets her childhood proportions, curly side braid and cloth tie, cream sleeves, patched olive-brown overdress, russet sash and practical boots. Use the same rig for the bread errand, escort and in-engine story scenes. Keep the existing child protagonist's face and wardrobe distinct from hers.

The new manuscript references suggest immense figures partly concealed by clouds, gold architecture under layered skies, and a bright fracture through the centre of the Sundering plate. The last two fracture uploads are identical. The paintings guide new composition and atmosphere. Aetherweave's own atlas remains the runtime artwork for this pass.

The latest turnarounds confirm the apron-and-shawl character as the aunt and the herbalist in layered olive and slate as the witch. The bearded older villager in a straw hat is a working reference for the miller. Local copies are `13-aunt.png`, `14-witch.png` and `15-older-villager.png` in the village reference folder.

Reviewed visible playback samples in the in-app browser on 8 December 2026. This chat had no Cloud Chrome browser. The observations below are visual references, with input timing, frame rate and game rules unverified.

| Reel | Visible cue | Aetherweave application |
| --- | --- | --- |
| [Crimson Desert · Avatar Build](https://www.instagram.com/reel/DgBfQzoPHEg/) | The outdoor footage places the character against clear cliff edges and wider elevation changes. A dust burst spreads from a local action in the grass. | Add a slope and a ledge to the test route. Keep landing or dodge dust localized to actual ground contact and keep the traversal direction visible. |
| [Ninja Remix · Clone Jutsu and dash](https://www.instagram.com/reel/DeSh9p0TpbN/) | A forward dash reads from a low, pitched silhouette, with the head forward and limbs trailing. The reel also shows several figures taking separate lanes. | Exaggerate the forward lean and trailing limbs for burst movement. Return to the run through a readable recovery step. Test silhouette separation when several actors cross the same view. |
| [Small Magic · Spell variations](https://www.instagram.com/reel/DgqPi3ISrxT/) | A bright narrow shot and a curved barrage use different timing and trails. Individual origins read as small seals, and shield contacts light up at separate points. | Start with an existing Firebolt and Water Wall in the Playground. Synchronize the formation, moving release and localized contact with their gameplay events. Keep the effect profile and collision aligned with the compiled spell. |

## Attached concept image

The still shows a muted warm-gray landscape and a readable braced silhouette, with cyan energy gathered close to one hand and a directional release framed by fine gold rings at the other. Small airborne fragments and directional fabric help sell force without giving the background the same intensity as the spell. Use it in AW03-V as a color and value reference, and in AW03-C as a single pose reference for readable hand origin and release direction. Motion, exact art treatment and profile approval remain gameplay footage decisions.

## Supplementary reels

The five links below were attempted and were inaccessible through web retrieval. Their contents remain unverified.

- REF-04 [Instagram reel DglvKVERgAI](https://www.instagram.com/reel/DglvKVERgAI/)
- REF-05 [Instagram reel DgLyrJ-OJas](https://www.instagram.com/reel/DgLyrJ-OJas/)
- REF-06 [Instagram reel Dgm7PUmACnp](https://www.instagram.com/patch_gg/reel/Dgm7PUmACnp/)
- REF-07 [Instagram reel DglvG6yS_Q2](https://www.instagram.com/patch_gg/reel/DglvG6yS_Q2/)
- REF-08 [Instagram reel DgnWRP1tLyg](https://www.instagram.com/patch_gg/reel/DgnWRP1tLyg/)
