extends Node3D

const World = preload("res://world/clearing.gd")
const Traveller = preload("res://actors/player.tscn")
const Beast = preload("res://actors/hollowfang.tscn")
const Field = preload("res://runtime/field.gd")
const Book = preload("res://presentation/grimoire.gd")
const Compiler = preload("res://core/magic/compiler.gd")
const Bench = preload("res://runtime/benchmark.gd")
const Manifestation = preload("res://presentation/manifestation.gd")
const WorldPalette = preload("res://rendering/world_palette.gd")
const SkinnedWeaver = preload("res://actors/skinned_weaver.gd")
const CheckpointStudy = preload("res://runtime/checkpoint_study.gd")
const Emberhart = preload("res://actors/emberhart.gd")
const Sporewisp = preload("res://actors/sporewisp.gd")
const AUDIO := {"heat":preload("res://assets/audio/magical_1.ogg"),"water":preload("res://assets/audio/magical_3.ogg"),"force":preload("res://assets/audio/magical_4.ogg"),"hit":preload("res://assets/audio/chop.ogg"),"book":preload("res://assets/audio/bookFlip1.ogg"),"step":preload("res://assets/audio/footstep00.ogg"),"swish":preload("res://assets/audio/cloth3.ogg")}
const SPAWN := Vector3(0,0.05,5)
const DEN := Vector3(0.6,0.05,-5.4)
const FIELD_SPAWN := Vector3(0, 0.05, 9)
const FIELD_DENS := [Vector3(-3.5, 0.05, -9.0), Vector3(4.0, 0.05, -12.0)]
const RIVAL_SPAWN := Vector3(0, 0.05, -13.5)
const SPAR_SPAWN := Vector3(0, 0.05, 0.5)
const SPAR_VITALITY_FLOOR := 1.0
const RIVAL_RESERVE := 45.0
const SPOREWISP_RESERVE := 20.0
const EMBERHART_SPAWN := Vector3(0, 0.04, -1.5)
const EMBERHART_REWARD := &"emberhart_trial_reward"
const MAX_SOUND_VOICES := 6
@export var showcase := false
@export var emberhart_trial := false
@export var environment_candidate := false
@export var bright_art := true
var player = Traveller.instantiate()
var enemy = Beast.instantiate()
var field := Field.new()
var book := Book.new()
var bench := Bench.new()
var plan: Dictionary
var tonic := 2
var step_timer := 0.0
var live_audio := false
var _voices: Array[AudioStreamPlayer] = []
var initial_props := {}
var clearing: Node3D
var palette := WorldPalette.new()
var press := preload("res://rendering/press.gd").new()
var keeper := preload("res://actors/traveller_rig.gd").new()
var _skinned_keeper: SkinnedWeaver
var _warm_effect_material: Material
var _pack: Array[CharacterBody3D] = []
var _sporewisp: Sporewisp
var _rival: CharacterBody3D
var _rival_arrived := false
var _showcase_started := false
var _spar_result := ""
var _boss: Emberhart
var _boss_result := ""
var _playground := false
var _repeat_waves := false
var _next_wave_in := 3.0
var checkpoint_study: CheckpointStudy
var _render_study_callback: JavaScriptObject

