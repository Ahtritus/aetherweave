extends RefCounted

const Geometry = preload("res://world/ink_geometry.gd")
const STONES = preload("res://assets/library/geology/rocks/river_stone.glb")
const PINES = preload("res://assets/library/vegetation/trees/ridge_pine.glb")
const GRASS = preload("res://assets/library/vegetation/grass/bank_grass.glb")


static func meshes(family: PackedScene) -> Array[Mesh]:
	var root := family.instantiate()
	var result: Array[Mesh] = []
	for model: MeshInstance3D in root.find_children("*", "MeshInstance3D", true, false):
		result.append(model.mesh)
	root.free()
	return result


static func plant_pines(parent: Node3D, seed: int, depth: float) -> void:
	var ink := ShaderMaterial.new()
	ink.shader = preload("res://world/forest_wash.gdshader")
	ink.set_shader_parameter(&"distant_tone", 0.34)
	Geometry.LivingInk.bind_swatches(ink, {&"palette_swatch": &"leaves"})
	var variants := meshes(PINES)
	var rng := RandomNumberGenerator.new()
	rng.seed = seed
	for chunk in 4:
		for variant in variants:
			var sites: Array[Transform3D] = []
			var tones := PackedFloat32Array()
			for index in 4:
				var x := -27.0 + chunk * 14.0 + index * 3.0 + rng.randf_range(-0.8, 0.8)
				var z := depth + rng.randf_range(-2.2, 1.1)
				var scale := rng.randf_range(0.64, 1.11)
				var y: float = parent.meadow_height(Vector2(x, z))
				var basis := Basis(Vector3.UP, rng.randf_range(0.0, TAU)).scaled_local(Vector3.ONE * scale)
				sites.append(Transform3D(basis, Vector3(x, y, z)))
				tones.append(rng.randf_range(0.82, 1.03))
			var patch := Geometry.instances(parent, variant, ink, sites, tones, false)
			patch.name = "RidgePines"
			patch.add_to_group("canopy_cover")


static func plant_bank_grass(parent: Node3D, ink: ShaderMaterial) -> void:
	var variants := meshes(GRASS)
	var rng := RandomNumberGenerator.new()
	rng.seed = 71803
	var anchors := [Vector2(-3.1, 3.3), Vector2(-5.1, 3.5), Vector2(-12.5, -1.9)]
	for index in anchors.size():
		var sites: Array[Transform3D] = []
		var tones := PackedFloat32Array()
		for _tuft in 7:
			var site: Vector2 = anchors[index] + Vector2.from_angle(rng.randf_range(0, TAU)) * rng.randf_range(0.1, 0.82)
			var position := Vector3(site.x, parent.meadow_height(site), site.y)
			var basis := Basis(Vector3.UP, rng.randf_range(0.0, TAU)).scaled_local(Vector3.ONE * rng.randf_range(0.56, 0.87))
			sites.append(Transform3D(basis, position))
			tones.append(rng.randf_range(0.69, 0.94))
		var patch := Geometry.instances(parent, variants[index % variants.size()], ink, sites, tones, false)
		patch.name = "BankGrass"
		patch.visibility_range_end = 16.0
		patch.custom_aabb = patch.multimesh.get_aabb().grow(0.16)
		patch.add_to_group("ground_cover")
