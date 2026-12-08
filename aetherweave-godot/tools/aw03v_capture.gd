extends SceneTree
## Matched Stillwater motion study. Run each profile with --fixed-fps 60 --write-movie and a clean user profile.
## Example: godot --path . --fixed-fps 60 --resolution 1280x720 --write-movie A.avi -s res://tools/aw03v_capture.gd -- A

const Palette = preload("res://rendering/world_palette.gd")
const PROFILES := ["A", "B", "C"]
const SATURATION := 0.55
const FPS := 60


func _initialize() -> void:
	record.call_deferred()


func record() -> void:
	var args := OS.get_cmdline_user_args()
	if args.size() != 1 or args[0] not in PROFILES or Engine.physics_ticks_per_second != FPS:
		fail("Pass one profile, A, B or C, and use 60 Hz physics.")
		return
	var profile: String = args[0]
	seed(71)
	if change_scene_to_file("res://scenes/stillwater.tscn") != OK:
		fail("Stillwater did not load.")
		return
	await scene_changed
	var game = current_scene
	var player = game.player
	var field = game.field
	game.enemy.set_physics_process(false)
	game.book.hide()
	root.content_scale_mode = Window.CONTENT_SCALE_MODE_VIEWPORT
	root.content_scale_size = Vector2i(1280, 720)
	apply_profile(game.palette, profile)
	player.capture_look()
	await ticks(24)

	var start: Vector3 = player.global_position
	Input.action_press("move_forward")
	await ticks(36)
	Input.action_release("move_forward")
	if start.distance_to(player.global_position) < 0.5:
		fail("The player did not move along the trail.")
		return
	var manifestations: Array[String] = []
	field.manifested.connect(func(_plan: Dictionary, kind: String, _point: Vector3, _direction: Vector3) -> void:
		manifestations.append(kind)
	)
	var strafe_start: Vector3 = player.global_position
	Input.action_press("move_right")
	await ticks(8)
	var firebolt: Dictionary = game.Compiler.compile("Vael Draev Tov")
	var aim := {"origin": player.global_position + Vector3.UP * 1.3, "direction": Vector3.FORWARD}
	var accepted: bool = field.cast(firebolt, player, aim)
	await ticks(24)
	Input.action_release("move_right")
	if absf(player.global_position.x - strafe_start.x) < 0.5:
		fail("The Firebolt sequence did not include a strafe.")
		return
	await ticks(66)
	if not accepted or "bolt" not in manifestations:
		fail("The Firebolt did not form and launch.")
		return

	var ring: Dictionary = game.Compiler.compile("Vael Cyr Thren Kaer Sae Aev")
	if not field.cast(ring, player, player.aim_ray()) or field.rings.is_empty():
		fail("The sustained Ring did not start.")
		return
	await ticks(92)
	if field.rings.is_empty():
		fail("The Ring ended before the release beat.")
		return
	field.release()
	if not field.rings.is_empty():
		fail("The sustained Ring did not release.")
		return
	await ticks(48)
	print("AW03V_ROUTE_OK ", profile, " start=", start, " end=", player.global_position,
		" world_chroma=", game.palette.look.x, " active_chroma=", game.palette.active_aether_saturation(),
		" phases=", manifestations)
	quit()


func apply_profile(palette: Node, profile: String) -> void:
	# Reuse one regional/daylight setup and the same swatches in all three runs.
	palette.select_preset(Palette.Preset.FULL_COLOUR)
	palette.set_world_saturation(0.0 if profile == "C" else SATURATION)
	if profile == "C":
		palette.set_channel_saturation(&"latent", 0.0)
		palette.set_channel_saturation(&"enchanted", 0.0)
	# The shared finish softens contours and marks, and also changes shading.
	# This is a calibration candidate until those controls can be tuned separately.
	RenderingServer.global_shader_parameter_set(&"bright_finish", profile == "A")


func ticks(count: int) -> void:
	for frame in count:
		await physics_frame


func fail(reason: String) -> void:
	printerr("AW03V_ROUTE_FAILED ", reason)
	quit(1)
