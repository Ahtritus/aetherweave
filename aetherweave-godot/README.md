# Aetherweave

**Book I · The Whisper Beneath**

*The gods have fallen silent. Their words remain.*

Aetherweave is a third-person, classless fantasy action RPG about discovering the language of reality, composing your own magic and applying it to combat, exploration and everyday life. Its world is drawn in ink and screentones. Material colours vary by visual preset, and active Free Aether carries the strongest colour.

## Play the latest checkpoints

**Traveller and regional colour.** Press **F1** to compare the new skinned protagonist. Press **B** or **F10** in Stillwater to cycle Forest, Water, Volcanic, Gravity, Eldritch drain and the original scene. [Windows](builds/traveller-colour/Stillwater-Traveller-Windows.zip) · [Web](builds/traveller-colour/Stillwater-Traveller-Web.zip) · [Visual review and verification](docs/evidence/traveller-colour/README.md)

**Humanoid roles review.** The newest build includes the detailed woodland and extends the Blender rig to the Weaver, Keeper and rival. Press **F1** to compare the character models. Press **F6**, then **F1**, for the rival in Weavers' Field. [Windows](builds/humanoid-roles/Stillwater-Humanoid-Review-Windows.zip) · [Web](builds/humanoid-roles/Stillwater-Humanoid-Review-Web.zip) · [Matched character views](docs/evidence/humanoid-roles/README.md)

**Stillwater woodland review.** Full Colour includes 24 detailed deciduous trees with overlapping leaves, deeper branch silhouettes, two families of scanned boulders and new foothill faces. **F7** compares the scenery against the earlier Full Colour build. **F3** shows the same canopy in autumn light. [Windows](builds/woodland-detail/Stillwater-Woodland-Detail-Windows.zip) · [Web](builds/woodland-detail/Stillwater-Woodland-Detail-Web.zip) · [Matched views](docs/evidence/woodland-detail/README.md)

**Bright Stillwater art review.** The normal launch opens in Full Colour at 100%. **F2** selects blue-green daylight, **F3** amber woodland, and **F4** indigo twilight. Press **P** to compare Living Ink. **F1** compares character rigs. [Windows](builds/bright-stillwater/Stillwater-Full-Colour-Windows.zip) · [Web](builds/bright-stillwater/Stillwater-Full-Colour-Web.zip) · [Matched views and verification](docs/evidence/bright-stillwater/README.md)

**Playable skinned Weaver.** Press **F1** in Stillwater or Weavers' Field to compare the Blender rig and the procedural Weaver. The selected rig uses the same movement and field systems. [Windows](builds/skinned-weaver-playable/Stillwater-Skinned-Weaver-Windows.zip) · [Web](builds/skinned-weaver-playable/Stillwater-Skinned-Weaver-Web.zip) · [Review](docs/evidence/skinned-weaver-playable/README.md)

**Living Ink environment.** Stillwater opens at 60% with layered Blender oak crowns, a sloped pond bank, shallow water, native cast shadows and shared grass, pines, reeds and river stones. **F2–F5** control atmosphere, **F7** compares the two oak treatments, **P** opens the palette and **F6** switches scenes. [Windows](builds/living-ink-environment/Stillwater-Living-Ink-Environment-Windows.zip) · [Web](builds/living-ink-environment/Stillwater-Living-Ink-Environment-Web.zip) · [Comparisons and verification](docs/evidence/living-ink-environment/README.md) · [Asset library](assets/library/README.md)

**Character motion.** Play Stillwater or press **F6** to try the revised Weaver jump and cloak, Duskfang gallop and lunge, and rival mage footwork. [Windows](builds/character-motion/Character-Motion-Windows.zip) · [Web](builds/character-motion/Character-Motion-Web.zip) · [Recording and verification](docs/evidence/character-motion/README.md)

**Living Ink bank study.** Try the scenic ridges, pond mist and revised foreground vegetation in the playable clearing. **F2** selects daylight, **F3** woodland mist, **F4** twilight, **F5** toggles haze and **F7** compares the two vegetation treatments. [Windows](builds/living-ink-bank/Living-Ink-Bank-Windows.zip) · [Web](builds/living-ink-bank/Living-Ink-Bank-Web.zip) · [Bank comparisons](docs/evidence/living-ink-bank/README.md) · [Earlier atmosphere comparisons](docs/evidence/living-ink-atmosphere/README.md)

## Play the Weavers' Field

The field physics build adds **Space** to jump and **7** for Fire Disc. Fire leaves scorch, water soaks and quenches, and Force can stagger enemies or tip loose objects. The Weaver carries the staff in the right hand. [Damage values, physics and checks](docs/evidence/field-physics/README.md)

