extends RefCounted

const Geometry = preload("res://world/ink_geometry.gd")
const Undergrowth = preload("res://world/undergrowth.gd")
const CANOPY = preload("res://world/canopy.gdshader")
const PLANTING := [
	Vector3(-8, 6, -8.8), Vector3(-13.7, 5.4, -3), Vector3(-3.9, 4.9, 1.45),
	Vector3(7.4, 6.25, 1.5), Vector3(-11.6, 4, 3.4), Vector3(-15.6, 4.2, -6.5),
	Vector3(-4, 4.9, -12), Vector3(9, 4, -10.6), Vector3(-27, 4.09, -13.77),
	Vector3(-23.6, 2.18, -14.4), Vector3(-20.2, 4.61, -18.98), Vector3(-16.8, 5.79, -13.64),
	Vector3(-13.4, 3.39, -13.31), Vector3(-10, 4.28, -17.62), Vector3(-6.6, 4.01, -20.16),
	Vector3(-3.2, 4.74, -18.73), Vector3(0.2, 4.71, -15.28), Vector3(3.6, 4.02, -18.42),
	Vector3(7, 4.14, -18.77), Vector3(10.4, 5.08, -17.68), Vector3(13.8, 6.00, -17.38),
	Vector3(17.2, 3.91, -14.83), Vector3(20.6, 3.15, -13.69), Vector3(24, 3.96, -20.30)
]


