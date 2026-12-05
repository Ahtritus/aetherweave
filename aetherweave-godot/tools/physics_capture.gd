extends SceneTree

func _initialize() -> void:
	capture.call_deferred()

func capture() -> void:
	var output := OS.get_cmdline_user_args()[0]
	change_scene_to_file("res://scenes/showcase.tscn")
	await scene_changed
	var scene = current_scene
	var player = scene.player
	var camera := Camera3D.new()
	scene.add_child(camera)
	camera.position = Vector3(3.5, 3.6, 12.4)
	camera.look_at(Vector3(0, 0.1, 8.4))
	camera.make_current()
	await ticks(12)
	scene.book.equip(6)
	if not scene.field.cast(scene.plan, player, {}):
		quit(1)
		return
	await ticks(130)
	await plate(output.path_join("fire-disc.png"))
	await ticks(260)
	var origin: Vector3 = player.global_position + Vector3.UP * 1.25
	scene.book.equip(1)
	if not scene.field.cast(scene.plan, player, {"origin": origin, "direction": origin.direction_to(Vector3(0.2, -0.03, 6.6))}):
		quit(1)
		return
	await ticks(26)
	await plate(output.path_join("wet-scorched-field.png"))
	if not player.try_jump():
		quit(1)
		return
	await ticks(25)
	await plate(output.path_join("airborne.png"))
	print("FIELD_PHYSICS_PLATES_READY")
	quit()

func ticks(count: int) -> void:
	for tick in count:
		await physics_frame

func plate(path: String) -> void:
	await RenderingServer.frame_post_draw
	if root.get_texture().get_image().save_png(path) != OK:
		quit(1)
