extends Node3D

const Player = preload("res://actors/player.tscn")
const VillageCharacter = preload("res://actors/village_character.gd")
const Aunt = preload("res://assets/library/characters/humanoids/village_witch.glb")
const Hill = preload("res://world/village_hill.gd")
const SummitWitch = preload("res://assets/library/characters/humanoids/village_hill_witch.glb")
const Sister = preload("res://assets/library/characters/humanoids/village_sister.glb")
const Miller = preload("res://assets/library/characters/humanoids/village_miller.glb")
const ChildhoodWeaver = preload("res://assets/library/characters/humanoids/childhood_weaver.glb")
const Dressing = preload("res://world/village_dressing.gd")
const VillageRoute = preload("res://core/campaign/village_route.gd")
const Geometry = preload("res://world/ink_geometry.gd")
const Masonry = preload("res://world/masonry.gd")
const Scenery = preload("res://world/library_scenery.gd")
const Palette = preload("res://rendering/world_palette.gd")
const VILLAGE_SWATCHES := {
	&"sky": Color("#9dabaf"), &"atmospheric_haze": Color("#c1cecb"), &"clouds": Color("#dbdfda"),
	&"meadow": Color("#788a76"), &"grass": Color("#748876"), &"grass_shadows": Color("#3a4e46"),
	&"dirt_path": Color("#a9957b"), &"cobblestone": Color("#a8a59a"), &"soil": Color("#918274"),
	&"cottage_plaster": Color("#bdb9a6"), &"timber": Color("#56483b"), &"roof": Color("#4b5656"),
	&"canopy_shadows": Color("#2b4340"), &"canopy": Color("#48635a"),
	&"leaves": Color("#678371"), &"sunlit_leaves": Color("#95a589"),
	&"leaf_highlights": Color("#b7c0a6"), &"bark": Color("#524941"),
}
const INTERACTION_RANGE := 2.6
const PLACES := {
	"aunt": Vector3(-2.8, 0, 3), "miller": Vector3(2.4, 0, -8.5),
	"witch": Hill.Summit, "stone": Hill.Stone,
	"sister": Vector3(-1.5, 0, 2.1), "forest": Vector3(-3.85, 0, -14.5),
	"hill_bend": Hill.Bend,
}
const NAMES := {"aunt": "Aunt", "miller": "Miller", "witch": "Witch", "stone": "Old stone",
	"sister": "Sister", "forest": "Fallen tree", "hill_bend": "Uphill path"}
const RESUME_POINTS := {
	"siblings_deliver_bread": "sister", "bread_for_home": "miller", "forest_wisp": "sister",
	"help_sister_across": "forest", "bring_sister_to_witch": "hill_bend",
	"attendants_first_lesson": "witch", "report_the_current": "stone", "family_home_again": "witch",
}
const SISTER_FOLLOWS := ["siblings_deliver_bread", "bread_for_home", "forest_wisp", "family_home_again"]
const CARRY_STEPS := ["help_sister_across", "bring_sister_to_witch"]
const WALL_Z := -2.0
const JUMP_TIME := 0.48

var route: VillageRoute
var _player: CharacterBody3D
var _sister: VillageCharacter
var _miller: VillageCharacter
var _sister_jump_from := Vector3.ZERO
var _sister_jump_to := Vector3.ZERO
var _sister_jump_left := 0.0
var _wisp: MeshInstance3D
var _objective := Label.new()
var _prompt := Label.new()
var _dialogue := Label.new()
var _marker := Label3D.new()
var _trace: MeshInstance3D
var _observation_time := 0.0
var _village_time := 0.0
var _materials := {}
var _scene_camera := Camera3D.new()
var _scene_pages: Array = []
var _scene_index := 0
var _scene_focus := Vector3.ZERO
var _scene_time := 0.0
var _scene_text := Label.new()
var _scene_panel := PanelContainer.new()