Press **F6** from Stillwater to enter the open-field showcase, and **F6** again to return. The Windows executable accepts `-- --showcase`. The served Web export accepts `?showcase` on its URL.

[Windows archive](builds/spell-showcase/Weavers-Field-Windows.zip) · [Web archive](builds/spell-showcase/Weavers-Field-Web.zip)

Slots **1–6** prepare Fireball, Water Slash, Fire Circle, Water Wall, Force Push and Ice Spear. Water Wall stops projectiles. Force Push interrupts a creature during its wind-up when the reticle is on it. Two Hollowfangs close in first, then a rival Weaver enters. **C** dodges and bends the edges of the view. Reduced motion suppresses that visual effect. The showcase Grimoire has its own save. [Spell and combat evidence](docs/evidence/spell-showcase/README.md)

## Play Stillwater · Aether is Colour

Living Ink opens at 60%, with restrained pigments and vivid active spells. Press **P** to compare Pure Ink, Living Ink, Atmospheric Colour and Full Colour, or adjust an individual pigment channel. [Matched renders and verification](docs/evidence/aether-is-colour/README.md)

Run `builds/goal-01b-aether-colour/windows/Aetherweave.exe` with its adjacent PCK, or serve `builds/goal-01b-aether-colour/web/` over HTTP. [Windows archive](builds/goal-01b-aether-colour/Stillwater-Aether-is-Colour-Windows.zip) · [Web archive](builds/goal-01b-aether-colour/Stillwater-Aether-is-Colour-Web.zip)

## Play Stillwater · Living Painted World

The Living Painted World build adds a continuous meadow, layered oak crowns, warm sunlight, calmer water and elemental spell phases. [Windows archive](builds/goal-01b-painted/Stillwater-Living-Painted-World-Windows.zip) · [Web archive](builds/goal-01b-painted/Stillwater-Living-Painted-World-Web.zip) · [Matched images and verification](docs/evidence/living-painted-world/README.md)

From this project's directory on Windows:

```powershell
.\builds\goal-01b-painted\windows\Aetherweave.exe
```

Keep Aetherweave.pck beside the executable. Serve the unpacked browser files together over HTTP.

```powershell
python -m http.server 8128 --bind 127.0.0.1 --directory builds/goal-01b-painted/web
```

