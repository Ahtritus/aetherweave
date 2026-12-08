extends RefCounted
## The visible bank meets the meadow at DRY_EDGE and crosses WATER_LEVEL at
## the irregular waterline. Clearing keeps the at-grade floor and pond barrier
## for traversal and spell queries. The shallow shelf is presentation geometry.

const Geometry = preload("res://world/ink_geometry.gd")
const LivingInk = preload("res://data/living_ink.gd")
const Grove = preload("res://world/grove.gd")
const REEDS = preload("res://assets/library/vegetation/reeds/shoreline_reeds.glb")
const DRY_EDGE := 1.086
const WATER_LEVEL := -0.082
const GROUND_LEVEL := -0.009
const SEGMENTS := 120
const BANK_STEPS := [-1.0, 0.0, 0.21, 0.52, 1.0]
const REED_BEDS := {"MarshReed": [0.54, 1.86, 3.70, 5.39], "ShoreSedge": [1.15, 2.83, 4.42, 5.96]}


static func contains_water(radial: Vector2) -> bool:
	var edge := _waterline(radial.angle())
	return radial.length_squared() <= edge * edge


static func bank_height(radial: Vector2) -> float:
	var reach := radial.length()
	if reach >= DRY_EDGE:
		return GROUND_LEVEL
	var edge := _waterline(radial.angle())
	if reach <= edge:
		return WATER_LEVEL - minf(0.27, (edge - reach) * 0.93)
	var slope := (reach - edge) / (DRY_EDGE - edge)
	return lerpf(WATER_LEVEL, GROUND_LEVEL, 1.0 - pow(1.0 - slope, 2.0))


static func build(parent: Node3D, water_ink: ShaderMaterial, center: Vector2, extent: Vector2) -> void:
	var bank := SurfaceTool.new()
	bank.begin(Mesh.PRIMITIVE_TRIANGLES)
	var water := Geometry.Batch.new()
	for segment in SEGMENTS:
		var a := TAU * segment / SEGMENTS
		var b := TAU * (segment + 1) / SEGMENTS
		for band in BANK_STEPS.size() - 1:
			var inner: float = BANK_STEPS[band]
			var outer: float = BANK_STEPS[band + 1]
			_bank_vertex(bank, center, extent, a, inner)
			_bank_vertex(bank, center, extent, b, outer)
			_bank_vertex(bank, center, extent, b, inner)
			_bank_vertex(bank, center, extent, a, inner)
			_bank_vertex(bank, center, extent, a, outer)
			_bank_vertex(bank, center, extent, b, outer)
		var first := Vector3(cos(a), 0.0, sin(a)) * _waterline(a)
		var next := Vector3(cos(b), 0.0, sin(b)) * _waterline(b)
		water.triangle(Vector3.ZERO, first, next, 1.0, Vector2.ZERO, Vector2.ONE, Vector2.ONE)
	bank.generate_normals()
	var silt := Geometry.ink(0.74, 0.15, 0.0, 0.0, &"soil", &"moss", &"dry_ground")
	silt.set_shader_parameter(&"moisture", 0.16)
	Geometry.node(parent, bank.commit(), silt, Vector3.ZERO, false).name = "SiltBank"
	var bindings: Dictionary = water_ink.get_meta(&"living_ink_swatches", {})
	bindings.merge({&"shoal_colour": &"soil", &"sky_colour": &"sky",
		&"horizon_colour": &"atmospheric_haze", &"reflected_leaves": &"canopy_shadows"})
	LivingInk.bind_swatches(water_ink, bindings)
	water_ink.set_shader_parameter(&"reflected_oak_a", Grove.PLANTING[0])
	water_ink.set_shader_parameter(&"reflected_oak_b", Grove.PLANTING[1])
	water_ink.set_shader_parameter(&"reflected_oak_c", Grove.PLANTING[2])
	var pond := Geometry.node(parent, water.build(), water_ink, Vector3(center.x, WATER_LEVEL, center.y), false)
	pond.name = "StillwaterPond"
	pond.scale = Vector3(extent.x, 1.0, extent.y)


