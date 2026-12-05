extends CanvasLayer
signal modal_changed(open: bool)
signal selected(index: int)
signal retry_requested
signal reduced_changed(value: bool)
const Compiler = preload("res://core/magic/compiler.gd")
const Lexicon = preload("res://data/aethari.gd")
const WorldPalette = preload("res://rendering/world_palette.gd")
const INK := Color("#26282a")
const PAPER := Color("#e9e5da")
const MUTED := Color("#acaeaa")
const AETHER := Color("#a6ded8")
const PATH := "user://grimoire.cfg"
var save_path := PATH
var showcase := false
# Stillwater is a practice chapter with an explicitly attuned field vocabulary.
const ATTUNED := ["vael","nyr","keth","torr","tov","draev","kaer","sae","thren","aev","cyr","min","ghar","kyren"]
var slots: Array = []
var current := 1
var opened := false
var reduced := false
var dead := false
var root := Control.new()
var modal := CenterContainer.new()
var sheet := VBoxContainer.new()
var slot_list := OptionButton.new()
var title_edit := LineEdit.new()
var phrase_edit := LineEdit.new()
var preview := Label.new()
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

func _ready() -> void:
	slots = Lexicon.SHOWCASE.duplicate(true) if showcase else Compiler.starters()
	if showcase:
		current = 0
	else:
		slots.append({"id":"practice_crown","name":"Ember Crown","phrase":"Vael Cyr Thren Kaer Sae Aev"})
	var file := ConfigFile.new()
	if file.load(save_path)==OK and file.get_value("book","version",0)==1:
		var stored = file.get_value("book","slots",[])
		if stored is Array and stored.size()<=8:
			for i in stored.size():
				var row = stored[i]
				if row is Dictionary and row.get("name") is String and row.get("phrase") is String and Compiler.authorize_authored(row.phrase,attuned_words()).ok:
					if i<slots.size(): slots[i]=row
					else: slots.append(row)
		current=clampi(file.get_value("book","current",0),0,slots.size()-1)
		reduced=file.get_value("book","reduced",false)
	root.mouse_filter=Control.MOUSE_FILTER_IGNORE
	add_child(root)
	root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	root.add_child(panels)
	panels.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	panels.mouse_filter=Control.MOUSE_FILTER_IGNORE
	var chapter := label("THE FIRST WEAVER",11,INK,false)
	at(panels,chapter,Vector2(39,23))
	typeface(chapter,0.35,2)
	var location := label("Weavers' Field" if showcase else "Stillwater",25,INK,false)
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
	var controls := label("WASD  Move     Space  Jump     C  Dodge     LMB  Cast     1–8  Equip     G  Grimoire     P  Palette     F6  %s" % ("Stillwater" if showcase else "Field"),13,PAPER,false)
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
	sheet.add_child(label("Working name",14,INK,false))
	skin_edit(title_edit)
	sheet.add_child(title_edit)
	title_edit.placeholder_text="Name your working"
	title_edit.max_length=48
	sheet.add_child(label("Aethari expression",14,INK,false))
	skin_edit(phrase_edit)
	sheet.add_child(phrase_edit)
	phrase_edit.max_length=512
	phrase_edit.text_changed.connect(func(_value): refresh_preview())
	sheet.add_child(label("Vael  fire     Nyr  water     Keth  force     Ghar  greater     Min  lesser\nDraev Tov  launch at aim     Torr Tov  push selected object\nCyr Thren  revolving ring     Kaer Sae  bind to self     Aev  sustain",14,INK,false))
	sheet.add_child(preview)
	preview.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	preview.custom_minimum_size=Vector2(525,46)
	style(preview,15,INK,false)
	var actions := HBoxContainer.new()
	sheet.add_child(actions)
	button(actions,"Save & equip",save_slot)
	button(actions,"Return to clearing",func(): set_open(false))
	button(actions,"Retry encounter",func(): retry_requested.emit())
	var effects := CheckButton.new()
	effects.text="Reduced motion and spell particles"
	effects.add_theme_color_override("font_color",INK)
	effects.button_pressed=reduced
	effects.toggled.connect(func(on): reduced=on; persist(); reduced_changed.emit(on))
	sheet.add_child(effects)
	if world_palette:
		_build_palette_inspector(box)
	modal.hide()
	equip(current)
	show_notice("Click to capture the mouse. Approach the arch to face Duskfang.",7)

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
	opened=value
	modal.visible=value and not show_palette
	if palette_panel:
		palette_panel.visible=value and show_palette
	panels.visible=not value
	if modal.visible:
		slot_list.clear()
		for i in slots.size(): slot_list.add_item("%d   %s" % [i+1,slots[i].name])
		if slots.size()<8: slot_list.add_item("+   Inscribe a new working")
		slot_list.select(current)
		edit_slot(current)
		slot_list.grab_focus()
	elif value and palette_picker:
		palette_picker.grab_focus()
	modal_changed.emit(value)

func edit_slot(i: int) -> void:
	if i<slots.size():
		title_edit.text=slots[i].name
		phrase_edit.text=slots[i].phrase
	else:
		title_edit.text=""
		phrase_edit.text=slots[current].phrase
	refresh_preview()

func attuned_words() -> Array:
	return ATTUNED + ["orbis", "roth", "vard", "seth", "locus", "nyris"] if showcase else ATTUNED


func refresh_preview() -> void:
	var plan := Compiler.authorize_authored(phrase_edit.text, attuned_words())
	seal.read_plan(plan)
	if not plan.ok:
		preview.text=plan.error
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
	var plan := Compiler.authorize_authored(phrase_edit.text, attuned_words())
	if not plan.ok: refresh_preview(); return
	var name_text := title_edit.text.strip_edges()
	if name_text.is_empty(): preview.text="Give this working a name."; return
	var i := slot_list.selected
	var entry := {"name":name_text,"phrase":phrase_edit.text.strip_edges(),"id":"authored_%d" % i}
	if i==slots.size(): slots.append(entry)
	else: slots[i]=entry
	equip(i)
	if not persist(): preview.text="Storage unavailable. Working equipped for this session."; return
	set_open(false)
	show_notice("Inscribed and equipped · "+name_text)

func persist() -> bool:
	var file := ConfigFile.new()
	file.set_value("book","version",1)
	file.set_value("book","slots",slots)
	file.set_value("book","current",current)
	file.set_value("book","reduced",reduced)
	return file.save(save_path)==OK

func equip(i: int) -> void:
	if i<0 or i>=slots.size(): return
	current=i
	prepared.text="%02d   %s" % [i+1,slots[i].name]
	panels.working_width=maxf(294,text_width(prepared)+43)
	panels.queue_redraw()
	selected.emit(i)

func _input(event: InputEvent) -> void:
	if not event is InputEventKey or not event.pressed or event.echo: return
	if event.keycode==KEY_ESCAPE and opened:
		set_open(false)
	elif event.keycode==KEY_P and palette_panel and not (opened and get_viewport().gui_get_focus_owner() is LineEdit):
		toggle_palette()
	elif event.keycode in [KEY_G,KEY_K] and not (opened and get_viewport().gui_get_focus_owner() is LineEdit):
		set_open(not opened)
	elif not opened and event.keycode>=KEY_1 and event.keycode<=KEY_8:
		equip(event.keycode-KEY_1)
	elif not opened and dead and event.keycode==KEY_R:
		retry_requested.emit()
	else: return
	get_viewport().set_input_as_handled()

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

