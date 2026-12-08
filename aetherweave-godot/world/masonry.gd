extends RefCounted

const Geometry = preload("res://world/ink_geometry.gd")

const ROAD := [
	Vector3(-0.4, 0, 13), Vector3(-0.5, 0, 10), Vector3(0, 0, 7),
	Vector3(0.4, 0, 4), Vector3(1.6, 0, 1), Vector3(2.7, 0, -2),
	Vector3(2.1, 0, -5), Vector3(0.9, 0, -7.5), Vector3(-2, 0, -10.6),
	Vector3(-7, 0, -13)
]
const COTTAGE_POSITION := Vector3(7.8, 0.0, -5.8)
const ARCH_POSITION := Vector3(1.25, 0.0, -8.45)


static func path_curve() -> Curve3D:
	var road := Curve3D.new()
	for index in ROAD.size():
		var tangent: Vector3 = (ROAD[mini(index + 1, ROAD.size() - 1)] - ROAD[maxi(index - 1, 0)]) * 0.15
		road.add_point(ROAD[index], -tangent, tangent)
	return road


static func flagstones(parent: Node3D, road: Curve3D, dirt: Material) -> void:
	var random := RandomNumberGenerator.new()
	random.seed = 163
	var weather := RandomNumberGenerator.new()
	weather.seed = 7163
	var trail_length := road.get_baked_length()
	var earth := Geometry.Batch.new()
	var stones := Geometry.Batch.new()
	for step in ceili(trail_length / 0.38):
		var a := step * 0.38
		var b := minf(trail_length, a + 0.38)
		earth.quad(_road_point(road, a, _road_boundary(0, a) - 0.12, 0.003),
			_road_point(road, a, _road_boundary(3, a) + 0.12, 0.003),
			_road_point(road, b, _road_boundary(3, b) + 0.12, 0.003),
			_road_point(road, b, _road_boundary(0, b) - 0.12, 0.003), 1.0)
	for course in 3:
		var start := 0.0
		var next_length := 0.36 + 0.29 * course
		while start < trail_length - 0.12:
			var finish := minf(trail_length, start + next_length)
			next_length = random.randf_range(0.35, 0.84)
			var center := (start + finish) * 0.5
			var wear := smoothstep(-0.42, 0.88, cos(center * 0.62 - course * 0.61))
			if random.randf() < 0.12 + 0.41 * wear:
				start = finish
				continue
			var repair := random.randf() < 0.20
			var offset := random.randf_range(-0.088, 0.088)
			var course_tone := random.randf_range(0.70, 0.91)
			if repair:
				var seam := lerpf(start, finish, random.randf_range(0.34, 0.62))
				_paving_piece(stones, road, course, start, seam, 0.0, 1.0, offset, course_tone * 0.94, weather)
				_paving_piece(stones, road, course, seam, finish, 0.0, 0.59, offset, course_tone * 0.84, weather)
				_paving_piece(stones, road, course, seam, finish, 0.59, 1.0, offset, course_tone, weather)
			else:
				_paving_piece(stones, road, course, start, finish, 0.0, 1.0, offset, course_tone, weather)
			start = finish
	Geometry.node(parent, earth.build(), dirt, Vector3.ZERO, false).name = "DirtTrail"
	Geometry.node(parent, stones.build(), Geometry.ink(0.70, 0.065, 0.0, 0.0, &"cobblestone"), Vector3.ZERO, false).name = "BeveledFlagstones"


static func _road_boundary(course: int, distance: float) -> float:
	var width := 1.38 + 0.095 * sin(distance * 0.73) + 0.060 * sin(distance * 2.10)
	var offset := cos(distance * 1.26 + 1.87 * course) * 0.11 + sin(distance * 2.6 + course) * 0.043
	return (course / 1.5 - 1.0) * width + offset


