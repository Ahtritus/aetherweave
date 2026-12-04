# Aetherweave · Alderwick

Play the [Aetherweave public release](https://ahtritus.github.io/aetherweave/) on a computer with a keyboard and mouse or trackpad. The short single-player story opens at the prologue. Keep the tab open for the entire run. Refreshing or closing the page ends the run.

For ongoing development start with the [session guide](AGENTS.md), [current handoff](STATUS.md), [master plan](PLAN.md) and [game bible](GAME-BIBLE.md).
A Three.js fantasy adventure with elevated third-person exploration, overhead building interiors, a charter town, and composable magic.

## Run
~~~sh
npm ci
npm start
npm test
~~~
Open [Aetherweave locally](http://127.0.0.1:8128/). `npm run build` creates the Pages package in `_site`. `npm run preview` serves that package on port 8128. A push to `main` publishes the package to GitHub Pages after tests pass.

The `feature/manga-prologue` branch opens the manga edition through the normal prologue and Book I route. Use [Manga game](http://127.0.0.1:8128/?art=manga), [Painted game](http://127.0.0.1:8128/?art=painted), or the edition links beneath the prologue. Both editions share the compiler, quests, saved data and controls. The release build also includes the independent Stillwater study.

Open [Stillwater](http://127.0.0.1:8128/manga.html) with `npm start` for the local manga sandbox. Walk with WASD or the arrows, hold Shift to run, click the scene to capture mouse look, move the mouse to turn, and press Esc to release the cursor. Q/E also turns, and press Home to recenter. Use 1 for Firebolt and 2 for Waterbolt. Click the scene or press Enter to cast at the reticle. Use **Show latent Aether** to reveal faint traces around the pond. Approach the pond keeper and press F to talk. In Display, choose Dense, Medium or Light ground cover independently of render resolution.

Open **Display** to choose **Auto**, **1440p** or **1080p** and see the actual drawing-buffer size and measured frame rate. On a 16:9 window, 1440p renders at 2560 × 1440. Auto adjusts resolution during sustained slow frames.

## Play
- Move with WASD or arrows. Shift sprints, C dodges, and R drinks a healing tonic.
- In the follow view, start walking, press Enter, or click the scene to capture mouse look. Sweep the mouse to ease the camera around the traveller, then click or press Enter to cast at the center reticle. Mouse capture supports continuous turns across any number of sweeps. Home recenters. Esc pauses or resumes. Enter also works from the pause screen and restores mouse look when needed. Closing a dialogue or spell panel returns aim when the browser allows it. Tab reaches field controls, Shift+Tab moves back, and Enter selects. F1 opens Help.
- In overhead rooms and the optional angled view, hover to read, press **Q** to switch between **Select** and **Cast**, or drag to pan. Select can pin a subject. Backtick (`) also reaches **Explore**, which pans while casting is suspended. **Field controls** opens the hotbar and game tools. F2 toggles the HUD.
- Use 1–8 to equip a spell. Shots can miss and hit cover. Object spells can also use a pinned target. A rejected cast shows the cause, and low aether shows the cost, reserve, and a place to recharge.
- Shift+1–8 casts a prepared slot directly outside Explore. Change both equip and cast keys under **Casting keys** in G.
- Press K for **Prepared**. Click a working or press its slot key to ready it. Double-tap Shift or press V for **Quick Weave** to search the whole library or type an attuned phrase. Tab completes a name, Enter readies the working, and Escape cancels. Holding Shift still sprints. Change the Quick Weave shortcut in the Grimoire.
- Hold **Shift**, tap **Q** to open the **Spell wheel** and cycle through filled positions, then release **Shift** to equip. You can also point toward a spell while the wheel is open. Esc or returning to the center keeps the current spell. Open the wheel from **Field controls** to edit loadouts, choose Space or Backslash as the hold key, or enable solo slowdown. Existing Space and Backslash bindings carry forward.
- In Quick Weave, type a saved Aethari spell name followed by **+ Greater + Greater** or **+ Seek** where supported. Maeron teaches Seek after you study at the forge. Hold **Alt/Option** and scroll in the field to preview the next magnitude and equip it temporarily.
- Press **Shift+backtick** to enter runes in town. Type a saved combo and press Enter. Set your own combo next to a recipe in G.
- Walk through a doorway to enter the overhead room, and through the marked door to return to the street. Approach a person or object and press F when the interaction prompt appears. Use Tab and Enter to choose replies. Choose **Continue** or press Escape to leave. Read finished story replies again in **Journal → Conversations**.
- Point the reticle at a person or object to cast a utility spell that uses TARGET. Lift shows a ground shadow, a rising ring and the height in metres.
- Use Sound to toggle the score, effects and local ambience. The music changes between the prologue, town, forest and combat. Nearby water, animals and workshops have their own sounds. Audio starts after the first interaction. See [audio credits](village/assets/audio/CREDITS.md).
- G opens the **Grimoire**. Compose by choosing words and reading the result, then inscribe and assign the working to a slot. Open **Advanced wording** for explicit formulas and logic. Use **Words** and **Keys** to review attunements and set shortcuts.
- J opens the journal and M opens the map.
- Esc pauses or resumes the world. Enter also resumes from the pause screen. Help can replay the prologue.

The gold objective marker guides you through the gates on the way to a destination. Choose a different quest in the journal or track a town landmark on the map.

## Book I · The Whisper Beneath

Book I starts in an elevated third-person follow view with the traveller visible. **W** walks forward, **S** steps backward, and **A/D** sidestep as you look. Use **Angled view** on the toolbar to switch views. Press **C** to dodge along your movement direction, or forward while standing still.

Follow the path marker around the inn to the door marker and walk through the arch. The view switches to overhead inside and returns to your chosen camera when you step back out. Click the scene again to capture the mouse whenever you return to the follow view.

Watch or skip the captioned Age of Embers opening. Meet Halden by the wagon to hear about his cargo, the crossing and the standing stone. Follow the road to the stone, decipher its glyphs and attune them to light them. Choose **Create your first spell**, then select the highlighted tiles in order (**Force**, **Push**, **Selected object**) or type `Keth Torr Tov` under **Write the words instead**. **Create and ready spell** equips Push and switches to Cast mode. Click the small stone to practise for 5 aether, then push the loose timber toward the two stakes. The stone restores your road reserve if you run dry. Nessa and Iven build the crossing and Halden points you to the Willow Inn. Read the town waystone or use the map to find the inn, Edric’s forge, the mill and the Shrine of the Last Light.

Meet Maeron Vale near the east gate to learn Min and Ghar. Open his practice bench, choose **Clay puck** or **Sphere of light**, and press **Run trial**. The bench provides its own aether. **Open in Grimoire** brings the chosen phrase into Compose. You can also edit a prepared Push from your recipes, change its **Magnitude**, and save it back to the same slot. For a sphere of light, **Apply to** chooses brightness or radius.

The Age of Embers plays in a full-screen illustrated reader. Choose **Play slides** for timed advance, or use **Next** and **Previous** or the arrow keys at your own pace. Navigation stays in view if the caption needs to scroll.

Help Edric by writing a Fire, Launch and Selected object working or by readying his inherited **Banked Ember**. Aim at the forge coals. His practice kindling can also be lit and quenched. Elara teaches **Hearth Light** and takes you down to her cellar. Carry the spell to the marked cask and press **Backspace** to release it when you are done. The same light reveals the wayfarer’s tablet outside the shrine. Anwen teaches **Miller’s Turn** for the axle. You can also open the headgate to put water on the wheel. Bram demonstrates plant growth near the mill.

Track each local job or the night bell separately in the journal. After a job, rest at the Willow Inn to learn about the bell. Ivo trades aether cells after you confirm the quote. If you run out of crowns, you can rest by the hearth and draw aether from the well after dawn.

After hearing the bell, speak to Sister Ilyen at the shrine and return to Elara for the ending. You can continue exploring Alderwick in the same tab afterward.

Once the forge is running, ask Edric about the brass vane and track **Fire and water** in the journal. Cast **Quenching Water** and an authored fire bolt at the copper boiler. Read its gauge after a trial to see what it needs. When the vane catches at the brass mark, attune **Vanyr** there. Inscribe **Steam**, **Launch** and **Selected object** in the Grimoire, then aim your new working at the sooted lantern outside the shrine.

## Local development · The Turning Fair

Use [local development mode](http://127.0.0.1:8128/dev?chapter=frontier&seed=7) for this section and the prototype notes below.

Find Maud Flint at Charter Hall about the missing seal. The investigation takes you from the parish archive to Lowwater Quay and the fair outside the south gate. Bring the evidence to the Weighhouse Court. The ruling changes the public notice and what people say about the contested water lease.

Visit Doctor Cera Voss at the Lye Glass to learn Force Ring. It pushes outward around the caster. Read the fuller setting history and the factions behind the town’s disputes in [Alderwick and the Salt March](ALDERWICK.md).

## Your first adventure
Your field grimoire begins with Magic Missile, Force Push, and Lantern. Elowen in the square teaches the first authoring words and Lift. The nearby practice dummy is a safe place to try casting.

The medicine cart beside the square has lost a wheel. Sera can send outriders for six crowns, or you can study Lift with Elowen, aim at the cart and raise its bed for Alden. Either gets medicine through and drops the tonic price from six crowns to four. Clearing the wolves also restores supply. Once you accept Sera’s contract, missing the next 18:00 delivery leaves the inn funding a night nurse. A bed then costs eight crowns.

The village clock starts at 08:00 and advances two game minutes per second of simulation. Rest at the inn to reach the next morning. Ivo buys ten aether for a crown while he has rack space and sells sealed cells at prices that reflect stock and the road. Cells restock at 08:00. Aether stays spent until replenished. The town well and restored counterweight each hold one charge per dawn. A bed restores all aether and vitality. Sleeping by the inn hearth advances to dawn and lets you draw from the well again. The clock, charge use, cart outcome, and remaining cells survive reloads.

Speak with Sera outside the Adventurers' Guild, southeast of the square. Hunt wolves beyond the east gate, collect two duskfangs, and return for Water Blast and a payment. Ada at Foxglove & Flint then needs a sporecap; her reward includes the word WATER. The final guild contract leads to the Emberhart in the old watchtower and rewards Fireball. Spare monster parts can be sold at the guild, which keeps supplies needed for unfinished contracts.

Orin inside the Crooked Hart will teach Ember Dart for a pint of ale. Bram trades his grandmother's word stone for three herb bundles from the northwest garden. Other townspeople provide food, rest, tonics, a reinforced coat, a silver focus, and a travelling cloak. After your first completed contract, market-fire and roadside-caravan events can appear.

## The Lower Sluice

After restoring the millrace, follow the road lamps home and tell Anwen what you found under the counterweight. Ask her about the black roots to learn **Water Wall**, pick up a ten-litre waterskin, and track the lower sluice. The stone path past the watchtower leads to the windlass. Use the catch basin or speak to Anwen to refill your waterskin.

Prepare Water Wall in the grimoire, then equip it with its number key. Turn the windlass and aim at the ground to line up the blue outline with the bronze seam. Cast as the first bolt leaves its vent. Catch three bolts in one attempt to recover the keeper’s ledger. Bring it to Anwen and choose whether to open the lower cut with a watch on the grate or seal it while she studies the roots. The gate, channel, Anwen’s dialogue, and journal reflect your choice on later visits.

Inspect Water Wall in G to write your own version. The starter spell uses 4 L for 4 seconds and raises a 2.8 m wide wall. Litres set the width, and seconds set how long it holds. Both increase the aether cost. Try a 5-second version to cast earlier in the windup. The wall stops spells from either side and leaves room to move or shoot around the end.

~~~text
WARD WATER AT TARGET WITH 5 L FOR 5 s WITHIN 8 m
~~~

## Spells and words
A learned spell is a reusable recipe you can cast without understanding its words. Authoring and modifying a recipe requires its words to be in your character's collection. A named recipe and the same manually authored formula use identical execution and aether costs.

In the town square, ask Elowen to **Learn Push** and **Read the bridge inscription**. Prepare Push in the Grimoire or compose `Keth Torr Tov` using the word tiles. Aim at a loose object such as the wooden crate and cast. Push moves the object away from you for 5 aether at up to 6 m. Fixed objects, objects beyond reach and attempts without enough aether cost nothing. The combat working **Force Push** is also available in the starting grimoire.

For example, after studying with Elowen:
~~~text
PROJECT AETHER AT TARGET WITH 12 J FOR 0.2 s WITHIN 20 m
~~~
Save it with a name and prepare it in a slot. PROJECT follows your reticle in Alderwick. Utility spells use the object under your reticle when their formula says TARGET. Quick sequences PA, PF, PW, and PH project aether, force, water, and heat. Learn the corresponding words to write the formulas yourself.

Every known word starts with a default, editable key. Existing assignments are preserved when loading an older save, and new words get keys as they are learned. Full word tiles, quick-start phrases, a live spell reading and **Next action (THEN)** help assemble chains. Spaced keys are supported alongside compact legacy shorthand and full formulas. For example, with the default bindings, `M T U` means `MOVE TARGET UP`. Omitted force/duration use deterministic defaults scaled to the target's mass, so that simple lift also works on a person. Explicit quantities still override those defaults.

K shows what was under your reticle when you opened the palette. The player, residents and beasts participate in force and gravity simulation. Utility reach defaults to 10 m and can be authored up to 64 m with WITHIN. Aether cost increases with distance. A force below an object's weight reduces its effective weight without lifting it, and the cast preview explains the required force.

To lift yourself, use `MOVE SELF UP`. An explicit version is `MOVE SELF UP WITH 800 N FOR 2 s`. A chain can be `MOVE SELF UP THEN HOLD SELF`. A custom recipe's **Edit** button updates its formula and name while retaining its prepared hotbar slots. `SELF` refers to the caster. Explicit @object references can address fixed endpoints.

PROJECT is a bounded new primitive: 1–60 J, 0.1–2 seconds, at most 32 m. Its resource selects an explicit shared impact profile. Force interrupts windups; water extinguishes fire and wets targets; heat affects an area and burns dry targets. Shots travel through space, can miss, and collide with walls. These are temporary aether constructs, separate from conserved transfers between water containers.

## The Lye Glass workshop

Ask Doctor Cera Voss to study spellcraft. She teaches Cistern Keeper, Pressure Pair and the words used to write them. Her workshop has a cistern bench with two starting water levels and a pressure bench with a movable screen. Run a draft, read the branch and impact log, and save it to your grimoire. The bench has separate aether and supplies.

Use `THEN` to chain actions. A projectile follows your aim when each shot releases. Utility `TARGET` refers to the subject under your reticle when you start the working. An `IF` or `LET` reads the live field when execution reaches it. For example, Voss’s timed keeper starts by measuring the glass cistern every two seconds.

~~~text
EVERY 2 s FOR 6 s {
  LET level = SENSE VOLUME OF @voss_cistern
  IF level BELOW 12 L {
    TRANSFER UPTO 5 L WATER FROM @voss_header INTO @voss_cistern
  } ELSE {
    SENSE VOLUME OF @voss_cistern
  }
}
~~~

Cast it outside the Lye Glass near both tanks. From 4 L, it transfers twice, then reads the 14 L level. Press F at the glass cistern to check pressure. Live workings allow up to 24 executed steps. A timed working runs at most eight times in 30 seconds and can run alongside a cast sequence. Backspace releases active workings.

## Local save fixtures

Use `/dev?chapter=book-one&seed=7` or `/dev?chapter=frontier&seed=7` under `npm start` when testing older saves or alternate seeds. Development runs preserve local saves through reload. `workbench.html` and `clearing.html` are also available on the local source server. Public runs use tab memory for the inventory, Grimoire and story state.

Add `?profile=1` to the normal launch to display the average frame rate, 95th-percentile frame interval, share of active intervals under 33.4 ms, viewport and internal render size, and draw counts. The reading covers up to 7,200 active intervals. It starts again when the area, view, viewport size or motion setting changes, and excludes time spent paused.

Open **Field controls → Help → Motion** to follow the system preference or select Normal or Reduced explicitly. Ask Elara to wait until nightfall for a night walk. Resting by the hearth still advances to dawn.

## Source layout
- village/town.mjs: establishments, residents, town/forest geometry and creature models.
- village/adventure.mjs: character knowledge, recipes, contracts, rewards, loot, persistence, and enemy behavior.
- village/sluice.mjs: the lower-sluice quest, root volley, and channel decision.
- village/game.mjs: town and room views, aiming, HUD, interactions, events and live simulation.
- village/camera.mjs: camera-relative movement, reticle direction, and ground placement.
- village/town-story.mjs, village/ward-art.mjs: the charter town, seal hearing, waterfront and fair.
- village/effects.mjs: distinct projectile, impact and utility-spell visuals and effect cleanup.
- village/word-keys.mjs: unique default key assignments and migration of existing overrides.
- village/palette.mjs: casting, shorthand translation and the grimoire.
- village/live-magic.mjs, village/spell-workshop.mjs: runtime branching, chains, timed readings and rehearsal.
- compiler.js, engine.js, field.js: deterministic compilation, shared projectile profiles/impacts, and live effects.
- village/world.mjs: seeded utilities and the earlier village's economy helpers.
- workbench.html: unrestricted experimental compiler workbench.
- clearing.html: the earlier practice clearing.
- PLAN-HISTORY.md: original review and frontier-town implementation record.

Tests cover spell permissions, shared named/manual effects, collisions, evade windows, loot, reward idempotence, quest supply protection, saved knowledge/recipes, town access, and the original compiler/field/economy behavior.