func _ready() -> void:
	_playground = get_tree().has_meta(&"developer_playground")
	bench.configure_native_viewport(get_window())
	if not showcase and not get_tree().has_meta(&"showcase_entered") and ("--showcase" in OS.get_cmdline_user_args() or
			(OS.has_feature("web") and JavaScriptBridge.eval("new URLSearchParams(location.search).has('showcase')", true))):
		set_process(false)
		set_process_input(false)
		for unused: Node in [player, enemy, field, book, bench, palette, press, keeper]:
			unused.free()
		get_tree().change_scene_to_file.call_deferred("res://scenes/showcase.tscn")
		return
	if showcase:
		get_tree().set_meta(&"showcase_entered", true)
	clearing = preload("res://world/showcase_field.gd").new() if showcase else World.new()
	clearing.environment_candidate = environment_candidate and not showcase
	if showcase:
		clearing.ranged_cover = not emberhart_trial
		clearing.illustrated_detail = _playground
	add_child(clearing)
	palette.bright_art = bright_art
	if showcase and bright_art:
		palette.set_scene_swatches({&"sky": Color("#6C9EE0"), &"atmospheric_haze": Color("#ABC8EB"),
			&"cool_shadows": Color("#526FC2"), &"sunlight": Color("#FFDBA3"), &"grass": Color("#559B66"),
			&"meadow": Color("#4A815D"), &"distant_mountains": Color("#5D78AF")})
	palette.look_changed.connect(func(look: Vector4):
		clearing.set_palette_lighting(look, look.x)
		field.aether_light_chroma = palette.active_aether_saturation())
	palette.swatches_changed.connect(clearing.set_region_swatches)
	add_child(palette)
	if _playground:
		palette.use_illustrated_world()
	add_child(press)
	if OS.has_feature("web") and DisplayServer.get_name() != "headless":
		set_process(false)
		set_process_input(false)
		await _warm_web_effects()
		set_process(true)
		set_process_input(true)
	keeper.keeper=true
	keeper.position=Vector3(2.6,0.02,1.6)
	keeper.rotation.y=1.65
	if not showcase:
		add_child(keeper)
	else:
		keeper.free()
	player.position = FIELD_SPAWN if showcase else SPAWN
	add_child(player)
	if showcase or Bench.requested_skin_profile().is_empty():
		player.set_skinned_appearance(true)
	enemy.position = FIELD_DENS[0] if showcase else DEN
	enemy.target=player
	add_child(enemy)
	for actor in ([player, enemy] if showcase else [player, enemy, keeper]):
		var contact:=MeshInstance3D.new()
		var footprint:=PlaneMesh.new()
		footprint.size=Vector2(.95,1.50) if actor==enemy else Vector2(.95,.75)
		var ink:=ShaderMaterial.new()
		ink.shader=preload("res://rendering/contact.gdshader")
		contact.material_override=ink
		contact.mesh=footprint
		contact.position.y=.042
		contact.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		actor.add_child(contact)
	# Reference-only route used to compare the original enemy-free Stillwater study.
	if not showcase and OS.has_feature("web") and JavaScriptBridge.eval("new URLSearchParams(location.search).has('study')",true):
		enemy.hide()
		enemy.process_mode=Node.PROCESS_MODE_DISABLED
		enemy.collision_layer=0
		player.position=Vector3(0.35,0.01,5.1)
	enemy.add_to_group("combatant")
	player.add_to_group("combatant")
	for prop in get_tree().get_nodes_in_group("movable"):
		initial_props[prop]=prop.global_transform
	add_child(field)
	field.natural_water_contact = clearing.is_natural_water_contact
	field.register_caster(player,true)
	book.showcase = showcase
	book.menu_shortcut = _playground
	book.emberhart_trial = emberhart_trial
	if not showcase and (checkpoint_study != null or CheckpointStudy.requested()):
		if checkpoint_study == null: checkpoint_study = CheckpointStudy.new(self)
		book.checkpoint_enabled = true
	if showcase:
		book.save_path = "user://showcase_grimoire.cfg"
		field.regen_rate = 4.0
		if emberhart_trial: _setup_emberhart()
		else: _setup_showcase()
	book.selected.connect(select)
	book.quick_selected.connect(func(working: Dictionary): plan = working)
	book.modal_changed.connect(modal)
	book.reduced_changed.connect(reduce)
	book.retry_requested.connect(_return_to_trail)
	book.world_palette = palette
	add_child(book)
	reduce(book.reduced)
	player.cast_requested.connect(_cast_readied)
	player.interact_requested.connect(inspect)
	player.dodge_started.connect(press.dodge)
	player.damaged.connect(func(_amount):
		sound("hit", -11)
		book.show_notice("Hit · Dodge out of the attack line" if showcase else "Duskfang struck · Dodge sideways as it lowers its head"))
	player.defeated.connect(_player_defeated)
	if not showcase:
		enemy.defeated.connect(_duskfang_defeated)
	enemy.state_changed.connect(func(state): 
		if state==2: sound("swish",-8,0.48))
	field.notice.connect(book.show_notice)
	field.cast_started.connect(func(caster, working):
		if caster == player and player.has_skinned_appearance():
			var strength := 0.28 + float(working.get("magnitude", 1.0)) * 0.21
			player._skinned.flash_aether(StringName(working.essence), strength * (0.40 if book.reduced else 1.0)))
	field.manifested.connect(func(p,kind,_point,_dir):
		if kind in ["impact", "aftermath"]: clearing.disturb_water(_point)
		var heavy: bool = kind == "impact" and Manifestation.is_heavy_contact(p)
		if kind in ["seal", "impact"] and DisplayServer.get_name() != "headless":
			press.pulse(_point, kind, float(p.get("magnitude", 1.0)), heavy)
		if kind=="seal": sound(p.essence if AUDIO.has(p.essence) else "water",-13)
		if kind=="impact": sound("hit", -12 if heavy else -18, 0.83 if heavy else 1.30))
	_prepare_presentation()
	if not showcase and OS.has_feature("web") and JavaScriptBridge.eval(
			"new URLSearchParams(location.search).has('render-study') && new URLSearchParams(location.search).has('study')", true):
		_install_render_study()
	add_child(bench)
	if emberhart_trial: _boss_result = "ready"
	if checkpoint_study:
		checkpoint_study.start()
	elif emberhart_trial:
		book.show_notice("Click to begin the Emberhart trial · F6 to return to the field", 6.0)
	else:
		book.show_notice("F7 · Friendly spar     F4 · Emberhart     F6 · Stillwater" if showcase else "F6 · Visit the Weavers' Field", 6.0)
	print("STILLWATER_READY ",Time.get_ticks_msec()," ms")
	if "--benchmark" in OS.get_cmdline_user_args(): bench.call_deferred("start",self)


