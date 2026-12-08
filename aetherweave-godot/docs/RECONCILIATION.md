# AW00 repository reconciliation

Audit opened 8 December 2026 on `codex/godot-g01b`, with base `e2afd5cc2c4ad65fe538722810410552f4b87e74` and substantial pre-existing tracked and untracked changes. The workspace root is the Git root. The sibling Three.js tree and its existing relocation remain read-only. The [Master Bible v2.1](Aetherweave_Master_Bible_v2.1.md) governs creative and production decisions.

The inventory below describes the foundation at the production transition. It verified the existing Stillwater launch, shared movement and fight fixtures, checkpoint store, art library, pinned native export templates and available evidence. The native menu and first prologue route build on those systems. Follow [Status](../STATUS.md) for current behavior and [the amended dependency matrix](Aetherweave_Master_Bible_v2.1.md#52-milestone-dependency-matrix) for active gate decisions.

| Area | Repository evidence and disposition |
| --- | --- |
| Entry points | `project.godot` starts `scenes/stillwater.tscn`. `runtime/session.gd` switches to Weavers’ Field, the spar and Emberhart using the same core systems. Adult Weaver, both environments, Hollowfang, Sporewisp, the rival and Emberhart remain development or benchmark fixtures. |
| Campaign | Earlier Godot and Three.js text provide Elyr, Edrath, Varen, Maeron, Veilgate and the 684 AS setting. G04’s older road-first proposal is superseded. Childhood, apprenticeship, disappearance, departure around fifteen, first spell, Alderwick, Veilgate, Mereth and Academy admission around sixteen are the production chronology. The exact calendar anchor and journal provenance remain open. [Story](STORY.md) · [Clue ledger](CLUE-LEDGER.md) |
| Magic | `data/aethari.gd`, `core/magic/compiler.gd`, `knowledge.gd`, `weave_query.gd`, `presentation/grimoire.gd` and `quick_weave.gd` implement one grammar and permission path. Keth is Force, Torr is Push and Tov is the Selected object Designation. Projectile Tov expresses aim selection in its own form. Preserve IDs and definition semantics. |
| Movement and combat | `actors/player.gd`, the character rigs, `runtime/field.gd`, enemy actors and `presentation/manifestation.gd` cover elevated camera, movement, reticle aim, dodge, collision, sustained effects and hit feedback. AW01 verifies input and cloak at runtime. AW03-C validates the bounded Force Push, strafing Fire and sustained Ring presentation slice. |
| Arts and assets | `world/` and `rendering/` carry palette, contours, foliage and geometry. The editable Traveller, humanoid pilot and Stillwater oak Blender files are under `asset_pipeline/source/`. The runtime library and provenance registry remain reusable. The current Full Colour fixture is preserved. Profile A targets restrained natural colour with vivid magic. AW03-V compares A, B and C before owner selection. [Art](ART-DIRECTION.md) · [Assets](ASSET-PIPELINE.md) · [References](REFERENCES.md) |
| Saves | `core/campaign/checkpoint.gd`, `runtime/checkpoint_store.gd` and `checkpoint_study.gd` cover schema, restore and backups. Practice books are isolated. Keep SR-03/G02.8 closed. AW-R adds the separate run-scoped, durable narrative ledger. [Checkpoint verification](evidence/story-foundations-04/README.md) |
| Toolchain | [VERSION](../VERSION) and the console identify standard Godot 4.6.3, revision `7d41c59c4`. Matching templates live under `.tools/engine/editor_data/export_templates/4.6.3.stable`. Both platforms use Compatibility, with Web threading disabled. `tests/run_tests.gd` runs 15 suites. `tools/build.ps1`, `native-check.ps1` and `browser-check.mjs` handle exports and play checks. [Toolchain](TOOLCHAIN.md) |
| Readiness and performance | Stage 14 uses identical final Windows and Web PCKs. Its Windows viewport fixture covers selection through inscription. Chrome also covers mouse and keyboard selection, safe recapture and reload. Stage 12 covers short routes at 720p Web and 1080p native. Carry that evidence forward for the exact behavior covered. Callback rate and displayed FPS are distinct metrics. [Quick Weave](evidence/story-foundations-14/README.md) · [Timing](evidence/story-foundations-12/README.md) |

## AW00-C retention and cleanup

The audit measured roughly 18.4 GiB in Godot `.tools/`, 8.24 GiB in `builds/`, 3.83 GiB in evidence and 16.1 MiB in `.godot/` before the new recovery archive and AW01 exports. The game asset library and its editable pipeline are separate. `.tools/`, `builds/` and `.godot/` are already ignored by Git. `.tools/` also holds the pinned engine, templates, old recovery archives, native save profiles and raw evidence.

The recovery point is `.tools/recovery/aw00-20261208.zip` (934,131,062 bytes, 1,316 payload files, CRC verified). It records the base Git hash and working-tree status and contains changed tracked files and nonignored untracked material from the Godot and relocated Three.js projects. Restore into a scratch checkout first. Separate AW01 originals for the Grimoire, its test and the browser harness are in `.tools/recovery/aw01-initial/`. Original media and ignored historical build directories remain at their existing paths.

SHA-256 grouping found identical game payloads in the local default `builds/web/` and `builds/windows/` pair and across `builds/story-foundations-06-verified/` and `builds/story-foundations-06-play/`. The latter are named separately in historical build/evidence records. Matching PCKs establish identical game data, while the companion executables and Web files remain platform or review artifacts.

| Retention group | Disposition |
| --- | --- |
| `builds/aw01-rebase/` | Current matched Windows and Web candidate. Intermediate AW01 packs referenced by specific evidence remain available. |
| `builds/story-foundations-14-final/` | Last verified matched Quick Weave build before this task |
| `builds/story-foundations-13-light/` | Previous verified Light and checkpoint build |
| `builds/story-foundations-14-ready/`, `14-weave`, `14-quick-weave` | Intermediate candidates. Preserve while package provenance, differences and evidence references are checked. |
| `builds/goal-01/` and named historical stage builds | Historical review and rollback artifacts. Preserve associated evidence and named handoff packages. |
| `.godot/`, `asset_pipeline/__pycache__/` | Regenerable caches. The Godot cache supports local import and test workflows. Python bytecode is safe to regenerate. |
| Source, editable assets, tests, licenses, historical captures | Preserve. Potentially unique raw captures, old packs and experiment data require a retention decision before removal. |

Cleanup removed 3 Python bytecode files (79,995 bytes), 11 files from the rejected export (169,640,457 bytes), and 548 standard Chrome cache directories from old isolated QA profiles (8,095,048,948 bytes). The browser cleanup was limited to cache, compiled code and GPU cache directories dated before 8 December. Saved application state, logs and recorded evidence remained in their profiles or evidence directories. The rejected candidate's evidence is retained under `.tools/aw01-initial-evidence/`. The pre-existing review builds and Godot import cache remain available. The recovery ZIP adds roughly 891 MiB of local disk usage.

A post-cleanup sample during final verification measured 14.35 GiB in `.tools/` including the recovery archive and new test profiles, 8.71 GiB in `builds/`, 3.87 GiB in evidence and 16.1 MiB in `.godot/`.

[Current status](../STATUS.md) · [Roadmap](PLAN.md) · [Decision and gap register](DECISIONS.md)
