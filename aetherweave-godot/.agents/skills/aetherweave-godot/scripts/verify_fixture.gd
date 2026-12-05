extends SceneTree

func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	if args.size() != 1:
		printerr("Expected one GLB path")
		quit(1)
		return

	var importer := GLTFDocument.new()
	var state := GLTFState.new()
	var result := importer.append_from_file(args[0], state)
	if result != OK:
		printerr("Could not load fixture GLB: ", error_string(result))
		quit(1)
		return

	var fixture := importer.generate_scene(state)
	if fixture == null:
		printerr("GLB produced no scene")
		quit(1)
		return

	# Exercise the engine-side geometry handoff and material binding.
	var surface := SurfaceTool.new()
	surface.begin(Mesh.PRIMITIVE_TRIANGLES)
	surface.add_vertex(Vector3.ZERO)
	surface.add_vertex(Vector3.RIGHT)
	surface.add_vertex(Vector3.BACK)
	surface.generate_normals()
	var geometry := surface.commit()
	var shader := Shader.new()
	shader.code = "shader_type spatial; void fragment() { ALBEDO = vec3(0.5); }"
	var material := ShaderMaterial.new()
	material.shader = shader
	geometry.surface_set_material(0, material)

	var meshes := fixture.find_children("*", "MeshInstance3D", true, false)
	var skeletons := fixture.find_children("*", "Skeleton3D", true, false)
	var players := fixture.find_children("*", "AnimationPlayer", true, false)
	var has_clip := false
	for node in players:
		var player := node as AnimationPlayer
		for clip in player.get_animation_list():
			var animation := player.get_animation(clip)
			if String(clip).contains("FixtureSway") and animation.get_track_count() > 0 and animation.length > 0.0:
				has_clip = true

	var skinned := false
	for node in meshes:
		var mesh := node as MeshInstance3D
		if mesh.skin != null and mesh.skin.get_bind_count() > 0:
			skinned = true

	fixture.free()
	var has_geometry := geometry.get_surface_count() == 1
	if not skinned or skeletons.is_empty() or not has_clip or not has_geometry:
		printerr("Fixture is missing skin, skeleton, animation or generated geometry")
		quit(1)
		return
	print("GODOT_FIXTURE_OK skin skeleton clip geometry")
	quit()
