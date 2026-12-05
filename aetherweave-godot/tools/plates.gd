extends SceneTree
## Source-side photographic rig; also runs against a shipped pack with --main-pack.
func _initialize() -> void:
	shoot.call_deferred()

func shoot() -> void:
	var args := OS.get_cmdline_user_args()
	if args.is_empty():
		printerr("Pass an output directory and optionally --palette or --palette-before")
		quit(1)
		return
	var directory: String=args[0]
	change_scene_to_file("res://scenes/stillwater.tscn")
	await scene_changed
	for i in 12: await physics_frame
	var scene=current_scene
	scene.enemy.set_physics_process(false)
	scene.player.set_physics_process(false)
	scene.book.hide()
	var camera:=Camera3D.new()
	scene.add_child(camera)
	camera.fov=57
	camera.make_current()
	var views:={
		"trail":[Vector3(.04,1.98,8.83),Vector3(.68,1.66,3.49)],
		"pond":[Vector3(1.75,1.72,3.75),Vector3(-5.85,.57,-2.55)],
		"cottage":[Vector3(1.85,2.17,1.20),Vector3(7.8,1.37,-5.8)],
		"portrait":[Vector3(1.04,1.63,3.54),Vector3(.0,1.4,5.0)]
	}
	if "--characters" in args:
		await shoot_characters(directory, scene, camera)
		return
	if "--magic-stages" in args:
		await shoot_magic_stages(directory, scene, camera)
		return
	if "--aether-colour" in args:
		await shoot_palettes(directory, scene, camera, {"trail": views.trail, "pond": views.pond},
			{"pure-ink": 0, "living-ink": 1, "atmospheric-colour": 3, "full-colour": 2}, true)
		return
	if "--meadow" in args:
		var clearing: Node = scene.get("clearing")
		clearing.set_reduced_motion(true)
		scene.set_process(false)
		paused = true
		var samples := {"living-70": 0.70, "no-cover": 0.70}
		for folder: String in samples:
			if DirAccess.make_dir_recursive_absolute(directory.path_join(folder)) != OK:
				quit(1)
				return
		for folder: String in samples:
			clearing.set_ground_cover(0.0 if folder == "no-cover" else 1.0)
			for view: String in ["trail", "pond", "cottage"]:
				if not await capture_presets(directory, view, views[view], camera, scene.get("palette"), {folder: samples[folder]}):
					quit(1)
					return
		print("MEADOW_PLATES_READY ", directory)
		quit()
		return
	if "--palette" in args or "--palette-before" in args:
		var samples := {"before-50": 0.50} if "--palette-before" in args else {
			"pure-ink": 0.0, "living-50": 0.50, "living-70": 0.70, "full-colour": 1.0,
		}
		await shoot_palettes(directory, scene, camera, views, samples)
		return
	for key in views:
		camera.position=views[key][0]
		camera.look_at(views[key][1])
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		var img:=root.get_texture().get_image()
		if img.save_png(directory+"/"+key+".png")!=OK: quit(1); return
	print("PLATES_READY ",directory)
	quit()

func shoot_magic_stages(directory: String, scene: Node3D, camera: Camera3D) -> void:
	if DirAccess.make_dir_recursive_absolute(directory) != OK:
		quit(1)
		return
	var player: CharacterBody3D = scene.get("player")
	var field: Node = scene.get("field")
	var compiler: Script = scene.get_script().get_script_constant_map()["Compiler"]
	var plan: Dictionary = compiler.compile("Vael Cyr Thren Kaer Sae Aev")
	scene.get("clearing").set_reduced_motion(true)
	scene.set_process(false)
	camera.position = player.global_position + Vector3(1.32, 2.12, 3.23)
	camera.look_at(player.global_position + Vector3.UP * 0.82)
	paused = true
	if not field.cast(plan, player, player.aim_ray()) or field.rings.is_empty():
		printerr("The field rejected the comparison ring")
		quit(1)
		return
	var active: Node3D = field.rings[0].fx
	var formation: Node3D
	for child: Node in field.get_children():
		if child.get("phase") == "seal":
			formation = child
	if not formation:
		printerr("No formation seal on the field")
		quit(1)
		return
	active.hide()
	formation._process(0.14)
	if not await save_plate(directory.path_join("formation.png")):
		quit(1)
		return
	formation.hide()
	active.show()
	active._process(0.68)
	if not await save_plate(directory.path_join("manifestation.png")):
		quit(1)
		return
	field.release()
	if not field.rings.is_empty():
		printerr("The comparison ring did not release")
		quit(1)
		return
	active._process(0.18)
	if not await save_plate(directory.path_join("dissipation.png")):
		quit(1)
		return
	print("MAGIC_STAGE_PLATES_READY ", directory)
	quit()

