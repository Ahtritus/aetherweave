# Procedural spell engine

[Magic and grammar](MAGIC.md) · [Lexicon](LEXICON.md) · [Presentation](PRESENTATION.md) · [Build plan](../docs/PLAN.md)

A spell name labels an expression. The engine compiles word definitions into operations and executes them against world properties. Equivalent expressions in equal caster state share geometry, motion, contact rules and resource accounting. The campaign introduces this with Force Push. [Acquisition and early repertoire](MAGIC.md#book-i-acquisition-and-repertoire)

## Inputs and ownership

| Definition | Owns | Example |
| --- | --- | --- |
| Word | Stable ID, family, glyph, pronunciation, translation, description, learning requirements and reference to a capability | Keth identifies Force across teachers, assets, save files and composer tiles. |
| Essence | Property operations it can produce, compatible manifestations, base strength, presentation profile | Fire supplies heat on contact and uses a flame material, ember particles and crackle audio. |
| Form | Local-space geometry, emission sample locations and gameplay contact boundary | Ring describes an annulus with an empty center. Wall supplies a segment with height and thickness. |
| Behaviour | Inputs, outputs, required capabilities, motion channel and update or event semantics | Launch assigns travel velocity. Revolve updates orbital motion. Bind resolves a moving frame. |
| Modifier | Valid scopes, bounded transformation and cost contribution | Greater on Fire changes heat intensity. Greater on Ring changes radius. |
| Designation | Selection mode, reference frame and allowed recipient or filter | Self as anchor can coexist with a hostile recipient filter. |
| Interaction | World property predicate, resulting state change, emitted event and repeat rule | Sufficient heat on dry combustible material changes its burning state. |
| Synthesis | Parent IDs, evidence and experiment condition, unlocked Essence ID | Fire and Earth research yields Voldhar. Acquiring it enables later Magma expressions. |

Resolve stable IDs through the same registry in the compiler, grimoire, field and asset lookup. Keep mechanical values in versioned profiles. The geometry generator can expose a shared boundary to targeting, simulation and rendering. Collision queries use simple shapes or swept paths; decorative particles have no authority over hits.

## Compilation and execution

1. **Parse and normalize.** Translate glyph IDs, typed words or tiles into the same clause tree. Resolve modifier scope, infer defaults, resolve anchors separately from affected targets and retain the source-word position for feedback.
2. **Type-check.** Match actions to capabilities and detect incompatible simultaneous motion. Life + Restore can write vitality. Fire + Restore lacks that operation. Launch + Hold conflicts in a single motion phase. A subsequent phase may hold a projectile after its travel ends.
3. **Check availability.** Distinguish unknown syntax, recognized but unsupported manifestation, unattuned word, insufficient proficiency, invalid target and insufficient reserve. A recognized Time Blade can be visible in a manuscript while unsupported at the workshop. Give a correction or research clue only when one actually exists.
4. **Compile and quote.** Produce a serializable definition with schema/profile versions, scoped magnitudes, form and dimensions, ordered operations, target slots, filter, duration, children, estimated cost and bounds. Associate presentation keys with it. The quote and execution use the same cost function. Store the player's name, original expression and definition version with the recipe.
5. **Instantiate.** On cast, resolve target slots to stable entity IDs or world points, check current eligibility and reserve, then debit once. Store an instance ID, owner, initial transform, remaining time, current anchor and budget. A working may apply an instantaneous field operation without a persistent mesh.
6. **Tick and finish.** Resolve anchor and motion, update occupied geometry, query contacts, apply property operations and publish bounded events in stable order. Run scheduled children from the captured event context. Expiry, interruption and anchor loss release visuals, audio loops and upkeep. Replaying a command with the same ID has one authoritative result in multiplayer.

### Trace the fire ring

| Phrase fragment | Compiled meaning | Visible or mechanical check |
| --- | --- | --- |
| Vael Ghar | Fire with Greater scoped to its intensity | Contact applies stronger heat than ordinary Fire at the same radius. |
| Thren | Orbit, infer Ring, ordinary duration | Emitters travel around the perimeter. The center stays clear. |
| Kaer Sae | The caster's current transform is the anchor | Walk sideways. The ring follows and still expires on schedule. |
| Optional Aev and Vash | Sustain with upkeep and select hostile recipients | Show the extra cost and filter. Check a hostile and friendly entity at the same boundary. |

Caster-relative anchor resolution happens before orbital placement regardless of the spoken order. Save inferred defaults and expose them in the inspector. A wielder can reuse the same form and motion with Water or Ice. The ability to cool, displace, burn or obstruct comes from the registered properties of the chosen essence and its manifestation.

## World property contract

Entities expose only the properties that apply. A loose beam exposes material, mass, transform, velocity and movability. A fixed bridge pier exposes material and integrity. A barrel can also expose moisture, temperature, combustibility and contained volume. Living entities add vitality and resistances. Use property queries for valid targets; use story IDs to identify the beam relevant to Halden's crossing. A quest observes its position after a cast.

| Contact | Required properties | Observable result |
| --- | --- | --- |
| Force on beam | Movable, mass, transform | Displacement depends on impulse and mass. Fixed stone rejects a targeted Push. |
| Spherical light | Source transform, radius, brightness at each recipient | Essence magnitude scales emitted lumens. Form magnitude sets the affected radius. At a fixed distance within the radius, light output determines the recipient's illumination. Elara’s cask uses the measured brightness at its chalk mark. Sufficient light completes the job once, including before the lesson or with a temporary spell. |
| Fire on dry wood | Heat input, combustible, moisture | Crossing the ignition threshold sets burning. An authored fire bolt and the inherited Banked Ember feed the same heat operation. Banked Ember requires residual embers. |
| Water on burning object | Water input, burning, temperature | Cool and extinguish when the threshold is met. A short-lived vapour effect can result. |
| Fire and water on a boiler | Temperature, water volume, vapour pressure and latched vane | Water fills and fire heats the same boiler. Captured vapour moves the vane and records evidence for Steam research. |
| Steam on sooted glass | Soot on an eligible surface | The authored Steam bolt removes soot. The shrine lantern reveals its dedication when clean. |
| Force on shaft | Angular speed, angular position, flow and temporary drive | Water flow and a rotation spell advance the same shaft. The mill job observes its speed. |
| Heat on ice | Thermal state, melt threshold | The ice weakens or melts and its blocking boundary updates. |
| Lightning on wet conductor | Conductivity, moisture and reachable neighbours | A bounded arc reaches eligible neighbours. Cap propagation and count each recipient once per discharge. |

Spatial effects can read transforms and links; Time can adjust selected process clocks. Light changes illumination, Life changes vitality or growth, Mind changes perception. Implement only the property families required by the current milestone. Temporary manifestations, inventory materials and saved world changes have explicit lifetimes. Environmental steam can be observed by a researcher. Attunement to the Steam word still requires the synthesis experiment.

Maeron's practice bench uses the ordinary compiler, cost quote and field cast in an isolated fixture. Reset the clay puck's mass and starting position each trial. The light trial reads two meters at fixed distances of 1 m and 3 m from the source.

## Events, limits and repeatability

Publish an interaction description from the compiled effect: required target slots and their order, footprint or ray, anchor and activation gesture (instant, channel, charge or toggle). All equip surfaces pass the same expression to targeting. Partial placement and selection do not instantiate an effect. Track an active instance separately from the equipped recipe so switching spells can preserve a bound ring and its upkeep. [Casting in play](CASTING.md)

An impact event carries instance ID, owner, source clause, impact point, surface normal, hit entity and simulation tick. Kyrath launches its child at that point using its remaining budget. Torin runs the next clause at completion. A miss can expire without an impact. Process each event once per subscription. Enforce limits before adding child instances, targets or work to the scheduler. Reserve a bounded child budget when quoting a finite tree. A sustained working shows upfront and recurring costs and ends when a tick cannot be funded.

Persist stable references or a versioned expression for later recompilation. Keep old recipe semantics under their profile version until an explicit migration. Fixed input, registry version, simulation step and initial world state must produce repeatable hits, costs and final properties. Rendering quality and camera position can vary independently.

## Procedural artwork and composer

Build visuals from five layers. **Geometry** gives a silhouette and sample path. **Material** supplies the surface. **Particles** express the essence. **Motion** reads the behaviour transform. **Secondary effects** add impact response, light, distortion and sound. Pool transient effects and reduce decorative density at low quality while retaining the gameplay boundary and critical cues.

At contact, authored Push uses the impact position and compiled brush scale to drive a brief ring of refraction over nearby scenery. The same Force event drives the world-space weave. Reduced motion keeps the world-space response visible and skips screen refraction.

| Shared ring geometry | Essence-specific rendering |
| --- | --- |
| Fire | Flame tongues rise off the orbit, sparks cool and the perimeter crackles. |
| Water | A continuous rippling ribbon sheds droplets along the tangent. |
| Ice | Faceted segments catch light, chip and fracture on contact. |
| Lightning | Arcs jump between moving sampling points with controlled flash intensity. |

The Grimoire reads the registry to show word, glyph, icon, translation, research requirements and currently compatible choices. Drive the laboratory preview and live cast from the same compiled definition. Compose recipe icons from a form silhouette, an essence motif and a small behaviour mark. Cache by expression and presentation version. A new supported essence with its operations and visual assets registered should appear in the composer, preview and compatible forms through this route.

## Architecture acceptance

- At M01, Push compiles by stable word ID, checks target capabilities and uses a shared field operation. Renaming the saved spell cannot change its result.
- At M04, two delivery methods change the same property and complete the same forge objective. A normal browser session exposes the updated object state.
- At M05, swap Fire for an attuned Water or Ice in the same Ring and Revolve expression. Keep anchor and geometry, change material, particles, icon and contact effect. Demonstrate it through the Grimoire and in the world.
- At M05, test incompatible words, unfunded casts, launch/hold conflict, scope bounds and one budget-exhausting event chain. Each rejection identifies its cause and preserves valid state.
- At M08, replay the same cast stream with different visual settings and verify matching simulation outcomes on host and clients.
