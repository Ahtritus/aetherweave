extends VBoxContainer
## Name search and temporary composition inside the shared spellbook modal.

signal ready_working(choice: Dictionary, plan: Dictionary)
signal open_book(phrase: String)
signal open_prepared
signal cancelled

const Query := preload("res://core/magic/weave_query.gd")
const Knowledge := preload("res://core/magic/knowledge.gd")

var search := LineEdit.new()
var results := ItemList.new()
var reading: Label
var ready_button := Button.new()
var _choices: Array[Dictionary] = []
var _candidate: Dictionary
var _known: Knowledge


func build(book: CanvasLayer) -> void:
	hide()
	add_theme_constant_override("separation", 10)
	var title: Label = book.label("Quick Weave", 32, book.INK, false)
	book.typeface(title, 0.7, 0, 0.16)
	add_child(title)
	book.skin_edit(search)
	search.placeholder_text = "Search workings or enter Aethari"
	search.max_length = 512
	add_child(search)
	search.text_changed.connect(func(_value): _refresh())
	search.text_submitted.connect(func(_value): confirm())
	results.custom_minimum_size = Vector2(525, 128)
	results.add_theme_stylebox_override("panel", book.print_box(Color("#dedad0"), book.INK))
	results.add_theme_color_override("font_color", book.INK)
	results.add_theme_color_override("font_selected_color", Color.WHITE)
	results.add_theme_stylebox_override("selected", book.print_box(book.INK, book.INK))
	results.add_theme_stylebox_override("selected_focus", book.print_box(book.INK, book.INK))
	results.add_theme_constant_override("v_separation", 7)
	add_child(results)
	results.item_selected.connect(_select_result)
	results.item_activated.connect(func(index):
		_select_result(index)
		confirm())
	var help: Label = book.label("Tab  Complete or move     Enter  Ready     Esc  Cancel", 13, book.INK, false)
	add_child(help)
	reading = book.label("", 15, book.INK, false)
	reading.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	reading.custom_minimum_size = Vector2(525, 74)
	add_child(reading)
	var actions := HBoxContainer.new()
	add_child(actions)
	ready_button.text = "Ready"
	book.skin_button(ready_button, true)
	ready_button.pressed.connect(confirm)
	actions.add_child(ready_button)
	book.button(actions, "Prepared", func(): open_prepared.emit())
	book.button(actions, "Grimoire", func():
		var choice: Dictionary = _candidate.get("choice", {})
		open_book.emit(choice.phrase if choice.get("draft", false) else ""))
	book.button(actions, "Cancel", func(): cancelled.emit())


func start(choices: Array[Dictionary], knowledge: Knowledge) -> void:
	_choices = choices
	_known = knowledge
	search.clear()
	_refresh()
	search.grab_focus()


func complete() -> bool:
	var suggestion: String = _candidate.get("suggestion", "")
	if suggestion.is_empty():
		return false
	search.text = suggestion
	search.caret_column = search.text.length()
	_refresh()
	return true


func _select_result(index: int) -> void:
	search.text = results.get_item_text(index)
	search.caret_column = search.text.length()
	_candidate = Query.resolve(search.text, _choices, _known)
	_update_reading()


func _refresh() -> void:
	_candidate = Query.resolve(search.text, _choices, _known)
	results.clear()
	for choice in _choices:
		if Query.matches(choice, search.text):
			results.add_item(choice.name)
	results.visible = results.item_count > 0
	_update_reading()


func _update_reading() -> void:
	var plan: Dictionary = _candidate.get("plan", {})
	ready_button.disabled = not plan.get("ok", false)
	if plan.is_empty():
		reading.text = "Choose a working by name or enter an attuned expression."
	elif not plan.ok:
		reading.text = plan.error
	else:
		var target: String = {"impulse": "Aimed object", "bolt": "Aim", "wall": "Ground placement",
			"ring": "Self" if plan.get("bound", false) else "Casting position", "light": "Self"}.get(plan.form, "Aim")
		var charge := "%s  ·  %.2f ae" % [target, plan.cost]
		if plan.upkeep > 0.0:
			charge += "  ·  %.2f ae/s upkeep" % plan.upkeep
		elif plan.range > 0.0:
			charge += "  ·  %.1f m reach" % plan.range
		var expression: String = _candidate.choice.phrase
		reading.text = "%s\n%s\n%s" % [expression, plan.definition.translation, charge]


func confirm() -> void:
	_refresh()
	if not ready_button.disabled:
		ready_working.emit(_candidate.choice, _candidate.plan)
