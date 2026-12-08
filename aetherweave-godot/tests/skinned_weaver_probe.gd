extends SceneTree

func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	change_scene_to_file("res://scenes/stillwater.tscn")
	await scene_changed
	var game = current_scene
	var player = game.player
	var args := OS.get_cmdline_user_args()
	if "--roles" in args:
		await _review_roles(args[0], game)
		return
	if "--skin-benchmark" in args:
		var expected := "--procedural" not in args
		if game.set_humanoid_review(expected) != expected:
			_fail("The native benchmark could not activate the skinned roles")
			return
		game.bench.start(game)
		while game.bench.running:
			await process_frame
		quit()
		return
	if not player.has_skinned_appearance():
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


func _review_roles(directory: String, stillwater: Node3D) -> void:
	for role: String in ["weaver", "keeper", "rival"]:
		if role == "rival":
			change_scene_to_file("res://scenes/showcase.tscn")
			await scene_changed
		var game = current_scene
		var actor: Node3D = game.player if role == "weaver" else (game.keeper if role == "keeper" else game._rival)
		if role == "rival":
			game._rival.activate()
			actor.position = Vector3(-2.0, 0.02, 2.6)
		var camera := Camera3D.new()
		game.add_child(camera)
		var origin := actor.global_position
		camera.position = origin + Vector3(-0.45, 1.72, -2.24).rotated(Vector3.UP,
			stillwater.keeper.rotation.y if role == "keeper" else 0.0)
		camera.look_at(origin + Vector3(0, 1.30, 0))
		camera.fov = 33.0
		camera.make_current()
		paused = true
		game.set_humanoid_review(false)
		await _role_plate(directory, role + "-before")
		var health: float = game.player.health
		var reserve: float = game.field.reserve
		var original_spawn: Vector3 = actor.global_position
		var original_staff: Vector3 = actor.casting_origin() if role == "rival" else Vector3.ZERO
		if not game.set_humanoid_review(true):
			_fail("Could not activate the skinned review in %s" % role)
			return
		var candidate: Node3D = game.player._skinned if role == "weaver" else (
			game._skinned_keeper if role == "keeper" else game._rival._skinned)
		if not is_instance_valid(candidate) or not candidate.is_visible_in_tree():
			_fail("The %s candidate did not appear" % role)
			return
		var hand_joint: int = candidate._skeleton.find_bone("hand_r")
		var hand_center: Vector3 = candidate._skeleton.to_global(candidate._skeleton.get_bone_global_pose(hand_joint).origin)
		if candidate.staff.global_position.distance_to(hand_center) > 0.14:
			_fail("The %s staff is outside the grip" % role)
			return
		if role == "rival":
			game._rival._windup = 0.72
			game._rival._update_skinned(0.0)
			if candidate.current != &"CastAnticipation" or not actor.casting_origin().is_equal_approx(original_staff):
				_fail("Rival animation or casting origin is incorrect")
				return
			game._rival._windup = 0.0
			candidate.reset_pose()
		if game.player.health != health or game.field.reserve != reserve or actor.global_position != original_spawn:
			_fail("The %s review changed simulation state" % role)
			return
		await _role_plate(directory, role + "-after")
		if game.toggle_humanoid_review() or candidate.visible:
			_fail("Could not restore the previous appearance for %s" % role)
			return
		paused = false
		camera.queue_free()
	print("SKINNED_ROLES_OK weaver keeper rival")
	quit()


func _role_plate(directory: String, name: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	for frame in 3:
		await RenderingServer.frame_post_draw
	if root.get_texture().get_image().save_png(directory.path_join(name + ".png")) != OK:
		_fail("Could not save " + name)


func _fail(reason: String) -> void:
	printerr(reason)
	quit(1)
