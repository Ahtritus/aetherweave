# Aethari · Magic, grammar and research

[Master Bible v2.1](../docs/Aetherweave_Master_Bible_v2.1.md) · [Word and synthesis tables](LEXICON.md) · [Screen design](PRESENTATION.md)

## What a player learns

Six word families describe a working. Essence supplies the material or concept, Form its geometry, Behaviour its action, Modifier its scale or manner, Designation its target or anchor, and Logic the conditions linking complete effects. The first working introduces three families. The language is semantic and spoken. Modern spell names are personal labels on stored expressions.

The game can teach an inherited recipe as a unit. The same words run at the same cost whether cast by name or composed by a weaver with the same proficiency. Receiving a recipe grants permission to invoke that exact expression. Editing it requires attunement to each word in the resulting draft. Give access to the grimoire, translation, suggested targets and prepared casting without requiring a player to type or memorize Aethari.

## Reading a phrase

The current compiler and knowledge code define executable practice syntax. The wider candidate grammar below describes later authoring possibilities. Torin, Kyrath, filters and sequenced handles remain future design until their implementation gates. Use this structure as a design reference. Square brackets here mean optional. Angle brackets in the composer indicate the player's selected thing. The author places word tiles. Grouping is visible in the editor and stored in the recipe.

~~~text
effect     = Essence [magnitude] [Form] Behaviour {Behaviour} [Designation] [Modifier ...] [filter]
magnitude  = Min | Min Min | Ghar | Ghar Ghar
anchor     = Kaer Designation
filter     = eligible designation such as Vash or Elyn
sequence   = effect Torin effect
reaction   = effect Kyrath {effect}
~~~

Kaer can occupy a behaviour slot and consumes its following designation as the anchor. Without Kaer the designation supplies the subject, destination or center required by the behaviour. A filter after an anchor restricts affected entities. For advanced transfers, show separate **From** and **To** sockets. The reaction braces represent the child clause. The editor handles grouping and can show an equivalent indented inscription.

- **Defaults.** An expression with an explicit Form can infer Elar (Create). Draev infers a compact projectile. Thren with no form distributes the essence along an orbital ring. Torr moves an object away from its caster. Targeted casts can use the aimed eligible subject when the designation is implicit. Show each inferred term in the translation. A missing selected object at cast time yields “Aim at a movable object.”
- **Magnitude.** Ordinary magnitude after an Essence belongs to that Essence. A magnitude grouped with a Form changes size. Group it with Launch for speed or with Sustain for the supported duration envelope. Canonical text uses parentheses for explicit scope, e.g. Vael (Ghar Cyr) Thren Kaer Sae. The captured grouping survives save/load. Min Min, Min, ordinary, Ghar and Ghar Ghar start at ¼, ½, 1, 2 and 4 times the scoped base property for balancing. Mixed polarities or a third repetition give an editable error.
- **Motion.** Roth spins about an object's own axis. Thren orbits a center sampled at cast time. Kaer attaches that center to a moving anchor. Seth holds a position in the world. Aev sustains an existing working by charging upkeep. The initial cost, default duration and upkeep have separate entries in the preview.
- **Contact.** Form determines the contact surface. Essence determines what contact does. A bound fire ring can burn anyone crossing its perimeter under the local combat rules. The center is clear. Its owner moving never sweeps damage through the whole disk. A hostile filter and a moving anchor occupy separate fields.
- **Validation.** Check vocabulary, compatibility, live target, reach, reserve and permissions before charging. A legal cast that misses spends its initial cost. Highlight the exact phrase fragment on failure and offer one actionable correction. A lost anchor or depleted reserve ends a sustained effect. Cap active effects, duration, repeating steps and affected subjects using an explicit profile with tests at its boundary.
- **Advanced logic.** Torin starts the next clause on completion. Kyrath starts its child on the first eligible impact. A miss expires the projectile. Store event target and contact point independently of later aim changes. Unlock If, While, Until, Store, Recall and persistent enchantments in later schools. A published recipe records its version and bounds. Preview maximum cost or initial cost plus upkeep as appropriate.

Maeron's optional Book I bench teaches Min, Ghar, Luma and Orbis. The five reference Push strengths reach 6 m, with respective costs of 2, 3, 5, 9 and 17 aether. The ordinary impulse is 12 N·s. The portable sphere of light lasts eight seconds and starts at 90 lm with a 2.4 m radius. The bench resets its target and reserve for each cast and offers the working to the Grimoire.

