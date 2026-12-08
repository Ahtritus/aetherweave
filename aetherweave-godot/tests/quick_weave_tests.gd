extends SceneTree

const Book := preload("res://presentation/grimoire.gd")
const Query := preload("res://core/magic/weave_query.gd")
const Knowledge := preload("res://core/magic/knowledge.gd")
const Compiler := preload("res://core/magic/compiler.gd")
var failures: Array[String] = []


func _initialize() -> void:
	run.call_deferred()


func run() -> void:
	check_resolution()
	change_scene_to_file("res://scenes/stillwater.tscn")
	await scene_changed
	var game = current_scene
	check(game.player.has_skinned_appearance(), "Stillwater opens with the skinned Weaver")
	var book: Book = game.book
	book.save_path = "user://quick-weave-suite.cfg"
	var book_path := book.save_path
	book.equip(1)
	game.enemy.target = null
	game.field.regen_rate = 0.0
	var original_slots := book.slots.duplicate(true)
	var cast_events := []
	game.player.cast_requested.connect(func(): cast_events.append(true))

	press_key(KEY_V)
	check(book.opened and book.quick_weave.search.has_focus(), "V opens Quick Weave and focuses the expression")
	book.quick_weave.results.select(2)
	book.quick_weave.results.item_selected.emit(2)
	check(book.quick_weave.search.text == "Waterbolt" and not book.quick_weave.ready_button.disabled
		and book.current == 1, "Selecting a result previews it without changing the readied working")
	press_key(KEY_ESCAPE)
	check(not book.opened and book.current == 1, "Escape closes Quick Weave and preserves the current selection")
	press_key(KEY_V)
	type_query(book, "wat")
	press_key(KEY_TAB)
	check(book.quick_weave.search.text == "Waterbolt", "Tab completes the suggested working name")
	press_key(KEY_ENTER)
	check(not book.opened and book.current == 2 and game.plan == book.prepared_plan(2),
		"Enter readies the named working")
	press_key(KEY_V)
	type_query(book, "Vael Ghar Min Draev Tov")
	press_key(KEY_ENTER)
	check(book.opened and book.quick_weave.search.text == "Vael Ghar Min Draev Tov" and book.current == 2,
		"Invalid syntax keeps the draft visible and leaves Waterbolt ready")
	type_query(book, "Firebolt + Greater")
	press_key(KEY_ENTER)
	var draft := "Vael Ghar Draev Tov"
	check(not book.opened and book.draft_phrase == draft and game.plan == Compiler.compile(draft),
		"A valid extension readies its authorized plan as a temporary draft")
	check(cast_events.is_empty() and game.field.reserve == 60.0 and book.slots == original_slots,
		"Quick Weave confirmation never casts, pays or changes slots")
	check(not has_meta(Book.RECENT_DRAFTS), "An equipped draft has no cast history")

	game.field.reserve = 0.0
	game.player.cast_requested.emit()
	check(not has_meta(Book.RECENT_DRAFTS), "An unaffordable draft has no cast history")
	game.field.reserve = 60.0
	game.player.cast_requested.emit()
	check(game.field.formations.size() == 1 and not has_meta(Book.RECENT_DRAFTS),
		"A forming draft has no cast history")
	game.field.cancel_caster_projectiles(game.player)
	check(not has_meta(Book.RECENT_DRAFTS), "An interrupted draft has no cast history")
	for tick in 12:
		await physics_frame
	game.player.cast_requested.emit()
	check(game.field.formations.size() == 1, "The interrupted working can be cast again after recovery")
	book.equip(0)
	for tick in 16:
		await physics_frame
	check(get_meta(Book.RECENT_DRAFTS, []) == [draft] and game.plan == book.prepared_plan(0),
		"The actual bolt launch remembers its original draft after the player switches spells")
	check(is_equal_approx(game.field.reserve, 60.0 - Compiler.compile(draft).cost),
		"The bolt spends its normal cost once")

	press_key(KEY_G)
	check(book.recent_picker.visible and book.recent_picker.item_count == 2,
		"The Grimoire shows a successful draft in recents")
	book.recent_picker.item_selected.emit(1)
	check(book.title_edit.text.is_empty() and book.phrase_edit.text == draft and book.slot_list.selected == original_slots.size(),
		"A recent draft opens in a new slot with a name to fill in")
	book.title_edit.text = "Trail Spark"
	book.save_slot()
	check(book.slots.size() == original_slots.size() + 1 and book.slots.slice(0, original_slots.size()) == original_slots,
		"Naming a recent draft saves it without editing the original slots")
	check(book.readied_name() == "Trail Spark" and book.draft_phrase.is_empty() and game.plan == Compiler.compile(draft),
		"The new named working uses the same plan")
	while book.slots.size() < 8:
		book.slots.append({"id": "test_%d" % book.slots.size(), "name": "Extra working", "phrase": "Luma Orbis"})
	var full_slots := book.slots.duplicate(true)
	book.set_open(true)
	book.recent_picker.item_selected.emit(1)
	book.title_edit.text = "Replacement Spark"
	book.save_slot()
	check(book.opened and book.slots == full_slots, "A full fieldbook requires an explicit replacement slot")
	book.slot_list.select(7)
	book.slot_list.item_selected.emit(7)
	check(book.phrase_edit.text == draft and book.title_edit.text == "Replacement Spark",
		"Selecting a replacement retains the recent draft and name")
	book.save_slot()
	check(book.slots.slice(0, 7) == full_slots.slice(0, 7) and book.readied_name() == "Replacement Spark",
		"Saving into a full fieldbook replaces only the chosen slot")

	press_key(KEY_SHIFT)
	press_key(KEY_SHIFT)
	check(book.opened and book.quick_weave.search.has_focus(), "Two quick Shift taps open Quick Weave")
	press_key(KEY_ESCAPE)
	Input.action_press("move_forward")
	press_key(KEY_SHIFT)
	press_key(KEY_SHIFT)
	Input.action_release("move_forward")
	check(not book.opened, "Shift during movement does not open a panel")
	var file := ConfigFile.new()
	check(file.load(book.save_path) == OK and not file.has_section_key("book", "recents"), "Recents are session data")
	var long_expression := draft + " # " + "a note ".repeat(60)
	book.remember_draft(long_expression)
	book.set_open(true)
	check(book.recent_picker.get_item_text(1).length() <= 61, "Long expressions leave the recent list readable")
	book.recent_picker.item_selected.emit(1)
	check(book.phrase_edit.text == long_expression, "A shortened recent label retains the complete saved expression")
	book.apply_checkpoint_loadout(book.knowledge, book.slots, 0, false)
	check(not has_meta(Book.RECENT_DRAFTS) and book.draft_phrase.is_empty(), "Loading a checkpoint clears transient drafts and recents")
	game.queue_free()
	await process_frame
	var reloaded_book := Book.new()
	reloaded_book.save_path = book_path
	root.add_child(reloaded_book)
	check(reloaded_book.readied_name() == "Replacement Spark" and reloaded_book.prepared_plan(7) == Compiler.compile(draft),
		"A new Grimoire restores the named Quick Weave expression and its selected slot from disk")
	check(reloaded_book.draft_phrase.is_empty() and not has_meta(Book.RECENT_DRAFTS),
		"A new Grimoire restores durable workings separately from temporary cast history")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(book_path))
	reloaded_book.queue_free()
	await process_frame
	for failure in failures:
		printerr(failure)
	if failures.is_empty():
		print("Quick Weave search, modifiers, author permission, cast commit, session recents, inscription and disk reload passed.")
	quit(0 if failures.is_empty() else 1)


