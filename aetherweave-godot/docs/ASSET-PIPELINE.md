# Stillwater asset pipeline

## Shared Blender library

Use the shared runtime library for new environmental and character work. Keep editable Blend files and offline build recipes under asset_pipeline/source and the pinned redistributable originals and notices under asset_pipeline. Blender applies scale, origin, stable mesh names and silhouette budgets before export. Godot owns composition, material overrides, wind, lighting and collision. The two scenes already share the ridge pine family. The skinned Weaver pilot has its own review scene. [Registry and conventions](../assets/library/README.md) · [Registry JSON](../assets/library/registry.json)

From the Godot root, use the pinned Blender executable with an empty startup, automatic execution disabled and Python errors enabled. An existing local copy of the selected originals can build all six Nature MegaKit meshes offline. Pass the verified archive to the same builder to reconstruct the originals. The acquisition script uses the publisher's accountless Standard download and checks its SHA-256. [Publisher and licence](https://quaternius.itch.io/stylized-nature-megakit) · [Acquisition script](../asset_pipeline/acquire_nature_standard.ps1) · [Selected archive notice](../asset_pipeline/third_party/quaternius_nature_standard/License_Standard.txt)

```powershell
$blender = 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe'
& $blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python asset_pipeline/build_tree_family.py
& $blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python asset_pipeline/build_shoreline_plants.py
& $blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python asset_pipeline/build_nature_library.py
& $blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python asset_pipeline/build_humanoid.py
python asset_pipeline/update_library_registry.py
python asset_pipeline/update_library_registry.py --check
```

The oak builder optionally saves a Blend project with `-- --source <file>`. The humanoid builder accepts `-- --editable <file>`. It packs images with a 512 px maximum edge and exports a skinned rig, named in-place clips and attachment bones. [Humanoid source provenance](../asset_pipeline/originals/quaternius_humanoid/provenance.json) · [Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html)

## Village production assets