class TreePrototype:
	var random := RandomNumberGenerator.new()
	var wood := Geometry.Batch.new()
	var leaves: Array[Transform3D] = []
	var tones := PackedFloat32Array()
	var profiles := PackedInt32Array()
	var crown_sites := PackedVector3Array()
	var near := true

	func _init(seed: int, detailed: bool) -> void:
		near = detailed
		random.seed = seed
		var start := Vector3(0, -0.04, 0)
		var lean := -1.0 if seed == 71 or seed == 137 else 1.0
		var control := Vector3(0.52 * lean, 1.30 + random.randf_range(-0.15, 0.17), 0.16)
		var crown := Vector3(-0.33 * lean, 3.57 if seed == 71 else 4.08, -0.33)
		crown_sites.append(crown + Vector3.UP * 0.17)
		_limb(start, control, crown, 0.36, 0.025, 16 if near else 9, 20 if near else 11, 0.0, 0.23)
		for index in 8:
			var angle := index * 2.4 + random.randf_range(-0.22, 0.22)
			var direction := Vector3(cos(angle), 0, sin(angle))
			var reach := random.randf_range(0.69, 1.40)
			var heel := _point(start, control, crown, 0.09 + random.randf_range(-0.02, 0.03))
			var bend := direction * reach * 0.38 + Vector3.UP * random.randf_range(0.06, 0.18)
			var tip := direction * reach + Vector3.DOWN * 0.055
			_limb(heel, bend, tip, random.randf_range(0.11, 0.17), 0.009, 7, 8)
			if near and index % 2 == 0:
				_limb(_point(heel, bend, tip, 0.48), direction * reach * 0.68 + Vector3.UP * 0.014,
					Vector3(cos(angle + 0.31), -0.061, sin(angle + 0.31)) * reach * 1.13, 0.052, 0.006, 5, 6)
		for index in (12 if near else 7):
			var t := 0.38 + (index + random.randf_range(0.0, 0.52)) * (0.047 if near else 0.077)
			var root := _point(start, control, crown, t)
			var length := 1.34 + random.randf_range(0.02, 0.64) + 0.36 * cos(index * 2.4) - index * 0.031
			var lift := random.randf_range(0.50, 1.14) + index * 0.035
			if near and index in [1, 4, 6]:
				length *= 1.37
				lift *= 0.68
			_fork(root, index * 2.4 + random.randf_range(0.12, 0.52), length,
				0.127 - index * 0.0063, 3 if near else 2, lift, t * 0.23)

	func _fork(start: Vector3, angle: float, length: float, radius: float, depth: int, lift: float, base_flex: float) -> void:
		var direction := Vector3(cos(angle), 0, sin(angle))
		var side := Vector3.UP.cross(direction)
		var tip := start + direction * length + Vector3.UP * lift
		if depth == (2 if near else 1):
			crown_sites.append(start.lerp(tip, 0.83))
		var arch := start.lerp(tip, random.randf_range(0.37, 0.61))
		arch += side * random.randf_range(-0.39, 0.39) * length
		arch.y -= random.randf_range(0.19, 0.38) * length
		var flex := minf(0.66, base_flex + (0.16 if depth < 2 else 0.10))
		_limb(start, arch, tip, radius, radius * 0.16, 7 if depth >= 2 else 4, 9 if depth >= 2 else 5, base_flex, flex)
		if depth > 0:
			var forks := (2 + random.randi_range(0, 1)) if depth > 1 else 2
			for index in forks:
				var t := 0.34 + (index + random.randf_range(0.20, 0.80)) * 0.59 / forks
				var turn := -1.0 if index % 2 == 0 else 1.0
				_fork(_point(start, arch, tip, t), angle + turn * random.randf_range(0.48, 1.37),
					length * random.randf_range(0.50, 0.82), radius * 0.47, depth - 1,
					lift * random.randf_range(0.21, 0.73) + random.randf_range(-0.14, 0.26), lerpf(base_flex, flex, t))
		if depth <= 1:
			var count := random.randi_range(9, 15) if near else random.randi_range(6, 10)
			var bare := random.randf_range(0.02, 0.23)
			for index in count:
				var t := lerpf(bare, 0.99, (index + random.randf_range(0.16, 0.87)) / count)
				var turn := -1.0 if index % 2 == 0 else 1.0
				var facing := angle + turn * random.randf_range(0.57, 1.52)
				var size := random.randf_range(0.083, 0.178) * (1.0 if near else 1.42)
				var site := _point(start, arch, tip, t)
				var pose := Basis(Vector3.UP, PI / 2.0 - facing)
				pose *= Basis(Vector3.BACK, turn * random.randf_range(0.12, 0.94))
				pose *= Basis(Vector3.RIGHT, random.randf_range(0.83, 2.35))
				leaves.append(Transform3D(pose.scaled_local(Vector3(size, size * random.randf_range(0.78, 1.32), size)), site))
				tones.append(random.randf_range(0.49, 1.0) * (0.85 + 0.15 * t))
				profiles.append(1 if index % 3 == 0 else 0)

	func _limb(start: Vector3, control: Vector3, finish: Vector3, radius: float, tip: float, steps: int, sides: int, start_flex := 0.0, end_flex := 0.0) -> void:
		var last := PackedVector3Array()
		var phase := random.randf_range(0.0, TAU)
		for step in steps + 1:
			var t := step / float(steps)
			var site := _point(start, control, finish, t)
			var axis := (control - start).lerp(finish - control, t).normalized()
			var u := Vector3.BACK.cross(axis)
			if u.length_squared() < 0.01:
				u = Vector3.RIGHT.cross(axis)
			u = u.normalized()
			var v := axis.cross(u)
			var ring := PackedVector3Array()
			for index in sides:
				var angle := index * TAU / sides
				var flute := 1.0 + 0.17 * sin(angle * 5.0 + phase + t * 1.5) + 0.07 * cos(angle * 3.0 - t * 4.8)
				var taper := lerpf(radius, tip, pow(t, 0.77))
				var offset := (cos(angle) * u + sin(angle) * v) * taper * flute
				ring.append(site + offset)
			if step > 0:
				for index in sides:
					var next := (index + 1) % sides
					var tone := 0.78 + 0.14 * sin(index * 3.3 + phase) + 0.08 * cos(index * 1.2 + t)
					var first_uv := Vector2(index / float(sides), lerpf(start_flex, end_flex, t - 1.0 / steps))
					var end_uv := Vector2(index / float(sides), lerpf(start_flex, end_flex, t))
					wood.triangle(last[index], ring[index], ring[next], tone, first_uv, end_uv, end_uv)
					wood.triangle(last[index], ring[next], last[next], tone, first_uv, end_uv, first_uv)
			last = ring

	func _point(a: Vector3, b: Vector3, c: Vector3, t: float) -> Vector3:
		return a.lerp(b, t).lerp(b.lerp(c, t), t)


static func canopy_ink(crown: bool) -> ShaderMaterial:
	var ink := ShaderMaterial.new()
	ink.shader = CANOPY
	ink.set_shader_parameter(&"crown", crown)
	Geometry.LivingInk.bind_swatches(ink, {&"canopy_depth": &"canopy_shadows", &"canopy_colour": &"canopy",
		&"leaf_colour": &"leaves", &"sunlit_colour": &"sunlit_leaves", &"highlight_colour": &"leaf_highlights"})
	return ink