func shoot_characters(directory: String, scene: Node3D, camera: Camera3D) -> void:
	if DirAccess.make_dir_recursive_absolute(directory) != OK:
		quit(1)
		return
	var player: Node3D = scene.get("player")
	var keeper: Node3D = scene.get("keeper")
	var enemy: Node3D = scene.get("enemy")
	var clearing: Node = scene.get("clearing")
	clearing.set_reduced_motion(true)
	scene.set_process(false)
	var den := enemy.global_position
	enemy.global_position = Vector3(0.45, 0.03, 1.5)
	var beast := enemy.get_node("Creature")
	beast.rotation.y = -0.63
	paused = true
	var views := {
		"weaver": [player.global_position + Vector3(1.28, 1.42, -2.07), player.global_position + Vector3(0, 1.10, 0)],
		"weaver-face": [player.global_position + Vector3(0.56, 1.67, -1.04), player.global_position + Vector3(0, 1.56, 0)],
		"keeper": [keeper.global_position + keeper.basis * Vector3(-0.72, 1.50, -1.68), keeper.global_position + Vector3(0, 1.30, 0)],
		"duskfang": [enemy.global_position + Vector3(-1.91, 1.18, -2.08), enemy.global_position + Vector3(0, 0.66, 0)],
		"road": [Vector3(.04,1.98,8.83), Vector3(.68,1.66,3.49)],
	}
	for key: String in views:
		if key == "road":
			enemy.global_position = den
		camera.position = views[key][0]
		camera.look_at(views[key][1])
		if not await save_plate(directory.path_join(key + ".png")):
			quit(1)
			return
	enemy.global_position = Vector3(0.45, 0.03, 1.5)
	camera.position = views["duskfang"][0]
	camera.look_at(views["duskfang"][1])
	beast.animate(0.25, Vector3.ZERO, Vector3.ZERO, true, false, false)
	if not await save_plate(directory.path_join("windup.png")):
		quit(1)
		return
	beast.animate(0.17, Vector3.BACK * 0.40, Vector3.ZERO, false, true, false)
	if not await save_plate(directory.path_join("lunge.png")):
		quit(1)
		return
	paused = false
	var field: Node = scene.get("field")
	var shot := [Vector3(2.18, 1.92, 4.12), Vector3(-0.13, 1.24, 4.72)]
	camera.position = shot[0]
	camera.look_at(shot[1])
	player.get("_rig").animate_actor(0.035, Vector3.ZERO, Vector3.FORWARD, 0.42, 0.0, false)
	var glow: Node3D = field.visual(scene.get("plan"), "seal", player.casting_origin(), Vector3(0.32, 0.03, -1.0))
	glow._process(0.105)
	if "press" in scene:
		scene.press._process(0.10)
	paused = true
	if not await save_plate(directory.path_join("seal.png")):
		quit(1)
		return
	glow.queue_free()
	if "press" in scene:
		scene.press.clear_fold()
	var compiler: Script = scene.get_script().get_script_constant_map()["Compiler"]
	var ring_plan: Dictionary = compiler.compile("Vael Cyr Thren Kaer Sae Aev")
	var ring: Node3D = field.visual(ring_plan, "ring", player.global_position, Vector3.FORWARD)
	ring._process(0.25)
	camera.position = player.global_position + Vector3(1.32, 2.12, 3.23)
	camera.look_at(player.global_position + Vector3.UP * 0.82)
	if not await save_plate(directory.path_join("ring.png")):
		quit(1)
		return
	print("CHARACTER_PLATES_READY ", directory)
	quit()