func _exit_tree() -> void:
	if _render_study_callback:
		JavaScriptBridge.get_interface("window").weaverRenderStudy = null


func _prepare_presentation() -> void:
	pass


func _install_render_study() -> void:
	# Only the opt-in, enemy-free browser study exposes these comparison controls.
	var initial_msaa := get_viewport().msaa_3d
	var initial_shadow_mode: int = clearing._sun.directional_shadow_mode
	var viewport := get_viewport().get_viewport_rid()
	RenderingServer.viewport_set_measure_render_time(viewport, true)
	_render_study_callback = JavaScriptBridge.create_callback(func(args: Array):
		if args.size() != 1: return
		var profile: String = args[0]
		if profile not in ["baseline", "shadows-off", "one-shadow", "two-shadows", "msaa-off", "grass-off", "contours-off",
				"balanced", "lean", "world-off", "actors-off", "weaver-off", "keeper-off", "mist-off", "world-and-actors-off",
				"weaver-source-material", "weaver-face-off", "weaver-staff-off", "weaver-frozen", "weaver-no-skeleton"]:
			return
		retry()
		var balanced := profile in ["balanced", "lean"]
		var sun: DirectionalLight3D = clearing._sun
		sun.shadow_enabled = profile not in ["shadows-off", "lean"]
		sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL if balanced or profile == "one-shadow" else initial_shadow_mode
		if profile == "two-shadows":
			sun.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
		get_viewport().msaa_3d = Viewport.MSAA_DISABLED if balanced or profile == "msaa-off" else initial_msaa
		clearing.set_ground_cover(0.0 if profile == "grass-off" else (0.55 if balanced else 1.0))
		press.visible = profile not in ["contours-off", "lean"]
		clearing.visible = profile not in ["world-off", "world-and-actors-off"]
		player.visible = profile not in ["actors-off", "weaver-off", "world-and-actors-off"]
		keeper.visible = profile not in ["actors-off", "keeper-off", "world-and-actors-off"]
		if player.has_skinned_appearance():
			player._skinned.set_render_study(profile)
		for layer in get("mist_layers"):
			layer.visible = profile not in ["mist-off", "world-off", "world-and-actors-off"]
		print("WEAVER_RENDER_STUDY ", JSON.stringify({"profile": profile, "shadows": sun.shadow_enabled,
			"shadow_mode": sun.directional_shadow_mode, "msaa": get_viewport().msaa_3d, "contours": press.visible,
			"world": clearing.visible, "weaver": player.visible, "keeper": keeper.visible,
			"mist": profile not in ["mist-off", "world-off", "world-and-actors-off"],
			"vegetation": clearing.vegetation_counts()})))
	JavaScriptBridge.get_interface("window").weaverRenderStudy = _render_study_callback