func _ready() -> void:
	if route == null:
		get_tree().change_scene_to_file.call_deferred("res://scenes/main_menu.tscn")
		return
	var palette := Palette.new()
	add_child(palette)
	palette.use_illustrated_world()
	_build_village()
	_build_hud()
	_player = Player.instantiate()
	_player.stature = 0.72
	_player.carries_staff = false
	_player.appearance_model = ChildhoodWeaver
	var target: String = RESUME_POINTS.get(route.step_id(), route.target_id())
	_player.position = PLACES.get(target, PLACES.aunt) + Vector3(0, 0.04, 2.2)
	_player.position.y = Hill.height_at(_player.position.z) + 0.04
	add_child(_player)
	_player.interact_requested.connect(_interact)
	_scene_camera.fov = 42.0
	add_child(_scene_camera)
	_reset_sister_position()
	_refresh_objective()


func _process(delta: float) -> void:
	if not is_instance_valid(_player):
		return
	_village_time += delta
	_update_miller(delta)
	if not _scene_pages.is_empty():
		_scene_time = minf(_scene_time + delta, 6.0)
		_scene_camera.position = _scene_focus + Vector3(3.1 - 0.65 * smoothstep(0.0, 6.0, _scene_time), 1.7, 3.0)
		_scene_camera.look_at(_scene_focus + Vector3.UP * 0.95)
		var forest := route.target_id() == "forest"
		if forest:
			_animate_wisp()
		var weak := (_scene_index >= 2 if forest else _scene_index == 0)
		_sister.rotation.x = move_toward(_sister.rotation.x, 0.16 if weak else 0.0, delta * 0.45)
		return
	if route.target_id() == "forest":
		_animate_wisp()
	if _trace.visible:
		_observation_time += delta
		_trace.rotation.y = sin(_observation_time * 1.15) * 0.18
	if not _player.has_aim_capture():
		_prompt.text = "Click to look · WASD to move · F8 for menu"
	elif _near_target():
		if _waiting_for_sister():
			_prompt.text = "Wait for your sister to catch up."
		else:
			_prompt.text = "F · Observe" if route.target_id() == "stone" else "F · Interact"
	else:
		_prompt.text = ""


func _unhandled_input(event: InputEvent) -> void:
	if not _scene_pages.is_empty():
		if event.is_action_pressed("interact") or event.is_action_pressed("ui_accept"):
			_continue_scene(false)
			get_viewport().set_input_as_handled()
		elif event.is_action_pressed("ui_cancel"):
			_continue_scene(true)
			get_viewport().set_input_as_handled()
		return
	if event is InputEventKey and event.pressed and not event.echo and event.keycode == KEY_F8:
		_player.release_look()
		get_tree().change_scene_to_file("res://scenes/main_menu.tscn")


func _near_target() -> bool:
	return _marker.visible and _player.position.distance_to(PLACES[route.target_id()]) <= INTERACTION_RANGE


func _interact() -> void:
	if not _scene_pages.is_empty() or not _near_target() or _waiting_for_sister():
		return
	if not route.scene_pages().is_empty():
		_start_scene()
		return
	var line := route.current_line()
	if not route.advance(route.target_id()):
		_dialogue.text = "Checkpoint could not be saved. Press F to try again."
		return
	_dialogue.text = line
	if route.step_id() == "sisters_game" or route.target_id().is_empty():
		_reset_sister_position()
	_refresh_objective()


func _refresh_objective() -> void:
	var target := route.target_id()
	_objective.text = route.objective()
	_marker.visible = PLACES.has(target)
	if _marker.visible:
		_marker.text = NAMES[target]
		_marker.position = PLACES[target] + Vector3.UP * (1.15 if target == "stone" else 2.05)
	_trace.visible = target == "stone"
	_wisp.visible = target == "forest"
	_player.carrying_companion = route.step_id() in CARRY_STEPS
	if _player.carrying_companion:
		_update_carried_sister()


