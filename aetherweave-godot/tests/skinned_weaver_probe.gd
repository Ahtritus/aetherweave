extends SceneTree

func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	change_scene_to_file("res://scenes/stillwater.tscn")
	await scene_changed
	var game = current_scene
	var player = game.player
	var args := OS.get_cmdline_user_args()
	if "--skin-benchmark" in args:
		if "--procedural" not in args and not player.toggle_skinned_appearance():
			_fail("The native benchmark could not activate the skin")
			return
		game.bench.start(game)
		while game.bench.running:
			await process_frame
		quit()
		return
	if not player.toggle_skinned_appearance():
		_fail("The normal Stillwater scene could not activate the Blender rig")
		return
	for frame in 24:
		await physics_frame
	var grip: Vector3 = player.casting_anchor()
	var crown: Vector3 = player.casting_origin()
	if not grip.is_finite() or absf(grip.distance_to(crown) - 0.744) > 0.024:
		_fail("The visible staff must supply a usable casting grip and crown")
		return
	player.play_cast()
	await physics_frame
	await physics_frame
	if player._skinned.current != &"CastRelease":
		_fail("Casting did not drive the skinned clip: %s" % player._skinned.current)
		return
	if not args.is_empty():
		await RenderingServer.frame_post_draw
		if root.get_texture().get_image().save_png(args[0]) != OK:
			_fail("Could not capture the playable scene")
			return
		paused = true
		game.set_atmosphere(1, true)
		await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png(args[0].get_base_dir().path_join("woodland-skinned.png"))
		game.set_atmosphere(2, true)
		await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png(args[0].get_base_dir().path_join("twilight-skinned.png"))
		game.set_atmosphere(0, true)
		if "--portraits" in args:
			var camera := Camera3D.new()
			game.add_child(camera)
			var origin: Vector3 = player.global_position
			camera.position = origin + Vector3(-0.48, 1.70, -1.38)
			camera.look_at(origin + Vector3(0, 1.54, 0))
			camera.fov = 32.0
			camera.make_current()
			await RenderingServer.frame_post_draw
			root.get_texture().get_image().save_png(args[0].get_base_dir().path_join("portrait-skinned.png"))
	if player.toggle_skinned_appearance() or not player._rig.visible:
		_fail("The comparison toggle did not restore the procedural Weaver")
		return
	if not args.is_empty():
		await RenderingServer.frame_post_draw
		var filename := "portrait-procedural.png" if "--portraits" in args else "stillwater-procedural.png"
		root.get_texture().get_image().save_png(args[0].get_base_dir().path_join(filename))
	print("SKINNED_WEAVER_PLAYABLE_OK ", grip, " ", crown)
	quit()


func _fail(reason: String) -> void:
	printerr(reason)
	quit(1)