static func plant(parent: Node3D, collider: StaticBody3D, leaf_ink: ShaderMaterial, crown_ink: ShaderMaterial,
		sites := PLANTING, painted_crowns := false, base_height := Callable()) -> ShaderMaterial:
	var tree_ink := Geometry.ink(0.43, 0.45, 1.0, 0.07, &"bark")
	var detailed_leaves: Array[ArrayMesh] = [_leaf(0), _leaf(1)]
	var crown_meshes := [refined_crown_mesh(), refined_crown_mesh(true)] if painted_crowns \
		else [_crown_mesh(12, 8, 45), _crown_mesh(9, 6, 14)]
	var models: Array[TreePrototype] = [
		TreePrototype.new(71, true), TreePrototype.new(109, true),
		TreePrototype.new(137, false), TreePrototype.new(173, false)]
	var trunks: Array[ArrayMesh] = []
	for model in models:
		trunks.append(model.wood.build())
	for index in sites.size():
		var site: Vector3 = sites[index]
		var landmark := index in [2, 3]
		var prototype := index % 2 if landmark else 2 + index % 2
		var tree := Node3D.new()
		tree.name = "BankOak%d" % index
		tree.position = Vector3(site.x, 0, site.z)
		if base_height.is_valid():
			tree.position.y = base_height.call(Vector2(site.x, site.z))
		tree.scale = Vector3.ONE * site.y / 4.9
		tree.rotation.y = index * 2.396
		parent.add_child(tree)
		Geometry.node(tree, trunks[prototype], tree_ink, Vector3.ZERO)
		var model := models[prototype]
		_plant_crown(tree, model, crown_meshes[0 if landmark else 1], crown_ink, index)
		if landmark:
			_plant_leaves(tree, model, detailed_leaves, leaf_ink)
		if index == 2:
			_root_bank(tree)
		if collider and absf(site.x) < 18.0 and site.z > -15.0:
			Geometry.collision(collider, Vector3(0.53, 2.30, 0.53) * site.y / 4.9,
				tree.position + Vector3.UP * 1.15)
	return tree_ink


static func _plant_leaves(tree: Node3D, model: TreePrototype, detailed_leaves: Array[ArrayMesh], ink: Material) -> void:
	for profile in detailed_leaves.size():
		var placements: Array[Transform3D] = []
		var tones := PackedFloat32Array()
		for index in model.leaves.size():
			if model.profiles[index] == profile:
				placements.append(model.leaves[index])
				tones.append(model.tones[index])
		var near := Geometry.instances(tree, detailed_leaves[profile], ink, placements, tones, false)
		near.custom_aabb = near.multimesh.get_aabb().grow(0.16)
		near.visibility_range_end = 15.0
		near.add_to_group("canopy_cover")


static func _plant_crown(tree: Node3D, model: TreePrototype, mesh: Mesh, ink: Material, seed_offset: int) -> void:
	var random := RandomNumberGenerator.new()
	random.seed = 497 + seed_offset
	var placements: Array[Transform3D] = []
	var tones := PackedFloat32Array()
	for site: Vector3 in model.crown_sites:
		var offset := Vector3(random.randf_range(-0.22, 0.22), random.randf_range(0.20, 0.47), random.randf_range(-0.22, 0.22))
		var width := random.randf_range(0.41, 0.80) * (1.0 if model.near else 1.12)
		var size := Vector3(width * random.randf_range(1.02, 1.46), width * random.randf_range(0.52, 0.85), width)
		var basis := Basis(Vector3.UP, random.randf_range(0.0, TAU)).scaled_local(size)
		placements.append(Transform3D(basis, site + offset))
		tones.append(random.randf_range(0.63, 1.0))
	var crown := Geometry.instances(tree, mesh, ink, placements, tones, seed_offset < 8)
	crown.custom_aabb = crown.multimesh.get_aabb().grow(0.16)
	crown.add_to_group("canopy_cover")