func _warm_web_effects() -> void:
	var started := Time.get_ticks_msec()
	var target := SubViewport.new()
	target.size = Vector2i(64, 64)
	target.world_3d = World3D.new()
	target.msaa_3d = get_viewport().msaa_3d
	target.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(target)
	var camera := Camera3D.new()
	camera.position = Vector3(0.0, 0.6, 4.5)
	camera.environment = get_world_3d().environment
	target.add_child(camera)
	camera.look_at(Vector3.ZERO)
	camera.make_current()

	var water := {"essence": "water", "magnitude": 1.0, "radius": 0.65, "width": 0.8, "height": 1.2}
	var fire := {"essence": "heat", "shape": "sphere", "magnitude": 2.0, "radius": 0.65}
	# Draw the committed formation, both projectile meshes and a developed impact.
	# The program variants depend on geometry as well as the shared materials.
	var samples := [[water, "seal", Field.FORMATION_TIME, 0.09], [water, "bolt", 0.0, 0.0],
		[fire, "seal", Field.FORMATION_TIME, 0.09], [fire, "bolt", 0.0, 0.0],
		[water, "impact", 0.0, 0.16], [fire, "impact", 0.0, 0.16],
		[water, "ring", 0.0, 0.5], [water, "wall", 0.0, 0.0],
		[{"essence": "force", "magnitude": 1.0}, "push", 0.0, 0.0]]
	for index in samples.size():
		var inputs: Array = samples[index]
		var sample := Manifestation.new()
		target.add_child(sample)
		sample.position = Vector3(0.85 * (index % 3 - 1), 0.50 - 0.65 * floorf(index / 3.0), 0.0)
		sample.setup(inputs[0], inputs[1], Vector3.BACK, false, inputs[2])
		sample.set_presentation_budget(6, false)
		if float(inputs[3]) > 0.0:
			sample._process(inputs[3])
		sample.set_process(false)
		if inputs[0].essence == "water" and inputs[1] == "bolt":
			# Keep the prepared particle and projectile shader alive after cleanup.
			_warm_effect_material = sample.accent

	# Keep the viewport drawing while CPU particles advance on process frames.
	for _draw in 3:
		await RenderingServer.frame_post_draw
	var draws := target.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)
	target.queue_free()
	print("STILLWATER_EFFECT_WARMUP ", Time.get_ticks_msec() - started, " ms; last draw calls ", draws)

func select(index: int) -> void:
	plan = book.prepared_plan(index)

func _cast_readied() -> void:
	if _spar_result not in ["", "active"] or _boss_result not in ["", "active"]:
		return
	var committed := Callable()
	if not book.draft_phrase.is_empty():
		committed = book.remember_draft.bind(book.draft_phrase)
	field.cast(plan, player, player.aim_ray(), committed)

func inspect() -> void:
	if emberhart_trial:
		if _boss_result == "active": _end_emberhart("retreated")
		else: _start_emberhart()
		return
	if showcase:
		if not _spar_result.is_empty():
			if _spar_result == "active": _end_spar("retreated")
			else: _start_spar()
			return
		book.show_notice("Weavers' Field · Use the stone wall or Water Wall against a bolt. Push interrupts a tell.", 5.0)
		return
	if player.global_position.distance_to(keeper.global_position)<2.65:
		book.show_notice("Pond keeper · “When its shoulders fall, step aside. Then cast.”",5)
		return
	var aim: Dictionary=player.aim_ray()
	var hit:=field.ray(aim.origin,aim.origin+aim.direction*8,player)
	var obj: Node=hit.get("collider")
	if obj and obj.is_in_group("movable"): book.show_notice("%s · %.1f kg · Keth Torr Tov can move it" % [obj.name,obj.mass])
	elif obj==enemy: book.show_notice("Duskfang · Watch its shoulders before the lunge")
	else: book.show_notice("Seek Duskfang near the stone arch")

func modal(open: bool) -> void:
	player.set_ui_open(open)
	field.set_physics_process(not open and _spar_result in ["", "active"] and _boss_result in ["", "active"])
	enemy.set_physics_process(not open and not emberhart_trial)
	if _boss: _boss.set_physics_process(not open and _boss_result == "active")
	for beast in _pack:
		beast.set_physics_process(not open)
	if _rival:
		_rival.set_physics_process(not open)
	sound("book",-14)

func reduce(on: bool) -> void:
	clearing.set_reduced_motion(on)
	player.reduced_motion=on
	enemy.reduced_motion=on
	for beast in _pack:
		beast.reduced_motion = on
	if _rival:
		_rival.reduced_motion = on
	if _boss: _boss.reduced_motion = on
	field.reduced=on
	press.set_reduced(on)

