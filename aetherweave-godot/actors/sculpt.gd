extends RefCounted
## Indexed rings for connected fitted forms, with smooth normals across wrap seams.
const Palette = preload("res://rendering/world_palette.gd")

static func joint(parent: Node3D, at: Vector3) -> Node3D:
	var node := Node3D.new()
	parent.add_child(node)
	node.position = at
	return node


static func pigment(value: float, texture := 0.72, swatch := Color.GRAY) -> StandardMaterial3D:
	# Alpha is a material channel read by the batched ink shader.
	var material := StandardMaterial3D.new()
	material.albedo_color = Palette.painted_value(value, swatch, texture)
	material.roughness = 0.96
	return material


static func mesh(parent: Node3D, shape: Mesh, material: Material) -> MeshInstance3D:
	var instance := MeshInstance3D.new()
	instance.mesh = shape
	instance.material_override = material
	parent.add_child(instance)
	return instance


static func oval(parent: Node3D, material: Material, at: Vector3, radius: Vector3) -> MeshInstance3D:
	var sphere := SphereMesh.new()
	sphere.height = 2.0
	sphere.radius = 1.0
	var detailed := maxf(radius.x, maxf(radius.y, radius.z)) >= 0.045
	sphere.radial_segments = 24 if detailed else 14
	sphere.rings = 14 if detailed else 8
	var instance := mesh(parent, sphere, material)
	instance.position = at
	instance.scale = radius
	return instance


static func box(parent: Node3D, material: Material, at: Vector3, size: Vector3) -> MeshInstance3D:
	var shape := BoxMesh.new()
	shape.size = size
	var instance := mesh(parent, shape, material)
	instance.position = at
	return instance


static func grid(parent: Node3D, material: Material, rows: int, columns: int, point: Callable,
		wrap := false, reverse := false, close_ends := false) -> MeshInstance3D:
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	for row in range(rows):
		for col in range(columns):
			tool.set_uv(Vector2(float(col) / (columns - int(not wrap)), float(row) / (rows - 1)))
			tool.add_vertex(point.call(row, col))
		if row == 0:
			continue
		for col in range(columns - int(not wrap)):
			var next := (col + 1) % columns
			var previous := (row - 1) * columns
			var current := row * columns
			_add_triangle(tool, previous + col, previous + next, current + col, reverse)
			_add_triangle(tool, previous + next, current + next, current + col, reverse)
	if close_ends:
		for i in range(1, columns - 1):
			var end := (rows - 1) * columns
			_add_triangle(tool, 0, i, i + 1, reverse)
			_add_triangle(tool, end, end + i + 1, end + i, reverse)
	tool.generate_normals()
	return mesh(parent, tool.commit(), material)


static func _add_triangle(tool: SurfaceTool, a: int, b: int, c: int, reverse: bool) -> void:
	tool.add_index(a)
	tool.add_index(c if reverse else b)
	tool.add_index(b if reverse else c)


static func fitted(parent: Node3D, material: Material, sections: Array, sides := 22, folds := 0.0) -> MeshInstance3D:
	var detailed := sides >= 16 and sections.size() >= 4
	var resolution := sides + roundi(sides * .35) if detailed else sides
	var subdivisions := 2 if detailed else 1
	var profile := PackedVector4Array()
	for row in (sections.size() - 1) * subdivisions + 1:
		var index := mini(floori(float(row) / subdivisions), sections.size() - 2)
		var t := float(row - index * subdivisions) / subdivisions
		profile.append(Vector4(lerpf(sections[index][0], sections[index + 1][0], t),
			_section_value(sections, index, 1, t), _section_value(sections, index, 2, t),
			_section_value(sections, index, 3, t)))
	return grid(parent, material, profile.size(), resolution, func(row: int, col: int) -> Vector3:
		var section := profile[row]
		var angle := float(col) / resolution * TAU
		var y := section.x
		var ripple := folds * (sin(angle * 5.0 - y * 8.0) + 0.45 * sin(angle * 7.0 + y * 21.0))
		return Vector3(sin(angle) * (section.y + ripple), y, section.w - cos(angle) * (section.z + ripple)),
		true, false, true)

static func _section_value(sections: Array, index: int, channel: int, t: float) -> float:
	var values := PackedFloat32Array()
	for shift in range(-1, 3):
		var section: Array = sections[clampi(index + shift, 0, sections.size() - 1)]
		values.append(float(section[channel]) if channel < section.size() else 0.0)
	var value: float = cubic_interpolate(values[1], values[2], values[0], values[3], t)
	return clampf(value, minf(values[1], values[2]), maxf(values[1], values[2]))


static func sweep(parent: Node3D, material: Material, sections: Array, width_guide := Vector3.RIGHT, sides := 10,
		segments_per_span := 1) -> MeshInstance3D:
	# Each section contains its center, half-width and half-depth.
	if segments_per_span > 1:
		var curved: Array = []
		for i in sections.size() - 1:
			var from: Vector3 = sections[i][0]
			var to: Vector3 = sections[i + 1][0]
			var previous: Vector3 = sections[maxi(0, i - 1)][0]
			var following: Vector3 = sections[mini(sections.size() - 1, i + 2)][0]
			for step in segments_per_span:
				var t := float(step) / segments_per_span
				curved.append([from.cubic_interpolate(to, previous, following, t),
					_section_value(sections, i, 1, t), _section_value(sections, i, 2, t)])
		curved.append(sections.back())
		sections = curved
	return grid(parent, material, sections.size(), sides, func(row: int, col: int) -> Vector3:
		var section: Array = sections[row]
		var center: Vector3 = section[0]
		var before: Vector3 = sections[maxi(0, row - 1)][0]
		var after: Vector3 = sections[mini(sections.size() - 1, row + 1)][0]
		var tangent := (after - before).normalized()
		var side := width_guide.slide(tangent).normalized()
		if side.is_zero_approx():
			side = Vector3.UP.slide(tangent).normalized()
		var depth := side.cross(tangent)
		var angle := float(col) / sides * TAU
		return center + side * (cos(angle) * section[1]) + depth * (sin(angle) * section[2]),
		true, false, true)
