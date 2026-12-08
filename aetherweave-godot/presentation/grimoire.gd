extends CanvasLayer
signal modal_changed(open: bool)
signal selected(index: int)
signal quick_selected(plan: Dictionary)
signal retry_requested
signal reduced_changed(value: bool)
signal checkpoint_save_requested
signal checkpoint_load_requested
const Compiler = preload("res://core/magic/compiler.gd")
const Lexicon = preload("res://data/aethari.gd")
const Knowledge = preload("res://core/magic/knowledge.gd")
const WorldPalette = preload("res://rendering/world_palette.gd")
const INK := Color("#26282a")
const PAPER := Color("#e9e5da")
const MUTED := Color("#acaeaa")
const AETHER := Color("#a6ded8")
const PATH := "user://grimoire.cfg"
const RECENT_DRAFTS := &"recent_weave_drafts"
const SHIFT_TAP_MS := 180
const SHIFT_PAIR_MS := 340
enum Menu { CLOSED, GRIMOIRE, PREPARED, PALETTE, QUICK_WEAVE }
var save_path := PATH
var showcase := false
var menu_shortcut := false
var emberhart_trial := false
var checkpoint_enabled := false
var checkpoint_status: Label
var effects_toggle: CheckButton
var knowledge: Knowledge
var slots: Array = []
var current := 1
var opened := false
var reduced := false
var dead := false
var root := Control.new()
var modal := CenterContainer.new()
var sheet := VBoxContainer.new()
var prepared_sheet := VBoxContainer.new()
var prepared_options: Array[Button] = []
var quick_weave := preload("res://presentation/quick_weave.gd").new()
var slot_list := OptionButton.new()
var recent_picker := OptionButton.new()
var title_edit := LineEdit.new()
var phrase_edit := LineEdit.new()
var preview := Label.new()
var word_tiles: Dictionary[String, Button] = {}
var word_tile_detail: Label
var hp := Label.new()
var resource := Label.new()
var beast := Label.new()
var hint := Label.new()
var prepared := Label.new()
var seal := preload("res://presentation/book_seal.gd").new()
var notice_timer := 0.0
var panels := preload("res://presentation/field_panels.gd").new()
var world_palette: WorldPalette
var palette_panel: PanelContainer
var palette_picker: OptionButton
var saturation_slider: HSlider
var draft_phrase := ""
var _temporary_name := ""
var _draft_waiting_for_slot := false
var _menu := Menu.CLOSED
var _shift_started := -1
var _last_shift_tap := -1