func _physics_process(delta: float) -> void:
	if not is_instance_valid(_player) or not _scene_pages.is_empty():
		return
	if route.step_id() in CARRY_STEPS:
		_update_carried_sister()
		return
	if _sister_jump_left > 0.0:
		_sister_jump_left = maxf(0.0, _sister_jump_left - delta)
		var t := 1.0 - _sister_jump_left / JUMP_TIME
		_sister.position = _sister_jump_from.lerp(_sister_jump_to, t) + Vector3.UP * sin(t * PI) * 0.71
		_sister.airborne_pose()
		return
	var before := _sister.position
	var to_player := (_player.position - before).slide(Vector3.UP)
	if route.step_id() in SISTER_FOLLOWS and to_player.length() > 1.2:
		if _start_sister_jump():
			return
		var speed := clampf(3.4 + (to_player.length() - 2.0) * 0.8, 3.4, 6.65)
		var distance := minf(to_player.length() - 1.2, delta * speed)
		var origin := before + Vector3.UP * 0.30
		for angle: float in [0.0, 0.72, -0.72, 1.38, -1.38]:
			var direction := to_player.normalized().rotated(Vector3.UP, angle)
			var query := PhysicsRayQueryParameters3D.create(origin, origin + direction * (distance + 0.48), 1)
			if get_world_3d().direct_space_state.intersect_ray(query).is_empty():
				_sister.position += direction * distance
				_sister.position.y = Hill.height_at(_sister.position.z)
				break
	_sister.follow_pose(delta, _sister.position - before)


func _start_sister_jump() -> bool:
	var before := _sister.position
	var side := signf(before.z - WALL_Z)
	if absf(before.z - WALL_Z) > 0.94 or absf(before.x - 0.005) > 2.13:
		return false
	if (_player.position.z - WALL_Z) * side >= 0.0:
		return false
	_sister_jump_from = before
	_sister_jump_to = Vector3(before.x, 0, WALL_Z - side * 0.72)
	_sister_jump_left = JUMP_TIME
	_sister.rotation.y = 0.0 if side > 0.0 else PI
	return true


func _update_carried_sister() -> void:
	var yaw: float = _player._rig.rotation.y
	_sister.position = _player.position + Vector3(0.0, 0.43, 0.31).rotated(Vector3.UP, yaw)
	_sister.rotation = Vector3(-0.23, yaw, 0.0)
	_sister.carried_pose()


func _waiting_for_sister() -> bool:
	return route.step_id() in SISTER_FOLLOWS and _sister.position.distance_to(_player.position) > 3.0


func _update_miller(delta: float) -> void:
	var cycle := fposmod(_village_time, 22.0)
	var walk := smoothstep(6.0, 9.0, cycle) * (1.0 - smoothstep(15.0, 18.0, cycle))
	var before := _miller.position
	_miller.position = PLACES.miller + Vector3(1.15, 0.0, 0.42) * walk
	_miller.follow_pose(delta, _miller.position - before)


func _reset_sister_position() -> void:
	var spot: Vector3 = PLACES.sister
	if route.step_id() in SISTER_FOLLOWS:
		spot = _player.position + Vector3(0.8, 0.0, 0.8)
	elif route.target_id() == "stone" or route.step_id() == "report_the_current":
		spot = PLACES.witch + Vector3(0.9, 0, 0.5)
	_sister.position = Vector3(spot.x, Hill.height_at(spot.z), spot.z)


func _start_scene() -> void:
	_scene_pages = route.scene_pages()
	_scene_index = 0
	_scene_time = 0.0
	_player.set_ui_open(true)
	var forest := route.target_id() == "forest"
	_scene_focus = PLACES.forest if forest else PLACES.witch
	_sister.position = _scene_focus + Vector3(0.9, 0, 0.5)
	_sister.rotation = Vector3.ZERO
	_sister.follow_pose(1.0, Vector3.ZERO)
	if forest:
		_animate_wisp()
	_scene_camera.position = _scene_focus + Vector3(3.1, 1.7, 3.0)
	_scene_camera.look_at(_scene_focus + Vector3.UP * 0.95)
	_scene_camera.make_current()
	_marker.hide()
	_objective.hide()
	_prompt.hide()
	_dialogue.hide()
	_scene_panel.show()
	_show_scene_line()