static func _paving_piece(stones: Object, road: Curve3D, course: int, start: float, finish: float, start_side: float, finish_side: float, skew: float, tone: float, random: RandomNumberGenerator) -> void:
	var length := finish - start
	var chip := minf(0.26, 0.05 / length)
	var height := random.randf_range(0.006, 0.013)
	var corners := PackedVector3Array()
	for pair: Vector2 in [Vector2(0.018, chip), Vector2(random.randf_range(0.08, 0.22), 0.02),
		Vector2(0.72, random.randf_range(0.015, 0.08)), Vector2(0.90, 0.025), Vector2(0.984, chip * 0.83),
		Vector2(0.978, 0.57), Vector2(0.983, 1.0 - chip), Vector2(random.randf_range(0.72, 0.92), 0.982),
		Vector2(0.43, random.randf_range(0.91, 0.98)), Vector2(0.11, 0.981),
		Vector2(0.016, 1.0 - chip * 1.31), Vector2(0.027, 0.40)]:
		var distance := lerpf(start + 0.012, finish - 0.015, pair.y) + (pair.x - 0.5) * skew
		var placement := lerpf(start_side, finish_side, pair.x)
		var side := lerpf(_road_boundary(course, distance), _road_boundary(course + 1, distance), placement)
		corners.append(_road_point(road, distance, side, height))
	stones.plate(corners, 0.011, random.randf_range(0.071, 0.117), tone)


static func _road_point(road: Curve3D, distance: float, side: float, height: float) -> Vector3:
	var center := road.sample_baked(distance, true)
	var tangent := road.sample_baked(distance + 0.12, true) - road.sample_baked(distance - 0.12, true)
	var normal := Vector3.UP.cross(tangent.normalized())
	return center + normal * side + Vector3.UP * height


static func arch(parent: Node3D, collider: StaticBody3D) -> void:
	var spring := 1.76
	var radius := 1.20
	var ashlar := Geometry.ink(0.53, 0.35, 0.0, 0.0, &"stone")
	var dressed := Geometry.ink(0.63, 0.29, 0.0, 0.0, &"stone")
	var random := RandomNumberGenerator.new()
	random.seed = 317
	var piers := Geometry.Batch.new()
	for side: float in [-1.0, 1.0]:
		var center := ARCH_POSITION + Vector3(side * (radius + 0.255), 0, 0)
		for course in 5:
			var block_position := center + Vector3(sin(course * 2.6) * 0.024, 0.193 + course * 0.346, 0)
			var width := 0.62 - course * 0.014
			var cut := Basis(Vector3.UP, random.randf_range(-0.075, 0.075))
			var corners := PackedVector3Array([Vector3(-0.5, -0.5, -0.5), Vector3(-0.5, -0.5, 0.5),
				Vector3(0.5, -0.5, 0.5), Vector3(0.5, -0.5, -0.5)])
			for index in corners.size():
				corners[index] = block_position + cut * (corners[index] * Vector3(width, 0.32, 0.9))
			piers.plate(corners, 0.32 + random.randf_range(-0.008, 0.007), 0.10, random.randf_range(0.79, 1.0))
		Geometry.collision(collider, Vector3(0.64, 2.00, 0.91), center + Vector3.UP)
	Geometry.node(parent, piers.build(), ashlar, Vector3.ZERO).name = "ArchPiers"
	var voussoirs := Geometry.Batch.new()
	_arc(voussoirs, ARCH_POSITION + Vector3.UP * spring, radius, 1.72, 0.86, 13, random)
	Geometry.node(parent, voussoirs.build(), dressed, Vector3.ZERO).name = "StoneArch"
	Geometry.collision(collider, Vector3(1.70, 0.64, 0.90), ARCH_POSITION + Vector3.UP * 3.1)


static func _arc(stones: Object, center: Vector3, inner: float, outer: float, thickness: float, count: int, random: RandomNumberGenerator) -> void:
	for index in count:
		var left := (index + 0.055) * PI / count
		var right := (index + 0.945) * PI / count
		var width := outer - random.randf_range(0.0, 0.025)
		var tone := random.randf_range(0.72, 1.0)
		var front := center + Vector3.BACK * thickness * 0.5
		var rear := center + Vector3.FORWARD * thickness * 0.5
		for segment in 3:
			var a := Vector3(cos(lerpf(left, right, segment / 3.0)), sin(lerpf(left, right, segment / 3.0)), 0)
			var b := Vector3(cos(lerpf(left, right, (segment + 1) / 3.0)), sin(lerpf(left, right, (segment + 1) / 3.0)), 0)
			stones.quad(front + inner * a, front + width * a, front + width * b, front + inner * b, tone)
			stones.quad(rear + inner * b, rear + width * b, rear + width * a, rear + inner * a, tone)
			stones.quad(front + inner * a, front + inner * b, rear + inner * b, rear + inner * a, tone * 0.67)
			stones.quad(front + width * b, front + width * a, rear + width * a, rear + width * b, tone * 0.89)
		for angle in [left, right]:
			var edge := Vector3(cos(angle), sin(angle), 0)
			stones.quad(front + inner * edge, front + width * edge, rear + width * edge, rear + inner * edge, tone * 0.60)