The playable aunt uses the former herbalist model from `village_witch.blend`. The hill witch has a separate court gown and pointed hat model with its own editable source and animation export. [Aunt's current model](../asset_pipeline/source/characters/village_witch.blend) · [Hill witch](../asset_pipeline/source/characters/village_hill_witch.blend)

The village family and witch use separate Blender models with a shared humanoid animation contract. The protagonist uses the shared movement controller and child-size collider. The NPCs use the imported idle and locomotion clips. The aunt wears a cream apron, russet shawl and woven hair ties. The witch wears a plum shawl and layered olive and slate clothing, with a spellbook, herb satchel and pinned updo. Review each silhouette from gameplay and cinematic cameras. [Childhood Weaver](../asset_pipeline/source/characters/childhood_weaver.blend) · [Aunt](../asset_pipeline/source/characters/village_aunt.blend) · [Sister](../asset_pipeline/source/characters/village_sister.blend) · [Witch](../asset_pipeline/source/characters/village_witch.blend)

The lantern, planter and wooded bank are original procedural Blender models. The lantern's origin sits on its mount and the two ground props use base pivots. Godot places the fixtures and supplies the near-door light. The ground props are decorative. [Prop build recipe](../asset_pipeline/build_village_props.py) · [Editable village props](../asset_pipeline/source/village/) · [Game props](../assets/library/village/)

The Age of Embers atlas is the original Aetherweave story art from the legacy project. Its source art note records how it was generated. Godot shows one quadrant at a time as a timed or player-paced introduction. [Art provenance](../../aetherweave-3js/village/assets/BOOK-I-ART.md) · [Opening reader](../presentation/age_of_embers.gd)

## Traveller variant

Build the Traveller variant with the same separately pinned anatomy and animation inputs. The Traveller recipe fashions its own hair and skin-weighted garments, crops and sculpts the face, and binds the journal and satchel to the shared equipment bone. The exported facial shape key and separate iris material respond to a cast in Godot.

```powershell
& $blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python asset_pipeline/build_humanoid.py -- --traveller --editable asset_pipeline/source/characters/traveller.blend
python asset_pipeline/update_library_registry.py
```

## Detailed woodland assets

The detailed collection uses the existing Quaternius Standard archive for the complete trees and shrub. Three Poly Haven scans supply the weathered boulder, the stratified boulder and the foothill rock faces. The offline builder welds and simplifies scan geometry, preserves UVs, exports a ground pivot and limits texture edges to 512 px. It checks triangle limits, input hashes and embedded image formats. Godot applies the shared pigment swatches, alpha scissor, wind and native shadows. [Source archive](https://quaternius.itch.io/stylized-nature-megakit) · [Boulder 01](https://polyhaven.com/a/boulder_01) · [Namaqualand Boulder 02](https://polyhaven.com/a/namaqualand_boulder_02) · [Mountainside](https://polyhaven.com/a/mountainside) · [CC0 terms](https://polyhaven.com/license)

```powershell
python asset_pipeline/acquire_polyhaven.py boulder_01
python asset_pipeline/acquire_polyhaven.py namaqualand_boulder_02
python asset_pipeline/acquire_polyhaven.py mountainside
& $blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python asset_pipeline/build_detail_library.py
python asset_pipeline/update_library_registry.py
python asset_pipeline/update_library_registry.py --check
```

The builder works offline from the tracked originals. Pass `-- --archive <file>` to re-extract the verified Quaternius members from a local Standard archive. The public Blend Swap listings identify CC0 grass, woodland and humanoid candidates. Their file downloads require sign-in. Poly Haven's mature Fir Tree 01 glTF uses a 478 MB source geometry buffer even at the 1K texture setting. Its silhouette and needles are a useful future comparison for the existing shared conifer. [Simple Realistic Grass](https://blendswap.com/blend/23565) · [Grass and trees system](https://blendswap.com/blend/16674) · [Fir Tree 01](https://polyhaven.com/a/fir_tree_01)

After Godot editor import, run the library preview script with a writable destination and a rendered viewport. Use the Stillwater comparison harness for matched in-world evidence and the humanoid review script for the skinned candidate. [Asset preview script](../tools/library-plates.gd) · [Environment review](evidence/living-ink-environment/README.md)

Godot 4.6.3 remains the runtime. The current offline path uses the installed Blender 5.3 build and its bundled glTF exporter. `asset_pipeline/presets` holds source parameters, `assets/generated/living_ink` holds the runtime GLB and its generated audit record, and the experiment provides the Godot-side material.

Run from the Godot directory.

```powershell
& 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe' --background --factory-startup --python-exit-code 1 --python asset_pipeline/build_assets.py
```

Use `-- --output <directory>` for quality assurance and reproducibility checks. The build fails for missing normals, an invalid GLB header, an incorrect vertical pivot, or a triangle count above its preset budget. Its audit records the exporter version, seed, dimensions and SHA-256. The scenic asset is untextured and uses Godot's existing mountain swatches. Its scene takes no collision, meshes for duplicate shadow casting, or additional textures. UV and collision generation are future requirements for appropriate asset classes.

## Bank understory

Run `blender --background --factory-startup --python-exit-code 1 --python asset_pipeline/build_understory.py` with the project Blender executable from the Godot directory. This builds the bank fern and broadleaf in one GLB. Each has a ground-level pivot, an audited local height and a per-mesh triangle limit. Godot assigns the existing Living Ink vegetation pigments and shared exposure response. The six seeded candidate beds follow the bank outside the pond footprint and paved trail. Separate MultiMesh batches cull with distance. The landmark oaks retain their runtime branching and use the alternate clumped canopy only in the study. [Bank study evidence](evidence/living-ink-bank/README.md) · [GLB audit](../assets/generated/living_ink/understory_manifest.json)

## Dependency decisions

Six models from the CC0 Nature MegaKit Standard archive entered the 6 December environment candidate. The evaluation register records candidate sources, acceptance status and asset and software licences where established. Keep unpinned candidates outside runtime assets. For an approved item, inspect the downloaded archive, record the release and hash, verify model and texture licences, and preserve the licence notices.

Sapling remains a candidate for a future full trunk and branch family. It was absent from the local Blender 5.3 installation during the canopy evaluation. The new crown assets attach to the existing branches. Hesiod remains a possible offline erosion tool. Poly Haven or ambientCG can provide individual roughness or normal maps after an asset-level audit. Existing Godot MultiMesh chunks handle density, wind and culling. Terrain3D remains an isolated candidate until a pinned release passes the Windows and browser build. [Candidate register](../asset_pipeline/manifests/third_party.json) · [Terrain3D platform notes](https://terrain3d.readthedocs.io/en/stable/docs/platforms.html)

## Atmosphere study

`res://experiments/living_ink/study.tscn` inherits the playable Stillwater session. F2 selects clear daylight, F3 misty woodland, F4 twilight and F5 toggles the fog and localized mist for an identical lighting comparison. Two copies of a distant Blender ridge add far layers. Three bounded wash meshes approximate low-lying pond and valley fog in Godot Compatibility. Existing native terrain-conforming shadows, sky and character materials remain part of the composition.

The mist reads the shared material palette. Formation and impact events tint nearby mist by essence and magnitude, with a bounded radius and decay. Base haze and active Aether use their own palette channels. The presentation subscriber has no path back into the field's collision or damage calculations.

Capture fixed eye and target, viewport, time and field state with the source-side capture script. Use `--baseline` to compare the original Stillwater scene at the same camera. [Godot 4.6 renderers](https://docs.godotengine.org/en/4.6/tutorials/rendering/renderers.html) · [Web export](https://docs.godotengine.org/en/4.6/tutorials/export/exporting_for_web.html) · [MultiMesh](https://docs.godotengine.org/en/4.6/tutorials/performance/using_multimesh.html) · [Mesh LOD](https://docs.godotengine.org/en/4.6/tutorials/3d/mesh_lod.html) · [Visibility ranges](https://docs.godotengine.org/en/4.6/tutorials/3d/visibility_ranges.html) · [Blender background CLI](https://docs.blender.org/manual/en/latest/advanced/command_line/arguments.html)

The study's success should be judged against the same camera view in clear daylight, woodland and twilight, with both neutral and active-Aether states. The next asset batches build out mature species with root and canopy variants, understory modules, shoreline materials and terrain scene integration once their silhouette, runtime cost and licensing have been checked.