static func _crown_mesh(sides: int, bands: int, fronds: int) -> ArrayMesh:
	var batch := Geometry.Batch.new(true)
	for band in bands:
		for index in sides:
			var a := index * TAU / sides
			var b := (index + 1) * TAU / sides
			var low := band * PI / bands
			var high := (band + 1) * PI / bands
			batch.quad(_crown_point(a, low) * 0.83, _crown_point(b, low) * 0.83,
				_crown_point(b, high) * 0.83, _crown_point(a, high) * 0.83, 0.94)
	var random := RandomNumberGenerator.new()
	random.seed = 7169
	for index in fronds:
		var angle := index * 2.399
		var pitch := acos(lerpf(0.91, -0.75, (index + 0.5) / fronds))
		var outward := _crown_point(angle, pitch)
		var across := Vector3(-sin(angle), 0, cos(angle))
		var along := outward.cross(across).normalized()
		var center := outward * random.randf_range(0.78, 0.91)
		for leaf in 3:
			var turn := leaf * 2.1 + random.randf_range(-0.5, 0.5)
			var stem := along * cos(turn) + across * sin(turn)
			var edge := outward.normalized().cross(stem) * random.randf_range(0.08, 0.14)
			var length := random.randf_range(0.21, 0.38)
			var tip := center + stem * length + outward * random.randf_range(0.07, 0.19)
			var ridge := center.lerp(tip, 0.48) + outward * 0.05
			var shade := random.randf_range(0.51, 1.0)
			var base_uv := Vector2(2.0, 0.2)
			var tip_uv := Vector2(2.0, 1.0)
			batch.triangle(center, ridge - edge, tip, shade, base_uv, base_uv, tip_uv)
			batch.triangle(center, tip, ridge + edge, shade * 0.91, base_uv, tip_uv, base_uv)
	return batch.build()


static func mature_crown_mesh() -> ArrayMesh:
	# Reuses the existing branch-attached placements. Each clump has asymmetric
	# overlapping volumes with smaller leaves along the lit-facing contour.
	var batch := Geometry.Batch.new(true)
	var lobes := [
		[Vector3(-0.22, -0.12, 0.17), Vector3(0.71, 0.76, 0.80)],
		[Vector3(0.37, 0.08, 0.04), Vector3(0.65, 0.68, 0.71)],
		[Vector3(-0.19, 0.32, -0.30), Vector3(0.65, 0.62, 0.61)],
	]
	var random := RandomNumberGenerator.new()
	random.seed = 71921
	for lobe in lobes:
		var center: Vector3 = lobe[0]
		var scale: Vector3 = lobe[1]
		var turn := random.randf_range(0.0, TAU)
		for band in 6:
			for index in 10:
				var a := index * TAU / 10.0 + turn
				var b := (index + 1) * TAU / 10.0 + turn
				var lower := band * PI / 6.0
				var upper := (band + 1) * PI / 6.0
				batch.quad(center + _crown_point(a, lower) * scale, center + _crown_point(b, lower) * scale,
					center + _crown_point(b, upper) * scale, center + _crown_point(a, upper) * scale, 0.91)
		for index in 29:
			var angle := index * 2.399 + turn
			var pitch := acos(lerpf(0.95, -0.92, (index + 0.5) / 29.0))
			var outward := _crown_point(angle, pitch)
			var outward_unit := outward.normalized()
			var across := Vector3(-sin(angle), 0, cos(angle))
			var along := outward.cross(across).normalized()
			var leaf_start := center + outward * scale * random.randf_range(0.93, 1.03)
			var sweep := random.randf_range(-0.91, 0.91)
			var forward := (along * cos(sweep) + across * sin(sweep)) * random.randf_range(0.16, 0.29)
			var edge := outward_unit.cross(forward) * random.randf_range(0.27, 0.43)
			var tip := leaf_start + forward + outward_unit * random.randf_range(0.065, 0.15)
			var fold := leaf_start.lerp(tip, 0.52) + outward_unit * 0.025
			var tone := random.randf_range(0.66, 1.04)
			var root_uv := Vector2.ZERO
			var fold_uv := Vector2(0.0, 0.43)
			var tip_uv := Vector2(0.0, 1.0)
			batch.triangle(leaf_start, fold - edge, fold, tone * 0.90, root_uv, fold_uv, fold_uv)
			batch.triangle(fold - edge, tip, fold, tone * 0.90, fold_uv, tip_uv, fold_uv)
			batch.triangle(leaf_start, fold, fold + edge, tone, root_uv, fold_uv, fold_uv)
			batch.triangle(fold, tip, fold + edge, tone, fold_uv, tip_uv, fold_uv)
	return batch.build()


