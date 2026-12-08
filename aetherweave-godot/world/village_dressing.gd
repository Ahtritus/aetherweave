extends RefCounted

const Lantern = preload("res://assets/library/village/village_lantern.glb")
const Planter = preload("res://assets/library/village/mossy_planter.glb")
const Bank = preload("res://assets/library/village/wooded_bank.glb")
const Geometry = preload("res://world/ink_geometry.gd")
const Grove = preload("res://world/grove.gd")


static func cottage_yards(parent: Node3D, lane: Curve3D, swatches: Dictionary) -> void:
	var earth := Geometry.ink(0.45, 0.24, 0.0, 0.0, &"soil", &"grass_shadows")
	var timber := Geometry.ink(0.42, 0.40, 1.0, 0.0, &"timber")
	var end_grain := Geometry.ink(0.69, 0.35, 1.0, 0.0, &"dry_ground")
	var linen := Geometry.ink(0.81, 0.14, 0.0, 0.0, &"cottage_plaster")
	var dyed := Geometry.ink(0.51, 0.19, 0.0, 0.0, &"leather")
	for path in [[Vector3(-6.3, 0, 5.68), Vector3(-4.1, 0, 5.35), Vector3(-0.8, 0, 4.4)],
		[Vector3(6.15, 0, -6.7), Vector3(4.4, 0, -6.15), Vector3(1.4, 0, -6.1)],
		[Vector3(-5.6, 0, -18.78), Vector3(-3.8, 0, -18.43), Vector3(-1.5, 0, -19.2)]]:
		_footpath(parent, path, earth)
	for x in [-9.95, -6.9]:
		Geometry.beam(parent, Vector3(x, 0, 6.6), Vector3(x + 0.06, 1.75, 6.6), 0.10, 0.10, timber)
	var line := PackedVector3Array([Vector3(-9.95, 1.62, 6.6), Vector3(-9.0, 1.50, 6.6),
		Vector3(-8.0, 1.46, 6.6), Vector3(-6.9, 1.63, 6.6)])
	for index in line.size() - 1:
		Geometry.beam(parent, line[index], line[index + 1], 0.022, 0.022, timber)
	for index in 3:
		var a := line[index].lerp(line[index + 1], 0.16)
		var b := line[index].lerp(line[index + 1], 0.79)
		var cloth := Geometry.Batch.new()
		var fold := Vector3(0.0, -0.56 - index * 0.06, 0.13)
		cloth.quad(a, b, b + fold, a + fold, 0.90)
		cloth.quad(b, a, a + fold, b + fold, 0.73)
		Geometry.node(parent, cloth.build(), dyed if index == 1 else linen, Vector3.ZERO)
	for index in 7:
		var site := Vector3(-5.80 + (index % 3) * 0.21, 0.12 + (index / 3) * 0.15, 5.59)
		var log := Geometry.cylinder(parent, site, 0.095, 0.11, 0.47, timber, 7)
		log.rotation.x = PI / 2.0
		var cap := Geometry.cylinder(parent, site + Vector3(0, 0, 0.237), 0.103, 0.103, 0.013, end_grain, 7)
		cap.rotation.x = PI / 2.0
	for x in [3.2, 4.15, 5.25, 6.35, 7.45, 8.45]:
		var stake := Vector3(x, 0, -10.9 + sin(x) * 0.25)
		Geometry.beam(parent, stake, stake + Vector3(0.08 * sin(x * 2), 0.92, 0), 0.10, 0.10, timber)
	for y in [0.34, 0.65]:
		Geometry.beam(parent, Vector3(3.2, y, -10.91), Vector3(8.45, y + 0.04, -10.72), 0.12, 0.075, timber)
	for row in 3:
		var bed := Vector3(8.7 + 0.66 * row, -0.003, -6.7)
		Geometry.box(parent, Vector3(0.49, 0.11, 2.4), bed, earth)
		for column in 5:
			_place(parent, Planter, bed + Vector3(0, 0.04, column * 0.42 - 0.84), 1.4 + column * 0.15, 0.21)
	for index in 3:
		var sack := SphereMesh.new()
		sack.radius = 0.22
		sack.height = 0.66
		sack.radial_segments = 9
		sack.rings = 5
		var stack := Vector3(4.8 + 0.44 * index, 0.26, -6.83 + 0.08 * index)
		Geometry.node(parent, sack, linen, stack).rotation.z = -0.15 + 0.20 * index
		Geometry.cylinder(parent, stack + Vector3(0, 0.28, 0), 0.06, 0.05, 0.10, linen, 7)
	_verges(parent, lane, swatches)