static func cottage(parent: Node3D, collider: StaticBody3D, site := COTTAGE_POSITION, village_variant := -1) -> void:
	var house := Node3D.new()
	house.name = "PondCottage"
	house.position = site
	parent.add_child(house)
	var plaster := Geometry.ink(0.77, 0.26, 0.0, 0.0, &"cottage_plaster")
	var ashlar := Geometry.ink(0.52, 0.32, 0.0, 0.0, &"stone")
	var grain := Geometry.ink(0.34, 0.46, 1.0, 0.0, &"timber")
	var dark := Geometry.ink(0.16, 0.30, 0.90, 0.0, &"timber")
	var glass := Geometry.ink(0.21, 0.13, 0.0, 0.0, &"sky")
	var trim := Geometry.ink(0.47, 0.29, 1.0, 0.0, &"timber")
	if village_variant >= 0:
		plaster.set_shader_parameter(&"tone", [0.64, 0.57, 0.61, 0.55][village_variant])
		plaster.set_shader_parameter(&"washed_plaster", true)
	var random := RandomNumberGenerator.new()
	random.seed = 191 + maxi(village_variant, 0) * 11
	var wood_random := RandomNumberGenerator.new()
	wood_random.seed = 7191 + maxi(village_variant, 0) * 7
	Geometry.box(house, Vector3(4.10, 2.63, 3.89), Vector3(0, 1.315, 0), plaster)
	Geometry.box(house, Vector3(4.16, 0.28, 3.95), Vector3(0, 0.16, 0), ashlar)
	Geometry.collision(collider, Vector3(4.16, 2.63, 3.95), site + Vector3.UP * 1.315)
	var roof_collision := CollisionShape3D.new()
	var prism := ConvexPolygonShape3D.new()
	prism.points = PackedVector3Array([
		Vector3(-2.58, 2.70, -2.40), Vector3(2.58, 2.70, -2.40), Vector3(0, 5.08, -2.40),
		Vector3(-2.58, 2.70, 2.40), Vector3(2.58, 2.70, 2.40), Vector3(0, 5.08, 2.40)])
	roof_collision.shape = prism
	roof_collision.position = site
	collider.add_child(roof_collision)
	var gables := Geometry.Batch.new()
	for side: float in [-1.0, 1.0]:
		var z := side * 1.945
		gables.triangle(Vector3(-2.05, 2.63, z), Vector3(2.05, 2.63, z), Vector3(0, 4.98, z), 1.0)
	Geometry.node(house, gables.build(), plaster, Vector3.ZERO)
	var framing := Geometry.Batch.new()
	for x: float in [-2.02, 2.02]:
		for z: float in [-1.95, 1.95]:
			_timber(framing, Vector3(x, 0.14, z), Vector3(x, 2.70, z + signf(z) * 0.016), 0.145, 0.145, wood_random)
	for z: float in [-1.99, 1.99]:
		_timber(framing, Vector3(-2.09, 2.62, z), Vector3(2.09, 2.61, z), 0.19, 0.17, wood_random)
		_timber(framing, Vector3(0, 2.62, z), Vector3(0, 4.93, z), 0.14, 0.16, wood_random)
		for side: float in [-1.0, 1.0]:
			_timber(framing, Vector3(side * 1.94, 2.38, z), Vector3(side * 1.62, 2.60, z), 0.102, 0.13, wood_random)
			_timber(framing, Vector3(side * 0.09, 2.68, z), Vector3(side * 0.91, 3.63, z), 0.086, 0.13, wood_random)
			for step in 12:
				var a := step / 12.0
				var b := (step + 1) / 12.0
				_timber(framing, Vector3(side * 2.58 * a, _roof_y(a), z * 1.20),
					Vector3(side * 2.58 * b, _roof_y(b), z * 1.20), 0.123, 0.17, wood_random)
	for side: float in [-1.0, 1.0]:
		_timber(framing, Vector3(side * 2.13, 2.58, -2.10), Vector3(side * 2.13, 2.56, 2.10), 0.12, 0.17, wood_random)
	Geometry.node(house, framing.build(), grain, Vector3.ZERO).name = "HewnFraming"
	var roof := Geometry.Batch.new()
	var slates := Geometry.Batch.new()
	for side: float in [-1.0, 1.0]:
		for row in 13:
			var a := row / 13.0
			var b := (row + 1) / 13.0
			roof.quad(Vector3(side * 2.58 * a, _roof_y(a), -2.40),
				Vector3(side * 2.58 * a, _roof_y(a), 2.40),
				Vector3(side * 2.58 * b, _roof_y(b), 2.40),
				Vector3(side * 2.58 * b, _roof_y(b), -2.40), 1.0)
			for column in range(-1, 18):
				var z0 := maxf(-2.39, -2.39 + (column + (row % 2) * 0.5) * 0.29)
				var z1 := minf(2.39, -2.39 + (column + 1.0 + (row % 2) * 0.5) * 0.29 - 0.012)
				if z1 - z0 < 0.10:
					continue
				var edge := minf(1.0, b + 0.011)
				var lip := random.randf_range(0.02, 0.055)
				var tile := PackedVector3Array([
					Vector3(side * 2.58 * a, _roof_y(a) + 0.011, z0),
					Vector3(side * 2.58 * a, _roof_y(a) + 0.011, z1),
					Vector3(side * 2.58 * edge, _roof_y(edge) + lip, z1 - 0.027),
					Vector3(side * 2.58 * edge, _roof_y(edge) + lip, z0 + 0.023)])
				slates.plate(tile, 0.022, 0.072, random.randf_range(0.55, 1.0))
	Geometry.node(house, roof.build(), dark, Vector3.ZERO)
	Geometry.node(house, slates.build(), Geometry.ink(0.31, 0.34, 0.0, 0.0, &"roof"), Vector3.ZERO).name = "OverlappingSlates"
	Geometry.beam(house, Vector3(0, _roof_y(0) + 0.05, -2.48), Vector3(0, _roof_y(0) + 0.05, 2.48), 0.13, 0.17, dark)
	Geometry.box(house, Vector3(0.62, 1.82, 0.67), Vector3(-1.37, 3.79, -0.89), plaster)
	Geometry.box(house, Vector3(0.76, 0.12, 0.80), Vector3(-1.37, 4.73, -0.89), ashlar)
	_door(house, grain, dark, ashlar, random)
	for offset: float in [-1.32, 1.32]:
		_window(house, Vector3(offset, 0, 2.035), 0.0, glass, trim, ashlar, random)
		_window(house, Vector3(signf(offset) * 2.095, 0, -0.24), signf(offset) * PI / 2.0, glass, trim, ashlar, random)
	var oculus := Geometry.cylinder(house, Vector3(0, 3.63, 2.041), 0.24, 0.24, 0.065, glass, 24)
	oculus.rotation.x = PI / 2.0
	var rim := TorusMesh.new()
	rim.inner_radius = 0.217
	rim.outer_radius = 0.256
	rim.rings = 24
	rim.ring_segments = 6
	Geometry.node(house, rim, grain, Vector3(0, 3.63, 2.084)).rotation.x = PI / 2.0
	Geometry.box(house, Vector3(0.035, 0.46, 0.08), Vector3(0, 3.63, 2.084), trim)
	_barrel(house, Vector3(-1.81, 0, 2.43), 0.76, grain, dark)
	_barrel(house, Vector3(-2.32, 0, 2.17), 0.56, grain, dark)
	_facade_weather(house, ashlar, random)


