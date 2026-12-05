extends RefCounted

const INK = preload("res://data/living_ink.gd")
const FINISH = preload("res://world/woodland_detail.gdshader")
const WOODLAND = preload("res://assets/library/vegetation/trees/woodland_detail.glb")
const BOULDER = preload("res://assets/library/geology/rocks/weathered_boulder.glb")
const STRATIFIED = preload("res://assets/library/geology/rocks/stratified_boulder.glb")
const CLIFF = preload("res://assets/library/geology/cliffs/mountain_face.glb")
const GROVE = preload("res://world/grove.gd")
const TREES := [&"WoodlandOak", &"WoodlandYoungOak", &"OldOak", &"OldOak",
	&"WoodlandYoungOak", &"WoodlandOak", &"WoodlandOak", &"WoodlandYoungOak"]
const SHRUBS := [Vector2(-2.8, 0.8), Vector2(-4.7, 2.15), Vector2(-14.2, -1.9),
	Vector2(-6.2, -10.5), Vector2(-8.1, -10.4), Vector2(-3.4, -12.8), Vector2(9.3, -10.0)]

var original: Array[Node3D] = []
var detail: Array[Node3D] = []
var materials: Dictionary = {}
var foliage_materials: Array[ShaderMaterial] = []


func setup(clearing: Node3D) -> void:
	var grove := WOODLAND.instantiate()
	for index in GROVE.PLANTING.size():
		var old_tree := clearing.get_node("BankOak%d" % index) as Node3D
		var variant: StringName = TREES[index] if index < TREES.size() else &"WoodlandYoungOak"
		var model := grove.get_node(NodePath(variant)) as MeshInstance3D
		var tree := _place(clearing, model.mesh, &"bark", old_tree.position, old_tree.rotation.y)
		tree.name = "DetailOak%d" % index
		tree.scale = old_tree.scale * 0.90
		tree.extra_cull_margin = 0.20
		if index >= TREES.size():
			tree.scale.x *= 1.12 + 0.12 * float(index % 3)
			tree.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		original.append(old_tree)

	var brush := grove.get_node("WoodlandBrush") as MeshInstance3D
	for index in SHRUBS.size():
		var p: Vector2 = SHRUBS[index]
		var plant := _place(clearing, brush.mesh, &"leaves",
			Vector3(p.x, clearing.meadow_height(p) - 0.025, p.y), index * 2.396)
		plant.scale = Vector3.ONE * (0.72 + float(index % 3) * 0.18)
		plant.extra_cull_margin = 0.10
	grove.free()

	var stones := [_first_mesh(BOULDER), _first_mesh(STRATIFIED)]
	for index in 6:
		var old_rock := clearing.get_node("BankOutcrop%d" % index) as MeshInstance3D
		var stone: Mesh = stones[index % stones.size()]
		var half_width := maxf(stone.get_aabb().size.x, stone.get_aabb().size.z)
		var rock := _place(clearing, stone, &"stone", old_rock.position + Vector3.DOWN * 0.10, old_rock.rotation.y)
		rock.name = "WeatheredBoulder%d" % index
		rock.scale = old_rock.scale * Vector3(0.94, 1.52, 1.06)
		rock.scale.y /= maxf(0.7, stone.get_aabb().size.y / half_width * 1.8)
		original.append(old_rock)

	var face := _first_mesh(CLIFF)
	for profile in [[Vector3(-28, -3.8, -53), Vector3(2.2, 1.55, 1.82), -0.24],
			[Vector3(26, -4.0, -61), Vector3(2.15, 1.95, 1.75), 0.34],
			[Vector3(-46, -5.2, -71), Vector3(2.25, 1.35, 2.25), -0.64]]:
		var hillside := _place(clearing, face, &"distant_mountains", profile[0], profile[2])
		hillside.name = "MountainFace"
		hillside.scale = profile[1]
		hillside.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	set_enabled(true)


func set_enabled(enabled: bool) -> void:
	for node in original:
		node.visible = not enabled
	for node in detail:
		node.visible = enabled


func update_wind(elapsed: float) -> void:
	for material in foliage_materials:
		material.set_shader_parameter(&"elapsed", elapsed)


func _place(parent: Node3D, mesh: Mesh, role: StringName, point: Vector3, yaw: float) -> MeshInstance3D:
	var model := MeshInstance3D.new()
	model.mesh = mesh
	model.position = point
	model.rotation.y = yaw
	for surface in mesh.get_surface_count():
		var authored := mesh.surface_get_material(surface) as StandardMaterial3D
		model.set_surface_override_material(surface, _material(authored, role))
	parent.add_child(model)
	detail.append(model)
	return model


func _material(authored: StandardMaterial3D, role: StringName) -> ShaderMaterial:
	if materials.has(authored):
		return materials[authored]
	var finish := ShaderMaterial.new()
	finish.shader = FINISH
	var leaves := role == &"leaves" or authored.resource_name.to_lower().contains("leaves")
	finish.set_shader_parameter(&"foliage", leaves)
	finish.set_shader_parameter(&"skyline", role == &"distant_mountains")
	finish.set_shader_parameter(&"colour_map", authored.albedo_texture)
	if authored.normal_enabled:
		finish.set_shader_parameter(&"normal_map", authored.normal_texture)
	if leaves:
		INK.bind_swatches(finish, {&"low_pigment": &"canopy_shadows",
			&"high_pigment": &"sunlit_leaves", &"rim_pigment": &"leaf_highlights"})
		foliage_materials.append(finish)
	elif role == &"distant_mountains":
		INK.bind_swatches(finish, {&"low_pigment": role, &"high_pigment": &"distant_mountains",
			&"rim_pigment": &"atmospheric_haze"})
	else:
		INK.bind_swatches(finish, {&"low_pigment": role,
			&"high_pigment": &"cobblestone" if role == &"stone" else role})
	materials[authored] = finish
	return finish


func _first_mesh(asset: PackedScene) -> Mesh:
	var source := asset.instantiate()
	var mesh: Mesh = source.find_children("*", "MeshInstance3D", true, false)[0].mesh
	source.free()
	return mesh
