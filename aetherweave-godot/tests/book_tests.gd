extends SceneTree
const Book = preload("res://presentation/grimoire.gd")
const Compiler = preload("res://core/magic/compiler.gd")
const Knowledge = preload("res://core/magic/knowledge.gd")
var failures: Array[String]=[]

func _initialize() -> void:
	run.call_deferred()

func check(condition: bool, message: String) -> void:
	if not condition: failures.append(message)

func run() -> void:
	var book := Book.new()
	var temp_path := "user://test-grimoire-%d.cfg" % Time.get_ticks_usec()
	book.save_path=temp_path
	root.add_child(book)
	book.equip(0)
	book.set_open(true)
	var grouped_tiles: Dictionary = book.get("word_tiles") if book.get("word_tiles") != null else {}
	if not grouped_tiles.is_empty():
		book.phrase_edit.text = "Luma (Ghar Orbis)"
		book.refresh_preview()
		check(grouped_tiles.ghar.button_pressed and grouped_tiles.orbis.button_pressed,
			"Grouped phrase words did not mark their tiles")
		book.edit_slot(0)
	book.title_edit.text="Shift the beam"
	book.save_slot()
	check(book.slots[0].get("id") == "bridge_push" and book.slots[0].get("revision") == 1,
		"Renaming a taught working must retain its recipe ID and revision")
	book.set_open(true)
	var new_slot:=book.slots.size()
	book.slot_list.select(new_slot)
	book.edit_slot(new_slot)
	book.title_edit.text="Rain needle"
	book.phrase_edit.text="Nyr Ghar Draev Tov"
	book.save_slot()
	check(book.current==new_slot and not book.opened,"Save did not equip and return")
	check(Compiler.compile(book.slots[book.current].phrase).magnitude==2,"Authored magnitude lost")
	book.set_open(true)
	book.phrase_edit.text="Nyr Unknown"
	book.save_slot()
	check(book.opened and book.slots[book.current].phrase=="Nyr Ghar Draev Tov","Invalid edit replaced a saved working")
	book.queue_free()
	await process_frame
	var restored:=Book.new()
	restored.save_path=temp_path
	root.add_child(restored)
	check(restored.current==new_slot and restored.slots[new_slot].name=="Rain needle","Reload lost slot, phrase or display name")
	check(restored.slots[0].name == "Shift the beam" and restored.slots[0].get("revision") == 1,
		"Reload lost the renamed taught working")
	restored.queue_free()
	DirAccess.remove_absolute(ProjectSettings.globalize_path(temp_path))
	await restricted_knowledge(temp_path)
	await showcase_parity(temp_path)
	for failure in failures: printerr(failure)
	if failures.is_empty(): print("Grimoire author, compile, invalid edit, save, equip and reload passed.")
	quit(0 if failures.is_empty() else 1)


