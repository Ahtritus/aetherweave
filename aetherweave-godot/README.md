# Aetherweave

A third-person fantasy action RPG about discovering Aethari and composing magic. The campaign begins with a village childhood and apprenticeship. The journey leads through Alderwick and Veilgate to Academy admission in Mereth. See [Master Bible v2.1](docs/Aetherweave_Master_Bible_v2.1.md) and the [campaign specification](docs/STORY.md).

## Play the current development build

Native Windows opens the main menu. **New Journey** begins with the skippable Age of Embers manuscript and then the childhood village. **Replay opening** returns to the menu afterward. Click to look, use **WASD** and **Space** to cross the village, and press **F** near the current objective. **F** or **Enter** advances village scenes, and **Esc** skips them. Progress saves after each completed interaction or scene. **Continue Journey** restores the current objective. **F8** returns to the menu during free movement.

**Developer Playground** opens Weavers’ Field with its own practice loadout and saved workings. Click once to capture, move with **WASD**, aim with the mouse, jump with **Space**, dodge with **C**, cast with click or **Enter**, and recenter with **Home**. **G** opens the Grimoire, **K** opens prepared workings, and **V** opens Quick Weave. Use **F6** for Stillwater, **F7** for the spar, **F4** for Emberhart, **F9** to toggle repeat waves in the Field, and **F8** to return to the main menu. Select **Continue Journey** there to resume the campaign. While repeat waves are on, clearing the Field resets the actors and active spell effects before the next round.

Use the pinned standard Godot editor in [VERSION](VERSION), open `project.godot` and press **F5** to run the native project.

In the Grimoire, type an expression or choose Word tiles. **Tab** navigates controls and tiles, and **Enter** activates the focused button. Try `Keth Torr Tov` on a movable object or `Nyr Cyr Thren Kaer Sae Aev` for a sustained Water Ring. **Backspace** in the field releases sustained workings. The book offers reduced motion and particles.

## Build and test on Windows

From the Godot project directory with the [portable engine and matching templates](docs/TOOLCHAIN.md) installed:

```powershell
$Godot = (Resolve-Path './.tools/engine/Godot_v4.6.3-stable_win64_console.exe').Path
& $Godot --headless --path . --fixed-fps 60 --script res://tests/run_tests.gd
& ./tools/build.ps1 -Godot $Godot -OutputDirectory builds/local -WindowsOnly
```

Run `builds/local/windows/Aetherweave.exe` with its adjacent PCK. Web optimization and acceptance resume once the native game is ready. The build command without `-WindowsOnly` can still produce a Web export and the Web launch opens Stillwater. The opt-in Stillwater checkpoint study uses `-- --checkpoint-study` on Windows or `?checkpoint-study` on Web.

## Active documentation

| Responsibility | Source |
| --- | --- |
| Milestone, exact next action and verification | [Status](STATUS.md) · [Roadmap and G-ID mapping](docs/PLAN.md) |
| Campaign, reveals and decisions | [Story](docs/STORY.md) · [Clue ledger](docs/CLUE-LEDGER.md) · [Decision and gap register](docs/DECISIONS.md) |
| Magic and technical ownership | [Magic and grammar](design/MAGIC.md) · [Lexicon](design/LEXICON.md) · [Architecture](docs/ARCHITECTURE.md) |
| Art and production references | [Art direction](docs/ART-DIRECTION.md) · [Asset pipeline](docs/ASSET-PIPELINE.md) · [Reference register](docs/REFERENCES.md) |
| Audit and older builds | [Reconciliation](docs/RECONCILIATION.md) · [Historical playable checkpoints](docs/PLAY-CHECKPOINTS.md) |

The sibling Three.js project is the read-only legacy reference.
