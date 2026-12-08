extends RefCounted

const INK = preload("res://world/ink.gdshader")
const LivingInk = preload("res://data/living_ink.gd")


static func meadow_ink(ground: bool, worn_ground := false) -> ShaderMaterial:
	var material := ShaderMaterial.new()
	material.shader = preload("res://world/meadow.gdshader")
	material.set_shader_parameter(&"ground", ground)
	material.set_shader_parameter(&"worn_ground", worn_ground)
	material.set_shader_parameter(&"wind_strength", 0.20 if not ground else 0.0)
	LivingInk.bind_swatches(material, {
		&"palette_swatch": &"meadow" if ground else &"grass", &"palette_shadow": &"grass_shadows",
		&"palette_highlight": &"sunlit_grass", &"moss_colour": &"moss", &"flower_colour": &"meadow_flowers",
		&"earth_colour": &"soil",
	})
	return material


class Batch:
	var surface := SurfaceTool.new()
	var triangle_count := 0

	func _init(smooth := false) -> void:
		surface.begin(Mesh.PRIMITIVE_TRIANGLES)
		surface.set_smooth_group(0 if smooth else -1)

	func triangle(a: Vector3, b: Vector3, c: Vector3, tone: float, uva := Vector2.ZERO, uvb := Vector2.ZERO, uvc := Vector2.ZERO) -> void:
		if (b - a).cross(c - a).length_squared() < 0.000000001:
			return
		_vertex(a, tone, uva)
		_vertex(c, tone, uvc)
		_vertex(b, tone, uvb)
		triangle_count += 1

	func quad(a: Vector3, b: Vector3, c: Vector3, d: Vector3, tone: float) -> void:
		triangle(a, b, c, tone)
		triangle(a, c, d, tone)

	func plate(corners: PackedVector3Array, thickness: float, bevel: float, tone: float) -> void:
		var center := Vector3.ZERO
		for corner in corners:
			center += corner
		center /= corners.size()
		var crown := Vector3.UP * thickness
		var top := PackedVector3Array()
		for corner in corners:
			top.append(corner.lerp(center, bevel) + crown)
		for i in corners.size():
			var j := (i + 1) % corners.size()
			triangle(center + crown + Vector3.UP * 0.003, top[i], top[j], tone)
			quad(top[i], corners[i], corners[j], top[j], tone * 0.56)

	func build() -> ArrayMesh:
		surface.generate_normals()
		return surface.commit()

	func _vertex(position: Vector3, tone: float, uv: Vector2) -> void:
		surface.set_color(Color(tone, tone, tone))
		surface.set_uv(uv)
		surface.add_vertex(position)


static func ink(tone: float, brush := 0.25, bark := 0.0, wind := 0.0, swatch: StringName = &"",
		shadow: StringName = &"", highlight: StringName = &"") -> ShaderMaterial:
	var material := ShaderMaterial.new()
	material.shader = INK
	material.set_shader_parameter("tone", tone)
	material.set_shader_parameter("brush_strength", brush)
	material.set_shader_parameter("bark", bark)
	material.set_shader_parameter("wind_strength", wind)
	var channel := 0
	if swatch in [&"cottage_plaster", &"roof", &"timber"]:
		channel = 1
	elif swatch in [&"soil", &"dirt_path", &"dry_ground", &"moss", &"cobblestone"]:
		channel = 2
	elif swatch in [&"leaves", &"grass", &"bark"]:
		channel = 3
	material.set_shader_parameter(&"pigment_channel", channel)
	material.set_shader_parameter(&"vegetation", swatch in [&"leaves", &"grass"])
	LivingInk.bind_swatches(material, {&"palette_swatch": swatch,
		&"palette_shadow": swatch if shadow.is_empty() else shadow,
		&"palette_highlight": swatch if highlight.is_empty() else highlight})
	material.set_shader_parameter(&"ember_colour", LivingInk.magic(&"fire"))
	return material


static func node(parent: Node3D, mesh: Mesh, material: Material, position: Vector3, casts_shadow := true) -> MeshInstance3D:
	var instance := MeshInstance3D.new()
	instance.mesh = mesh
	instance.material_override = material
	instance.position = position
	if not casts_shadow:
		instance.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	parent.add_child(instance)
	return instance


static func box(parent: Node3D, size: Vector3, position: Vector3, material: Material, casts_shadow := true) -> MeshInstance3D:
	var shape := BoxMesh.new()
	shape.size = size
	return node(parent, shape, material, position, casts_shadow)


static func beam(parent: Node3D, from: Vector3, to: Vector3, width: float, depth: float, material: Material) -> MeshInstance3D:
	var direction := to - from
	var instance := box(parent, Vector3(width, direction.length(), depth), (from + to) * 0.5, material)
	instance.quaternion = Quaternion(Vector3.UP, direction.normalized())
	return instance


static func cylinder(parent: Node3D, position: Vector3, bottom: float, top: float, height: float, material: Material, sides := 12) -> MeshInstance3D:
	var shape := CylinderMesh.new()
	shape.bottom_radius = bottom
	shape.top_radius = top
	shape.height = height
	shape.radial_segments = sides
	shape.rings = 0
	return node(parent, shape, material, position)


static func instances(parent: Node3D, mesh: Mesh, material: Material, placements: Array[Transform3D], tones: PackedFloat32Array, casts_shadow := true) -> MultiMeshInstance3D:
	var multimesh := MultiMesh.new()
	multimesh.transform_format = MultiMesh.TRANSFORM_3D
	multimesh.use_colors = true
	multimesh.mesh = mesh
	multimesh.instance_count = placements.size()
	for index in placements.size():
		var tone := tones[index]
		multimesh.set_instance_transform(index, placements[index])
		multimesh.set_instance_color(index, Color(tone, tone, tone))
	var result := MultiMeshInstance3D.new()
	result.multimesh = multimesh
	result.material_override = material
	if not casts_shadow:
		result.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	parent.add_child(result)
	return result


static func collision(parent: CollisionObject3D, size: Vector3, position: Vector3, yaw := 0.0) -> void:
	var shape := BoxShape3D.new()
	shape.size = size
	var collider := CollisionShape3D.new()
	collider.shape = shape
	collider.position = position
	collider.rotation.y = yaw
	parent.add_child(collider)