static func _timber(mesh: Object, from: Vector3, to: Vector3, width: float, depth: float, random: RandomNumberGenerator) -> void:
	var direction := to - from
	var axis := direction.normalized()
	var side := Vector3.BACK.cross(axis).normalized()
	if side.length_squared() < 0.01:
		side = Vector3.RIGHT.cross(axis).normalized()
	var normal := axis.cross(side)
	var section := [Vector2(-0.5, -0.33), Vector2(-0.38, -0.5), Vector2(0.37, -0.5), Vector2(0.5, -0.35),
		Vector2(0.5, 0.33), Vector2(0.36, 0.5), Vector2(-0.36, 0.5), Vector2(-0.5, 0.35)]
	var last := PackedVector3Array()
	for ring in 3:
		var t := ring * 0.5
		var site := from.lerp(to, t)
		var rough := 1.0 + sin(t * PI) * random.randf_range(-0.12, 0.13)
		var cross_section := PackedVector3Array()
		for profile: Vector2 in section:
			cross_section.append(site + side * profile.x * width * rough + normal * profile.y * depth * rough)
		for index in section.size():
			var j := (index + 1) % section.size()
			if not last.is_empty():
				mesh.quad(last[index], cross_section[index], cross_section[j], last[j], 0.82 + 0.13 * sin(index * 0.8))
			if ring == 0 or ring == 2:
				mesh.triangle(site, cross_section[index], cross_section[j], 0.72)
		last = cross_section


