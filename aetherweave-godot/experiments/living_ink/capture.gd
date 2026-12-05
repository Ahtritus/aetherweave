extends SceneTree

const COMPILER = preload("res://core/magic/compiler.gd")
const PROFILES := ["daylight", "woodland", "twilight"]
const PALETTES := {"pure-ink": 0, "living-ink": 1, "atmospheric-colour": 3, "full-colour": 2}
const EYE := Vector3(2.3, 2.12, 6.8)
const TARGET := Vector3(-6.1, 1.48, -10.0)


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var args := OS.get_cmdline_user_args()
	if args.is_empty():
		printerr("Pass the destination directory")
		quit(2)
		return
	var directory: String = args[0]
	if DirAccess.make_dir_recursive_absolute(directory) != OK:
		quit(2)
		return
	var baseline := "--baseline" in args
	if baseline:
		var session := preload("res://runtime/session.gd").new()
		var package := PackedScene.new()
		package.pack(session)
		session.free()
		change_scene_to_packed(package)
	elif ("--environment" in args or "--woodland-detail" in args) and "--bank-baseline" not in args:
		change_scene_to_file("res://scenes/stillwater.tscn")
	else:
		change_scene_to_file("res://experiments/living_ink/study.tscn")
	await scene_changed
	var scene = current_scene
	scene.enemy.set_physics_process(false)
	scene.player.set_physics_process(false)
	scene.clearing.set_reduced_motion(true)
	scene.book.hide()
	var camera := Camera3D.new()
	scene.add_child(camera)
	camera.position = EYE
	camera.look_at(TARGET)
	camera.fov = 58.0
	camera.make_current()
	paused = true
	if baseline:
		await _plate(directory, "gameplay-checkpoint")
		quit()
		return
	if "--environment" in args:
		await _capture_environment(directory, scene, camera)
		quit()
		return
	if "--vegetation" in args:
		await _capture_vegetation(directory, scene, camera)
		quit()
		return
	if "--woodland-detail" in args:
		await _capture_woodland(directory, scene, camera)
		quit()
		return
	await _plate(directory, "daylight")
	scene.set_atmosphere(1, false)
	await _plate(directory, "woodland-off")
	scene.set_atmosphere(1, true)
	await _plate(directory, "woodland")
	scene.set_atmosphere(2, true)
	await _plate(directory, "twilight")
	scene.set_atmosphere(1, true)
	camera.position = Vector3(2.9, 3.25, 9.3)
	camera.look_at(Vector3(-2.85, 1.03, -1.5))
	var cast_plan := COMPILER.compile("Vael Cyr Thren Kaer Sae Aev")
	for label: String in PALETTES:
		scene.palette.select_preset(PALETTES[label])
		await _plate(directory, label + "-quiet")
	if not scene.field.cast(cast_plan, scene.player, scene.player.aim_ray()) or scene.field.rings.is_empty():
		printerr("Could not instantiate the comparison spell")
		quit(1)
		return
	for child: Node in scene.field.get_children():
		if child.get("phase") == "seal":
			child.hide()
	scene.field.rings[0].fx._process(0.68)
	for label: String in PALETTES:
		scene.palette.select_preset(PALETTES[label])
		await _plate(directory, label + "-spell")
	print("LIVING_INK_PLATES_READY ", directory)
	quit()


func _capture_environment(directory: String, scene: Node3D, camera: Camera3D) -> void:
	var views := {
		"opening": [EYE, TARGET],
		"oak-close": [Vector3(-1.4, 1.72, 4.95), Vector3(-4.25, 3.48, 0.85)],
		"oak-medium": [Vector3(2.35, 1.78, 7.1), Vector3(-4.15, 2.6, 0.85)],
		"pond-bank": [Vector3(-1.13, 1.21, 5.75), Vector3(-5.15, 1.59, -1.0)],
		"shore-detail": [Vector3(-2.45, 0.70, 3.15), Vector3(-5.05, -0.05, 1.50)],
		"east-shelf": [Vector3(1.15, 2.36, -3.64), Vector3(-2.3, -0.04, -3.4)],
	}
	for view: String in views:
		camera.position = views[view][0]
		camera.look_at(views[view][1])
		await _plate(directory, view)
	if scene.environment_candidate:
		camera.position = EYE
		camera.look_at(TARGET)
		scene.set_atmosphere(1, true)
		await _plate(directory, "woodland")
		scene.set_atmosphere(2, true)
		await _plate(directory, "twilight")
	print("LIVING_INK_ENVIRONMENT_PLATES_READY ", directory)


func _capture_vegetation(directory: String, scene: Node3D, camera: Camera3D) -> void:
	var views := {
		"opening": [EYE, TARGET],
		"pond-bank": [Vector3(-1.13, 1.21, 5.75), Vector3(-5.15, 1.59, -1.0)],
		"verge": [Vector3(-1.07, 0.79, 7.28), Vector3(-2.65, 0.51, 3.06)],
	}
	for view: String in views:
		camera.position = views[view][0]
		camera.look_at(views[view][1])
		scene.set_bank_vegetation(false)
		await _plate(directory, view + "-before")
		scene.set_bank_vegetation(true)
		await _plate(directory, view + "-after")


func _capture_woodland(directory: String, scene: Node3D, camera: Camera3D) -> void:
	var views := [
		["daylight", EYE, TARGET, 0],
		["oak-close", Vector3(-1.90, 2.65, 4.90), Vector3(-4.10, 3.75, 1.30), 1],
		["oak-medium", Vector3(2.35, 1.78, 7.1), Vector3(-4.15, 3.0, 0.85), 0],
		["pond", Vector3(-1.13, 1.21, 5.75), Vector3(-5.15, 1.59, -1.0), 0],
		["boulder", Vector3(4.45, 0.98, 6.95), Vector3(6.32, 0.68, 3.98), 0],
		["foothills", Vector3(2.55, 3.18, 11.7), Vector3(-4.0, 7.5, -54.0), 0],
	]
	for row in views:
		camera.position = row[1]
		camera.look_at(row[2])
		scene.set_atmosphere(row[3], true)
		scene.set_bank_vegetation(false)
		await _plate(directory, row[0] + "-before")
		scene.set_bank_vegetation(true)
		await _plate(directory, row[0] + "-after")


func _plate(directory: String, label: String) -> void:
	for warm_frame in 4:
		await RenderingServer.frame_post_draw
	var path := directory.path_join(label + ".png")
	if root.get_texture().get_image().save_png(path) != OK:
		printerr("Unable to save ", path)
		quit(1)
	print("LIVING_INK_PLATE ", label, " · draws=",
		RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), " · primitives=",
		RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME))