static func refined_crown_mesh(middle_distance := false) -> Mesh:
	var crown_library := load("res://assets/library/vegetation/trees/stillwater_oak.glb") as PackedScene
	var source := crown_library.instantiate()
	var node_name := "OakCrownMid" if middle_distance else "OakCrownNear"
	var crown := source.get_node(node_name) as MeshInstance3D
	var mesh := crown.mesh
	source.free()
	return mesh


static func _crown_point(angle: float, pitch: float) -> Vector3:
	var ripple := 1.0 + 0.16 * sin(angle * 3.0 + pitch * 2.1) + 0.13 * cos(angle * 5.0 - pitch * 2.8)
	var spread := sin(pitch) * ripple
	return Vector3(cos(angle) * spread, cos(pitch) + 0.10 * spread * sin(angle * 2.0), sin(angle) * spread)


static func _root_bank(tree: Node3D) -> void:
	var clay := Geometry.Batch.new()
	var radii := [Vector2(0.0, 0.12), Vector2(0.39, 0.10), Vector2(0.76, 0.038), Vector2(1.13, -0.035)]
	for ring in radii.size() - 1:
		for index in 24:
			var a := index * TAU / 24.0
			var b := (index + 1) * TAU / 24.0
			clay.quad(_bank_point(radii[ring], a), _bank_point(radii[ring + 1], a),
				_bank_point(radii[ring + 1], b), _bank_point(radii[ring], b), 0.88 + sin(a * 4.0 + ring) * 0.08)
	Geometry.node(tree, clay.build(), Geometry.ink(0.55, 0.19, 0.0, 0.0, &"soil"), Vector3.ZERO, false)


static func _bank_point(profile: Vector2, angle: float) -> Vector3:
	var reach := profile.x * (1.0 + 0.12 * sin(angle * 3.0) + 0.08 * cos(angle * 7.0))
	return Vector3(cos(angle) * reach, profile.y + 0.012 * sin(angle * 5.0), sin(angle) * reach * 0.81)


static func _leaf(profile: int) -> ArrayMesh:
	var blade := Geometry.Batch.new()
	var sections := 5
	for side: float in [-1.0, 1.0]:
		var ridge := Vector3.ZERO
		var edge := Vector3.ZERO
		for section in range(1, sections + 1):
			var t := section / float(sections)
			var previous_t := (section - 1) / float(sections)
			var center := Vector3(t * t * 0.09, t, 0.06 * sin(t * PI) - t * t * 0.13)
			var width := pow(sin(t * PI), 0.88) * (0.40 if profile == 0 else 0.31)
			if profile < 2:
				width *= 0.82 if section % 2 == 0 else 1.10
			var outline := center + Vector3(width * side, 0, -0.21 * width)
			var color := (0.78 if side < 0.0 else 1.0) * (0.90 + 0.10 * sin(t * PI))
			blade.triangle(ridge, outline, center, color, Vector2(0.5, previous_t), Vector2(side, t), Vector2(0.5, t))
			blade.triangle(ridge, edge, outline, color * 0.91, Vector2(0.5, previous_t), Vector2(side, previous_t), Vector2(side, t))
			ridge = center
			edge = outline
	return blade.build()


