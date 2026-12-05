extends RefCounted
## Baked strokes for the First Tongue. Essence determines radial symmetry.

static var _plates := {}
static var _ring_traces := {}
static var _fold: ArrayMesh

static func radial_symmetry(essence: String) -> int:
	return {"heat": 5, "water": 6, "force": 4}.get(essence, 6)

static func plate(essence: String, horizontal: bool) -> ArrayMesh:
	var symmetry := radial_symmetry(essence)
	var key := Vector2i(symmetry, int(horizontal))
	if _plates.has(key):
		return _plates[key]
	var surface := SurfaceTool.new()
	surface.begin(Mesh.PRIMITIVE_TRIANGLES)
	for ring in [Vector3(1.0, 0.009, 0.90), Vector3(0.92, 0.006, 0.35), Vector3(0.76, 0.009, 0.68), Vector3(0.32, 0.012, 0.93)]:
		for i in 96:
			var start := TAU * i / 96.0
			var end := TAU * (i + 1) / 96.0
			segment(surface, Vector2.from_angle(start) * ring.x, Vector2.from_angle(end) * ring.x, ring.y, ring.z, horizontal)
	for i in symmetry:
		var start := TAU * i / symmetry
		var step := TAU / symmetry
		segment(surface, Vector2.from_angle(start) * 0.74, Vector2.from_angle(start + 2.0 * step) * 0.74, 0.012, 0.75, horizontal)
		segment(surface, Vector2.from_angle(start) * 0.35, Vector2.from_angle(start) * 0.76, 0.008, 0.62, horizontal)
		for member in 2:
			var angle := start + step * (0.19 + 0.51 * member)
			var center := Vector2.from_angle(angle) * 0.839
			var radial := Vector2.from_angle(angle) * 0.040
			var side := radial.orthogonal()
			segment(surface, center - radial, center + radial, 0.006, 1.0, horizontal)
			segment(surface, center - side * 0.56, center + radial * 0.52, 0.006, 0.84, horizontal)
			segment(surface, center + side * 0.58, center - radial * 0.34, 0.006, 0.84, horizontal)
		# Repeated miniature rosettes echo the whole seal at a bounded depth.
		for rosette in 2:
			var center := Vector2.from_angle(start + step * (0.25 + rosette * 0.5)) * 0.57
			rosette_branch(surface, center, start, .080, symmetry, 3, horizontal)
		for arm in 2:
			var previous := Vector2.from_angle(start + step * arm * 0.5) * 0.028
			for index in range(1, 25):
				var t := index / 24.0
				var radius := 0.028 * exp(t * 3.08)
				var next := Vector2.from_angle(start + step * arm * 0.5 + t * 4.65) * radius
				segment(surface, previous, next, 0.004 + 0.005 * t, 0.73 + t * 0.23, horizontal)
				if index in [13, 19]:
					curl_branch(surface, next, (next - previous).angle(), radius * 0.29, horizontal)
				previous = next
	var mesh := surface.commit()
	_plates[key] = mesh
	return mesh

static func rosette_branch(surface: SurfaceTool, center: Vector2, angle: float, size: float,
		symmetry: int, depth: int, horizontal: bool) -> void:
	for spoke in symmetry:
		var a := angle + TAU * spoke / symmetry
		var b := a + TAU * 2.0 / symmetry
		var first := center + Vector2.from_angle(a) * size
		var second := center + Vector2.from_angle(b) * size
		segment(surface, first, second, maxf(.0012, size * .028), .42 + depth * .13, horizontal)
		if depth > 1 and spoke % 2 == 0:
			rosette_branch(surface, first, b + .32, size * .33, symmetry, depth - 1, horizontal)

static func ring_trace(essence: String) -> ArrayMesh:
	var symmetry := radial_symmetry(essence)
	if _ring_traces.has(symmetry):
		return _ring_traces[symmetry]
	var surface := SurfaceTool.new()
	surface.begin(Mesh.PRIMITIVE_TRIANGLES)
	var spacing := TAU / symmetry
	for mark in symmetry:
		var angle := mark * spacing
		var start := angle + spacing * .13
		for index in 14:
			var a := start + index * spacing * .053
			var b := a + spacing * .053
			segment(surface, Vector2.from_angle(a) * .91, Vector2.from_angle(b) * .91, .004, .58, true)
		var radial := Vector2.from_angle(angle)
		var side := radial.orthogonal() * .019
		var center := radial * .935
		segment(surface, center - radial * .031, center + radial * .026, .004, .94, true)
		segment(surface, center - side, center + radial * .023, .004, .75, true)
		segment(surface, center + side, center - radial * .011, .004, .75, true)
	var mesh := surface.commit()
	_ring_traces[symmetry] = mesh
	return mesh

static func curl_branch(surface: SurfaceTool, origin: Vector2, tangent: float, size: float, horizontal: bool) -> void:
	var previous := origin
	for index in range(1, 13):
		var t := index / 12.0
		var next := origin + Vector2.from_angle(tangent + t * TAU * 1.1) * (t * size)
		segment(surface, previous, next, 0.0045, 0.88, horizontal)
		previous = next

static func segment(surface: SurfaceTool, a: Vector2, b: Vector2, width: float, value: float, horizontal: bool) -> void:
	var side := (b - a).normalized().orthogonal() * width
	surface.set_color(Color(value, value, value))
	for point: Vector2 in [a - side, a + side, b - side, a + side, b + side, b - side]:
		surface.add_vertex(Vector3(point.x, 0.019, point.y) if horizontal else Vector3(point.x, point.y, 0.0))

static func projection() -> ArrayMesh:
	if _fold:
		return _fold
	var points := PackedVector3Array()
	for corner in 16:
		var x := -1.0 if (corner & 1) == 0 else 1.0
		var y := -1.0 if (corner & 2) == 0 else 1.0
		var z := -1.0 if (corner & 4) == 0 else 1.0
		var w := -1.0 if (corner & 8) == 0 else 1.0
		var xw := Vector2(x, w).rotated(0.27)
		var yw := Vector2(y, xw.y).rotated(-0.31)
		var zw := Vector2(z, yw.y).rotated(0.43)
		points.append(Vector3(xw.x, yw.x, zw.x) * (0.58 / (3.45 - zw.y)))
	var surface := SurfaceTool.new()
	surface.begin(Mesh.PRIMITIVE_TRIANGLES)
	for start in points.size():
		for axis in 4:
			var end := start ^ (1 << axis)
			if end <= start:
				continue
			var a := points[start]
			var b := points[end]
			var side := (b - a).normalized().cross(Vector3.UP)
			if side.length_squared() < 0.05:
				side = (b - a).normalized().cross(Vector3.RIGHT)
			side = side.normalized() * 0.007
			var cross := side.cross((b - a).normalized())
			surface.set_color(Color.WHITE if axis == 3 else Color(0.48, 0.48, 0.48))
			for edge: Vector3 in [side, cross]:
				for point: Vector3 in [a - edge, a + edge, b - edge, a + edge, b + edge, b - edge]:
					surface.add_vertex(point)
	_fold = surface.commit()
	return _fold