func _ready() -> void:
	if knowledge == null:
		knowledge = Knowledge.new()
		knowledge.seed_practice(showcase, not checkpoint_enabled)
	slots = Lexicon.SHOWCASE.duplicate(true) if showcase else Compiler.starters()
	if showcase:
		current = 0
	else:
		slots.append({"id":"practice_crown","name":"Ember Crown","phrase":"Vael Cyr Thren Kaer Sae Aev"})
	if not checkpoint_enabled:
		_load_practice_book()
	root.mouse_filter=Control.MOUSE_FILTER_IGNORE
	add_child(root)
	root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	root.add_child(panels)
	panels.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	panels.mouse_filter=Control.MOUSE_FILTER_IGNORE
	var chapter := label("THE FIRST WEAVER",11,INK,false)
	at(panels,chapter,Vector2(39,23))
	typeface(chapter,0.35,2)
	var location := label("Emberhart Trial" if emberhart_trial else ("Weavers' Field" if showcase else "Stillwater"),25,INK,false)
	at(panels,location,Vector2(38,36))
	typeface(location,0.65,0,0.14)
	at(panels,beast,Vector2(32,87))
	style(beast,14,PAPER,false)
	at(panels,prepared,Vector2(40,-148),true)
	style(prepared,23,PAPER,false)
	typeface(prepared,0.55,0,0.12)
	at(panels,hp,Vector2(41,-120),true)
	at(panels,resource,Vector2(175,-120),true)
	style(hp,12,PAPER,false)
	style(resource,12,AETHER,false)
	typeface(hp,0.35,1)
	typeface(resource,0.35,1)
	at(panels,hint,Vector2(31,-74),true)
	style(hint,15,INK,false)
	var route := "F  Inspect     F6  Field"
	if emberhart_trial: route = "F  Retreat / retry     F6  Field"
	elif showcase: route = "F7  Spar     F4  Emberhart     F6  Stillwater"
	if menu_shortcut: route += "     F8  Menu"
	var controls := label("WASD  Move     Space  Jump     C  Dodge     LMB  Cast     1–8  Equip     K  Prepared     V  Weave     G  Grimoire     P  Palette     " + route,13,PAPER,false)
	at(panels,controls,Vector2(30,-37),true)
	panels.controls_width=text_width(controls)
	root.add_child(modal)
	modal.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var shade := ColorRect.new()
	shade.color=Color(0.04,0.05,0.055,0.79)
	root.add_child(shade)
	root.move_child(shade,modal.get_index())
	shade.visible=false
	modal.visibility_changed.connect(func(): shade.visible=modal.visible)
	shade.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var panel := PanelContainer.new()
	modal.add_child(panel)
	var box := StyleBoxFlat.new()
	box.bg_color=PAPER
	box.content_margin_left=28
	box.content_margin_right=28
	box.content_margin_top=19
	box.content_margin_bottom=19
	box.set_border_width_all(2)
	box.border_width_left=7
	box.border_color=INK
	box.shadow_size=1
	box.shadow_offset=Vector2(7,7)
	box.shadow_color=Color("#121414")
	panel.add_theme_stylebox_override("panel",box)
	panel.custom_minimum_size.x=585
	panel.add_child(sheet)
	panel.add_child(prepared_sheet)
	_build_prepared_picker()
	panel.add_child(quick_weave)
	quick_weave.build(self)
	quick_weave.ready_working.connect(_quick_equip)
	quick_weave.open_prepared.connect(func(): _show_menu(Menu.PREPARED))
	quick_weave.open_book.connect(_open_draft_in_book)
	quick_weave.cancelled.connect(func(): set_open(false))
	panel.add_child(seal)
	panel.resized.connect(func(): seal.position=Vector2(panel.size.x-58,47))
	sheet.add_theme_constant_override("separation",8)
	sheet.add_child(label("A E T H A R I   /   F I E L D   N O T E S",12,INK,false))
	var book_title := label("The Grimoire",32,INK,false)
	typeface(book_title,0.7,0,0.16)
	sheet.add_child(book_title)
	skin_button(slot_list,true)
	sheet.add_child(slot_list)
	slot_list.item_selected.connect(edit_slot)
	skin_button(recent_picker, false)
	recent_picker.hide()
	recent_picker.item_selected.connect(func(index):
		if index > 0 and index < recent_picker.item_count:
			_open_draft_in_book(recent_picker.get_item_metadata(index)))
	sheet.add_child(recent_picker)
	sheet.add_child(label("Working name",14,INK,false))
	skin_edit(title_edit)
	sheet.add_child(title_edit)
	title_edit.placeholder_text="Name your working"
	title_edit.accessibility_name = "Working name"
	title_edit.max_length=48
	sheet.add_child(label("Aethari expression",14,INK,false))
	skin_edit(phrase_edit)
	sheet.add_child(phrase_edit)
	phrase_edit.max_length=512
	phrase_edit.accessibility_name = "Aethari expression"
	phrase_edit.text_changed.connect(func(_value): refresh_preview())
	sheet.add_child(preview)
	preview.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	preview.custom_minimum_size=Vector2(525,46)
	style(preview,15,INK,false)
	var actions := HBoxContainer.new()
	sheet.add_child(actions)
	button(actions,"Inscribe & equip" if checkpoint_enabled else "Save & equip",save_slot)
	button(actions,"Return to clearing",func(): set_open(false))
	button(actions,"Retry encounter",func(): retry_requested.emit())
	effects_toggle = CheckButton.new()
	effects_toggle.text="Reduced motion and spell particles"
	effects_toggle.add_theme_color_override("font_color",INK)
	effects_toggle.button_pressed=reduced
	effects_toggle.toggled.connect(func(on): reduced=on; persist(); reduced_changed.emit(on))
	sheet.add_child(effects_toggle)
	if checkpoint_enabled:
		var checkpoint_actions := HBoxContainer.new()
		sheet.add_child(checkpoint_actions)
		button(checkpoint_actions, "Save checkpoint", func(): checkpoint_save_requested.emit())
		button(checkpoint_actions, "Load checkpoint", func(): checkpoint_load_requested.emit())
		checkpoint_status = label("Save at the trail to keep your progress.", 14, INK, false)
		checkpoint_status.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		sheet.add_child(checkpoint_status)
	_build_word_tiles()
	if world_palette:
		_build_palette_inspector(box)
	modal.hide()
	equip(current)
	show_notice("Click to capture the mouse. Approach the arch to face Duskfang.",7)

