extends SceneTree
## Individual preview renders from the shared runtime GLBs.

const Geometry = preload("res://world/ink_geometry.gd")
const Grove = preload("res://world/grove.gd")
const FAMILIES := {
	"oak": "res://assets/library/vegetation/trees/stillwater_oak.glb",
	"pine": "res://assets/library/vegetation/trees/ridge_pine.glb",
	"grass": "res://assets/library/vegetation/grass/bank_grass.glb",
	"understory": "res://assets/generated/living_ink/bank_understory.glb",
	"reeds": "res://assets/library/vegetation/reeds/shoreline_reeds.glb",
	"rocks": "res://assets/library/geology/rocks/river_stone.glb",
}


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var args := OS.get_cmdline_user_args()
	if args.size() != 1 or DisplayServer.get_name() == "headless" or DirAccess.make_dir_recursive_absolute(args[0]) != OK:
		printerr("Pass a destination directory and use a rendered display")
		quit(2)
		return
	var stage := Node3D.new()
	root.add_child(stage)
	var world := WorldEnvironment.new()
	world.environment = Environment.new()
	world.environment.background_mode = Environment.BG_COLOR
	world.environment.background_color = Color("#a4afb4")
	world.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	world.environment.ambient_light_color = Color("#b6c5d1")
	world.environment.ambient_light_energy = 0.45
	stage.add_child(world)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-39, -32, 0)
	sun.light_color = Color("#f4e6cc")
	sun.light_energy = 0.8
	stage.add_child(sun)
	var camera := Camera3D.new()
	camera.projection = Camera3D.PROJECTION_ORTHOGONAL
	stage.add_child(camera)
	camera.make_current()
	for family: String in FAMILIES:
		var asset := (load(FAMILIES[family]) as PackedScene).instantiate()
		var ink := _ink(family)
		for model: MeshInstance3D in asset.find_children("*", "MeshInstance3D", true, false):
			var mesh := Geometry.node(stage, model.mesh, ink, Vector3.ZERO, false)
			var bounds := mesh.get_aabb()
			var center := bounds.get_center()
			var size := maxf(bounds.size.y, maxf(bounds.size.x, bounds.size.z))
			camera.size = size * 1.65
			camera.position = center + Vector3(0.70, 0.43, 1.0).normalized() * (size * 2.8)
			camera.look_at(center)
			for frame in 3:
				await RenderingServer.frame_post_draw
			var label := "%s-%s" % [family, str(model.name).to_snake_case()]
			if root.get_texture().get_image().save_png(args[0].path_join(label + ".png")) != OK:
				printerr("Could not save ", label)
				quit(1)
				return
			print("LIBRARY_PLATE ", label)
			mesh.free()
		asset.free()
	quit()


func _ink(family: String) -> ShaderMaterial:
	if family == "oak":
		return Grove.canopy_ink(true)
	if family == "rocks":
		return Geometry.ink(0.58, 0.13, 0.0, 0.0, &"stone", &"moss")
	return Geometry.ink(0.61, 0.11, 0.0, 0.0, &"leaves", &"canopy_shadows", &"sunlit_leaves")
