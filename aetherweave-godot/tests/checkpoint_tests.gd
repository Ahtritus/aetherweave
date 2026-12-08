extends SceneTree

const CampaignStudy = preload("res://runtime/checkpoint_study.gd")
const Stillwater = preload("res://scenes/stillwater.tscn")

var failures: Array[String] = []


func _initialize() -> void:
	run.call_deferred()


func run() -> void:
	var State = load("res://core/campaign/checkpoint.gd")
	var Store = load("res://runtime/checkpoint_store.gd")
	if State == null or Store == null:
		printerr("Campaign checkpoint and store are unavailable")
		quit(1)
		return
	var character = State.new()
	character.character_id = "weaver_checkpoint_test"
	character.checkpoint_id = "stillwater.trail"
	character.health = 76.0
	character.reserve = 31.5
	character.inventory = {"tonic": 1}
	character.knowledge.discover("keth")
	character.knowledge.decipher("keth")
	character.knowledge.learn_recipe("bridge_push", 1)
	character.knowledge.discover("vael")
	for word in ["nyr", "draev", "tov"]:
		character.knowledge.discover(word)
		character.knowledge.decipher(word)
		character.knowledge.attune(word)
	character.set_loadout([
		{"id": "bridge_push", "revision": 1, "name": "Shift the beam", "phrase": "Keth Torr Tov"},
		{"id": "water_test", "name": "Rain needle", "phrase": "Nyr Draev Tov"},
	], 1)
	character.flags["stillwater.duskfang_defeated"] = true
	character.flags["stillwater.landmark_stage"] = 2
	check(character.award_crowns("stillwater.duskfang", 3), "First award should succeed")
	check(not character.award_crowns("stillwater.duskfang", 3) and character.crowns == 3, "A repeated award changed the purse")
	var path := "user://checkpoint-tests/run-%s.json" % Time.get_ticks_usec()
	var store = Store.new(path)
	check(store.read().status == "missing", "A new slot is missing")
	check(store.save(character, "").status == "saved", "Initial save failed")
	var first: Dictionary = store.read()
	check(first.status == "loaded", "Initial save did not load")
	if first.has("state"):
		var restored = first.state
		check(restored.snapshot() == character.snapshot(), "Round trip lost part of the checkpoint")
		check(restored.flags["stillwater.landmark_stage"] is int, "The JSON round trip changed an integer progress flag")
		check(not restored.award_crowns("stillwater.duskfang", 3) and restored.crowns == 3, "Reload let a reward pay twice")
		check(restored.knowledge.authorize_recipe("bridge_push", 1).ok and not restored.knowledge.attuned_words().has("keth"),
			"Reload changed permissions for a taught working")
		check(restored.active_slot == "slot_2" and restored.prepared_workings()[1].id == "water_test", "Reload changed slot or working identity")
	character.reserve = 55.0
	check(store.save(character, first.get("token", "")).status == "saved", "Second save failed")
	check(store.save(character, first.get("token", "")).status == "conflict", "An outdated writer overwrote the slot")
	write_contents(path, "{truncated checkpoint")
	var recovered: Dictionary = store.read()
	check(recovered.status == "recovered" and recovered.get("state") != null and is_equal_approx(recovered.state.reserve, 31.5),
		"Corrupt primary did not recover the previous valid checkpoint")
	check(store.save(character, recovered.get("token", "")).status == "saved", "A recovered slot could not save again")
	write_contents(path, '{"version":0}')
	check(store.read().status == "incompatible", "An older version was read as current or silently replaced by backup")
	check(store.save(character, "").status == "incompatible" and FileAccess.get_file_as_string(path) == '{"version":0}',
		"Trying to save replaced the older record")
	write_contents(path, '{"version":999}')
	check(store.read().status == "incompatible", "A newer version was accepted")
	var malformed: Dictionary = character.snapshot()
	malformed.knowledge.words["vael"] = 99
	var invalid = State.new()
	check(not invalid.restore(malformed), "A malformed word state was accepted")
	malformed = character.snapshot()
	malformed.slots[1].working.phrase = "Vael Ghar Draev Tov"
	check(not invalid.restore(malformed), "A checkpoint granted an unattuned authored expression")
	for file in [path, path + ".bak"]:
		if FileAccess.file_exists(file): DirAccess.remove_absolute(file)
	await exercise_stillwater(path)
	for failure in failures: printerr(failure)
	if failures.is_empty(): print("Campaign checkpoint round trip, recovery, reward receipts and Stillwater restoration passed.")
	quit(0 if failures.is_empty() else 1)


