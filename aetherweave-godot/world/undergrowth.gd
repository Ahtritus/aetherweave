extends RefCounted

const Geometry = preload("res://world/ink_geometry.gd")

const BEDS := [
	Vector3(-2.74, 0, 4.45), Vector3(-1.73, 0, 3.50), Vector3(-1.12, 0, 0.95),
	Vector3(2.59, 0, 5.31), Vector3(4.03, 0, 2.71), Vector3(6.72, 0, 1.54),
	Vector3(4.85, 0, -0.51), Vector3(4.89, 0, -4.21), Vector3(-1.61, 0, -6.42),
	Vector3(-3.85, 0, -9.22), Vector3(4.83, 0, -9.72), Vector3(-10.6, 0, -7.58)
]


static func scatter(parent: Node3D, road: Curve3D, pond: Vector2, shore: Vector2, wind_ink: Material) -> void:
	var random := RandomNumberGenerator.new()
	random.seed = 4171
	var fern := _fern(random)
	var litter := Geometry.Batch.new()
	var litter_ink := Geometry.ink(0.34, 0.35, 0.0, 0.0, &"timber")
	var placements: Array[Transform3D] = []
	var tones := PackedFloat32Array()
	for anchor: Vector3 in BEDS:
		for index in 11:
			var theta := random.randf_range(0.0, TAU)
			var reach := sqrt(random.randf()) * 0.94
			var site := anchor + Vector3(cos(theta) * reach, 0.001, sin(theta) * reach * 0.82)
			if not _dry_verge(site, road, pond, shore, 1.57):
				continue
			var size := random.randf_range(0.49, 1.12)
			var basis := Basis(Vector3.UP, random.randf_range(0.0, TAU)).scaled_local(Vector3(size, size * 0.91, size))
			placements.append(Transform3D(basis, site))
			tones.append(random.randf_range(0.68, 1.0))
		for index in 85:
			var around := random.randf_range(0.0, TAU)
			var reach := sqrt(random.randf()) * 1.30
			var point := anchor + Vector3(cos(around) * reach, 0.005, sin(around) * reach)
			if not _dry_verge(point, road, pond, shore, 1.47):
				continue
			if index % 8 == 0:
				_twig(litter, point, random)
			else:
				_dropped_leaf(litter, point, random)
	var undergrowth := Geometry.instances(parent, fern, wind_ink, placements, tones, false)
	undergrowth.name = "PinnateFerns"
	undergrowth.visibility_range_end = 19.0
	undergrowth.add_to_group("ground_cover")
	var scatter_mesh := Geometry.node(parent, litter.build(), litter_ink, Vector3.ZERO, false)
	scatter_mesh.name = "ForestLitter"
	scatter_mesh.visibility_range_end = 22.0


static func _dry_verge(point: Vector3, road: Curve3D, pond: Vector2, shore: Vector2, verge: float) -> bool:
	var bank := (Vector2(point.x, point.z) - pond) / shore
	return bank.length_squared() > 1.04 and road.get_closest_point(point).distance_squared_to(point) > verge * verge


static func _fern(random: RandomNumberGenerator) -> ArrayMesh:
	var mesh := Geometry.Batch.new()
	for frond in 6:
		var turn := frond * 2.39 + random.randf_range(-0.34, 0.34)
		var ahead := Vector3(cos(turn), 0, sin(turn))
		var across := Vector3.UP.cross(ahead)
		var base := ahead * random.randf_range(0.0, 0.07)
		var height := random.randf_range(0.17, 0.30)
		var reach := random.randf_range(0.22, 0.45)
		var previous := base
		for stage in range(1, 8):
			var t := stage / 7.0
			var along := pow(t, 1.36) * reach
			var center := base + ahead * along + Vector3.UP * height * sin(t * 1.91)
			var stem := 0.007 * (1.0 - t * 0.8)
			var uv0 := Vector2(0, t - 1.0 / 7.0)
			var uv1 := Vector2(0, t)
			mesh.triangle(previous, previous - across * stem, center, 0.82, uv0, uv0, uv1)
			mesh.triangle(previous, center, center + across * stem, 0.71, uv0, uv1, uv1)
			for side: float in [-1.0, 1.0]:
				var length := sin(pow(t, 0.69) * PI) * reach * random.randf_range(0.24, 0.47)
				var tip := center + across * side * length + ahead * length * 0.45 - Vector3.UP * length * 0.21
				var ridge := center.lerp(tip, 0.49) + Vector3.UP * length * 0.13
				var edge := ahead * length * 0.20
				var color := random.randf_range(0.53, 0.91)
				var tip_uv := Vector2(side, minf(1.0, t + 0.20))
				mesh.triangle(center, ridge - edge, tip, color * 0.83, uv1, tip_uv, tip_uv)
				mesh.triangle(center, tip, ridge + edge, color, uv1, tip_uv, tip_uv)
			previous = center
	return mesh.build()


static func _dropped_leaf(mesh: Object, root: Vector3, random: RandomNumberGenerator) -> void:
	var theta := random.randf_range(0.0, TAU)
	var ahead := Vector3(cos(theta), 0, sin(theta)) * random.randf_range(0.035, 0.142)
	var sideways := Vector3.UP.cross(ahead) * random.randf_range(0.21, 0.47)
	var half := root + ahead * 0.49
	var curve := half + Vector3.UP * random.randf_range(0.004, 0.017)
	var tip := root + ahead + sideways * 0.16 + Vector3.UP * random.randf_range(0.0, 0.013)
	var shade := random.randf_range(0.67, 1.40)
	mesh.triangle(root, half + sideways, curve, shade)
	mesh.triangle(half + sideways, tip, curve, shade * 0.92)
	mesh.triangle(root, curve, half - sideways, shade * 0.79)
	mesh.triangle(half - sideways, curve, tip, shade * 0.81)


static func _twig(mesh: Object, root: Vector3, random: RandomNumberGenerator) -> void:
	var turn := random.randf_range(0.0, TAU)
	var branch := Vector3(cos(turn), 0, sin(turn)) * random.randf_range(0.08, 0.25)
	var width := Vector3.UP.cross(branch).normalized() * 0.010
	var middle := root + branch * 0.47 + width * 1.7 + Vector3.UP * 0.011
	var end := root + branch + Vector3.UP * 0.004
	mesh.quad(root - width, root + width, middle + width * 0.63, middle - width * 0.63, 0.65)
	mesh.quad(middle - width * 0.63, middle + width * 0.63, end + width * 0.23, end - width * 0.23, 0.74)
	mesh.triangle(middle, middle + branch * 0.33 + width * 4.5, middle + width * 0.90, 0.59)