func _load_practice_book() -> void:
	var file := ConfigFile.new()
	if file.load(save_path) != OK or file.get_value("book", "version", 0) != 1: return
	var stored: Variant = file.get_value("book", "slots", [])
	if stored is Array and stored.size() <= 8:
		for index in stored.size():
			if index > slots.size(): break
			var row := knowledge.validated_working(stored[index])
			if row.is_empty(): continue
			if index < slots.size(): slots[index] = row
			else: slots.append(row)
	var saved_current: Variant = file.get_value("book", "current", current)
	var saved_reduced: Variant = file.get_value("book", "reduced", reduced)
	if saved_current is int: current = clampi(saved_current, 0, slots.size() - 1)
	if saved_reduced is bool: reduced = saved_reduced


func _build_word_tiles() -> void:
	sheet.add_child(label("Word tiles", 16, INK, false))
	word_tile_detail = label("Choose a word to add it to the expression.", 14, INK, false)
	sheet.add_child(word_tile_detail)
	var scroll := ScrollContainer.new()
	scroll.custom_minimum_size.y = 122
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	scroll.follow_focus = true
	sheet.add_child(scroll)
	var grid := GridContainer.new()
	grid.columns = 3
	grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	scroll.add_child(grid)
	for word_id: String in Lexicon.WORD_FAMILIES:
		var tile := Button.new()
		skin_button(tile, false)
		tile.toggle_mode = true
		tile.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		tile.add_theme_font_size_override("font_size", 14)
		var focus := StyleBoxFlat.new()
		focus.draw_center = false
		focus.set_border_width_all(2)
		focus.border_color = Color("#00827b")
		tile.add_theme_stylebox_override("focus", focus)
		tile.pressed.connect(_append_word.bind(word_id))
		tile.focus_entered.connect(func(): word_tile_detail.text = tile.tooltip_text)
		grid.add_child(tile)
		word_tiles[word_id] = tile


func _refresh_word_tiles() -> void:
	if word_tiles.is_empty():
		return
	var words := phrase_edit.text.to_lower().replace("(", " ").replace(")", " ")
	var tokens := Compiler.expression_tokens(words)
	var saw_word := false
	var tile_has_focus := false
	for word_id: String in word_tiles:
		var tile := word_tiles[word_id]
		var stage := knowledge.word_state(word_id)
		tile.visible = stage != Knowledge.WordState.UNKNOWN
		if not tile.visible:
			continue
		saw_word = true
		var title := word_id.capitalize()
		var role: String = Lexicon.WORD_FAMILIES[word_id].capitalize()
		var gloss: String = Lexicon.WORD_GLOSSES[word_id] if stage >= Knowledge.WordState.DECIPHERED else "Undeciphered"
		var state := "Attuned" if stage == Knowledge.WordState.ATTUNED else "Unattuned"
		tile.text = "%s · %s" % [title, gloss if stage != Knowledge.WordState.DECIPHERED else "Unattuned"]
		tile.tooltip_text = "%s · %s · %s · %s" % [title, role, gloss, state]
		tile.accessibility_name = tile.tooltip_text
		tile.set_pressed_no_signal(tokens.has(word_id))
		if tile.has_focus():
			tile_has_focus = true
			word_tile_detail.text = tile.tooltip_text
	if not saw_word:
		word_tile_detail.text = "No words encountered yet."
	elif not tile_has_focus:
		word_tile_detail.text = "Choose a word to add it to the expression."