[Open the local game](http://127.0.0.1:8128/). Click inside once to capture the mouse. Move with WASD or arrows, look with the mouse, sprint with Shift, dodge with C and cast with the next click or Enter. Home recenters the camera. Slots 1–5 start with Push, Firebolt, Waterbolt, a stationary ring and Ember Crown. Backspace releases a sustained working. F inspects, R drinks a tonic or retries after defeat, and Esc releases the pointer or closes the book. G or K opens the Grimoire. Press **P** for Pure Ink, Living Ink, Full Colour and the reversible colour-drain preview.

## Play Stillwater · Living Manga

The character and magic review build is available for [Windows](builds/goal-01-characters/Stillwater-Characters-Windows.zip) and [Web](builds/goal-01-characters/Stillwater-Characters-Web.zip). The Weaver carries a casting staff, and Duskfang uses a long lunge and a close-range snap. [Character, motion and magic comparisons](docs/evidence/living-manga/characters/README.md)

The accepted Living Ink baseline is still available for [Windows](builds/goal-01-living-ink/Stillwater-Living-Ink-Windows.zip) and [Web](builds/goal-01-living-ink/Stillwater-Living-Ink-Web.zip). Both builds launch in Living Ink at an experimental 70%. Press **P** to pick Pure Ink, Living Ink or Full Colour, set World saturation to 50% for the normal-region comparison, or preview the colour drain. Escape returns to the clearing. [Matched 50% and 70% captures](docs/evidence/living-manga/art-refinement/README.md) · [Complete palette](docs/ART-DIRECTION.md)

The earlier G01-B recovery packages contain the original Living Manga pass and browser first-cast timing mitigation. [Windows x64 baseline](builds/goal-01/Stillwater-Windows.zip) · [Web baseline](builds/goal-01/Stillwater-Web.zip) · [Recovery evidence](docs/evidence/goal-01/README.md)

The normal launch opens the Stillwater practice clearing. Open the Grimoire with G. Two Firebolts can defeat an exposed Duskfang. To try the language, inscribe `Nyr Ghar Draev Tov`, name it, and choose **Save & equip**. A sustained self-bound ring is prepared in slot 5. The keeper beside the path offers a combat hint.

From this project's directory on Windows:

```powershell
.\builds\goal-01-characters\windows\Aetherweave.exe
```

Keep Aetherweave.pck beside the executable. Serve the unpacked browser files together over HTTP.

```powershell
python -m http.server 8128 --bind 127.0.0.1 --directory builds/goal-01-characters/web
```

Open [the local game](http://127.0.0.1:8128/). Click inside the clearing once to capture the mouse. Move with WASD or arrows, look with the mouse, sprint with Shift, dodge with C and cast with the next click or Enter. Home recenters the camera. Slots 1–5 start with Push, Firebolt, Waterbolt, a stationary ring and Ember Crown. Backspace releases a sustained working. F inspects, R drinks a tonic or retries after defeat, and Esc releases the pointer or closes the book. G or K opens the Grimoire. The retry button restores the encounter and preserves authored slots.

The practice save is local to this application or browser origin. Open project.godot with Godot 4.6.3 standard and press F5 to run from source. Use [STATUS.md](STATUS.md) for acceptance evidence, limitations and measurements. See [the architecture](docs/ARCHITECTURE.md) and [goal checklist](docs/goals/GOAL-01.md) for handoff.

## Original design brief

The initial brief below described the proposed clean Godot successor to the existing Three.js prototype, dated 4 December 2026. At that baseline no Godot implementation existed. The current slice and its verification are documented above. The old project remains playable and is the reference for demonstrated mechanics and visual experiments. Do not confuse the old project's accepted milestones or test count with results from the new engine.

Legacy browser release: https://ahtritus.github.io/aetherweave/ (availability not verified here).

The new project targets both instant browser play and native desktop distribution, using one gameplay codebase. The first playable deliverable is the Stillwater combat slice, followed by the complete single-player Book I.

## The experience

- Compose spells by combining Aethari Words of Power. Discover, decipher and attune words, or learn complete inherited expressions from other people.
- Fight magical beasts, other Weavers and ancient constructs in real time. Aim, dodge, interrupt, use cover and combine effects. Learned and authored spells share the same compiler and execution rules.
- Explore Alderwick, a market town in western Varen, its forest, waterways and ancient ruins. Solve physical problems, earn trust, gather evidence and research new Essences.
- Decide what should happen to Veilgate, an ancient restoration system threatening the present by reconstructing the past.
- Learn without choosing a permanent class. A combat specialist, artificer or peaceful investigator can all contribute. Combat avoidance and nonlethal solutions must remain meaningful where authored.

## Target platforms and engine

| Target | Distribution | Requirements / direction |
|---|---|---|
| Web | Static website / itch.io HTML5 | Godot 4, GDScript, Compatibility renderer (WebGL 2), single-threaded export by default; desktop keyboard and mouse/trackpad |
| Windows | Standalone archive, itch.io, later Steam | Native build; Compatibility baseline, optional richer native renderer after validation |
| Linux / Steam Deck | Later native build | Test independently; controller support not assumed |
| macOS | Later native build | Test hardware and signing requirements before promising distribution |

Choose and pin a stable Godot 4 release that supports both target exports, with matching export templates. Do not select a preview release by default. No C#/.NET runtime or native-only plugin is required for the shared game. Browser loading still downloads game files automatically; there is no manual installation. Browser and desktop saves are separate until an explicit portable save feature is implemented. Touch/mobile play is not a release requirement.

Web constraints are design constraints from the beginning: no compulsory Forward+ features, no mandatory threads or native extensions, and no gameplay outcome affected by renderer or graphics quality. Prefer shared Compatibility shaders and effects; test any desktop-only enhancement against the fallback. Serve the exported web directory over HTTP(S), not `file://`. Hosting must support WASM and the required asset files; threaded exports need cross-origin isolation and are optional, not the baseline.

Official references: [Godot web export](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html), [command-line tools](https://docs.godotengine.org/en/stable/tutorials/editor/command_line_tutorial.html), [features](https://docs.godotengine.org/en/stable/about/list_of_features.html).

## Development setup (intended interface; verify in bootstrap)

1. Install the pinned standard Godot editor and its matching export templates. Record exact editor version and executable in `STATUS.md` and a version file.
2. Open `project.godot` in the new project directory. Keep the legacy Three.js checkout or worktree available separately; never overwrite it during setup.
3. Run the project's main scene (F6 is scene-only; F5 runs the project). Main menu offers New Game / Continue when implemented, plus a clearly marked development Stillwater entry in debug builds.
4. Run the headless test runner and build both export targets before claiming a playable milestone.

Example commands to establish in G00 (from the new Godot project root; `godot` is the installed editor executable, replace with its full path on Windows if necessary):

```sh
godot --version
godot --editor --path .
godot --path .
godot --headless --path . --script res://tests/run_tests.gd
godot --headless --path . --export-release "Web" builds/web/index.html
godot --headless --path . --export-release "Windows Desktop" builds/windows/Aetherweave.exe
python -m http.server 8128 --directory builds/web
```

These commands require the planned runner, presets, installed templates and output directories; they are not evidence of existing files. The agent must create and test them, including platform-appropriate wrappers or documented alternatives. Web exports must include all companion files with matching names. Open `http://localhost:8128/` after export. Ignore `.godot/`, generated builds and machine-specific configuration in version control. Commit source assets, scene files, resource UIDs where appropriate, export presets without secrets, and reproducible generation scripts.

## Target controls

| Input | Action |
|---|---|
| WASD / arrows | Camera-relative movement (W forward, A/D strafe) |
| Mouse movement | Continuous elevated third-person mouse look with captured cursor |
| First click after release | Capture only; no cast |
| Left click / Enter in field | Cast equipped working at reticle |
| Shift | Sprint |
| C | Dodge |
| R | Healing tonic |
| F | Interact / inspect / speak |
| 1–8 | Equip prepared slots, no spend |
| Shift+1–8 | Optional direct cast, remappable |
| K | Prepared/library view |
| V | Quick Weave (saved-name or attuned phrase search) |
| G | Grimoire: compose, preview, save, edit, equip |
| Shift + tap Q | Cycle spell wheel; release Shift to equip; cancel preserves old working |
| Alt/Option + scroll | Optional temporary magnitude change, once supported |
| Backspace | Release selected active sustained working |
| J / M | Journal / map |
| Home | Recenter camera |
| Esc | Release mouse / pause or close UI; resume safely |

Retain one-button/trackpad compatibility, keyboard UI navigation, configurable sensitivity, reduced motion and flash, remapping, captions and sound controls. Menus never accidentally cast. Interior overhead framing and optional angled camera can follow after the main follow-camera slice. Touch controls, gamepad, live word-key sequencing and advanced radial loadouts are later deliverables. Exact bindings are tested against the old implementation and documented as they ship.

## Magic in brief

A named spell is a reusable expression, not a special ability hardcoded by name. A learned recipe grants permission to cast that recipe; editing and authorship require the relevant attunements. All entry points normalize to a versioned compiled definition; runtime checks and visual profiles are shared. The compiler never runs arbitrary user code.

The first expression is `Keth Torr Tov` (Force, Push, Selected object). Legacy reference behaviour: 5 ae, maximum 6 m, eligible movable object, away from caster. An invalid fixed/out-of-range/insufficient-reserve cast spends nothing. A successfully launched projectile may miss and still costs aether. Keep these distinct. The lexicon, magnitude semantics, compounds and limits must be imported from the actual legacy specifications and tests, not invented from names in this README.

## Proposed source layout

```text
project.godot
export_presets.cfg
README.md
GAME-BIBLE.md
STORY.md
PLAN.md
AGENTS.md                # agent workflow, generated during bootstrap
STATUS.md                # verified new-engine handoff
design/                 # imported and reconciled system contracts
 data/                   # versioned words, recipes, quests, dialogue, fixtures
 core/magic/             # pure parser, normalizer, validation, cost, plans
 core/state/             # quest predicates, inventory, knowledge, save schemas
 runtime/                # simulation, field entities, casts, effects/events
 scenes/                 # player, Stillwater, road, Alderwick, Greywood, Veilgate
 actors/                 # enemies, NPCs, AI and animation
 presentation/           # UI, ink shaders, audio, visual profiles, camera
 assets/                 # licensed/generated models, art, audio, provenance
 tests/                  # deterministic fixtures and integration scenes
 tools/                  # parity fixture export, build, profiling scripts
```

Folder names are proposed and may be adjusted with a recorded decision. Use Godot scenes/resources for reusable objects and explicit interfaces for simulation; keep data and IDs independent of NodePaths. Avoid a single world script or unnecessary autoloads.

## Documentation and contribution

- [GAME-BIBLE.md](docs/GAME-BIBLE.md): enduring creative and technical contracts.
- [STORY.md](docs/STORY.md): Book I scenes, dialogue, quests, encounters and consequences.
- [PLAN.md](docs/PLAN.md): incremental acceptance checklist and dependencies.
- `design/`: actual legacy MAGIC, LEXICON, SPELL-ENGINE, CASTING, PRESENTATION and other applicable specs, copied with provenance and reconciled against the new bible.
- `AGENTS.md` and `STATUS.md`: create at bootstrap. Use one active checklist ID per session, record tests, screenshots, hardware and remaining risks. Only tick verified new-engine work.

Preserve the original repository history, uncommitted work, public site and legacy fixtures. Imported asset provenance and third-party licences must be recorded. Do not publish, overwrite deployments or charge money without explicit instruction. Steam packaging and storefront integration are later tasks; they are not prerequisites for testing the web build.
