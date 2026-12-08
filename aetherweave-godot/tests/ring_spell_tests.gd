extends SceneTree

const Stillwater = preload("res://scenes/stillwater.tscn")
var game: Node3D
var failures: Array[String] = []
var pond_steam: Array[Vector3] = []


func _initialize() -> void:
	run.call_deferred()


func run() -> void:
	game = Stillwater.instantiate()
	root.add_child(game)
	game.enemy.target = null
	game.book.save_path = "user://ring-fixture-%d.cfg" % Time.get_ticks_usec()
	await ticks(42)

	author("Walking embers", "Vael Cyr Thren Kaer Sae Aev")
	check(game.plan.get("essence") == "heat" and game.field.cast(game.plan, game.player, {}),
		"The authored Fire Ring did not cast from the Grimoire")
	await ticks(36)
	await capture("fire-ring")
	game.field.release()
	await ticks(45)

	author("Rain orbit", "Nyr Cyr Thren Kaer Sae Aev")
	check(game.plan.get("essence") == "water" and game.field.cast(game.plan, game.player, {}),
		"The same authored ring words should work with attuned Water")
	await ticks(36)
	await capture("water-ring")
	game.player.global_position += Vector3.RIGHT * 1.75
	await ticks(4)
	check(game.field.rings.size() == 1 and game.field.rings[0].center == game.player.global_position,
		"The Water Ring authored in Stillwater should follow the Weaver")
	game.field.release()
	await ticks(45)

	game.retry()
	game.enemy.target = null
	game.field.manifested.connect(func(plan: Dictionary, phase: String, point: Vector3, _axis: Vector3):
		if phase == "aftermath" and plan.essence == "heat": pond_steam.append(point))
	await ticks(4)
	game.book.equip(1)
	check(cast_at(Vector3(-5.6, -0.04, -2.5)), "A Firebolt should be able to reach the real pond")
	await ticks(55)
	check(pond_steam.size() == 1 and pond_steam[0].x < -4.0 and game.field.surface._cells.is_empty(),
		"Natural water should quench the Firebolt without depositing a conjured or scorched surface")
	game.book.equip(2)
	check(cast_at(Vector3(2.6, -0.025, 7.0)), "Prepared Waterbolt should reach dry ground")
	await ticks(40)
	check(game.field.surface._cells.values().any(func(state: Vector3) -> bool: return state.x > 0.3),
		"Conjured Water should leave a temporary wet footprint on dry ground")
	game.retry()
	check(game.field.surface._cells.is_empty(), "Retry should clear conjured surface deposits")
	check(cast_at(Vector3(-5.6, -0.04, -2.5)), "The natural pond should still be reachable after retry")
	await ticks(55)
	check(game.field.surface._cells.is_empty(), "Water returned to the natural pond should not create a temporary puddle")

	for failure in failures: printerr(failure)
	if failures.is_empty():
		print("Stillwater authored Fire and Water Ring, bound travel, pond quench and conjured wet ground passed.")
	quit(0 if failures.is_empty() else 1)


func author(title: String, phrase: String) -> void:
	game.book.set_open(true)
	var next: int = game.book.slots.size()
	game.book.slot_list.select(next)
	game.book.edit_slot(next)
	game.book.title_edit.text = title
	game.book.phrase_edit.text = phrase
	game.book.save_slot()


func cast_at(point: Vector3) -> bool:
	var origin: Vector3 = game.player.casting_origin()
	return game.field.cast(game.plan, game.player, {"origin": origin, "direction": origin.direction_to(point)})


func ticks(count: int) -> void:
	for frame in count: await physics_frame


func capture(id: String) -> void:
	if DisplayServer.get_name() == "headless": return
	for arg in OS.get_cmdline_user_args():
		if not arg.begins_with("--evidence="): continue
		await RenderingServer.frame_post_draw
		var path := arg.trim_prefix("--evidence=").path_join(id + ".png")
		check(root.get_texture().get_image().save_png(path) == OK, "Could not write " + path)


func check(condition: bool, message: String) -> void:
	if not condition: failures.append(message)