func _append_word(word_id: String) -> void:
	if knowledge.word_state(word_id) != Knowledge.WordState.ATTUNED:
		_refresh_word_tiles()
		word_tile_detail.text = "Attune %s before adding it to a working." % word_id.capitalize()
		return
	var next_phrase := (phrase_edit.text.strip_edges() + " " + word_id.capitalize()).strip_edges()
	if next_phrase.length() > phrase_edit.max_length:
		_refresh_word_tiles()
		word_tile_detail.text = "The expression has reached its character limit."
		return
	phrase_edit.text = next_phrase
	phrase_edit.caret_column = next_phrase.length()
	refresh_preview()


func apply_checkpoint_loadout(known: Knowledge, workings: Array, index: int, quiet: bool) -> void:
	knowledge = known
	slots = workings
	if get_tree().has_meta(RECENT_DRAFTS):
		get_tree().remove_meta(RECENT_DRAFTS)
	reduced = quiet
	effects_toggle.set_pressed_no_signal(quiet)
	equip(index)
	_refresh_word_tiles()
	reduced_changed.emit(quiet)

func style(node: Label, size: int, color: Color, outline := true) -> void:
	node.add_theme_font_size_override("font_size",size)
	node.add_theme_color_override("font_color",color)
	if outline:
		node.add_theme_constant_override("outline_size",4)
		node.add_theme_color_override("font_outline_color",Color(0.06,0.07,0.08,0.92))
	node.mouse_filter=Control.MOUSE_FILTER_IGNORE

func label(value: String, size: int, color: Color, outline := true) -> Label:
	var node := Label.new()
	node.text=value
	style(node,size,color,outline)
	return node

func text_width(node: Label) -> float:
	return node.get_theme_font("font").get_string_size(node.text,HORIZONTAL_ALIGNMENT_LEFT,-1,node.get_theme_font_size("font_size")).x

func at(parent: Control, node: Control, point: Vector2, bottom := false) -> void:
	parent.add_child(node)
	node.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_LEFT if bottom else Control.PRESET_TOP_LEFT)
	node.offset_left=point.x
	node.offset_top=point.y
	node.offset_right=point.x
	node.offset_bottom=point.y

func typeface(node: Control, weight: float, tracking:=0, slant:=0.0) -> void:
	var face := FontVariation.new()
	face.base_font=ThemeDB.fallback_font
	face.variation_embolden=weight
	face.variation_transform=Transform2D(Vector2.RIGHT,Vector2(-slant,1),Vector2.ZERO)
	face.spacing_glyph=tracking
	node.add_theme_font_override("font",face)

func print_box(fill: Color, edge: Color) -> StyleBoxFlat:
	var box:=StyleBoxFlat.new()
	box.bg_color=fill
	box.set_border_width_all(1)
	box.border_color=edge
	box.content_margin_left=8
	box.content_margin_right=8
	box.content_margin_top=3
	box.content_margin_bottom=3
	return box

func skin_button(node: Button, primary: bool) -> void:
	node.add_theme_stylebox_override("normal",print_box(INK if primary else PAPER,INK))
	node.add_theme_stylebox_override("hover",print_box(Color("#405653"),INK))
	node.add_theme_stylebox_override("pressed",print_box(Color("#303d3a"),INK))
	node.add_theme_color_override("font_color",PAPER if primary else INK)
	node.add_theme_color_override("font_hover_color",PAPER)
	node.add_theme_color_override("font_pressed_color",PAPER)
	node.add_theme_color_override("font_focus_color",PAPER if primary else INK)

func skin_edit(node: LineEdit) -> void:
	node.add_theme_stylebox_override("normal",print_box(Color("#faf7f0"),Color("#706f65")))
	node.add_theme_color_override("font_color",INK)
	node.add_theme_color_override("caret_color",INK)
	node.add_theme_color_override("selection_color",Color("#426e66"))
	node.add_theme_color_override("font_selected_color",Color.WHITE)
	node.add_theme_color_override("font_placeholder_color",Color("#53564e"))