func retry() -> void:
	field.reset()
	player.reset_at(FIELD_SPAWN if showcase else SPAWN)
	enemy.reset_at(FIELD_DENS[0] if showcase else DEN)
	if emberhart_trial:
		enemy.collision_layer = 0
		_boss.reset_at(EMBERHART_SPAWN, _boss_result == "active")
	elif showcase:
		_spar_result = ""
		player.vitality_floor = 0.0
		_rival.vitality_floor = 0.0
		_pack[1].reset_at(FIELD_DENS[1])
		for beast in _pack:
			beast.show()
			beast.collision_layer = 2
			beast.add_to_group("combatant")
			beast.target = null
		_rival.reset_at(RIVAL_SPAWN)
		_rival_arrived = false
		_showcase_started = false
	for prop in initial_props:
		prop.global_transform=initial_props[prop]
		prop.linear_velocity=Vector3.ZERO
		prop.angular_velocity=Vector3.ZERO
		prop.set_meta("wet",false)
		prop.set_meta("burning",false)
	tonic=2
	book.dead=false
	book.set_open(false)
	_clear_combat_feedback()
	book.show_notice("Encounter reset · Click to capture")

func _return_to_trail() -> void:
	if checkpoint_study:
		checkpoint_study.return_to_trail()
	elif emberhart_trial:
		_start_emberhart()
	elif not _spar_result.is_empty():
		_end_spar("retreated")
		book.set_open(false)
	else:
		retry()

func _duskfang_defeated() -> void:
	if checkpoint_study:
		checkpoint_study.record_victory()
	else:
		book.show_notice("The clearing falls quiet. Open the Grimoire to retry or keep weaving.", 9999)

func _player_defeated() -> void:
	if _boss_result == "active": _end_emberhart("defeated")
	book.dead = true
	book.show_notice("Defeated · Press R to retry" if emberhart_trial else "Defeated · Press R to return to the trail", 9999)

func sound(key: String, volume: float, pitch:=1.0) -> void:
	if not live_audio or _voices.size() >= MAX_SOUND_VOICES: return
	var voice := AudioStreamPlayer.new()
	voice.stream=AUDIO[key]
	voice.volume_db=volume
	voice.pitch_scale=pitch
	add_child(voice)
	_voices.append(voice)
	voice.finished.connect(_retire_sound.bind(voice), CONNECT_ONE_SHOT)
	voice.play()


func _retire_sound(voice: AudioStreamPlayer) -> void:
	_voices.erase(voice)
	voice.stream = null
	voice.queue_free()


func _clear_combat_feedback() -> void:
	press.clear_fold()
	press.clear_dodge()
	for voice in _voices.duplicate():
		voice.stop()
		_retire_sound(voice)

