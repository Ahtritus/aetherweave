extends Control

signal finished

const ART := preload("res://assets/story/age-of-embers.webp")
const BOOK := [
	["Before the First Word", "Before there were kingdoms, before there were stars, there was Aether. Without name. Without shape. Without end. From its endless currents, existence learned to hold a form."],
	["Those Who Spoke", "The first to awaken shaped mountains with thought and rivers with gesture. We called them gods. And when they spoke, the world obeyed. In time, they taught us to speak."],
	["The Sundering", "But a word learned may become a word changed. What was given became coveted. What was sacred became contested. Then came the Sundering. The heavens fell silent, and the colour drained from the world."],
	["The Age of Mortals", "Kingdoms rose from the ashes. Weavers learned the old Words, and academies grew around what they remembered. The gods were gone. Their cities crumbled, their names faded, and their kingdoms became dust.\nBut the Aether remained.\nAnd mankind learned to speak."],
]

var _page := 0
var _art := TextureRect.new()
var _title := Label.new()
var _caption := Label.new()
var _timer := Timer.new()
var _plate_window := Control.new()
var _crossfade: Tween
var _dust := ShaderMaterial.new()
var _back: Button
var _next: Button
var _finished := false


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var background := ColorRect.new()
	background.color = Color("#171c1b")
	add_child(background)
	background.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var margins := MarginContainer.new()
	add_child(margins)
	margins.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	for side in ["left", "right", "top", "bottom"]:
		margins.add_theme_constant_override("margin_" + side, 32)
	var stack := VBoxContainer.new()
	stack.add_theme_constant_override("separation", 12)
	margins.add_child(stack)
	_art.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_art.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	_plate_window.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_plate_window.clip_contents = true
	stack.add_child(_plate_window)
	_plate_window.add_child(_art)
	_art.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var motes := ColorRect.new()
	motes.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_dust.shader = preload("res://presentation/manuscript_dust.gdshader")
	motes.material = _dust
	_plate_window.add_child(motes)
	motes.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_title.add_theme_font_size_override("font_size", 30)
	_title.add_theme_color_override("font_color", Color("#efcf95"))
	stack.add_child(_title)
	_caption.custom_minimum_size = Vector2(0, 104)
	_caption.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_caption.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_caption.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_caption.add_theme_font_size_override("font_size", 22)
	stack.add_child(_caption)
	var buttons := HBoxContainer.new()
	buttons.alignment = BoxContainer.ALIGNMENT_CENTER
	buttons.add_theme_constant_override("separation", 12)
	stack.add_child(buttons)
	_back = _button(buttons, "Back", func(): _show_page(_page - 1))
	var pause := _button(buttons, "Pause", func(): _timer.paused = not _timer.paused)
	pause.pressed.connect(func(): pause.text = "Play" if _timer.paused else "Pause")
	_next = _button(buttons, "Next", _advance)
	_button(buttons, "Skip intro", _finish)
	add_child(_timer)
	_timer.one_shot = true
	_timer.timeout.connect(_advance)
	_show_page(0)
	_next.grab_focus()


func _process(_delta: float) -> void:
	var progress := clampf(1.0 - _timer.time_left / _timer.wait_time, 0.0, 1.0)
	_art.pivot_offset = _art.size * Vector2(0.52, 0.56)
	_art.scale = Vector2.ONE * lerpf(1.0, 1.09, smoothstep(0.0, 1.0, progress))
	_art.position = Vector2(-12.0 * progress, 0.0)
	_dust.set_shader_parameter(&"page_progress", progress)


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("ui_cancel"):
		get_viewport().set_input_as_handled()
		_finish()


func _button(parent: Control, label: String, action: Callable) -> Button:
	var button := Button.new()
	button.text = label
	button.custom_minimum_size = Vector2(124, 40)
	button.pressed.connect(action)
	parent.add_child(button)
	return button


func _show_page(index: int) -> void:
	_page = index
	var plate := AtlasTexture.new()
	plate.atlas = ART
	var half := ART.get_size() * 0.5
	plate.region = Rect2(Vector2(index % 2, index >> 1) * half, half)
	plate.filter_clip = true
	_art.texture = plate
	if _crossfade:
		_crossfade.kill()
	_art.modulate.a = 0.0
	_crossfade = create_tween()
	_crossfade.tween_property(_art, "modulate:a", 1.0, 0.6)
	_title.text = BOOK[index][0]
	_caption.text = BOOK[index][1]
	_back.disabled = index == 0
	_next.text = "Begin journey" if index == BOOK.size() - 1 else "Next"
	_timer.start(20.0 if index == BOOK.size() - 1 else 16.0)


func _advance() -> void:
	if _page + 1 < BOOK.size():
		_show_page(_page + 1)
	else:
		_finish()


func _finish() -> void:
	if _finished:
		return
	_finished = true
	_timer.stop()
	finished.emit()