func _animate_wisp() -> void:
	var origin := PLACES.forest + Vector3(-1.25, 1.48, -0.65)
	var target := _sister.position + Vector3.UP * 0.94
	var flight := smoothstep(0.0, 1.4, _scene_time) if _scene_index >= 2 else 0.0
	_wisp.position = origin.lerp(target, flight) + Vector3(0.0, sin(_village_time * 5.0) * 0.12 * (1.0 - flight), 0.0)
	_wisp.scale = Vector3.ONE * (1.0 - 0.78 * flight)
	_wisp.visible = flight < 1.0


func _show_scene_line() -> void:
	if route.target_id() == "forest" and _scene_index == 2:
		_scene_time = 0.0
	var page: Array = _scene_pages[_scene_index]
	_scene_text.text = "%s\n%s" % [page[0], page[1]]


func _continue_scene(skip: bool) -> void:
	if _scene_pages.is_empty():
		return
	if not skip and _scene_index + 1 < _scene_pages.size():
		_scene_index += 1
		_show_scene_line()
		return
	var had_reward := route.climb_reward_earned()
	if not route.advance(route.target_id()):
		_scene_text.text = "Checkpoint could not be saved. Continue to try again."
		return
	_scene_pages = []
	_sister.rotation.x = 0.0
	_scene_panel.hide()
	_dialogue.text = "Uphill carry completed · Strength +1 · Stamina +1" if not had_reward and route.climb_reward_earned() else ""
	_dialogue.show()
	_objective.show()
	_prompt.show()
	(_player.get_node("FollowCamera") as Camera3D).make_current()
	_player.set_ui_open(false)
	_refresh_objective()


func _build_hud() -> void:
	var hud := CanvasLayer.new()
	add_child(hud)
	var frame := MarginContainer.new()
	hud.add_child(frame)
	frame.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	for side in ["left", "top", "right", "bottom"]:
		frame.add_theme_constant_override("margin_" + side, 28)
	frame.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var column := VBoxContainer.new()
	column.mouse_filter = Control.MOUSE_FILTER_IGNORE
	frame.add_child(column)
	column.add_child(_objective)
	var spacer := Control.new()
	spacer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	spacer.size_flags_vertical = Control.SIZE_EXPAND_FILL
	column.add_child(spacer)
	column.add_child(_prompt)
	column.add_child(_dialogue)
	_dialogue.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	for label in [_objective, _prompt, _dialogue]:
		label.add_theme_font_size_override("font_size", 22)
		label.add_theme_color_override("font_outline_color", Color("#18251f"))
		label.add_theme_constant_override("outline_size", 8)
	_prompt.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_dialogue.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_marker.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	_marker.modulate = Color("#f8df9b")
	_marker.font_size = 40
	_marker.pixel_size = 0.0045
	add_child(_marker)
	column.add_child(_scene_panel)
	_scene_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var scene_layout := VBoxContainer.new()
	_scene_panel.add_child(scene_layout)
	scene_layout.add_child(_scene_text)
	_scene_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_scene_text.add_theme_font_size_override("font_size", 24)
	var help := Label.new()
	help.text = "F or Enter · Continue     Esc · Skip"
	help.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	scene_layout.add_child(help)
	_scene_panel.hide()