func button(parent: Control, caption: String, action: Callable) -> void:
	var item := Button.new()
	skin_button(item,caption=="Save & equip")
	item.text=caption
	item.pressed.connect(action)
	parent.add_child(item)

func _build_prepared_picker() -> void:
	prepared_sheet.hide()
	prepared_sheet.add_theme_constant_override("separation", 8)
	var heading := label("Prepared workings", 32, INK, false)
	typeface(heading, 0.7, 0, 0.16)
	prepared_sheet.add_child(heading)
	for i in 8:
		var option := Button.new()
		option.alignment = HORIZONTAL_ALIGNMENT_LEFT
		skin_button(option, false)
		option.pressed.connect(_choose_prepared.bind(i))
		prepared_sheet.add_child(option)
		prepared_options.append(option)
	prepared_sheet.add_child(label("Up / Down  Move     Enter  Equip     Esc  Cancel", 14, INK, false))

func _choose_prepared(index: int) -> void:
	if index >= slots.size():
		return
	equip(index)
	_show_menu(Menu.CLOSED)

func _build_palette_inspector(box: StyleBoxFlat) -> void:
	palette_panel = PanelContainer.new()
	palette_panel.add_theme_stylebox_override("panel", box)
	root.add_child(palette_panel)
	palette_panel.set_anchors_and_offsets_preset(Control.PRESET_TOP_RIGHT)
	palette_panel.offset_left = -318
	palette_panel.offset_right = -22
	palette_panel.offset_top = 22
	var settings := VBoxContainer.new()
	palette_panel.add_child(settings)
	settings.add_theme_constant_override("separation", 8)
	settings.add_child(label("Visual palette", 23, INK, false))
	palette_picker = OptionButton.new()
	skin_button(palette_picker, true)
	for preset_name: String in WorldPalette.PRESET_NAMES:
		palette_picker.add_item(preset_name)
	palette_picker.select(world_palette.preset)
	settings.add_child(palette_picker)
	var saturation_value := label("", 14, INK, false)
	settings.add_child(saturation_value)
	saturation_slider = HSlider.new()
	saturation_slider.max_value = 100.0
	saturation_slider.step = 1.0
	saturation_slider.accessibility_name = "World saturation"
	saturation_slider.value = world_palette.saturation * 100.0
	saturation_value.text = "World saturation  %d%%" % roundi(saturation_slider.value)
	settings.add_child(saturation_slider)
	world_palette.look_changed.connect(func(_look: Vector4):
		palette_picker.select(world_palette.preset)
		saturation_slider.set_value_no_signal(world_palette.saturation * 100.0)
		saturation_value.text = "World saturation  %d%%" % roundi(saturation_slider.value))
	palette_picker.item_selected.connect(world_palette.select_preset)
	saturation_slider.value_changed.connect(func(value: float): world_palette.set_world_saturation(value / 100.0))
	var drain := CheckButton.new()
	drain.text = "Preview colour drain"
	for colour in ["font_color", "font_focus_color", "font_hover_color", "font_pressed_color", "font_hover_pressed_color"]:
		drain.add_theme_color_override(colour, INK)
	drain.toggled.connect(func(on: bool):
		var event := {"saturation": 0.0, "lighting": 0.88, "temperature": -0.72, "distortion": 0.22} if on else {}
		world_palette.set_narrative(event, 3.0))
	settings.add_child(drain)
	button(settings, "Return to clearing", func(): set_open(false))
	var pigment := OptionButton.new()
	skin_button(pigment, true)
	for name: String in ["Inert matter", "Architecture", "Terrain", "Living vegetation", "Characters", "Latent Aether", "Enchanted equipment", "Active magic"]:
		pigment.add_item(name)
	settings.add_child(pigment)
	var strength := HSlider.new()
	strength.max_value = 100.0
	strength.step = 1.0
	strength.accessibility_name = "Selected pigment strength"
	var readout := label("", 14, INK, false)
	settings.add_child(readout)
	settings.add_child(strength)
	var refresh := func():
		var channel: StringName = WorldPalette.PIGMENT_CHANNELS[pigment.selected]
		strength.set_value_no_signal(world_palette.channel_saturation(channel) * 100.0)
		readout.text = "Pigment strength  %d%%" % roundi(strength.value)
	pigment.select(0)
	refresh.call()
	pigment.item_selected.connect(func(_index: int): refresh.call())
	world_palette.look_changed.connect(func(_look: Vector4): refresh.call())
	strength.value_changed.connect(func(value: float):
		world_palette.set_channel_saturation(WorldPalette.PIGMENT_CHANNELS[pigment.selected], value / 100.0))
	palette_panel.hide()

