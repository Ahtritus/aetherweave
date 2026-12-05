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
const Lexicon = preload("res://data/aethari.gd")
const AUDIO := {"heat":preload("res://assets/audio/magical_1.ogg"),"water":preload("res://assets/audio/magical_3.ogg"),"force":preload("res://assets/audio/magical_4.ogg"),"hit":preload("res://assets/audio/chop.ogg"),"book":preload("res://assets/audio/bookFlip1.ogg"),"step":preload("res://assets/audio/footstep00.ogg"),"swish":preload("res://assets/audio/cloth3.ogg")}
const SPAWN := Vector3(0,0.05,5)
const DEN := Vector3(0.6,0.05,-5.4)
const FIELD_SPAWN := Vector3(0, 0.05, 9)
const FIELD_DENS := [Vector3(-3.5, 0.05, -9.0), Vector3(4.0, 0.05, -12.0)]
const RIVAL_SPAWN := Vector3(0, 0.05, -13.5)
@export var showcase := false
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
var initial_props := {}
var clearing: Node3D
var palette := WorldPalette.new()
var press := preload("res://rendering/press.gd").new()
var keeper := preload("res://actors/traveller_rig.gd").new()
var _skinned_keeper: SkinnedWeaver
var _warm_effect_material: Material
var _pack: Array[CharacterBody3D] = []
var _rival: CharacterBody3D
var _rival_arrived := false
var _showcase_started := false

func _ready() -> void:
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
	field.register_caster(player,true)
	book.showcase = showcase
	if showcase:
		book.save_path = "user://showcase_grimoire.cfg"
		field.regen_rate = 4.0
		_setup_showcase()
	book.selected.connect(select)
	book.modal_changed.connect(modal)
	book.reduced_changed.connect(reduce)
	book.retry_requested.connect(retry)
	book.world_palette = palette
	add_child(book)
	reduce(book.reduced)
	player.cast_requested.connect(func(): field.cast(plan,player,player.aim_ray()))
	player.interact_requested.connect(inspect)
	player.dodge_started.connect(press.dodge)
	player.damaged.connect(func(_amount):
		sound("hit", -11)
		book.show_notice("Hit · Dodge out of the attack line" if showcase else "Duskfang struck · Dodge sideways as it lowers its head"))
	player.defeated.connect(func(): book.dead=true; book.show_notice("Defeated · Press R to return to the trail",9999))
	if not showcase:
		enemy.defeated.connect(func(): book.show_notice("The clearing falls quiet. Open the Grimoire to retry or keep weaving.",9999))
	enemy.state_changed.connect(func(state): 
		if state==2: sound("swish",-8,0.48))
	field.notice.connect(book.show_notice)
	field.cast_started.connect(func(caster, working):
		if caster == player and player.has_skinned_appearance():
			var strength := 0.28 + float(working.get("magnitude", 1.0)) * 0.21
			player._skinned.flash_aether(StringName(working.essence), strength * (0.40 if book.reduced else 1.0)))
	field.manifested.connect(func(p,kind,_point,_dir):
		if kind=="impact": clearing.disturb_water(_point)
		if kind in ["seal", "impact"] and not book.reduced and DisplayServer.get_name() != "headless":
			press.pulse(_point, kind, float(p.get("magnitude", 1.0)))
		if kind=="seal": sound(p.essence if AUDIO.has(p.essence) else "water",-13)
		if kind=="impact": sound("hit",-16,1.3))
	_prepare_presentation()
	add_child(bench)
	print("STILLWATER_READY ",Time.get_ticks_msec()," ms")
	book.show_notice("Weavers' Field · 1–7 spells · F8 status · F6 Stillwater" if showcase else "F6 · Visit the Weavers' Field", 6.0)
	if "--benchmark" in OS.get_cmdline_user_args(): bench.call_deferred("start",self)


func _prepare_presentation() -> void:
	pass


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

	# Heat and water use the same shader programs with different uniforms.
	var sample_plan := {"essence": "water", "magnitude": 1.0, "radius": 0.65, "width": 0.8, "height": 1.2}
	var phases := ["seal", "bolt", "impact", "ring", "wall", "push"]
	for index in phases.size():
		var sample := Manifestation.new()
		target.add_child(sample)
		sample.position = Vector3(0.85 * (index % 3 - 1), -0.15 - 0.65 * floorf(index / 3.0), 0.0)
		sample.setup(sample_plan if phases[index] != "push" else {"essence": "force", "magnitude": 1.0},
			phases[index], Vector3.BACK, false)
		if phases[index] == "ring":
			sample._process(0.5)
		sample.set_process(false)
		if phases[index] == "bolt":
			# Keep the prepared particle and projectile shader alive after cleanup.
			_warm_effect_material = sample.accent

	# Keep the viewport drawing while CPU particles advance on process frames.
	for _draw in 3:
		await RenderingServer.frame_post_draw
	var draws := target.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)
	target.queue_free()
	print("STILLWATER_EFFECT_WARMUP ", Time.get_ticks_msec() - started, " ms; last draw calls ", draws)

func select(index: int) -> void:
	var row: Dictionary=book.slots[index]
	if row.has("revision"):
		var recipes := Lexicon.SHOWCASE if showcase else Lexicon.STARTERS
		plan = Compiler.authorize_learned(row.id, recipes.map(func(x): return x.id), row.revision)
	else:
		plan = Compiler.authorize_authored(row.phrase, book.attuned_words())