static func _facade_weather(house: Node3D, brick_ink: Material, random: RandomNumberGenerator) -> void:
	var plaster_losses := Geometry.Batch.new()
	var exposed := Geometry.Batch.new()
	# Local XY mouldings are rotated onto each facade before batching.
	for patch: Vector4 in [Vector4(0.86, 2.22, 0.0, 0.33), Vector4(-1.37, 0.47, 0.0, 0.46),
		Vector4(0.60, 0.51, -PI / 2.0, 0.37), Vector4(-0.93, 1.87, -PI / 2.0, 0.34),
		Vector4(-0.46, 3.25, 0.0, 0.26), Vector4(1.15, 2.13, PI, 0.32)]:
		var turn := Basis(Vector3.UP, patch.z)
		var front := 1.955 if absf(cos(patch.z)) > 0.5 else 2.063
		var center := Vector3(patch.x, patch.y, front)
		var edges := PackedVector3Array()
		for edge in 15:
			var angle := edge * TAU / 15.0
			var rough := random.randf_range(0.80, 1.14)
			edges.append(turn * (center + Vector3(cos(angle) * patch.w, sin(angle) * patch.w * 0.41, 0) * rough))
		for edge in edges.size():
			plaster_losses.triangle(turn * center, edges[edge], edges[(edge + 1) % edges.size()], random.randf_range(0.70, 0.95))
		for row in 4:
			var y := center.y + (row - 1.5) * 0.068
			var spread := patch.w * (0.69 if row in [0, 3] else 0.87)
			var cursor := center.x - spread + random.randf_range(-0.02, 0.04)
			while cursor < center.x + spread - 0.04:
				var right := minf(cursor + random.randf_range(0.09, 0.15), center.x + spread)
				var z := front + random.randf_range(0.007, 0.018)
				var tip := random.randf_range(0.005, 0.014)
				exposed.quad(turn * Vector3(cursor, y + tip, z), turn * Vector3(right - 0.009, y, z),
					turn * Vector3(right - 0.004, y + 0.051, z), turn * Vector3(cursor + tip, y + 0.055, z),
					random.randf_range(0.67, 1.0))
				cursor = right
	Geometry.node(house, plaster_losses.build(), Geometry.ink(0.43, 0.31, 0.0, 0.0, &"stone"), Vector3.ZERO, false).name = "PlasterLosses"
	Geometry.node(house, exposed.build(), brick_ink, Vector3.ZERO, false).name = "ExposedBrick"

	var weathering := Geometry.Batch.new()
	for side: float in [-PI / 2.0, 0.0, PI / 2.0, PI]:
		var turn := Basis(Vector3.UP, side)
		var front := 1.953 if absf(cos(side)) > 0.5 else 2.057
		for index in 64:
			var x := random.randf_range(-1.90, 1.90)
			var y := 0.34 + pow(random.randf(), 2.7) * 0.45
			if index % 3 == 0:
				y = 2.47 - pow(random.randf(), 2.6) * 0.19
			if side == 0.0 and absf(x) < 0.70 and y < 1.89:
				continue
			var width := random.randf_range(0.013, 0.075)
			var rise := random.randf_range(0.006, 0.021)
			weathering.quad(turn * Vector3(x - width * 0.56, y, front), turn * Vector3(x + width * 0.14, y - rise * 0.5, front),
				turn * Vector3(x + width * 0.51, y + rise, front), turn * Vector3(x, y + rise * 0.57, front),
				random.randf_range(0.79, 1.0))
	Geometry.node(house, weathering.build(), Geometry.ink(0.67, 0.09, 0.0, 0.0, &"cottage_plaster"), Vector3.ZERO, false).name = "WeatheredPlaster"


static func _roof_y(t: float) -> float:
	return 2.70 + 2.38 * pow(1.0 - t, 1.32) + 0.20 * pow(t, 8.0)


