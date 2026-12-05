extends SceneTree
## Import and exercise the isolated GLB. Optionally render matched studio plates.

const ASSET := "res://assets/library/characters/humanoids/weaver_humanoid_pilot.glb"
const PROCEDURAL := preload("res://actors/traveller_rig.gd")
const CLIPS := ["Idle", "Walk", "Run", "Sprint", "JumpAnticipation", "Airborne", "Land", "Dodge",
	"CastAnticipation", "CastSustain", "CastRelease", "Hit", "Death"]
const SOCKETS := {"SocketStaffGripR": "hand_r", "SocketWeaponGripR": "hand_r",
	"SocketBookGripL": "hand_l", "SocketEquipment": "pelvis", "SocketCloak": "spine_03",
	"SocketStaffEmission": "SocketStaffGripR"}
const VIEWS := {
	"full": [Vector3(-2.55, 1.29, -3.6), Vector3(0, 0.93, 0), 31.0, "Idle", 0.24],
	"portrait": [Vector3(-0.47, 1.76, -1.45), Vector3(0, 1.61, 0), 23.0, "Idle", 0.24],
	"stride": [Vector3(-2.8, 1.21, 3.85), Vector3(0, 0.9, 0), 31.0, "Run", 0.42],
	"cast": [Vector3(-2.45, 1.24, -3.6), Vector3(0, 1.0, 0), 31.0, "CastRelease", 0.48],
}


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var scene := Node3D.new()
	root.add_child(scene)
	var document := GLTFDocument.new()
	var state := GLTFState.new()
	var result := document.append_from_file(ProjectSettings.globalize_path(ASSET), state)
	if result != OK:
		_fail("GLB import failed: %s" % error_string(result))
		return
	var candidate := document.generate_scene(state, 30) as Node3D
	if not candidate:
		_fail("GLB did not generate a 3D scene")
		return
	scene.add_child(candidate)
	candidate.rotation.y = PI
	var skeleton := candidate.find_children("*", "Skeleton3D")[0] as Skeleton3D
	var player := candidate.find_children("*", "AnimationPlayer")[0] as AnimationPlayer
	if not _check_quality(skeleton, player, candidate):
		return
	var arguments := OS.get_cmdline_user_args()
	if arguments.is_empty():
		quit()
		return
	var destination := arguments[0]
	if DisplayServer.get_name() == "headless" or DirAccess.make_dir_recursive_absolute(destination) != OK:
		_fail("Studio plates require a rendered viewport and a writable output directory")
		return
	await _render(scene, candidate, player, destination)
	quit()


func _check_quality(skeleton: Skeleton3D, player: AnimationPlayer, candidate: Node3D) -> bool:
	for bone_name: String in SOCKETS:
		var socket := skeleton.find_bone(bone_name)
		if socket < 0 or skeleton.get_bone_name(skeleton.get_bone_parent(socket)) != SOCKETS[bone_name]:
			return _fail("Invalid socket hierarchy for %s" % bone_name)
	for clip: String in CLIPS:
		if not player.has_animation(clip) or player.get_animation(clip).length <= 0.05:
			return _fail("Missing or empty clip %s" % clip)
	var skinned := 0
	for mesh: MeshInstance3D in candidate.find_children("*", "MeshInstance3D"):
		if mesh.skin:
			skinned += 1
	if skinned < 7:
		return _fail("Expected skinned outfit, portrait and cape meshes")
	var hand := skeleton.find_bone("hand_l")
	var cape := skeleton.find_bone("CloakLower")
	_seek(player, "Idle", 0.1)
	var idle_hand := skeleton.get_bone_global_pose(hand).origin
	var idle_cape := skeleton.get_bone_pose_rotation(cape)
	_seek(player, "CastRelease", 0.48)
	var cast_hand := skeleton.get_bone_global_pose(hand).origin
	_seek(player, "Sprint", 0.4)
	var sprint_cape := skeleton.get_bone_pose_rotation(cape)
	if idle_hand.distance_to(cast_hand) < 0.09 or idle_cape.angle_to(sprint_cape) < 0.05:
		return _fail("Expected visible cast hand travel and cloak motion")
	print("HUMANOID_IMPORT_OK ", JSON.stringify({"joints": skeleton.get_bone_count(), "skinned_meshes": skinned,
		"clips": player.get_animation_list(), "hand_travel_m": idle_hand.distance_to(cast_hand),
		"cloak_rotation_rad": idle_cape.angle_to(sprint_cape)}))
	return true


func _render(scene: Node3D, candidate: Node3D, player: AnimationPlayer, destination: String) -> void:
	var baseline := PROCEDURAL.new()
	scene.add_child(baseline)
	var environment := Environment.new()
	environment.background_mode = Environment.BG_COLOR
	environment.background_color = Color("#a4afb4")
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.ambient_light_color = Color("#bac9d6")
	environment.ambient_light_energy = 0.48
	var world := WorldEnvironment.new()
	world.environment = environment
	scene.add_child(world)
	var sunlight := DirectionalLight3D.new()
	sunlight.rotation_degrees = Vector3(-39, -32, 0)
	sunlight.light_color = Color("#f4e6cc")
	sunlight.light_energy = 0.8
	sunlight.shadow_enabled = true
	sunlight.directional_shadow_max_distance = 8.0
	scene.add_child(sunlight)
	var floor_mesh := PlaneMesh.new()
	floor_mesh.size = Vector2(30, 30)
	var floor_material := StandardMaterial3D.new()
	floor_material.albedo_color = Color("#8b9490")
	floor_material.roughness = 1.0
	floor_mesh.material = floor_material
	var floor := MeshInstance3D.new()
	floor.mesh = floor_mesh
	scene.add_child(floor)
	var camera := Camera3D.new()
	scene.add_child(camera)
	camera.make_current()
	for view: String in VIEWS:
		var settings: Array = VIEWS[view]
		camera.position = settings[0]
		camera.look_at(settings[1])
		camera.fov = settings[2]
		_seek(player, settings[3], settings[4])
		baseline.animate_actor(0.12, Vector3.ZERO, Vector3.FORWARD, 0.0, 0.0, true)
		if view == "stride":
			baseline.animate_actor(0.37, Vector3.FORWARD * 1.1, Vector3.FORWARD, 0.0, 0.0, true)
		elif view == "cast":
			baseline.animate_actor(0.37, Vector3.ZERO, Vector3.FORWARD, 1.0, 0.0, true, Vector3.FORWARD)
		for version: String in ["procedural", "skinned"]:
			candidate.visible = version == "skinned"
			baseline.visible = version == "procedural"
			for settle in 3:
				await RenderingServer.frame_post_draw
			var image := root.get_texture().get_image()
			var path := destination.path_join("%s-%s.png" % [view, version])
			if image.save_png(path) != OK:
				_fail("Could not save " + path)
				return
			print("HUMANOID_PLATE ", view, " ", version, " ", image.get_size(), " draws ",
				RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME))


func _seek(player: AnimationPlayer, clip: String, fraction: float) -> void:
	player.play(clip)
	player.speed_scale = 0.0
	player.seek(player.get_animation(clip).length * fraction, true)


func _fail(reason: String) -> bool:
	printerr("HUMANOID_REVIEW_FAILED ", reason)
	quit(1)
	return false