Edric demonstrates Fire, Water and Launch and offers Banked Ember as an inherited working. Either heat route needs a combustible target. The forge pays when the coals ignite at 240 °C. Quenching hot kindling releases vapour and leaves Steam attunement for the later research experiment. Elara teaches a sustained Light bound to Self. Ordinary Hearth Light opens for 2.6 aether and maintains illumination for 0.65 aether per second. The player can release it or cast the same bound light again to dismiss it. Anwen's inherited Miller's Turn supplies temporary rotation. Anwen can maintain the motion with water after the shaft catches.

After the forge is lit, Edric teaches Cyr, Thren, Kaer and Sae. `Vael Cyr Thren` forms a six-second ring at the caster’s position on cast. `Kaer Sae` binds the centre to the caster. Add `Aev` to maintain a bound ring and charge upkeep until release or exhaustion. An ordinary ring has a 2.6 m radius and costs 7 aether. Its bound form starts at 8 aether and the ordinary sustained form costs 1.05 aether per second. The same sustained ring can be recast to release it while other workings stay active. Backspace releases all sustained workings.

## Reference expressions

| Inscription | Observable result | Distinguishing check |
| --- | --- | --- |
| Keth Torr Tov | Push the aimed loose object away. | A fixed pillar rejects it. |
| Keth Min Torr Tov | Apply a gentler push. | The pebble moves less at equal range. |
| Keth Ghar Ghar Torr Tov | Fourfold force at the starting balance. | More costly and still subject to material and reserve limits. |
| Luma Ghar Orbis | Twice the light output for eight seconds at the ordinary radius. | The near glass brightens, with the far glass still outside the radius. |
| Luma (Ghar Orbis) | Twice the radius for eight seconds at ordinary light output. | The far glass lights up and the near glass reads the same as ordinary. |
| Luma Orbis Kaer Sae Aev | A light follows the caster while fed. | Releasing it ends upkeep. |
| Vael Draev Tov | Launch a short bolt of fire. | Dry kindling ignites when the bolt heats it across its ignition threshold. |
| Nyr Draev Tov | Launch a short water bolt. | Contact can wet a surface and quench compatible fire. |
| Vael Velis Tov | Restore the heat in dormant embers. | Edric's inherited working checks for residual embers before charging. |
| Keth Roth Tov | Turn an eligible shaft. | The millwheel starts turning where its axle was stationary. |
| Vael Ghar Thren Kaer Sae | A strong revolving fire ring follows the caster. | Expires after its ordinary duration. |
| Vaelun Ghar Cyr Thren Kaer Sae Aev Vash | Hostile-selective sustained shadow flame. | Requires attunement to the compound, sustain and filter. |
| Nyris Vard Seth Locus | Fixed ice wall at an aimed point. | Caster can move away and both sides encounter its surface. |
| Vael Orbis Draev Iren Kyrath {Keth Torr Aren} | A fire projectile releases an area push at impact. | Empty flight cannot trigger the child. |
| Veyra Velis Iren | Restore a creature's vitality. | Same targeting grammar can select a wounded ally in the field. |

Use reusable effect profiles and explicitly authored compatibility. A permitted phrase needs an achievable effect, a translation, costs and feedback. A researched compound acquires its own profile. Simultaneous independent Fire and Earth casts can heat a stone. Producing the portable Magma word requires its synthesis discovery.

## Book I acquisition and repertoire

| Beat | Knowledge and expression |
| --- | --- |
| Home village | The apprenticeship journal records the witch’s incomplete **Keth** (Essence: Force) and **Torr** (Behaviour: Push). His partial reading supports experimenting with the draft. The journal grants no initial casting permission. |
| Wilderness tablet | Discover **Tov** (Designation: Selected object). Comparing tablet and journal grants the three attunements for the demonstration, and a real response confirms the interpretation. Let the player construct and cast `Keth Torr Tov` on a safe movable object. The 5 ae, 6 m bridge profile remains the reference. The first authored lesson uses explicit targeting. Supported implicit designations elsewhere still follow normal grammar. |
| Caravan defence | Halden may teach a usable Firebolt revision with no Word attunement. Force, cover, dodge and crew assistance keep the encounter viable independently of the recipe. |
| Alderwick foundations | Maeron teaches **Vael** (Fire), **Nyr** (Water) and **Draev** (Launch). The guaranteed modest baseline is Force Push, Firebolt (`Vael Draev Tov`) and Waterbolt (`Nyr Draev Tov`), with the latter providing basic water utility. |
| Veilgate | The traveller records an encountered trace and later recognises **Rethael** (Return). Recognition stays in the journal. The construct's authored mechanism supplies the restoration and its constraints. |