static func _door(house: Node3D, wood: Material, iron: Material, trim: Material, random: RandomNumberGenerator) -> void:
	var spring := 1.28
	var radius := 0.58
	var panels := Geometry.Batch.new()
	for index in 9:
		var x0 := -radius + index * (2.0 * radius / 9.0) + 0.007
		var x1 := x0 + 2.0 * radius / 9.0 - 0.013
		var y0 := spring + sqrt(maxf(0.0, radius * radius - x0 * x0))
		var y1 := spring + sqrt(maxf(0.0, radius * radius - x1 * x1))
		var z := random.randf_range(2.013, 2.033)
		panels.quad(Vector3(x0, 0.08, z), Vector3(x1, 0.08, z), Vector3(x1, y1, z), Vector3(x0, y0, z), random.randf_range(0.76, 1.0))
	Geometry.node(house, panels.build(), wood, Vector3.ZERO)
	var edging := Geometry.Batch.new()
	_arc(edging, Vector3(0, spring, 2.022), radius, radius + 0.13, 0.13, 9, random)
	Geometry.node(house, edging.build(), trim, Vector3.ZERO)
	for x: float in [-0.64, 0.64]:
		Geometry.box(house, Vector3(0.134, 1.20, 0.13), Vector3(x, 0.68, 2.03), trim)
	for y: float in [0.49, 1.18]:
		Geometry.box(house, Vector3(0.40, 0.046, 0.027), Vector3(-0.35, y, 2.051), iron)
	var ring := TorusMesh.new()
	ring.inner_radius = 0.041
	ring.outer_radius = 0.067
	ring.rings = 14
	ring.ring_segments = 7
	Geometry.node(house, ring, iron, Vector3(0.38, 0.93, 2.056)).rotation.x = PI / 2.0
	Geometry.box(house, Vector3(1.42, 0.10, 0.39), Vector3(0, 0.05, 2.11), trim)


static func _window(house: Node3D, position: Vector3, turn: float, glass: Material, trim: Material, stone: Material, random: RandomNumberGenerator) -> void:
	var window := Node3D.new()
	window.position = position
	window.rotation.y = turn
	house.add_child(window)
	Geometry.box(window, Vector3(0.51, 0.48, 0.049), Vector3(0, 1.305, 0.01), glass)
	var head := Geometry.cylinder(window, Vector3(0, 1.52, 0.01), 0.255, 0.255, 0.05, glass, 18)
	head.rotation.x = PI / 2.0
	var edging := Geometry.Batch.new()
	_arc(edging, Vector3(0, 1.52, 0.02), 0.25, 0.34, 0.097, 8, random)
	Geometry.node(window, edging.build(), stone, Vector3.ZERO)
	for side: float in [-1.0, 1.0]:
		Geometry.box(window, Vector3(0.086, 0.48, 0.10), Vector3(side * 0.294, 1.281, 0.025), stone)
	Geometry.box(window, Vector3(0.040, 0.70, 0.07), Vector3(0, 1.413, 0.051), trim)
	Geometry.box(window, Vector3(0.52, 0.040, 0.07), Vector3(0, 1.40, 0.055), trim)
	Geometry.box(window, Vector3(0.74, 0.085, 0.27), Vector3(0, 1.035, 0.044), trim)
	for index in 4:
		Geometry.cylinder(window, Vector3(-0.234 + index * 0.156, 1.112, 0.119), 0.049, 0.068, 0.11, stone, 8)


static func _barrel(house: Node3D, center: Vector3, size: float, wood: Material, iron: Material) -> void:
	var staves := Geometry.Batch.new()
	var profile := [Vector2(0.218, 0.01), Vector2(0.267, 0.11), Vector2(0.302, 0.34),
		Vector2(0.299, 0.63), Vector2(0.253, 0.94), Vector2(0.23, 0.99)]
	for stave in 17:
		var a := (stave + 0.034) * TAU / 17.0
		var b := (stave + 0.961) * TAU / 17.0
		for row in profile.size() - 1:
			var low: Vector2 = profile[row]
			var high: Vector2 = profile[row + 1]
			staves.quad(Vector3(cos(a) * low.x, low.y, sin(a) * low.x) * size,
				Vector3(cos(b) * low.x, low.y, sin(b) * low.x) * size,
				Vector3(cos(b) * high.x, high.y, sin(b) * high.x) * size,
				Vector3(cos(a) * high.x, high.y, sin(a) * high.x) * size, 0.82 + 0.15 * sin(stave * 2.7))
	Geometry.node(house, staves.build(), wood, center)
	Geometry.cylinder(house, center + Vector3.UP * (0.98 * size), 0.235 * size, 0.225 * size, 0.032, wood, 17)
	for band in [Vector2(0.13, 0.283), Vector2(0.63, 0.306), Vector2(0.92, 0.266)]:
		Geometry.cylinder(house, center + Vector3.UP * (band.x * size), band.y * size, band.y * size, 0.027, iron, 17)