static func meadow(parent: Node3D, road: Curve3D, pond: Vector2, radius: Vector2, grass_ink: ShaderMaterial) -> void:
	var random := RandomNumberGenerator.new()
	random.seed = 6171
	var grass := _tuft(random, 0)
	var distant_grass := _tuft(random, 0, 2, 3)
	var reeds := _tuft(random, 1)
	var flowers := _tuft(random, 2)
	var seams := Array(road.get_baked_points())
	for cell_x in range(-4, 4):
		for cell_z in range(-4, 3):
			var placements: Array[Transform3D] = []
			var tones := PackedFloat32Array()
			var flowering: Array[Transform3D] = []
			var flower_tones := PackedFloat32Array()
			var center := Vector3((cell_x + 0.5) * 5.0, 0, (cell_z + 0.5) * 5.0)
			for index in 390:
				var x := (cell_x + random.randf()) * 5.0
				var z := (cell_z + random.randf()) * 5.0
				var shore := ((Vector2(x, z) - pond) / radius).length()
				if shore < 0.995 or (absf(x - 7.8) < 2.55 and absf(z + 5.8) < 2.36):
					continue
				var site := Vector3(x, 0.0, z)
				var nearest := road.get_closest_point(site).distance_squared_to(site)
				if nearest < 2.10:
					continue
				var verge := 1.0 - smoothstep(2.5, 12.0, nearest)
				var patch := 0.56 + 0.23 * sin(x * 0.48 + z * 0.68) + 0.14 * cos(z * 1.5 - x * 0.88)
				if random.randf() > maxf(verge * 0.88, patch):
					continue
				var size := random.randf_range(0.58, 1.08) + verge * 0.22
				var placement := Transform3D(Basis(Vector3.UP, random.randf_range(0.0, TAU)).scaled_local(Vector3.ONE * size),
					Vector3(x, parent.meadow_height(Vector2(x, z)) + 0.006, z) - center)
				if index % 17 == 0 and patch > 0.56:
					flowering.append(placement)
					flower_tones.append(random.randf_range(0.65, 1.0))
				else:
					placements.append(placement)
					tones.append(random.randf_range(0.62, 1.0))
			if not placements.is_empty():
				_cover_chunk(parent, grass, grass_ink, placements, tones, center, 0.0, 14.0)
				var coarse: Array[Transform3D] = []
				var coarse_tones := PackedFloat32Array()
				for index in range(0, placements.size(), 2):
					coarse.append(placements[index])
					coarse_tones.append(tones[index])
				_cover_chunk(parent, distant_grass, grass_ink, coarse, coarse_tones, center, 14.0, 28.0)
			if not flowering.is_empty():
				_cover_chunk(parent, flowers, grass_ink, flowering, flower_tones, center, 0.0, 19.0)
	_road_verge(parent, road, pond, radius, grass, grass_ink, random)
	_garden_patches(parent, grass, flowers, grass_ink, random)
	var shoreline: Array[Transform3D] = []
	var reed_tones := PackedFloat32Array()
	for index in 172:
		var turn := index * TAU / 172.0 + random.randf_range(-0.031, 0.031)
		if index % 17 < 5:
			continue
		var rim := random.randf_range(0.986, 1.061)
		var site := pond + Vector2(cos(turn), sin(turn)) * radius * rim
		if _road_distance_squared(site.x, site.y, seams) < 2.20:
			continue
		var size := random.randf_range(0.63, 1.14)
		shoreline.append(Transform3D(Basis(Vector3.UP, turn).scaled_local(Vector3.ONE * size),
			Vector3(site.x, 0.001, site.y)))
		reed_tones.append(random.randf_range(0.59, 0.98))
	Geometry.instances(parent, reeds, grass_ink, shoreline, reed_tones, false).name = "PondReeds"
	Undergrowth.scatter(parent, road, pond, radius, grass_ink)


static func _cover_chunk(parent: Node3D, mesh: Mesh, ink: Material, placements: Array[Transform3D],
		tones: PackedFloat32Array, center: Vector3, begin: float, finish: float) -> void:
	var chunk := Geometry.instances(parent, mesh, ink, placements, tones, false)
	chunk.position = center
	chunk.custom_aabb = chunk.multimesh.get_aabb().grow(0.25)
	chunk.visibility_range_begin = begin
	chunk.visibility_range_end = finish
	chunk.add_to_group("ground_cover")


static func _garden_patches(parent: Node3D, grass: Mesh, flowers: Mesh, ink: Material, random: RandomNumberGenerator) -> void:
	for bed: Vector3 in [Vector3(6.65, 1.20, 2.36), Vector3(7.62, 1.18, -2.54),
		Vector3(5.21, 0.92, -3.66), Vector3(4.77, 1.08, 2.88)]:
		var blades: Array[Transform3D] = []
		var stems: Array[Transform3D] = []
		var blade_tones := PackedFloat32Array()
		var stem_tones := PackedFloat32Array()
		for index in 115:
			var angle := random.randf_range(0.0, TAU)
			var radius := bed.y * sqrt(random.randf())
			var center := Vector3(bed.x + cos(angle) * radius, 0.001, bed.z + sin(angle) * radius * 0.82)
			var basis := Basis(Vector3.UP, angle).scaled_local(Vector3.ONE * random.randf_range(0.63, 1.19))
			if index % 7 == 0:
				stems.append(Transform3D(basis, center))
				stem_tones.append(random.randf_range(0.70, 1.0))
			else:
				blades.append(Transform3D(basis, center))
				blade_tones.append(random.randf_range(0.65, 1.0))
		Geometry.instances(parent, grass, ink, blades, blade_tones, false).add_to_group("ground_cover")
		Geometry.instances(parent, flowers, ink, stems, stem_tones, false).add_to_group("ground_cover")