The rebase's **Fireball** and defensive or utility **Water Sphere** are proposals for the departure repertoire. The showcase Fireball already uses `Vael Orbis Draev Tov`. Its early acquisition, output and need for Orbis remain open. Waterbolt's projectile behaviour is established. A distinct Water Sphere needs a supported profile, eligible syntax and verified effects before a quest depends on it. The baseline and legal variations stay within actual compiler, reserve and control limits. Existing optional jobs, Water Wall, magnitude and Steam remain available where their lessons or profiles are supported. [Story and quest order](../docs/STORY.md#3-campaign-opening)

## Research and professions

| Stage | Evidence or action | Durable result |
| --- | --- | --- |
| Encounter / discover | Inspect, copy or hear an unknown inscription. | Journal stores the glyph, context and provenance. A supported Word can become Discovered. |
| Recognise | Match a glyph or familiar relationship, including a higher Word encountered in a device. | Record a hypothesis or recognition as story evidence. |
| Decipher | Compare a manuscript, observe a reaction or have a teacher demonstrate meaning. | Confirm the reading and translation. Supported Words can reach Deciphered. |
| Attune | Reproduce an observable response at the site or with a mentor. | The supported Word becomes eligible for authorship. The wilderness lesson compresses this step for its three Words. |
| Research | Identify a hypothesis, bring the known parents and meet an authored experiment condition. | A successful trial records the compound under its own ID. A failed trial gives a specific observation and supports retry. |
| Invent | Assemble, preview, try, modify and inscribe a named expression. | A saved recipe retains its identity through edits and can be equipped. |
| Practise and master | Use the concept in increasingly demanding situations. | Grant defined handling or efficiency benefits and show their effect in preview. |
| Teach or publish | Demonstrate a working, share an inscription or submit a discovery to a library. | Recipient can learn a finished recipe. Credit and attunement are separate records. |

An expression is constructible when its known, attuned Words form a supported, valid plan. Casting additionally checks the target, control and resources. A learned recipe authorizes a specific revision. Saving and preparing it preserve its identity, and mastery tracks practice separately. Keep Rethael evidence outside cast authorization and persist each granting event once. General XP grants no Word permission.

## Aether perception

The boy notices faint Free Aether before learning what it is. The proposed progression starts with **physical sight**, adds **Aether sight** that begins involuntarily and grows more deliberate with practice, and occasionally presents **Veiled perception**, such as an impossible reflection or contradictory geometry. Aether sight gives clues about currents, concentration and spell traces. Veiled perception is a rare authored anomaly. Its relationship to any deeper realm remains open. Neither cue on its own confers attunement, traversal, power or mastery. The palette settings are presentation controls. Use readable geometry, journal observations and accessible alternatives for essential clues. [Presentation](PRESENTATION.md)

**Book I experiments** each have a clue, a repeatable observable success condition, a supply refill and a second place to use the discovery. At Edric's forge, water and fire casts fill and heat the same boiler. Captured vapour raises a vane and exposes the Vanyr inscription. Both parents and Edric's clue are required to record proof, and the player attunes at the vane. A saved Vanyr Draev Tov bolt removes soot from the shrine lantern. Ice (Nyr + Aeris) requires keeping a film of water frozen across a marked gap. Magma (Vael + Dhor) requires keeping a sample fluid long enough to fill a stone mould. Ice, Steam and Magma are the three regional research unlocks. Rare two- and three-parent recipes live in the lexicon, including compounds that use another compound as a parent. Unlocking the parents makes experimentation possible.

Anwen teaches Aeris for the frost trough by the mill. Edric teaches Dhor for the crucible and stone mould. Inspect either station to read its state, prepare a parent working, reset the trial or draw enough charge for another attempt. Either order is valid. The film or melt has to hold for three seconds. The completed inscription and its attunement survive a save. A Nyris bolt plugs the leaking mill tank and a Voldhar bolt casts a new seam in the split socket on the shrine path. Both changes persist.

## First implementation contract

The [procedural spell engine](SPELL-ENGINE.md) defines component ownership, compilation, world properties, event limits, layered assets and the checks for adding a capability.

Use stable word and recipe IDs with separate fields for glyph asset, spoken name, translation, family, valid combinations and availability. Normalizing a phrase produces a versioned expression with explicit scope, inferred form, anchor, recipient, filter and any child effects. Both the UI preview and execution read that representation. Prefer the existing compiler and field effects as adapters behind this contract. The world evaluates outcomes such as beam position, forge heat and wheel motion. Quest triggers can observe the same outcomes after different valid casts.

Initial Push fixture for milestone M01: ordinary Keth Torr Tov costs 5 aether, within 6 m, and shifts a loose bridge beam into reach on unobstructed level ground. Min costs 3 and displaces the same pebble less. Ghar costs 9 and displaces it farther. Exact distances are tuning data. A stationary stone pillar fails validation with zero spend. Test equality between a named Push and its composed equivalent with the same initial state. Keep the regional lexicon independent of supported runtime capabilities. Only grant a word for authorship when at least one of its combinations can be executed.
