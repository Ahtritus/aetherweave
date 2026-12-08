extends SceneTree
## Render the normal Stillwater scene and verify the authored Traveller bindings.

const REGIONS = preload("res://data/region_colours.gd")

var directory := ""
var can_render := true
var capture_failed := false


func _initialize() -> void:
	run.call_deferred()


func run() -> void:
	var args := OS.get_cmdline_user_args()
	can_render = DisplayServer.get_name() != "headless"
	if can_render:
		if args.is_empty() or DirAccess.make_dir_recursive_absolute(args[0]) != OK:
			quit(2)
			return
		directory = args[0]
	change_scene_to_file("res://scenes/stillwater.tscn")
	await scene_changed
	var game = current_scene
	if "--motion" in args:
		await record_motion(game)
		return
	var player = game.player
	for tick in 12:
		await physics_frame
	paused = true
	game.clearing.set_reduced_motion(true)
	player.set_skinned_appearance(false)
	await plate("rear-before")
	var portrait := Camera3D.new()
	game.add_child(portrait)
	portrait.fov = 34.0
	var start: Vector3 = player.global_position
	portrait.position = start + Vector3(-0.68, 1.74, -2.4)
	portrait.look_at(start + Vector3(0.0, 1.25, 0.0))
	portrait.make_current()
	game.set_atmosphere(1, true)
	await plate("front-before")
	if not player.set_skinned_appearance(true):
		fail("The Blender Traveller did not load through the normal player")
		return
	var candidate: Node3D = player._skinned
	if not candidate._face or not candidate._iris or candidate._focus_index < 0:
		fail("The Traveller facial morph or iris material is unavailable")
		return
	if absf(player.casting_anchor().distance_to(player.casting_origin()) - 0.744) > 0.024:
		fail("The new appearance changed the staff grip and crown spacing")
		return
	await plate("front-after")
	portrait.position = start + Vector3(-1.58, 1.39, -3.25)
	portrait.look_at(start + Vector3(0.0, 0.92, 0.0))
	await plate("full-body")
	portrait.position = start + Vector3(1.16, 1.66, -0.58)
	portrait.look_at(start + Vector3(0.0, 1.68, 0.0))
	await plate("face-profile")
	player._camera.make_current()
	game.set_atmosphere(0, true)
	await plate("rear-after")
	for index in REGIONS.PROFILES.size():
		game.set_region_grade(index)
		await plate(REGIONS.PROFILES[index].slug)
	game.set_region_grade(REGIONS.Grade.FOREST)
	var working: Dictionary = game.Compiler.compile("Vael Cyr Thren Kaer Sae Aev")
	var aim: Dictionary = player.aim_ray()
	if not game.field.cast(working, player, aim) or candidate._cast_glint <= 0:
		fail("A successful working did not drive the Traveller's focus")
		return
	await plate("forest-active")
	var reserve: float = game.field.reserve
	game.set_region_grade(REGIONS.Grade.ELDRITCH)
	await plate("eldritch-active")
	if can_render and not game.field.rings.is_empty():
		var light: OmniLight3D = game.field.rings[0].fx.halo
		if light and not is_equal_approx(light.light_color.r, light.light_color.b):
			fail("The Eldritch drain left colour in the native spell light")
			return
	if not is_equal_approx(game.field.reserve, reserve) or not is_zero_approx(game.palette.look.x):
		fail("The drain changed the spell reserve or retained scene colour")
		return
	game.set_region_grade(REGIONS.Grade.STILLWATER)
	paused = false
	for tick in 30:
		await physics_frame
	if candidate._cast_glint > 0.0 or not is_zero_approx(candidate._face.get_blend_shape_value(candidate._focus_index)):
		fail("The casting focus did not recover")
		return
	print("TRAVELLER_AND_REGIONS_OK")
	quit(1 if capture_failed else 0)


func plate(label: String) -> void:
	if can_render:
		for warm_frame in 4:
			await RenderingServer.frame_post_draw
		var path := directory.path_join(label + ".png")
		if root.get_texture().get_image().save_png(path) != OK:
			capture_failed = true
			printerr("Could not save ", path)
		print("TRAVELLER_PLATE ", label, " · draws=",
			RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME),
			" · primitives=", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME))


func record_motion(game: Node3D) -> void:
	var player = game.player
	if not player.set_skinned_appearance(true):
		fail("The normal player could not load the Traveller")
		return
	player.capture_look()
	game.set_region_grade(REGIONS.Grade.FOREST, 1.1)
	game.book.show_notice("Traveller · forest light", 2.0)
	await ticks(36)
	Input.action_press("move_forward")
	await ticks(24)
	if not player.try_jump():
		fail("Jump did not start from the trail")
		return
	await ticks(53)
	Input.action_release("move_forward")
	await ticks(22)
	Input.action_press("move_right")
	player._start_dodge()
	if player._dodge_remaining <= 0.0:
		fail("The Traveller did not dodge")
		return
	await ticks(20)
	Input.action_release("move_right")
	var working: Dictionary = game.Compiler.compile("Vael Cyr Thren Kaer Sae Aev")
	if not game.field.cast(working, player, player.aim_ray()):
		fail("The Traveller did not cast the ring")
		return
	await ticks(47)
	game.set_region_grade(REGIONS.Grade.ELDRITCH, 1.0)
	await ticks(100)
	game.set_region_grade(REGIONS.Grade.STILLWATER, 1.0)
	await ticks(75)
	print("TRAVELLER_GAMEPLAY_RECORDING_OK")
	quit()


func ticks(count: int) -> void:
	for frame in count:
		await physics_frame


func fail(reason: String) -> void:
	printerr(reason)
	quit(1)
