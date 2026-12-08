extends Control

const Village = preload("res://scenes/village_prologue.tscn")
const VillageRoute = preload("res://core/campaign/village_route.gd")
const Store = preload("res://runtime/checkpoint_store.gd")
const AgeOfEmbers = preload("res://presentation/age_of_embers.gd")

@onready var _continue: Button = %ContinueJourney


func _ready() -> void:
	if OS.has_feature("web") or not OS.get_cmdline_user_args().is_empty():
		get_tree().change_scene_to_file.call_deferred("res://scenes/stillwater.tscn")
		return
	get_tree().remove_meta(&"developer_playground")
	Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
	_continue.disabled = not VillageRoute.new().open(true)
	%NewJourney.pressed.connect(_new_journey)
	_continue.pressed.connect(_enter_village.bind(true))
	%ReplaceJourney.confirmed.connect(_enter_village.bind(false))
	%DeveloperPlayground.pressed.connect(_enter_playground)
	%Settings.pressed.connect(%DisplaySettings.popup_centered)
	%Fullscreen.button_pressed = get_window().mode == Window.MODE_FULLSCREEN
	%Fullscreen.toggled.connect(func(enabled: bool):
		get_window().mode = Window.MODE_FULLSCREEN if enabled else Window.MODE_WINDOWED)
	%Exit.pressed.connect(get_tree().quit)
	%ReplayIntro.pressed.connect(_show_opening.bind(func(): %NewJourney.grab_focus()))
	%NewJourney.grab_focus()


func _new_journey() -> void:
	var record := Store.new(VillageRoute.SAVE_PATH).read()
	if record.status in ["loaded", "recovered"]:
		%ReplaceJourney.popup_centered()
	else:
		_enter_village(false)


func _enter_village(resume: bool) -> void:
	var route := VillageRoute.new()
	if not route.open(resume):
		%Notice.text = "Your journey could not be loaded." if resume else "Your journey could not be saved."
		return
	_begin_journey(route, resume)


func _begin_journey(route: VillageRoute, resume: bool) -> void:
	if not resume:
		_show_opening(_open_village.bind(route))
		return
	_open_village(route)


func _show_opening(on_finished: Callable) -> void:
	var intro := AgeOfEmbers.new()
	intro.name = "AgeOfEmbers"
	var menu: Control = %NewJourney.get_parent()
	intro.finished.connect(func():
		intro.hide()
		intro.queue_free()
		menu.show()
		on_finished.call())
	menu.hide()
	add_child(intro)


func _open_village(route: VillageRoute) -> void:
	var village := Village.instantiate()
	village.route = route
	_replace_with(village)


func _enter_playground() -> void:
	get_tree().set_meta(&"developer_playground", true)
	get_tree().change_scene_to_file("res://scenes/showcase.tscn")


func _replace_with(scene: Node) -> void:
	var tree := get_tree()
	hide()
	tree.root.add_child(scene)
	tree.current_scene = scene
	queue_free()