func toggle_palette() -> void:
	if palette_panel:
		set_open(not palette_panel.visible, true)

func set_open(value: bool, show_palette := false) -> void:
	var menu := Menu.CLOSED
	if value:
		menu = Menu.PALETTE if show_palette else Menu.GRIMOIRE
	_show_menu(menu)

func _show_menu(menu: Menu) -> void:
	_menu = menu
	_draft_waiting_for_slot = false
	opened = menu != Menu.CLOSED
	sheet.visible = menu == Menu.GRIMOIRE
	seal.visible = sheet.visible
	prepared_sheet.visible = menu == Menu.PREPARED
	quick_weave.visible = menu == Menu.QUICK_WEAVE
	modal.visible = sheet.visible or prepared_sheet.visible or quick_weave.visible
	if palette_panel:
		palette_panel.visible = menu == Menu.PALETTE
	panels.visible = not opened
	if menu == Menu.GRIMOIRE:
		_refresh_recents()
		slot_list.clear()
		for i in slots.size(): slot_list.add_item("%d   %s" % [i+1,slots[i].name])
		if slots.size()<8: slot_list.add_item("+   Inscribe a new working")
		slot_list.select(current)
		edit_slot(current)
		slot_list.grab_focus()
	elif menu == Menu.PREPARED:
		for i in prepared_options.size():
			var option := prepared_options[i]
			option.visible = i < slots.size()
			if option.visible:
				option.text = "%d   %s" % [i + 1, slots[i].name]
		prepared_options[current].grab_focus()
	elif menu == Menu.QUICK_WEAVE:
		quick_weave.start(_quick_choices(), knowledge)
	elif menu == Menu.PALETTE and palette_picker:
		palette_picker.grab_focus()
	modal_changed.emit(opened)

func edit_slot(i: int) -> void:
	if _draft_waiting_for_slot:
		_draft_waiting_for_slot = false
		refresh_preview()
		return
	if i<slots.size():
		title_edit.text=slots[i].name
		phrase_edit.text=slots[i].phrase
	else:
		title_edit.text=""
		phrase_edit.text=slots[current].phrase
	refresh_preview()


func _quick_choices() -> Array[Dictionary]:
	var choices: Array[Dictionary] = []
	var assigned := {}
	for index in slots.size():
		var row: Dictionary = slots[index].duplicate()
		row.slot = index
		choices.append(row)
		assigned[[row.id, row.get("revision", 0)]] = true
	for row in knowledge.learned_workings():
		if not assigned.has([row.id, row.revision]):
			row.slot = -1
			choices.append(row)
	return choices


func _quick_equip(choice: Dictionary, plan: Dictionary) -> void:
	if choice.slot >= 0:
		equip(choice.slot)
	else:
		draft_phrase = choice.phrase if choice.get("draft", false) else ""
		_temporary_name = choice.name
		_update_readied_label()
		quick_selected.emit(plan)
	set_open(false)


func remember_draft(phrase: String) -> void:
	var recents: Array = get_tree().get_meta(RECENT_DRAFTS, [])
	recents.erase(phrase)
	recents.push_front(phrase)
	if recents.size() > 5:
		recents.resize(5)
	get_tree().set_meta(RECENT_DRAFTS, recents)