func exercise_stillwater(path: String) -> void:
	var practice_path := path + ".practice.cfg"
	write_contents(practice_path, "practice sentinel")
	var game = Stillwater.instantiate()
	game.checkpoint_study = CampaignStudy.new(game, path)
	game.book.save_path = practice_path
	root.add_child(game)
	var study: CampaignStudy = game.checkpoint_study
	game.field.regen_rate = 0.0
	check(study.status == "new" and game.book.checkpoint_enabled, "Study did not create an isolated fresh character")
	var id := study.state.character_id
	game.book.knowledge.discover("luma")
	game.book.knowledge.decipher("luma")
	game.book.equip(1)
	game.book.set_open(true)
	game.book.title_edit.text = "Trail water"
	game.book.phrase_edit.text = "Nyr Ghar Draev Tov"
	game.book.save_slot()
	game.enemy.take_damage(game.enemy.health)
	game.enemy.defeated.emit()
	check(study.state.crowns == 1 and study.state.reward_receipts.size() == 1, "Duskfang paid more than once")
	game.player.take_damage(19.0)
	game.field.change_reserve(-13.0)
	game.tonic = 1
	game.book.set_open(true)
	game.book.checkpoint_save_requested.emit()
	check(study.status == "saved", "The study did not save through the Grimoire")
	game.book.set_open(false)
	var planned: Dictionary = game.Compiler.compile("Vael Cyr Thren Kaer Sae Aev")
	check(game.field.cast(planned, game.player, {}), "Expected a transient ring before loading")
	for frame in 21:
		await physics_frame
	var light: Dictionary = game.Compiler.compile("Luma Orbis Kaer Sae Aev")
	check(game.field.cast(light, game.player, {}), "Expected a transient Light before loading")
	game.book.equip(0)
	game.player.reset_at(game.SPAWN + Vector3(0, 0, -5))
	game.book.set_open(true)
	game.book.checkpoint_save_requested.emit()
	check(study.status == "unsafe", "Save away from the trail overwrote the checkpoint")
	game.book.checkpoint_load_requested.emit()
	check(study.status == "loaded" and game.player.global_position.is_equal_approx(game.SPAWN), "Load did not return to the trail")
	check(game.field.rings.is_empty() and game.field.lights.is_empty() and game.field.bolts.is_empty() and game.field.formations.is_empty(),
		"Load retained transient field effects")
	check(game.enemy.health == 0.0 and study.state.crowns == 1, "Restoring a defeated target changed its reward")
	check(game.book.current == 1 and game.book.slots[1].name == "Trail water" and game.plan.magnitude == 2,
		"The authored working did not restore through the normal equip path")
	check(game.book.knowledge.word_state("luma") == game.book.knowledge.WordState.DECIPHERED,
		"A partially known word changed state on load")
	check(is_equal_approx(game.player.health, 81.0) and is_equal_approx(game.field.reserve, 47.0) and game.tonic == 1,
		"The saved health, reserve or tonic count did not restore")
	game.queue_free()
	await process_frame
	var restarted = Stillwater.instantiate()
	restarted.checkpoint_study = CampaignStudy.new(restarted, path)
	root.add_child(restarted)
	check(restarted.checkpoint_study.status == "loaded" and restarted.checkpoint_study.state.character_id == id,
		"Starting a new scene changed the saved character identity")
	check(restarted.checkpoint_study.state.crowns == 1 and restarted.enemy.health == 0.0,
		"The victory and reward did not survive a full scene reload")
	check(FileAccess.get_file_as_string(practice_path) == "practice sentinel", "Study touched the separate practice save")
	restarted.queue_free()
	await process_frame
	for file in [path, path + ".bak", practice_path]:
		if FileAccess.file_exists(file): DirAccess.remove_absolute(file)


func write_contents(path: String, contents: String) -> void:
	var file := FileAccess.open(path, FileAccess.WRITE)
	file.store_string(contents)
	file.close()


func check(condition: bool, message: String) -> void:
	if not condition: failures.append(message)
