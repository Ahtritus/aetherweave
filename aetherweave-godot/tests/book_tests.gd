extends SceneTree
const Book = preload("res://presentation/grimoire.gd")
const Compiler = preload("res://core/magic/compiler.gd")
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
	restored.queue_free()
	DirAccess.remove_absolute(ProjectSettings.globalize_path(temp_path))
	for failure in failures: printerr(failure)
	if failures.is_empty(): print("Grimoire author, compile, invalid edit, save, equip and reload passed.")
	quit(0 if failures.is_empty() else 1)

