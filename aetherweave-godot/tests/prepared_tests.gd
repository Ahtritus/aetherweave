extends SceneTree

const Book = preload("res://presentation/grimoire.gd")
var failures: Array[String] = []


func _initialize() -> void:
	run.call_deferred()


func run() -> void:
	change_scene_to_file("res://scenes/stillwater.tscn")
	await scene_changed
	var game = current_scene
	var book: Book = game.book
	book.equip(1)
	var original_slots := book.slots.duplicate(true)
	game.field.regen_rate = 0.0
	game.field.reserve = 12.0
	var reserve: float = game.field.reserve
	var casts: Array[bool] = []
	game.player.cast_requested.connect(func(): casts.append(true))

	press_key(KEY_K)
	await process_frame
	var focused := root.gui_get_focus_owner() as Button
	check(book.opened and not book.phrase_edit.is_visible_in_tree() and focused != null
		and focused.text.ends_with(book.slots[1].name),
		"K must focus the readied working in the prepared picker")
	press_key(KEY_DOWN)
	press_key(KEY_ESCAPE)
	check(not book.opened and book.current == 1, "Cancel must keep the previously readied working")

	press_key(KEY_K)
	await process_frame
	press_key(KEY_DOWN)
	press_key(KEY_ENTER)
	check(not book.opened and book.current == 2 and game.plan == book.prepared_plan(2),
		"Arrow and Enter must equip the next working through the normal cast plan")

	press_key(KEY_K)
	await process_frame
	if book.slots.size() < 8:
		press_key(KEY_8)
		check(book.opened and book.current == 2, "An empty prepared slot must leave the picker open")
	press_key(KEY_1)
	check(not book.opened and book.current == 0 and game.plan == book.prepared_plan(0),
		"A prepared slot shortcut must equip and close the picker")
	check(casts.is_empty() and game.field.reserve == reserve and book.slots == original_slots,
		"The picker must preserve Aether and authored slots without casting")

	press_key(KEY_K)
	press_key(KEY_G)
	check(book.opened and book.phrase_edit.is_visible_in_tree(), "G must open the Grimoire from the picker")
	press_key(KEY_ESCAPE)
	check(not book.opened, "Escape must dismiss the Grimoire")

	for failure in failures:
		printerr(failure)
	if failures.is_empty():
		print("Prepared picker passed keyboard equip, cancellation and Grimoire handoff in Stillwater.")
	quit(0 if failures.is_empty() else 1)


func check(condition: bool, message: String) -> void:
	if not condition:
		failures.append(message)


func press_key(key: Key) -> void:
	var event := InputEventKey.new()
	event.keycode = key
	event.physical_keycode = key
	event.pressed = true
	root.push_input(event)
	var release := event.duplicate() as InputEventKey
	release.pressed = false
	root.push_input(release)