func _refresh_recents() -> void:
	var recents: Array = get_tree().get_meta(RECENT_DRAFTS, [])
	recent_picker.clear()
	recent_picker.add_item("Recent drafts")
	recent_picker.set_item_disabled(0, true)
	for phrase: String in recents:
		recent_picker.add_item(phrase.left(60) + "…" if phrase.length() > 60 else phrase)
		recent_picker.set_item_metadata(recent_picker.item_count - 1, phrase)
	recent_picker.select(0)
	recent_picker.visible = not recents.is_empty()


func _open_draft_in_book(phrase: String) -> void:
	set_open(true)
	if phrase.is_empty():
		return
	_draft_waiting_for_slot = slots.size() >= 8
	slot_list.select(-1 if _draft_waiting_for_slot else slots.size())
	title_edit.clear()
	phrase_edit.text = phrase
	refresh_preview()
	if _draft_waiting_for_slot:
		preview.text += "\nChoose a prepared slot to replace before saving."
		slot_list.grab_focus()
	else:
		title_edit.grab_focus()

func attuned_words() -> Array:
	return knowledge.attuned_words()


func prepared_plan(index: int) -> Dictionary:
	return knowledge.working_plan(slots[index])


func _unchanged_taught_working() -> Dictionary:
	var index := slot_list.selected
	if index >= 0 and index < slots.size():
		var row: Dictionary = slots[index]
		if row.has("revision") and phrase_edit.text.strip_edges() == row.phrase:
			return row
	return {}


func refresh_preview() -> void:
	_refresh_word_tiles()
	var recipe := _unchanged_taught_working()
	var plan := Compiler.authorize_authored(phrase_edit.text, attuned_words()) if recipe.is_empty() else knowledge.working_plan(recipe)
	seal.read_plan(plan)
	if not plan.ok:
		preview.text=plan.error
		return
	if plan.form == "light":
		var duration := "%.2f ae/s upkeep" % plan.upkeep if plan.upkeep > 0.0 else "%.0f s" % plan.duration
		preview.text = "%s\n%.2f ae   ·   %.0f lm   ·   %.1f m radius   ·   %s" % [
			plan.definition.translation, plan.cost, plan.strength, plan.radius, duration]
		return
	preview.text="%s\n%.2f ae   ·   %s" % [plan.definition.translation if plan.definition.has("translation") else plan.form.capitalize(), plan.cost, ("%.2f ae/s upkeep" % plan.upkeep) if plan.upkeep>0 else "%.1f m reach" % plan.range]
	if plan.form == "bolt":
		preview.text += "\n%.1f impact damage at full strength" % plan.damage
	elif plan.form == "ring":
		preview.text += "\n%.1f damage per second of exposure" % plan.damage
	elif plan.form == "impulse":
		preview.text += "\n%.1f N·s impulse at full strength" % plan.impulse
	elif plan.form == "wall":
		preview.text += "\n%.1f s of projectile cover" % plan.duration

func save_slot() -> void:
	var recipe := _unchanged_taught_working()
	var plan := Compiler.authorize_authored(phrase_edit.text, attuned_words()) if recipe.is_empty() else knowledge.working_plan(recipe)
	if not plan.ok: refresh_preview(); return
	var name_text := title_edit.text.strip_edges()
	if name_text.is_empty(): preview.text="Give this working a name."; return
	var i := slot_list.selected
	if i < 0 or i > slots.size():
		preview.text = "Choose a prepared slot before saving."
		return
	var entry := recipe.duplicate(true)
	if entry.is_empty():
		var id := "authored_%d" % i
		if i < slots.size() and not slots[i].has("revision"): id = slots[i].id
		entry = {"phrase": phrase_edit.text.strip_edges(), "id": id}
	entry.name = name_text
	if i==slots.size(): slots.append(entry)
	else: slots[i]=entry
	equip(i)
	if not persist(): preview.text="Storage unavailable. Working equipped for this session."; return
	set_open(false)
	show_notice("Inscribed and equipped · "+name_text)

func persist() -> bool:
	if checkpoint_enabled: return true
	var file := ConfigFile.new()
	file.set_value("book","version",1)
	file.set_value("book","slots",slots)
	file.set_value("book","current",current)
	file.set_value("book","reduced",reduced)
	return file.save(save_path)==OK