func check_resolution() -> void:
	var knowledge := Knowledge.new()
	knowledge.seed_practice(false)
	var recipes: Array[Dictionary] = [
		{"slot": 0, "id": "firebolt", "revision": 1, "name": "Firebolt", "phrase": "Vael Draev Tov"},
		{"slot": 1, "id": "bridge_push", "revision": 1, "name": "Push", "phrase": "Keth Torr Tov"},
		{"slot": -1, "id": "wide", "name": "Wide Lantern", "phrase": "Luma (Ghar Orbis)"},
	]
	var expanded := Query.resolve("Firebolt + Greater + Greater + Seek", recipes, knowledge)
	check(expanded.plan == Compiler.compile("Vael Ghar Ghar Draev Tov Kyren"), "Supported modifiers and Seek use the shared compiler")
	check(not Query.resolve("Firebolt + Greater + Min", recipes, knowledge).plan.ok, "Quick extensions preserve magnitude conflicts")
	check(not Query.resolve("Push + Seek", recipes, knowledge).plan.ok, "Seek rejects Push")
	check(Query.resolve("Wide Lantern + Lesser", recipes, knowledge).plan == Compiler.compile("Luma Min (Ghar Orbis)"),
		"Essence extensions preserve the grouped form")
	var restricted := Knowledge.new()
	restricted.learn_recipe("firebolt", 1)
	check(Query.resolve("Firebolt", recipes, restricted).plan.ok, "A taught name is usable with unattuned words")
	check(not Query.resolve("Firebolt + Greater", recipes, restricted).plan.ok, "Extending a taught name still requires every word")
	check(not Query.resolve("Vael Draev Tov", recipes, restricted).plan.ok, "Raw text cannot borrow learned recipe permission")
	check(Query.resolve("Vael Draev Tov # ordinary + no extension", recipes, knowledge).plan == Compiler.compile("Vael Draev Tov"),
		"Comments containing plus signs remain valid raw expressions")


func check(condition: bool, message: String) -> void:
	if not condition:
		failures.append(message)


func type_query(book: Book, value: String) -> void:
	book.quick_weave.search.text = value
	book.quick_weave.search.text_changed.emit(value)


func press_key(key: Key) -> void:
	var event := InputEventKey.new()
	event.keycode = key
	event.physical_keycode = key
	event.pressed = true
	root.push_input(event)
	var release := event.duplicate() as InputEventKey
	release.pressed = false
	root.push_input(release)