static func remedy_yard(parent: Node3D, site: Vector3) -> void:
	var stand := Node3D.new()
	stand.position = site - Vector3(-3.75, 0, -20.66)
	parent.add_child(stand)
	var timber := Geometry.ink(0.42, 0.34, 1.0, 0.0, &"timber")
	var stone := Geometry.ink(0.44, 0.28, 0.0, 0.0, &"stone", &"moss")
	var dyed := Geometry.ink(0.51, 0.19, 0.0, 0.0, &"leather")
	var earth := Geometry.ink(0.45, 0.24, 0.0, 0.0, &"soil", &"grass_shadows")
	Geometry.box(stand, Vector3(1.36, 0.09, 0.49), Vector3(-3.75, 0.88, -20.66), timber)
	for x in [-4.26, -3.24]:
		Geometry.beam(stand, Vector3(x, 0, -20.66), Vector3(x, 0.88, -20.66), 0.12, 0.12, timber)
	Geometry.cylinder(stand, Vector3(-3.54, 1.0, -20.66), 0.085, 0.16, 0.17, stone)
	Geometry.beam(stand, Vector3(-3.49, 1.0, -20.65), Vector3(-3.33, 1.18, -20.66), 0.045, 0.045, timber)
	for x in [-4.34, -3.18]:
		Geometry.beam(stand, Vector3(x, 0, -20.98), Vector3(x, 1.86, -20.98), 0.075, 0.075, timber)
	Geometry.beam(stand, Vector3(-4.36, 1.79, -20.98), Vector3(-3.16, 1.77, -20.98), 0.045, 0.045, timber)
	for index in 4:
		var tie := Vector3(-4.17 + 0.25 * index, 1.75, -20.98)
		for stem in 4:
			var tip := tie + Vector3((stem - 1.5) * 0.043, -0.25 + 0.04 * sin(index + stem), 0.04)
			Geometry.beam(stand, tie, tip, 0.013, 0.012, timber)
			var sprig := SphereMesh.new()
			sprig.radius = 0.034
			sprig.height = 0.14
			sprig.radial_segments = 5
			sprig.rings = 2
			Geometry.node(stand, sprig, dyed if index % 2 else earth, tip, false).rotation.z = 0.3 * (stem - 1.5)


static func _footpath(parent: Node3D, points: Array, earth: Material) -> void:
	var strip := Geometry.Batch.new()
	var cross: Vector3 = (points.back() - points.front()).cross(Vector3.UP).normalized()
	for index in points.size() - 1:
		var a: Vector3 = points[index] + Vector3.UP * 0.005
		var b: Vector3 = points[index + 1] + Vector3.UP * 0.005
		var width := 0.35 - 0.09 * index
		strip.quad(a + cross * width, a - cross * width, b - cross * (width - 0.09), b + cross * (width - 0.09), 0.79)
	Geometry.node(parent, strip.build(), earth, Vector3.ZERO, false)


static func _verges(parent: Node3D, lane: Curve3D, swatches: Dictionary) -> void:
	var random := RandomNumberGenerator.new()
	random.seed = 684
	var tuft := Grove._tuft(random, 0)
	var flowers := Grove._tuft(random, 2, 3, 5)
	var leaf := Geometry.meadow_ink(false)
	Geometry.LivingInk.apply_swatches(leaf, swatches)
	for stretch in 9:
		var placements: Array[Transform3D] = []
		var tones := PackedFloat32Array()
		var blossoms: Array[Transform3D] = []
		var blossom_tones := PackedFloat32Array()
		for index in 145:
			var t := (stretch + random.randf()) * lane.get_baked_length() / 9.0
			var site := lane.sample_baked(t)
			var side := -1.0 if index % 2 == 0 else 1.0
			site.x += side * (1.61 + pow(random.randf(), 1.8) * 2.3)
			if (absf(site.z - 5.0) < 1.2 and side < 0) or (absf(site.z + 6.15) < 0.65 and side > 0):
				continue
			var patch := sin(site.z * 1.27 + side * 3.48) + 0.65 * cos(site.x * 2.35 + site.z * 0.6)
			if patch < -0.53:
				continue
			var size := random.randf_range(0.34, 1.13) * lerpf(0.71, 1.25, smoothstep(-0.5, 1.5, patch))
			var basis := Basis(Vector3.UP, random.randf_range(0.0, TAU)).scaled_local(Vector3.ONE * size)
			if index % 11 == 0 and patch > 0.27:
				blossoms.append(Transform3D(basis.scaled(Vector3.ONE * 0.64), site))
				blossom_tones.append(random.randf_range(0.76, 1.0))
			else:
				placements.append(Transform3D(basis, site))
				tones.append(random.randf_range(0.66, 1.04))
		Geometry.instances(parent, tuft, leaf, placements, tones, false)
		if not blossoms.is_empty():
			Geometry.instances(parent, flowers, leaf, blossoms, blossom_tones, false)