func inspect() -> void:
	if showcase:
		book.show_notice("Weavers' Field · Water Wall catches projectiles. Push interrupts a wind-up.", 5.0)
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
	field.set_physics_process(not open)
	enemy.set_physics_process(not open)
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
	field.reduced=on
	if on:
		press.clear_fold()
		press.clear_dodge()

func retry() -> void:
	field.reset()
	press.clear_fold()
	press.clear_dodge()
	player.reset_at(FIELD_SPAWN if showcase else SPAWN)
	enemy.reset_at(FIELD_DENS[0] if showcase else DEN)
	if showcase:
		_pack[1].reset_at(FIELD_DENS[1])
		for beast in _pack:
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
	book.show_notice("Encounter reset · Click to capture")

func sound(key: String, volume: float, pitch:=1.0) -> void:
	if not live_audio: return
	var voice := AudioStreamPlayer.new()
	voice.stream=AUDIO[key]
	voice.volume_db=volume
	voice.pitch_scale=pitch
	add_child(voice)
	voice.finished.connect(voice.queue_free)
	voice.play()

func _input(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.pressed: live_audio=true
	if not event is InputEventKey or not event.pressed or event.echo: return
	if book.opened and event.keycode != KEY_F8: return
	if event.keycode == KEY_F1:
		var skinned := toggle_humanoid_review()
		book.show_notice("Skinned characters" if skinned else "Procedural characters")
		get_viewport().set_input_as_handled()
		return
	if event.keycode == KEY_F6:
		player.release_look()
		get_tree().change_scene_to_file("res://scenes/stillwater.tscn" if showcase else "res://scenes/showcase.tscn")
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
		print("WEAVER_STATE ",JSON.stringify({"position":[player.position.x,player.position.y,player.position.z],"aim":[heading.x,heading.y,heading.z],"enemy_screen":[target.x,target.y],"health":player.health,"enemy_health":enemy.health,"reserve":field.reserve,"rings":field.rings.size(),"bolts":field.bolts.size(),"equipped":book.slots[book.current].name,"captured":player.has_aim_capture(),"modal":book.opened,
			"palette_preset": WorldPalette.PRESET_NAMES[palette.preset], "world_saturation": roundi(palette.saturation * 100.0),
			"presented_saturation": roundi(palette.look.x * 100.0),
			"vegetation": clearing.vegetation_counts(), "showcase": showcase, "walls": field.walls.size(),
			"rival_active": _rival_arrived, "skinned_weaver": player.has_skinned_appearance()}))


func toggle_humanoid_review() -> bool:
	var enabled: bool = player.toggle_skinned_appearance()
	if showcase:
		_rival.set_skinned_appearance(enabled)
	elif enabled and not _skinned_keeper:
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
	return enabled


func _process(dt: float) -> void:
	if player.has_skinned_appearance():
		player.sustained_pose = field.rings.any(func(ring: Dictionary): return ring.caster == player)
	if not showcase:
		keeper.animate_actor(dt, Vector3.ZERO, Vector3.ZERO, 0.0, 0.0, book.reduced)
		if _skinned_keeper and _skinned_keeper.visible:
			_skinned_keeper.pose(dt, 0.0, true, false, false, false, false, false, true, book.reduced)
			_skinned_keeper.sync_staff(keeper._staff.global_basis)
	elif not _showcase_started and player.has_aim_capture():
		start_showcase()
	var states:=["","Duskfang · stalking","Duskfang · preparing to lunge","Duskfang · lunge","Duskfang · exposed","Duskfang · retreating","Duskfang · defeated"]
	if enemy.snapping:
		states[2] = "Duskfang · bares its teeth"
		states[3] = "Duskfang · snaps"
	if showcase and _rival_arrived:
		book.update_state(player.health, field.reserve, _rival.health, "Rival Weaver" if _rival.health > 0.0 else "Field cleared")
	elif showcase:
		var lead: CharacterBody3D = enemy if enemy.health > 0.0 else _pack[1]
		book.update_state(player.health, field.reserve, lead.health, states[lead.state])
	else:
		book.update_state(player.health, field.reserve, enemy.health, states[enemy.state])
	step_timer-=dt
	if player.velocity.slide(Vector3.UP).length()>1 and player.is_on_floor() and step_timer<=0:
		clearing.disturb_water(player.global_position)
		sound("step",-23,1.0+0.05*sin(Time.get_ticks_msec()))
		step_timer=0.35


func _setup_showcase() -> void:
	var flank := Beast.instantiate()
	flank.position = FIELD_DENS[1]
	flank.target = player
	add_child(flank)
	flank.add_to_group("combatant")
	_pack = [enemy, flank]
	for beast in _pack:
		beast.target = null
		beast.approach_range = 29.0
		beast.leash_range = 40.0
		beast.defeated.connect(_advance_showcase)
	_rival = preload("res://actors/showcase_mage.gd").new()
	_rival.target = player
	_rival.field = field
	_rival.position = RIVAL_SPAWN
	add_child(_rival)
	field.register_caster(_rival, false, 45.0)
	_rival.defeated.connect(func(): book.show_notice("Field cleared · Open the Grimoire to fight again", 12.0))


func start_showcase() -> void:
	_showcase_started = true
	for beast in _pack:
		beast.target = player


func _advance_showcase() -> void:
	if _rival_arrived:
		return
	for beast in _pack:
		if beast.health > 0.0:
			return
	_rival_arrived = true
	_rival.activate()
	book.show_notice("A rival Weaver enters · Raise a ward or dodge the casting line", 6.0)