static func plant(parent: Node3D, road: Curve3D, center: Vector2, extent: Vector2, grass_ink: Material) -> void:
	parent.get_node("PondReeds").queue_free()
	var source: Node3D = REEDS.instantiate()
	var random := RandomNumberGenerator.new()
	random.seed = 8171
	for species: String in REED_BEDS:
		var reed: MeshInstance3D = source.get_node(NodePath(species))
		var placements: Array[Transform3D] = []
		var tones := PackedFloat32Array()
		for bed: float in REED_BEDS[species]:
			for stem in random.randi_range(6, 11):
				var angle := bed + random.randf_range(-0.14, 0.14)
				var rim := _waterline(angle) + random.randf_range(-0.026, 0.051)
				var radial := Vector2.from_angle(angle) * rim
				var point := center + radial * extent
				var position := Vector3(point.x, bank_height(radial), point.y)
				if road.get_closest_point(position).distance_squared_to(position) < 2.65:
					continue
				var size := random.randf_range(0.60, 1.10)
				var basis := Basis(Vector3.UP, random.randf_range(0.0, TAU)).scaled_local(Vector3.ONE * size)
				placements.append(Transform3D(basis, position))
				tones.append(random.randf_range(0.65, 0.97))
		var reeds := Geometry.instances(parent, reed.mesh, grass_ink, placements, tones, false)
		reeds.name = species + "Beds"
		reeds.visibility_range_end = 28.0
		reeds.add_to_group("ground_cover")
	source.free()

	var pads := Geometry.Batch.new(true)
	for bed: float in [1.06, 2.58]:
		var direction := Vector2(cos(bed), sin(bed))
		var anchor := center + direction * extent * (_waterline(bed) - 0.108)
		for leaf_index in random.randi_range(5, 8):
			var leaf_position := anchor + Vector2(random.randf_range(-0.42, 0.42), random.randf_range(-0.33, 0.33))
			_lily_pad(pads, leaf_position, random)
	var pad_ink := Geometry.ink(0.53, 0.12, 0.0, 0.0, &"leaves", &"canopy_shadows", &"sunlit_leaves")
	Geometry.node(parent, pads.build(), pad_ink, Vector3.ZERO, false).name = "PondLilyPads"


static func _waterline(angle: float) -> float:
	return 0.998 + 0.009 * sin(angle * 3.0 + 0.5) + 0.006 * sin(angle * 7.0 - 1.1) + 0.002 * cos(angle * 13.0)


static func _bank_vertex(bank: SurfaceTool, center: Vector2, extent: Vector2, angle: float, level: float) -> void:
	var edge := _waterline(angle)
	var radial := Vector2(cos(angle), sin(angle)) * lerpf(edge, DRY_EDGE, level)
	var position := center + radial * extent
	var wash := smoothstep(0.0, 0.9, level)
	var grain := 0.035 * sin(angle * 19.0 + 1.9) + 0.045 * sin(angle * 9.0)
	var tone := lerpf(0.55, 0.96, wash) + grain * (1.0 - wash)
	bank.set_color(Color(tone, tone, tone))
	bank.add_vertex(Vector3(position.x, bank_height(radial), position.y))


static func _lily_pad(batch: Geometry.Batch, position: Vector2, random: RandomNumberGenerator) -> void:
	var radius := random.randf_range(0.085, 0.20)
	var turn := random.randf_range(0.0, TAU)
	var notch_angle := 0.23
	var y := WATER_LEVEL + random.randf_range(0.009, 0.021)
	var origin := Vector3(position.x, y, position.y)
	var ridge := origin + Vector3.UP * (radius * 0.095)
	var tone := random.randf_range(0.66, 1.0)
	for side in 10:
		var a := turn + lerpf(notch_angle, TAU - notch_angle, side / 10.0)
		var b := turn + lerpf(notch_angle, TAU - notch_angle, (side + 1) / 10.0)
		var first := origin + Vector3(cos(a), 0.065 * sin(a * 3.0), sin(a) * 0.80) * radius
		var next := origin + Vector3(cos(b), 0.065 * sin(b * 3.0), sin(b) * 0.80) * radius
		batch.triangle(ridge, next, first, tone * (0.86 + 0.10 * cos(a - turn)))