static func _road_verge(parent: Node3D, road: Curve3D, pond: Vector2, radius: Vector2, grass: Mesh, ink: Material, random: RandomNumberGenerator) -> void:
	var distance := 2.0
	for stretch in 5:
		var strip: Array[Transform3D] = []
		var tones := PackedFloat32Array()
		for index in 26:
			distance += 0.158
			var base := road.sample_baked(distance, true)
			var tangent := road.sample_baked(distance + 0.1, true) - road.sample_baked(distance - 0.1, true)
			var normal := Vector3.UP.cross(tangent.normalized())
			for side: float in [-1.0, 1.0]:
				if random.randf() < 0.16 or cos(distance * 1.45 + side) < -0.79:
					continue
				for detail in 3:
					var site := base + normal * side * (1.58 + detail * 0.195 + random.randf_range(0.0, 0.24))
					if ((Vector2(site.x, site.z) - pond) / radius).length_squared() < 1.02:
						continue
					var size := random.randf_range(0.65, 1.18)
					var pose := Basis(Vector3.UP, random.randf_range(0.0, TAU)).scaled_local(Vector3.ONE * size)
					strip.append(Transform3D(pose, site + Vector3.UP * 0.003))
					tones.append(random.randf_range(0.61, 0.94))
		if not strip.is_empty():
			var verge := Geometry.instances(parent, grass, ink, strip, tones, false)
			verge.name = "PathVerge%d" % stretch
			verge.add_to_group("ground_cover")
			verge.visibility_range_end = 27.0


static func _road_distance_squared(x: float, z: float, samples: Array) -> float:
	var nearest := INF
	var point := Vector3(x, 0, z)
	for sample: Vector3 in samples:
		nearest = minf(nearest, point.distance_squared_to(sample))
	return nearest


static func _tuft(random: RandomNumberGenerator, kind: int, segments := 3, blades := 5) -> ArrayMesh:
	var cluster := Geometry.Batch.new()
	for index in blades:
		var angle := index * 2.39
		var height := random.randf_range(0.14, 0.39) if kind == 0 else random.randf_range(0.39, 0.81)
		var width := random.randf_range(0.018, 0.043)
		var forward := Vector3(cos(angle), 0, sin(angle))
		var normal := Vector3.UP.cross(forward)
		var base := forward * random.randf_range(0.035, 0.14)
		var old_left := base - normal * width * 0.44
		var old_right := base + normal * width * 0.44
		var tone := random.randf_range(0.48, 0.96)
		for segment in range(1, segments + 1):
			var t := segment / float(segments)
			var previous := (segment - 1) / float(segments)
			var stem := base + Vector3.UP * height * t * (1.0 - 0.16 * t) + forward * height * t * t * 0.51
			var span := width * (1.0 - t * t)
			var left := stem - normal * span * 0.5
			var right := stem + normal * span * 0.5 + Vector3.UP * span * 0.22
			cluster.triangle(old_left, old_right, right, tone, Vector2(0, previous), Vector2(1, previous), Vector2(1, t))
			cluster.triangle(old_left, right, left, tone * 0.86, Vector2(0, previous), Vector2(1, t), Vector2(0, t))
			old_left = left
			old_right = right
		if kind == 2 and index > 2:
			var head := base + Vector3.UP * height * 0.85 + forward * height * 0.51
			for petal in 5:
				var phase := petal * TAU / 5.0
				var delta := Vector3(cos(phase), 0.33, sin(phase)) * 0.041
				var around := Vector3.UP.cross(delta).normalized() * 0.015
				var pigment := Vector2(2.0 if index == 3 else 3.0, 1.0)
				cluster.triangle(head, head + delta + around, head + delta - around, 1.0,
					pigment, pigment, pigment)
	return cluster.build()