func _build_village() -> void:
	var environment := WorldEnvironment.new()
	environment.environment = Environment.new()
	var atmosphere := ShaderMaterial.new()
	atmosphere.shader = preload("res://world/clouds.gdshader")
	atmosphere.set_shader_parameter(&"aether_sky", true)
	Geometry.LivingInk.bind_swatches(atmosphere, {&"palette_swatch": &"sky", &"cloud_colour": &"clouds",
		&"haze_colour": &"atmospheric_haze"})
	Geometry.LivingInk.apply_swatches(atmosphere, VILLAGE_SWATCHES)
	var sky := Sky.new()
	sky.radiance_size = Sky.RADIANCE_SIZE_128
	sky.sky_material = atmosphere
	environment.environment.background_mode = Environment.BG_SKY
	environment.environment.sky = sky
	environment.environment.fog_enabled = true
	environment.environment.fog_density = 0.010
	environment.environment.fog_light_color = Color("#a9b7b7")
	environment.environment.fog_sky_affect = 0.0
	environment.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.environment.ambient_light_color = Color("#a7b3b4")
	environment.environment.ambient_light_energy = 0.43
	add_child(environment)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-48, -37, 0)
	sun.light_color = Color("#e3dbcf")
	sun.light_energy = 0.44
	sun.shadow_enabled = true
	sun.directional_shadow_max_distance = 32.0
	sun.shadow_bias = 0.085
	sun.shadow_normal_bias = 0.93
	add_child(sun)
	_block(Vector3(0, -0.27, -7), Vector3(30, 0.5, 40), "", true)
	var meadow := PlaneMesh.new()
	meadow.size = Vector2(130, 130)
	Geometry.node(self, meadow, Geometry.meadow_ink(true, true), Vector3(0, -0.0205, -18), false)
	var lane := Curve3D.new()
	for point in [Vector3(0.6, 0, 12), Vector3(0.15, 0, 4), Vector3(0, 0, -4),
		Vector3(0.55, 0, -11), Vector3(-0.65, 0, -19), Vector3(-1.50, 0, -24)]:
		lane.add_point(point)
	Masonry.flagstones(self, lane, Geometry.ink(0.54, 0.16, 0.0, 0.0, &"dirt_path"))
	for x in [-15.0, 15.0]:
		_block(Vector3(x, 1, -7), Vector3(0.4, 3, 40), "", true)
	_block(Vector3(0, 1, 13), Vector3(30, 3, 0.4), "", true)
	Hill.build(self, VILLAGE_SWATCHES)
	var cottage_sites := [Vector3(-6.5, 0, 3.5), Vector3(6.3, 0, -9.0), Hill.Cottage, Vector3(8, 0, 2)]
	for index in cottage_sites.size():
		var yard := StaticBody3D.new()
		yard.position = cottage_sites[index]
		yard.rotation.y = [0.13, -0.13, 0.22, -0.28][index]
		yard.scale = Vector3.ONE * [1.0, 1.12, 0.96, 0.83][index]
		add_child(yard)
		Masonry.cottage(yard, yard, Vector3.ZERO, index)
		Dressing.light_door(yard, Vector3.ZERO)
		if index in [0, 2]:
			Dressing.light_hearth(yard)
	var painted := {}
	for mesh: MeshInstance3D in find_children("*", "MeshInstance3D", true, false):
		var ink := mesh.material_override as ShaderMaterial
		if ink and not painted.has(ink):
			Geometry.LivingInk.apply_swatches(ink, VILLAGE_SWATCHES)
			if ink.shader == Geometry.INK:
				var brush: float = ink.get_shader_parameter(&"brush_strength")
				ink.set_shader_parameter(&"brush_strength", brush * 0.67)
			painted[ink] = true
	Dressing.dress_lane(self)
	Dressing.cottage_yards(self, lane, VILLAGE_SWATCHES)
	Dressing.remedy_yard(self, Hill.Cottage + Vector3(2.65, 0, 1.9))
	var tree_ground := StaticBody3D.new()
	add_child(tree_ground)
	Dressing.plant_canopy(self, tree_ground, VILLAGE_SWATCHES)
	for index in 8:
		var site := Vector3(index * 0.53 - 1.85, 0.17, -2.0)
		_block(site, Vector3(0.50, 0.38, 0.52), "", true)
		for course in 2:
			var shade: String = ["#7c7869", "#777966", "#8a7d69"][(index + course) % 3]
			var stone := _block(site + Vector3(0, course * 0.18 - 0.09, 0),
				Vector3(0.53, 0.18 + 0.04 * sin(index * 2.1), 0.58 - course * 0.07), shade)
			stone.rotation.y = sin(index * 1.4 + course) * 0.11
	var pine_meshes := Scenery.meshes(Scenery.PINES)
	var pine_ink := ShaderMaterial.new()
	pine_ink.shader = preload("res://world/forest_wash.gdshader")
	pine_ink.set_shader_parameter(&"palette_swatch", Color("#3f766d"))
	for index in 36:
		var side := -1.0 if index % 2 == 0 else 1.0
		var site := Vector3(side * (11.0 + index % 5 * 1.8), 0, 9.0 - index * 1.48)
		if index >= 20:
			site.x = float(index - 28) * 2.8
		var tree := Geometry.node(self, pine_meshes[index % pine_meshes.size()], pine_ink, site, false)
		tree.scale = Vector3.ONE * (0.8 + index % 4 * 0.12)
		tree.rotation.y = index * 1.61
	var aunt := VillageCharacter.new()
	aunt.name = "Aunt"
	aunt.appearance = Aunt
	aunt.position = PLACES.aunt
	aunt.rotation.y = -2.2
	add_child(aunt)
	var witch := VillageCharacter.new()
	witch.name = "Witch"
	witch.appearance = SummitWitch
	witch.position = PLACES.witch
	witch.rotation.y = -2.45
	add_child(witch)
	_miller = VillageCharacter.new()
	_miller.name = "Miller"
	_miller.appearance = Miller
	_miller.position = PLACES.miller
	_miller.rotation.y = -2.0
	add_child(_miller)
	_sister = VillageCharacter.new()
	_sister.name = "Sister"
	_sister.appearance = Sister
	add_child(_sister)
	_trace = _block(Hill.Stone + Vector3(0.14, 0.76, 0.26), Vector3(0.024, 0.48, 0.027), "#97e5dd")
	_trace.rotation.y = 0.62
	var aether := _trace.material_override as StandardMaterial3D
	aether.emission_enabled = true
	aether.emission = Color("#39b5ab")
	var fallen_tree := Geometry.cylinder(self, PLACES.forest + Vector3(-1.56, 0.20, -0.69), 0.21, 0.28,
		3.25, Geometry.ink(0.42, 0.32, 1.0, 0.0, &"bark"), 9)
	fallen_tree.rotation.z = 1.42
	fallen_tree.rotation.y = -0.32
	_wisp = MeshInstance3D.new()
	var globe := SphereMesh.new()
	globe.radius = 0.125
	globe.height = 0.25
	_wisp.mesh = globe
	_wisp.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var wisp_pigment := StandardMaterial3D.new()
	wisp_pigment.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	wisp_pigment.albedo_color = Color("#d4ff9f")
	_wisp.material_override = wisp_pigment
	var glow := OmniLight3D.new()
	glow.light_color = Color("#adf380")
	glow.light_energy = 1.5
	glow.omni_range = 2.1
	_wisp.add_child(glow)
	add_child(_wisp)


func _block(at: Vector3, size: Vector3, colour: String, solid := false) -> MeshInstance3D:
	if solid:
		var body := StaticBody3D.new()
		var collider := CollisionShape3D.new()
		var shape := BoxShape3D.new()
		shape.size = size
		collider.shape = shape
		body.position = at
		body.add_child(collider)
		add_child(body)
	if colour.is_empty():
		return null
	var visual := MeshInstance3D.new()
	var box := BoxMesh.new()
	box.size = size
	visual.mesh = box
	visual.position = at
	visual.material_override = _material(colour)
	add_child(visual)
	return visual


func _material(colour: String) -> StandardMaterial3D:
	if not _materials.has(colour):
		var material := StandardMaterial3D.new()
		material.albedo_color = Color(colour)
		_materials[colour] = material
	return _materials[colour]