func restricted_knowledge(path: String) -> void:
	var knowledge := Knowledge.new()
	check(not knowledge.attune("keth") and not knowledge.discover("nonexistent"),
		"Unknown words and skipped knowledge stages were accepted")
	check(knowledge.learn_recipe("bridge_push", 1) and not knowledge.learn_recipe("bridge_push", 2),
		"Learned recipes must use a registered revision")
	check(knowledge.word_state("keth") == Knowledge.WordState.UNKNOWN and knowledge.attuned_words().is_empty(),
		"A taught recipe granted its words")
	var taught := knowledge.authorize_recipe("bridge_push", 1)
	check(taught.ok, "Taught Push was rejected with unattuned words")
	var book := Book.new()
	book.save_path = path
	book.knowledge = knowledge
	root.add_child(book)
	book.equip(0)
	book.set_open(true)
	check(not book.preview.text.contains("Attune"), "The Grimoire showed a word denial for unchanged taught Push")
	book.title_edit.text = "On the beam"
	book.save_slot()
	check(not book.opened and book.prepared_plan(0) == taught, "Renaming required the taught recipe's words")
	book.queue_free()
	await process_frame

	var restored := Book.new()
	restored.save_path = path
	restored.knowledge = knowledge
	root.add_child(restored)
	check(restored.slots[0].name == "On the beam" and restored.prepared_plan(0) == taught,
		"Reload discarded a learned working with unattuned words")
	restored.set_open(true)
	restored.phrase_edit.grab_focus()
	restored.phrase_edit.text = "Keth Ghar Torr Tov"
	restored.refresh_preview()
	check(restored.phrase_edit.has_focus(), "Word feedback disturbed expression entry focus")
	restored.save_slot()
	check(restored.opened and restored.prepared_plan(0) == taught and restored.preview.text.contains("Attune"),
		"An unattuned phrase replaced the taught recipe")
	var tiles: Dictionary = restored.get("word_tiles") if restored.get("word_tiles") != null else {}
	check(not tiles.is_empty(), "Grimoire has no Word tiles")
	for word in ["keth", "ghar", "torr", "tov"]:
		var tile: Button = tiles.get(word)
		if tile:
			check(not tile.visible, "An unknown word appeared in the Word tiles")
		check(knowledge.discover(word) and knowledge.word_state(word) == Knowledge.WordState.DISCOVERED,
			"Discovery lost the word state")
		check(knowledge.decipher(word) and knowledge.word_state(word) == Knowledge.WordState.DECIPHERED,
			"Decipherment lost the word state")
		restored.refresh_preview()
		if tile:
			check(tile.visible and tile.text.contains("Unattuned"), "A deciphered tile did not show its lock")
			var previous := restored.phrase_edit.text
			tile.pressed.emit()
			check(restored.phrase_edit.text == previous, "An unattuned tile inserted a word")
		check(not knowledge.attuned_words().has(word), "Decipherment allowed an authored cast")
		check(knowledge.attune(word) and knowledge.word_state(word) == Knowledge.WordState.ATTUNED,
			"Attunement lost the word state")
	if not tiles.is_empty():
		restored.phrase_edit.clear()
		restored.refresh_preview()
		tiles.torr.pressed.emit()
		check(not restored.preview.text.contains("5.00 ae"), "An invalid tile sequence showed a valid preview")
		restored.phrase_edit.clear()
		for word in ["keth", "ghar", "torr", "tov"]:
			var tile: Button = tiles[word]
			tile.grab_focus()
			tile.pressed.emit()
			check(tile.has_focus() and tile.button_pressed, "Inserting a tile lost focus or its selected state")
		check(restored.phrase_edit.text == "Keth Ghar Torr Tov" and restored.preview.text.contains("9.00 ae"),
			"Word tiles did not build the same valid expression as typed authoring")
	restored.save_slot()
	check(not restored.opened and restored.current == 0 and restored.slots[0].get("id") == "authored_0" \
		and restored.prepared_plan(0).get("magnitude") == 2.0, "The attuned edit did not stay on the prepared slot")
	check(knowledge.authorize_recipe("bridge_push", 1) == taught, "Editing the slot changed known recipes")
	restored.set_open(true)
	restored.phrase_edit.text = "Keth Torr Tov"
	restored.save_slot()
	check(restored.slots[0].id == "authored_0" and restored.prepared_plan(0).get("magnitude") == 1.0,
		"An authored edit changed the working ID")
	restored.queue_free()
	await process_frame
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path))


func showcase_parity(path: String) -> void:
	var field_book := Book.new()
	field_book.save_path = path
	field_book.showcase = true
	root.add_child(field_book)
	var slot_count := field_book.slots.size()
	for index in slot_count:
		var source: Dictionary = field_book.slots[index]
		var taught := field_book.prepared_plan(index)
		field_book.set_open(true)
		field_book.slot_list.select(slot_count)
		field_book.edit_slot(slot_count)
		field_book.title_edit.text = "Authored " + source.name
		field_book.phrase_edit.text = source.phrase
		field_book.save_slot()
		check(taught.ok and field_book.current == slot_count and field_book.prepared_plan(slot_count) == taught,
			"Taught and authored plans differ for %s" % source.name)
	field_book.queue_free()
	await process_frame
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path))