func equip(i: int) -> void:
	if i<0 or i>=slots.size(): return
	current=i
	draft_phrase = ""
	_temporary_name = ""
	_update_readied_label()
	selected.emit(i)


func readied_name() -> String:
	return slots[current].name if _temporary_name.is_empty() else _temporary_name


func _update_readied_label() -> void:
	prepared.text = "%02d   %s" % [current + 1, readied_name()] if _temporary_name.is_empty() else readied_name()
	panels.working_width=maxf(294,text_width(prepared)+43)
	panels.queue_redraw()

func _input(event: InputEvent) -> void:
	if not event is InputEventKey or event.echo: return
	if event.keycode == KEY_SHIFT:
		_read_shift_tap(event.pressed)
		return
	if not event.pressed: return
	_shift_started = -1
	_last_shift_tap = -1
	var editing := opened and get_viewport().gui_get_focus_owner() is LineEdit
	var picking := prepared_sheet.is_visible_in_tree()
	if event.keycode==KEY_ESCAPE and opened:
		set_open(false)
	elif event.is_action_pressed("quick_weave") and not opened:
		_show_menu(Menu.QUICK_WEAVE)
	elif _menu == Menu.QUICK_WEAVE and quick_weave.search.has_focus() and event.keycode == KEY_TAB and not event.shift_pressed:
		if not quick_weave.complete(): return
	elif _menu == Menu.QUICK_WEAVE and quick_weave.search.has_focus() and event.keycode in [KEY_ENTER, KEY_KP_ENTER]:
		quick_weave.confirm()
	elif event.keycode==KEY_P and palette_panel and not editing:
		toggle_palette()
	elif event.keycode == KEY_G and not editing:
		set_open(not sheet.is_visible_in_tree())
	elif event.keycode == KEY_K and not editing:
		_show_menu(Menu.CLOSED if picking else Menu.PREPARED)
	elif event.keycode >= KEY_1 and event.keycode <= KEY_8 and (picking or not opened):
		var index: int = event.keycode - KEY_1
		if picking:
			_choose_prepared(index)
		else:
			equip(index)
	elif not opened and dead and event.keycode==KEY_R:
		retry_requested.emit()
	else: return
	get_viewport().set_input_as_handled()


func _read_shift_tap(pressed: bool) -> void:
	if opened:
		_shift_started = -1
		_last_shift_tap = -1
		return
	var now := Time.get_ticks_msec()
	var moving := not Input.get_vector("move_left", "move_right", "move_forward", "move_back").is_zero_approx()
	if pressed:
		_shift_started = now if not moving else -1
		return
	var brief := _shift_started >= 0 and now - _shift_started <= SHIFT_TAP_MS and not moving
	_shift_started = -1
	if not brief:
		_last_shift_tap = -1
	elif _last_shift_tap >= 0 and now - _last_shift_tap <= SHIFT_PAIR_MS:
		_last_shift_tap = -1
		_show_menu(Menu.QUICK_WEAVE)
		get_viewport().set_input_as_handled()
	else:
		_last_shift_tap = now


func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT:
		_shift_started = -1
		_last_shift_tap = -1


func show_notice(message: String, duration:=2.7) -> void:
	hint.text=message
	panels.notice_width=text_width(hint)
	panels.queue_redraw()
	notice_timer=duration

func update_state(health: float, reserve: float, enemy_hp: float, state: String) -> void:
	var changed := panels.vitality!=ceili(health) or panels.aether!=ceili(reserve)
	panels.vitality=ceili(health)
	panels.aether=ceili(reserve)
	hp.text="VITALITY   %d" % ceili(health)
	resource.text="AETHER   %d" % ceili(reserve)
	beast.text=state
	if not state.is_empty() and enemy_hp>0: beast.text+="   ·   %d" % ceili(enemy_hp)
	var width := text_width(beast) if not state.is_empty() else 0.0
	if changed or panels.enemy_width!=width:
		panels.enemy_width=width
		panels.queue_redraw()

func _process(dt: float) -> void:
	notice_timer-=dt
	if notice_timer<=0 and not hint.text.is_empty():
		hint.text=""
		panels.notice_width=0
		panels.queue_redraw()