func _input(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.pressed: live_audio=true
	if not event is InputEventKey or not event.pressed or event.echo: return
	if _playground and (event.keycode == KEY_F12 or (event.keycode == KEY_F8 and not event.shift_pressed)):
		player.release_look()
		get_viewport().set_input_as_handled()
		get_tree().change_scene_to_file("res://scenes/main_menu.tscn")
		return
	if book.opened and event.keycode != KEY_F8: return
	if _playground and showcase and not emberhart_trial and event.keycode == KEY_F9:
		_repeat_waves = not _repeat_waves
		_next_wave_in = 3.0
		book.show_notice("Repeat waves on · F9 to stop" if _repeat_waves else "Repeat waves off")
		get_viewport().set_input_as_handled()
		return
	if event.keycode == KEY_F1:
		var skinned := toggle_humanoid_review()
		book.show_notice("Skinned characters" if skinned else "Procedural characters")
		get_viewport().set_input_as_handled()
		return
	if event.keycode == KEY_F6:
		player.release_look()
		get_tree().change_scene_to_file("res://scenes/stillwater.tscn" if showcase and not emberhart_trial else "res://scenes/showcase.tscn")
		return
	if showcase and event.keycode == KEY_F4:
		player.release_look()
		get_viewport().set_input_as_handled()
		get_tree().change_scene_to_file("res://scenes/showcase.tscn" if emberhart_trial else "res://scenes/emberhart_trial.tscn")
		return
	if showcase and not emberhart_trial and event.keycode == KEY_F7:
		if _spar_result.is_empty(): _start_spar()
		else: retry()
		get_viewport().set_input_as_handled()
		return
	if event.keycode==KEY_BACKSPACE: field.release()
	elif event.keycode==KEY_R and not book.dead and tonic>0 and player.heal(30):
		tonic-=1
		book.show_notice("%d tonics remain" % tonic)
	elif event.keycode==KEY_F9 and not bench.running: bench.start(self)
	elif event.keycode==KEY_F8:
		var camera: Camera3D=get_viewport().get_camera_3d()
		var target:=camera.unproject_position(enemy.global_position+Vector3.UP*0.65)
		var heading: Vector3=-camera.global_basis.z
		print("WEAVER_STATE ",JSON.stringify({"position":[player.position.x,player.position.y,player.position.z],"aim":[heading.x,heading.y,heading.z],"enemy_screen":[target.x,target.y],"health":player.health,"enemy_health":enemy.health,"reserve":field.reserve,"rings":field.rings.size(),"bolts":field.bolts.size(),"equipped":book.readied_name(),"captured":player.has_aim_capture(),"modal":book.opened,
			"palette_preset": WorldPalette.PRESET_NAMES[palette.preset], "world_saturation": roundi(palette.saturation * 100.0),
			"draft": book.draft_phrase, "quick_weave": book.quick_weave.visible, "recent_drafts": get_tree().get_meta(book.RECENT_DRAFTS, []),
			"presented_saturation": roundi(palette.look.x * 100.0), "reduced_effects": book.reduced,
			"vegetation": clearing.vegetation_counts(), "showcase": showcase, "walls": field.walls.size(),
			"active_rings": _ring_observations(), "active_lights": _light_observations(), "presentation": _presentation_observation(),
			"render_study": _render_observation() if _render_study_callback else {},
			"checkpoint": checkpoint_study.observation() if checkpoint_study else {},
			"rival_active": _rival_arrived, "skinned_weaver": player.has_skinned_appearance(),
			"emberhart": _emberhart_observation(camera),
			"sporewisp": _sporewisp_observation(camera),
			"spar": _spar_result, "rival_reserve": field.reserve_for(_rival) if _rival else 0.0,
			"rival": _rival_observation(camera),
			"rival_windup": _rival.can_interrupt() if _rival else false}))


func toggle_humanoid_review() -> bool:
	return set_humanoid_review(not player.has_skinned_appearance())


func _light_observations() -> Array[Dictionary]:
	var active: Array[Dictionary] = []
	for working in field.lights:
		var position: Vector3 = working.fx.global_position
		active.append({"position": [position.x, position.y, position.z], "radius": working.plan.radius,
			"strength": working.plan.strength, "upkeep": working.plan.upkeep, "remaining": working.remaining})
	return active


func _ring_observations() -> Array[Dictionary]:
	var active: Array[Dictionary] = []
	for ring in field.rings:
		var center: Vector3 = ring.center
		active.append({"essence": ring.plan.essence, "radius": ring.plan.radius,
			"center": [center.x, center.y, center.z], "upkeep": ring.plan.upkeep})
	return active


func _presentation_observation() -> Dictionary:
	var budget := field.presentation_budget()
	budget["dodge_distortion"] = press._dodge_remaining > 0.0
	budget["impact_fold"] = press._remaining > 0.0
	budget["audio"] = _voices.size()
	return budget


func _render_observation() -> Dictionary:
	var viewport := get_viewport().get_viewport_rid()
	return {"cpu_render_ms": RenderingServer.viewport_get_measured_render_time_cpu(viewport),
		"gpu_render_ms": RenderingServer.viewport_get_measured_render_time_gpu(viewport),
		"process_ms": Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0,
		"physics_ms": Performance.get_monitor(Performance.TIME_PHYSICS_PROCESS) * 1000.0,
		"draws": Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME),
		"primitives": Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME)}


func set_humanoid_review(enabled: bool) -> bool:
	var player_skinned: bool = player.set_skinned_appearance(enabled)
	set_companion_appearance(player_skinned)
	return player_skinned


func set_companion_appearance(enabled: bool) -> void:
	if _rival:
		_rival.set_skinned_appearance(enabled)
	elif not showcase and enabled and not _skinned_keeper:
		var candidate := SkinnedWeaver.new()
		add_child(candidate)
		candidate.transform = keeper.transform
		if candidate.setup(keeper._staff, &"keeper"):
			_skinned_keeper = candidate
		else:
			candidate.queue_free()
	if _skinned_keeper:
		_skinned_keeper.set_active(enabled)
		keeper.visible = not enabled


