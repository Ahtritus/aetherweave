# Migration inventory

Paths in the first column are relative to the read-only aetherweave-3js sibling. Enclosing reference revision 6004e922580caca6fb218a3583f6fcda69e5d00a. See tests/magic_legacy.json for working-file hashes. The current benchmark is the Stillwater study launched from manga.html. The historical opening road, town and Book I are separate.

| Source | Decision and owner | Behaviour or evidence |
|---|---|---|
| compiler.js, engine.js, field.js, village/live-magic.mjs, adventure.mjs | Port selected executable semantics into core/magic and runtime | Target, cost, magnitude, eligibility, bolt and ring. English legacy projectiles differ from the authored impulse. |
| village/aethari.test.mjs, magnitude.test.mjs, m04-casting.test.mjs, ring.test.mjs, book-jobs.test.mjs | Generate golden records using tools/fixtures_magic.mjs | Real JS normalization, costs, impulse, no-spend failures, heat/water observations. |
| design/{MAGIC,LEXICON,SPELL-ENGINE,CASTING,PRESENTATION,INK-PROTOTYPE}.md | Initially imported into design/ | Godot's magic, lexicon, casting and presentation copies include campaign annotations. The sibling preserves the original source. The wider lexicon is partly proposed. |
| village/manga.mjs, manga-world.mjs, stillwater-plants.mjs, stillwater-masonry.mjs, character-rig.mjs | Rebuild with world/ and actors/ | Branches, reeds, stonework, articulated cape and movement, reference in docs/evidence/reference. |
| village/road-camera.mjs, walking.mjs, dodge.mjs, game.mjs | Port control and AI intent, use CharacterBody3D and native collision | Captured mouse, separate caster origin, step/dodge rhythm, beast tell. |
| village/effects.mjs, geometric-seal.mjs, impact-brush.mjs, spell-trail.mjs | Rebuild in presentation/manifestation.gd and weave shader | Seals, layered bolts, cast and true contact, sustained moving rim. |
| village/assets/audio/CREDITS.md | Copy selected CC0 Kenney and JaggedStone sounds verbatim | No score imported. Original score credit remains in the source credits for attribution context. |
| village/saves.mjs, fixtures/frontier-v2.json, bridge.mjs, book-town.mjs, road-story.mjs, town-story.mjs | Defer migration of durable chapter state | Existing browser save keys are versioned by chapter/seed. New arena stores names/phrases independently. No campaign or old-save import. |
| village/assets/*.webp, sprites, art studies, _site | Reference only | No historical campaign images or release binaries shipped in the Godot pack. |

Original commands are npm test, npm run build and npm start. The old build cleans and regenerates its own _site. Use a disposable copy for a build to preserve the source checkout. The new game never loads sibling files.
