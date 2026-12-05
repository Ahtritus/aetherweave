extends RefCounted

const GEOMETRY = preload("res://world/ink_geometry.gd")
const GROVE = preload("res://world/grove.gd")
const MASONRY = preload("res://world/masonry.gd")
const INK = preload("res://data/living_ink.gd")
const ASSET = preload("res://assets/generated/living_ink/bank_understory.glb")
const MATERIAL = preload("res://experiments/living_ink/bank_vegetation.gdshader")
const BEDS := [Vector2(-4.3, 2.12), Vector2(-3.18, 3.27), Vector2(-1.85, 5.42),
	Vector2(-5.22, 3.08), Vector2(-2.37, -4.6), Vector2(-2.75, -8.47)]

var crowns: Array[MultiMeshInstance3D] = []
var original_meshes: Array[Mesh] = []
var candidate_meshes: Array[Mesh] = []
var patches: Array[MultiMeshInstance3D] = []
var ink_material: ShaderMaterial
var integrated := false


func setup(clearing: Node3D, use_library: bool) -> void:
	integrated = use_library
	var mature := GROVE.mature_crown_mesh()
	var close := GROVE.refined_crown_mesh() if integrated else mature
	var mid := GROVE.refined_crown_mesh(true) if integrated else null
	# Keep matched placements, the leaf garnish and the tree collision.
	for index in (8 if integrated else 2):
		var tree_index := index if integrated else index + 2
		var landmark := tree_index in [2, 3]
		for child: Node in clearing.get_node("BankOak%d" % tree_index).get_children():
			if child is MultiMeshInstance3D and child.material_override == clearing._crown_ink:
				crowns.append(child)
				original_meshes.append(mature if integrated and landmark else child.multimesh.mesh)
				candidate_meshes.append(close if landmark else mid)
	ink_material = ShaderMaterial.new()
	ink_material.shader = MATERIAL
	INK.bind_swatches(ink_material, {&"root_colour": &"canopy_shadows", &"leaf_colour": &"leaves",
		&"lit_colour": &"sunlit_leaves", &"edge_colour": &"leaf_highlights"})

	var source: Node3D = ASSET.instantiate()
	var species: Array[Mesh] = [source.get_node("BankFern").mesh, source.get_node("Bankleaf").mesh]
	source.free()
	var road := MASONRY.path_curve()
	for bed_index in BEDS.size():
		var random := RandomNumberGenerator.new()
		random.seed = 714171 + bed_index * 47
		for index in species.size():
			_plant_bed(clearing, road, BEDS[bed_index], species[index], index, random)
	set_enabled(true)


func set_enabled(enabled: bool) -> void:
	for index in crowns.size():
		var crown := crowns[index]
		crown.multimesh.mesh = candidate_meshes[index] if enabled else original_meshes[index]
		crown.custom_aabb = crown.multimesh.get_aabb().grow(0.19)
	for patch in patches:
		var show_patch := enabled or integrated
		patch.visible = show_patch
		if show_patch and not patch.is_in_group("ground_cover"):
			patch.add_to_group("ground_cover")
		elif not show_patch and patch.is_in_group("ground_cover"):
			patch.remove_from_group("ground_cover")


func _plant_bed(clearing: Node3D, road: Curve3D, anchor: Vector2, mesh: Mesh, species: int,
		random: RandomNumberGenerator) -> void:
	var placements: Array[Transform3D] = []
	var tones := PackedFloat32Array()
	for attempt in (12 if species == 0 else 9):
		var bearing := random.randf_range(0.0, TAU)
		var reach := sqrt(random.randf()) * (1.18 if species == 0 else 0.99)
		var p := anchor + Vector2.from_angle(bearing) * reach
		var relative: Vector2 = (p - clearing.POND) / clearing.SHORE
		var ground := Vector3(p.x, 0, p.y)
		var verge := ground.distance_to(road.get_closest_point(ground))
		if relative.length_squared() < 1.10 or verge < 1.88:
			continue
		if placements.any(func(placed: Transform3D): return placed.origin.distance_squared_to(ground) < 0.125):
			continue
		var size := random.randf_range(0.62, 1.16)
		ground.y = clearing.meadow_height(p) + 0.013
		var basis := Basis(Vector3.UP, random.randf_range(0.0, TAU))
		placements.append(Transform3D(basis.scaled_local(Vector3(size, size, size)), ground))
		tones.append(random.randf_range(0.69, 1.04))
	if placements.is_empty():
		return
	var patch := GEOMETRY.instances(clearing, mesh, ink_material, placements, tones, false)
	patch.visibility_range_end = 17.5
	patch.visibility_range_end_margin = 1.5
	patch.custom_aabb = patch.multimesh.get_aabb().grow(0.18)
	patch.name = "BankFernBed" if species == 0 else "BroadleafBed"
	patches.append(patch)
