# Stillwater characters and manifestations

The earlier Living Ink package at 70% is the visual baseline. The two sides of each plate share the same seed, camera, 57° lens and 1280 × 720 framebuffer. The photo rig stages the beast, casting gesture and effect age for repeatable stills. Live input evidence is separate.

| Study | Matched plates | Updated originals |
|---|---|---|
| The Weaver, keeper and Duskfang | [Character comparison](characters-comparison.jpg) | [Weaver face and staff](after/weaver-face.png) · [Full costume](after/weaver.png) · [Keeper](after/keeper.png) · [Duskfang](after/duskfang.png) |
| Duskfang’s tell and attack | [Pose comparison](motion-comparison.jpg) | [Windup](after/windup.png) · [Lunge](after/lunge.png) |
| Formation and sustain | [Magic comparison](magic-comparison.jpg) | [Firebolt at the staff](after/seal.png) · [Sustained Ember Crown](after/ring.png) |
| Exploration silhouette | [Earlier clearing](before/road.png) | [Updated clearing](after/road.png) |

The Weaver has a narrower adult silhouette, shaped cheek and brow planes, swept hair, a layered tunic and cloak, a field book and a brass-and-stone staff. The keeper reads as older and broader, with a receding hairline, beard, apron and sheathed tool. Duskfang has a longer muzzle, deeper chest, tucked waist, articulated hocks and paws, and overlapping fur recorded in both the geometry and ink shader. At portrait distance, the rigs still show stylized angular seams, especially in hair and hands.

Duskfang keeps the long directional lunge and uses a shorter snap if the player crowds it. A lower body and narrowed ground tell announce the lunge. The close snap raises the jaws and uses a shorter tell. Both attacks commit to a direction and leave a recovery window. Cover, dodge, Force interruption, defeat and retry use the existing actor and field rules.

Fire, Water and Force use five-, six- and fourfold seals with concentric rings and curl branches. A four-dimensional cube is rotated in three planes and projected into the game world. Its edge geometry tumbles through formation, flight and contact. Sustained effects place a floor seal and a suspended projection inside the working, while the physical perimeter remains the active ring. Formation and impact briefly refract the world image around the working using the existing contour pass. Reduced effects suppress the refraction and slow the geometric movement.

## Verification

All six Godot suites passed. The integrated test verifies the live moving crown as the bolt origin and shows that cover between the grip and crown blocks a cast without cost. The actor suite exercises both attacks, dodge, interruption, damage, cover and reset. The two exported packages use the same PCK (`0C4E1AC761C1F9C1E115B9B8E5DB8B49E90CD58E1F15D2D03B42E076CDC4675B`). Every member of the two archives matched its unpacked counterpart. [Source tests](source-tests.txt) · [Export log](build.log)

The packaged Chrome run approached the arch and dodged, took damage from the long lunge and close snap, won after seven assisted cast attempts, and retried with full health and Aether. The 19.47-second 1280 × 720 browser clip decoded successfully. Close leaves still obscure the action when the camera is pushed into the oak after the dodge. [Browser recording](chrome-encounter/stillwater-gameplay.webm) · [Movement frames](chrome-encounter/movement-review.jpg) · [Encounter trace](chrome-encounter/web-encounter.json)

Edge completed the controls route on a fresh-profile retry. It verified pointer release and re-entry, Ember Crown casting and release, authoring and casting a new Water working, save reload, and the palette and colour-drain controls. The completed run recorded zero console errors. [Edge controls and persistence](edge-controls-retry/web-check.json)

The character build and earlier Living Ink package were timed on the same machine, route and resolutions. This pair ran slower than the earlier historical samples for both packages. The sustained performance gates remain open.

| Capture-free timing | Living Ink baseline | Character build |
|---|---:|---:|
| Windows at verified 1920 × 1080, median / p95 | 33.35 / 34.82 ms | 33.34 / 34.57 ms |
| Chrome at verified 1280 × 720, moving callbacks/s | 21.89 | 22.25 |
| Chrome moving p95 / maximum gap | 83.3 / 149.9 ms | 83.3 / 150.0 ms |

[Windows baseline](windows-baseline/native-timing.json) · [Windows character build](windows-benchmark/native-timing.json) · [Chrome baseline](chrome-baseline/web-study.json) · [Chrome character build](chrome-study/web-study.json)

## Reproduce the matched plates

```powershell
$Godot = (Resolve-Path '.tools/engine/Godot_v4.6.3-stable_win64_console.exe').Path
$Driver = (Resolve-Path 'tools/plates.gd').Path
$Evidence = Join-Path (Get-Location).Path 'docs/evidence/living-manga/characters'
& $Godot --main-pack builds/goal-01-living-ink/windows/Aetherweave.pck --fixed-fps 60 --resolution 1280x720 --script $Driver -- (Join-Path $Evidence 'before') --characters
& $Godot --path . --fixed-fps 60 --resolution 1280x720 --script $Driver -- (Join-Path $Evidence 'after') --characters
python tools/compare-plates.py --characters
```