static func light_door(parent: Node3D, cottage: Vector3) -> void:
	var fixture := Lantern.instantiate() as Node3D
	fixture.position = cottage + Vector3(0.83, 1.9, 2.0)
	parent.add_child(fixture)
	var light := OmniLight3D.new()
	light.position = Vector3(0.0, -0.10, 0.43)
	light.light_color = Color("#e8bf90")
	light.light_energy = 0.48
	light.omni_range = 2.1
	fixture.add_child(light)


static func light_hearth(parent: Node3D) -> void:
	var smoke := CPUParticles3D.new()
	smoke.position = Vector3(-1.37, 4.79, -0.89)
	smoke.amount = 14
	smoke.lifetime = 5.5
	smoke.preprocess = 5.5
	smoke.direction = Vector3(0.41, 1.0, -0.20)
	smoke.spread = 14.0
	smoke.initial_velocity_min = 0.44
	smoke.initial_velocity_max = 0.64
	smoke.gravity = Vector3(0.10, 0.03, -0.025)
	smoke.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var opacity := Gradient.new()
	opacity.offsets = PackedFloat32Array([0.0, 0.24, 1.0])
	opacity.colors = PackedColorArray([Color(0.23, 0.25, 0.24, 0.0), Color(0.28, 0.29, 0.26, 0.45), Color(0.40, 0.44, 0.42, 0.0)])
	smoke.color_ramp = opacity
	var expansion := Curve.new()
	expansion.max_value = 2.0
	expansion.add_point(Vector2(0.0, 0.5))
	expansion.add_point(Vector2(1.0, 1.7))
	smoke.scale_amount_curve = expansion
	var puff := QuadMesh.new()
	puff.size = Vector2(0.86, 0.86)
	var material := StandardMaterial3D.new()
	material.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED
	material.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	material.vertex_color_use_as_albedo = true
	var falloff := Gradient.new()
	falloff.offsets = PackedFloat32Array([0.0, 0.38, 1.0])
	falloff.colors = PackedColorArray([Color.WHITE, Color(1, 1, 1, 0.60), Color(1, 1, 1, 0)])
	var texture := GradientTexture2D.new()
	texture.width = 32
	texture.height = 32
	texture.fill = GradientTexture2D.FILL_RADIAL
	texture.fill_from = Vector2(0.5, 0.5)
	texture.fill_to = Vector2(1.0, 0.5)
	texture.gradient = falloff
	material.albedo_texture = texture
	puff.material = material
	smoke.mesh = puff
	parent.add_child(smoke)


static func plant_canopy(parent: Node3D, collider: StaticBody3D, swatches: Dictionary) -> void:
	var leaf := Grove.canopy_ink(false)
	var crown := Grove.canopy_ink(true)
	for material in [leaf, crown]:
		Geometry.LivingInk.apply_swatches(material, swatches)
	var bark := Grove.plant(parent, collider, leaf, crown, [
		Vector3(-10.3, 7.5, 2.1), Vector3(8.8, 8.1, -0.7), Vector3(3.1, 7.6, 6.0),
		Vector3(-3.9, 8.05, -3.75), Vector3(6.9, 8.2, -16.7), Vector3(-8.8, 7.1, -13.0),
		Vector3(-11.8, 8.5, -20.2), Vector3(1.3, 7.1, -25.8), Vector3(10.4, 8.0, -25.0),
	], true)
	Geometry.LivingInk.apply_swatches(bark, swatches)


static func dress_lane(parent: Node3D) -> void:
	for site: Vector3 in [Vector3(-5.3, 0.0, 6.25), Vector3(5.2, 0.0, -6.0), Vector3(-5.8, 0.0, -18.0)]:
		_place(parent, Planter, site, 0.08 * site.x)
	for site: Vector3 in [Vector3(6.2, 0.0, -15.0), Vector3(-8.0, 0.0, -8.0),
		Vector3(-3.5, 0.0, -25.0), Vector3(9.0, 0.0, -22.0)]:
		_place(parent, Bank, site, 0.42 * site.x)


static func _place(parent: Node3D, asset: PackedScene, site: Vector3, yaw: float, size := 1.0) -> void:
	var decoration := asset.instantiate() as Node3D
	decoration.position = site
	decoration.rotation.y = yaw
	decoration.scale = Vector3.ONE * size
	parent.add_child(decoration)