func save_plate(path: String) -> bool:
	for draw in 3:
		await RenderingServer.frame_post_draw
	return root.get_texture().get_image().save_png(path) == OK

func shoot_palettes(directory: String, scene: Node3D, camera: Camera3D, views: Dictionary, samples: Dictionary, presets := false) -> void:
	var palette: Node = scene.get("palette")
	if not palette:
		printerr("The selected build has no palette to capture")
		quit(1)
		return
	var firebolt_view := [Vector3(2.6, 1.8, 6.7), Vector3(0.1, 1.05, 3.65)]
	var cameras := views.duplicate()
	cameras["firebolt"] = firebolt_view
	if presets:
		views["firebolt-idle"] = firebolt_view
		cameras["firebolt-idle"] = firebolt_view
	for folder: String in samples:
		if DirAccess.make_dir_recursive_absolute(directory.path_join(folder)) != OK:
			quit(1)
			return
	var clearing: Node = scene.get("clearing")
	clearing.set_reduced_motion(true)
	scene.set_process(false)
	paused = true
	for key: String in views:
		if not await capture_presets(directory, key, cameras[key], camera, palette, samples, presets):
			quit(1)
			return
	paused = false
	var field: Node = scene.get("field")
	var player: CharacterBody3D = scene.get("player")
	player.set_physics_process(true)
	scene.call("select", 1)
	await physics_frame
	if not field.cast(scene.get("plan"), player, {"origin": player.global_position + Vector3.UP * 1.3, "direction": Vector3.FORWARD}):
		printerr("Firebolt was not accepted")
		quit(1)
		return
	for tick in 120:
		await physics_frame
		if not field.bolts.is_empty():
			break
	for tick in 6:
		await physics_frame
	if field.bolts.is_empty():
		printerr("No live Firebolt at the comparison frame")
		quit(1)
		return
	paused = true
	if not await capture_presets(directory, "firebolt", firebolt_view, camera, palette, samples, presets):
		quit(1)
		return
	if presets:
		palette.select_preset(1)
		palette.set_region(Vector4(0.0, 1.0, 0.0, 0.0))
		if not await save_plate(directory.path_join("depleted-firebolt.png")):
			quit(1)
			return
	var settings := FileAccess.open(directory.path_join("capture-settings.json"), FileAccess.WRITE)
	if not settings:
		quit(1)
		return
	var coordinates := {}
	for name: String in cameras:
		var eye: Vector3 = cameras[name][0]
		var target: Vector3 = cameras[name][1]
		coordinates[name] = {"eye": [eye.x, eye.y, eye.z], "target": [target.x, target.y, target.z]}
	var size := root.get_texture().get_image().get_size()
	settings.store_string(JSON.stringify({"seed": 71, "fov": camera.fov, "framebuffer": [size.x, size.y],
		("preset_ids" if presets else "environmental_saturation"): samples, "cameras": coordinates,
		"firebolt": "Live learned Firebolt, frozen six physics ticks into flight at 60 Hz"}, "\t", false) + "\n")
	settings.close()
	print("PALETTE_PLATES_READY ", directory)
	quit()

func capture_presets(directory: String, name: String, view: Array, camera: Camera3D, palette: Node, samples: Dictionary, presets := false) -> bool:
	camera.position = view[0]
	camera.look_at(view[1])
	for sample: String in samples:
		if presets:
			palette.select_preset(samples[sample])
		else:
			palette.set_world_saturation(samples[sample])
		for draw in 3:
			await RenderingServer.frame_post_draw
		var image := root.get_texture().get_image()
		var path := directory.path_join(sample).path_join(name + ".png")
		if image.save_png(path) != OK:
			printerr("Could not save ", path)
			return false
	return true