func _process(dt: float) -> void:
	if _repeat_waves:
		_tick_repeat_waves(dt, not book.opened and player.has_aim_capture())
	if player.has_skinned_appearance():
		player.sustained_pose = field.rings.any(func(ring: Dictionary): return ring.caster == player)
	if not showcase:
		keeper.animate_actor(dt, Vector3.ZERO, Vector3.ZERO, 0.0, 0.0, book.reduced)
		if _skinned_keeper and _skinned_keeper.visible:
			_skinned_keeper.pose(dt, 0.0, true, false, false, false, false, false, true, book.reduced)
			_skinned_keeper.sync_staff(keeper._staff.global_basis)
	elif not emberhart_trial and _spar_result.is_empty() and not _showcase_started and player.has_aim_capture():
		start_showcase()
	var states:=["","Duskfang · stalking","Duskfang · preparing to lunge","Duskfang · lunge","Duskfang · exposed","Duskfang · retreating","Duskfang · defeated"]
	if enemy.snapping:
		states[2] = "Duskfang · bares its teeth"
		states[3] = "Duskfang · snaps"
	if _boss:
		if _boss_result == "ready" and player.has_aim_capture(): _start_emberhart()
		var phase := "Emberhart · %s · %s" % [["The Hunt", "The Burning Grove", "The Fracture"][_boss.phase - 1], _boss.tell()]
		if _boss_result == "ready": phase = "Emberhart Trial"
		elif _boss_result == "won": phase = "Emberhart · Repelled"
		elif _boss_result == "defeated": phase = "Defeated · R to retry"
		elif _boss_result == "retreated": phase = "At the trail · F to retry"
		book.update_state(player.health, field.reserve, _boss.health if _boss_result == "active" else 0.0, phase)
	elif not _spar_result.is_empty():
		var spar_label := _rival_label("Sparring Weaver") if _spar_result == "active" else "Spar ended · F to rematch"
		book.update_state(player.health, field.reserve, _rival.health if _spar_result == "active" else 0.0, spar_label)
	elif showcase and _rival_arrived:
		book.update_state(player.health, field.reserve, _rival.health, _rival_label("Rival Weaver") if _rival.health > 0.0 else "Field cleared")
	elif showcase:
		if enemy.health > 0.0:
			book.update_state(player.health, field.reserve, enemy.health, states[enemy.state])
		else:
			book.update_state(player.health, field.reserve, _sporewisp.health, "Sporewisp · " + _sporewisp.tell())
	else:
		book.update_state(player.health, field.reserve, enemy.health, states[enemy.state])
	step_timer-=dt
	if player.velocity.slide(Vector3.UP).length()>1 and player.is_on_floor() and step_timer<=0:
		clearing.disturb_water(player.global_position)
		sound("step",-23,1.0+0.05*sin(Time.get_ticks_msec()))
		step_timer=0.35


func _setup_showcase() -> void:
	_sporewisp = Sporewisp.new()
	_sporewisp.name = "Sporewisp"
	_sporewisp.position = FIELD_DENS[1]
	_sporewisp.field = field
	add_child(_sporewisp)
	_sporewisp.add_to_group("combatant")
	field.register_caster(_sporewisp, false, SPOREWISP_RESERVE)
	field.limit_reserve(_sporewisp, SPOREWISP_RESERVE)
	_pack = [enemy, _sporewisp]
	enemy.target = null
	enemy.approach_range = 29.0
	enemy.leash_range = 40.0
	enemy.defeated.connect(_advance_showcase)
	_sporewisp.defeated.connect(_advance_showcase)
	_rival = preload("res://actors/showcase_mage.gd").new()
	_rival.target = player
	_rival.field = field
	_rival.position = RIVAL_SPAWN
	add_child(_rival)
	field.register_caster(_rival, false, RIVAL_RESERVE)
	field.limit_reserve(_rival, RIVAL_RESERVE)
	_rival.damaged.connect(func(_amount: float):
		if _spar_result == "active" and _rival.health <= SPAR_VITALITY_FLOOR: _end_spar("won"))
	player.damaged.connect(func(_amount: float):
		if _spar_result == "active" and player.health <= SPAR_VITALITY_FLOOR: _end_spar("yielded"))
	_rival.defeated.connect(func(): book.show_notice("Field cleared · Open the Grimoire to fight again", 12.0))


func _tick_repeat_waves(delta: float, input_active: bool) -> void:
	if not _rival_arrived or _rival.health > 0.0 or player.health <= 0.0:
		_next_wave_in = 3.0
		return
	if not input_active:
		return
	_next_wave_in -= delta
	if _next_wave_in <= 0.0:
		retry()
		start_showcase()
		_next_wave_in = 3.0
		book.show_notice("New wave · F9 to stop repeating")


func _setup_emberhart() -> void:
	enemy.hide()
	enemy.collision_layer = 0
	enemy.remove_from_group("combatant")
	enemy.set_physics_process(false)
	_boss = Emberhart.new()
	_boss.target = player
	_boss.field = field
	_boss.position = EMBERHART_SPAWN
	add_child(_boss)
	_boss.defeated.connect(func(): _end_emberhart("won"))


func _start_emberhart() -> void:
	_boss_result = "active"
	retry()
	book.show_notice("Emberhart · Watch the antlers and the ground · F to retreat", 6.0)


func _end_emberhart(result: String) -> void:
	if _boss_result != "active": return
	_boss_result = result
	_boss.set_physics_process(false)
	field.set_physics_process(false)
	_finish_emberhart.call_deferred(result)


func _finish_emberhart(result: String) -> void:
	if _boss_result != result: return
	_boss.clear_attacks()
	field.reset()
	_clear_combat_feedback()
	if result == "retreated":
		player.reset_at(FIELD_SPAWN)
		_boss.reset_at(EMBERHART_SPAWN, false)
		book.show_notice("Back at the trail · F to retry", 10.0)
	elif result == "won":
		var first_clear := not get_tree().has_meta(EMBERHART_REWARD)
		if first_clear: get_tree().set_meta(EMBERHART_REWARD, "emberhart_ember")
		book.show_notice("Emberhart repelled · Earned the Emberhart ember" if first_clear else "Emberhart repelled · F to retry", 10.0)


func _emberhart_observation(camera: Camera3D) -> Dictionary:
	if not _boss: return {}
	var screen := camera.unproject_position(_boss.global_position + Vector3.UP * 1.35)
	return {"result": _boss_result, "health": _boss.health, "phase": _boss.phase, "state": _boss.state,
		"attack": _boss.attack, "patches": _boss.patches.size(), "rewarded": get_tree().has_meta(EMBERHART_REWARD),
		"reward": get_tree().get_meta(EMBERHART_REWARD, ""),
		"screen": [screen.x, screen.y]}


func start_showcase() -> void:
	_showcase_started = true
	enemy.target = player
	if enemy.health <= 0.0: _advance_showcase()


func _sporewisp_observation(camera: Camera3D) -> Dictionary:
	if not _sporewisp: return {}
	var screen := camera.unproject_position(_sporewisp.casting_origin())
	return {"health": _sporewisp.health, "state": _sporewisp.state,
		"reserve": field.reserve_for(_sporewisp), "screen": [screen.x, screen.y]}


func _rival_label(role: String) -> String:
	var action: String = _rival.tell()
	return role if action.is_empty() else role + " · " + action


func _rival_observation(camera: Camera3D) -> Dictionary:
	if not _rival: return {}
	var screen := camera.unproject_position(_rival.global_position + Vector3.UP * 0.95)
	return {"health": _rival.health, "defense": _rival.defense, "screen": [screen.x, screen.y],
		"wards": field.walls.filter(func(wall: Dictionary) -> bool: return wall.caster == _rival).size()}


func _start_spar() -> void:
	retry()
	_spar_result = "active"
	for beast in _pack:
		beast.hide()
		beast.collision_layer = 0
		beast.remove_from_group("combatant")
		beast.set_physics_process(false)
	player.vitality_floor = SPAR_VITALITY_FLOOR
	_rival.vitality_floor = SPAR_VITALITY_FLOOR
	field.set_physics_process(true)
	_rival.reset_at(SPAR_SPAWN)
	_rival.activate()
	book.show_notice("Friendly spar · Dodge the casting line · F to yield", 6.0)


func _end_spar(result: String) -> void:
	if _spar_result != "active": return
	_spar_result = result
	_rival.active = false
	field.set_physics_process(false)
	_finish_spar.call_deferred(result)


func _finish_spar(result: String) -> void:
	if _spar_result != result: return
	field.reset()
	_clear_combat_feedback()
	player.reset_at(FIELD_SPAWN)
	_rival.reset_at(SPAR_SPAWN)
	book.dead = false
	var notices := {"won": "You won the spar", "yielded": "You yielded the spar", "retreated": "You ended the spar"}
	book.show_notice(notices[result] + " · F to rematch or F7 for the field", 12.0)


func _advance_showcase() -> void:
	if _rival_arrived or enemy.health > 0.0:
		return
	if _sporewisp.health > 0.0:
		_sporewisp.target = player
		book.show_notice("Sporewisp ahead · Watch for the closing pods · Use the stone cover", 6.0)
		return
	_rival_arrived = true
	_rival.activate()
	book.show_notice("A rival Weaver enters · Raise a ward or dodge the casting line", 6.0)

