extends Node3D

const Geometry = preload("res://world/ink_geometry.gd")
const LivingInk = preload("res://data/living_ink.gd")
const Masonry = preload("res://world/masonry.gd")
const Grove = preload("res://world/grove.gd")
const SKY = preload("res://world/clouds.gdshader")
const WATER = preload("res://world/pond.gdshader")
const SHORELINE_WATER = preload("res://world/shoreline_water.gdshader")
const Shoreline = preload("res://world/shoreline.gd")
const LibraryScenery = preload("res://world/library_scenery.gd")
const MEADOW = preload("res://world/meadow.gdshader")
const POND := Vector2(-6.8, -2.8)
const SHORE := Vector2(7.3, 5.5)

var environment_candidate := false
var _random := RandomNumberGenerator.new()
var _water := ShaderMaterial.new()
var _branch_ink: ShaderMaterial
var _leaf_ink := Grove.canopy_ink(false)
var _crown_ink := Grove.canopy_ink(true)
var _grass_ink := _meadow_ink(false)
var _terrain := StaticBody3D.new()
var _latent_motes := Node3D.new()
var _swallows: Array[Node3D] = []
var _timber: RigidBody3D
var _timber_ink: ShaderMaterial
var _timber_moisture := 0.0
var _timber_burning := false
var _time := 0.0
var _ripple_age := 10.0
var _reduced_motion := false
var _environment: Environment
var _sun: DirectionalLight3D
var _sky_ink: ShaderMaterial
var _region_swatches := {}
var _palette_look := Vector4.ZERO
var _palette_chroma := 0.0


func _ready() -> void:
	_random.seed = 71
	_terrain.name = "StillwaterTerrain"
	_terrain.collision_layer = 1
	_terrain.collision_mask = 0
	add_child(_terrain)
	_lighting()
	_landscape()
	_rocks()
	_fence()
	var road := Masonry.path_curve()
	Masonry.flagstones(self, road, _trail_ink())
	Masonry.arch(self, _terrain)
	Masonry.cottage(self, _terrain)
	_branch_ink = Grove.plant(self, _terrain, _leaf_ink, _crown_ink)
	Grove.meadow(self, road, POND, SHORE, _grass_ink)
	if environment_candidate:
		Shoreline.plant(self, road, POND, SHORE, _grass_ink)
		LibraryScenery.plant_bank_grass(self, _grass_ink)
		LibraryScenery.plant_pines(self, 71039, -21.0)
	_horizon()
	preload("res://world/woodland_distance.gd").build(self)
	_practice_targets()
	_ambient_life()
	set_latent_aether(true)
	_pose_swallows()


func _process(delta: float) -> void:
	_update_timber_ink()
	if _reduced_motion:
		return
	_time += delta
	_leaf_ink.set_shader_parameter("elapsed", _time)
	_crown_ink.set_shader_parameter("elapsed", _time)
	if _branch_ink: _branch_ink.set_shader_parameter("elapsed",_time)
	_grass_ink.set_shader_parameter("elapsed", _time)
	_water.set_shader_parameter("elapsed", _time)
	_ripple_age+=delta
	_water.set_shader_parameter("ripple_age",_ripple_age)
	if _timber_burning:
		_timber_ink.set_shader_parameter("elapsed", _time)
	_pose_swallows()


func set_reduced_motion(enabled: bool) -> void:
	_reduced_motion = enabled

func disturb_water(at: Vector3) -> void:
	var point:=Vector2(at.x,at.z)
	if ((point-POND)/SHORE).length()>1.13: return
	_ripple_age=0.0
	_water.set_shader_parameter("disturbance",point)


func is_natural_water_contact(point: Vector3, body: Object) -> bool:
	# The pond uses the at-grade terrain collider beneath its visible surface.
	if body != _terrain or absf(point.y) > 0.03:
		return false
	var radial := (Vector2(point.x, point.z) - POND) / SHORE
	return Shoreline.contains_water(radial) if environment_candidate else radial.length_squared() <= 1.0


func set_latent_aether(enabled: bool) -> void:
	_latent_motes.visible = enabled
	_water.set_shader_parameter("latent", enabled)

func set_palette_lighting(look: Vector4, preset_chroma: float) -> void:
	_palette_look = look
	_palette_chroma = preset_chroma
	var sunlight := LivingInk.material(&"sunlight", _region_swatches)
	var cool_shadows := LivingInk.material(&"cool_shadows", _region_swatches)
	var haze := LivingInk.material(&"atmospheric_haze", _region_swatches)
	var sun := sunlight.lerp(cool_shadows, maxf(-look.z, 0.0) * 0.70)
	var fill := cool_shadows.lerp(sunlight, maxf(look.z, 0.0) * 0.65)
	# Temperature can turn the light cold even as the local surface colour drains.
	_sun.light_color = _light_tint(0.98, sun, preset_chroma * (1.05 + 0.28 * absf(look.z)))
	_sun.light_energy = 0.68 * look.y
	_environment.ambient_light_energy = 0.40 * look.y
	_environment.ambient_light_color = _light_tint(0.79, fill, preset_chroma * (1.82 + 0.35 * maxf(-look.z, 0.0)))
	_environment.fog_light_color = _light_tint(0.81, haze.lerp(fill, maxf(-look.z, 0.0)), preset_chroma * 0.88)

func _light_tint(value: float, swatch: Color, strength: float) -> Color:
	var luma := swatch.get_luminance()
	return Color(clampf(value + (swatch.r - luma) * strength, 0.0, 1.0),
		clampf(value + (swatch.g - luma) * strength, 0.0, 1.0),
		clampf(value + (swatch.b - luma) * strength, 0.0, 1.0))

func set_region_swatches(overrides: Dictionary) -> void:
	_region_swatches = overrides
	LivingInk.apply_swatches(_sky_ink, overrides)
	var updated := {}
	for node: Node in find_children("*", "GeometryInstance3D", true, false):
		var material: Material = node.material_override
		if material is ShaderMaterial and not updated.has(material):
			LivingInk.apply_swatches(material, overrides)
			updated[material] = true
		if node is MeshInstance3D and node.mesh:
			for surface in node.mesh.get_surface_count():
				var finish: Material = node.get_surface_override_material(surface)
				if finish is ShaderMaterial and not updated.has(finish):
					LivingInk.apply_swatches(finish, overrides)
					updated[finish] = true
	set_palette_lighting(_palette_look, _palette_chroma)


func set_ground_cover(fraction: float) -> void:
	var coverage := clampf(fraction, 0.0, 1.0)
	for patch: MultiMeshInstance3D in get_tree().get_nodes_in_group("ground_cover"):
		if patch.get_parent() == self:
			patch.multimesh.visible_instance_count = roundi(patch.multimesh.instance_count * coverage)


func vegetation_counts() -> Dictionary:
	var counts := {}
	for group: StringName in [&"ground_cover", &"canopy_cover"]:
		var allocated := 0
		var enabled := 0
		var batches := 0
		for patch: MultiMeshInstance3D in get_tree().get_nodes_in_group(group):
			if not is_ancestor_of(patch):
				continue
			var mesh := patch.multimesh
			allocated += mesh.instance_count
			enabled += mesh.instance_count if mesh.visible_instance_count == -1 else mesh.visible_instance_count
			batches += 1
		counts[group] = {"allocated": allocated, "density_enabled": enabled, "batches": batches}
	return counts


func _lighting() -> void:
	var environment := Environment.new()
	environment.background_mode = Environment.BG_SKY
	var sky := Sky.new()
	sky.radiance_size = Sky.RADIANCE_SIZE_128
	_sky_ink = ShaderMaterial.new()
	_sky_ink.shader = SKY
	LivingInk.bind_swatches(_sky_ink, {&"palette_swatch": &"sky", &"cloud_colour": &"clouds", &"haze_colour": &"atmospheric_haze"})
	sky.sky_material = _sky_ink
	environment.sky = sky
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.ambient_light_color = Color(0.86, 0.86, 0.86)
	environment.ambient_light_energy = 0.34
	environment.fog_enabled = true
	environment.fog_light_color = Color(0.80, 0.80, 0.80)
	environment.fog_density = 0.013
	environment.fog_sky_affect = 0.0
	var atmosphere := WorldEnvironment.new()
	atmosphere.environment = environment
	add_child(atmosphere)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-49, -58, 0)
	sun.light_color = Color.WHITE
	sun.light_energy = 0.65
	sun.shadow_enabled = true
	sun.directional_shadow_max_distance = 32.0
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL if OS.has_feature("web") \
		else DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
	sun.directional_shadow_fade_start = 0.78
	sun.shadow_bias = 0.085
	sun.shadow_normal_bias = 0.93
	add_child(sun)
	_environment = environment
	_sun = sun


func _landscape() -> void:
	var soil := Geometry.Batch.new()
	var shore := Geometry.Batch.new()
	var water := Geometry.Batch.new()
	var rim := Shoreline.DRY_EDGE if environment_candidate else 1.025
	for index in 120:
		var a := index * TAU / 120.0
		var b := (index + 1) * TAU / 120.0
		var first := Vector2(cos(a), sin(a))
		var next := Vector2(cos(b), sin(b))
		var p := POND + first * SHORE * rim
		var q := POND + next * SHORE * rim
		var outer_a := POND + first * 125.0
		var outer_b := POND + next * 125.0
		for strip in 14:
			var t:=pow(strip/14.0,1.83)
			var u:=pow((strip+1)/14.0,1.83)
			soil.quad(_soil_point(p.lerp(outer_a,t)),_soil_point(q.lerp(outer_b,t)),
				_soil_point(q.lerp(outer_b,u)),_soil_point(p.lerp(outer_a,u)),1.0)
		if not environment_candidate:
			var rim_a := POND + first * SHORE * 0.988
			var rim_b := POND + next * SHORE * 0.988
			shore.quad(Vector3(rim_a.x, -0.028, rim_a.y), Vector3(rim_b.x, -0.028, rim_b.y),
				Vector3(q.x, -0.005, q.y), Vector3(p.x, -0.005, p.y), 0.91 + 0.08 * sin(a * 21.0))
			water.triangle(Vector3.ZERO, Vector3(first.x, 0, first.y), Vector3(next.x, 0, next.y), 1.0)
	Geometry.node(self, soil.build(), _meadow_ink(true), Vector3.ZERO, false).name = "MeadowGround"
	_water.shader = SHORELINE_WATER if environment_candidate else WATER
	LivingInk.bind_swatches(_water, {&"palette_swatch": &"river", &"deep_colour": &"deep_water",
		&"surface_colour": &"water_surface", &"ripple_colour": &"water_ripples", &"highlight_colour": &"water_highlights"})
	_water.set_shader_parameter(&"latent_colour", LivingInk.magic(&"free_aether"))
	if environment_candidate:
		Shoreline.build(self, _water, POND, SHORE)
	else:
		Geometry.node(self, shore.build(), Geometry.ink(0.42, 0.39, 0.0, 0.0, &"soil"), Vector3.ZERO, false).name = "SiltBank"
		var pond := Geometry.node(self, water.build(), _water, Vector3(POND.x, -0.019, POND.y), false)
		pond.name = "StillwaterPond"
		pond.scale = Vector3(SHORE.x, 1.0, SHORE.y)
	Geometry.collision(_terrain, Vector3(39, 1, 33), Vector3(0, -0.5, -1))
	Geometry.collision(_terrain, Vector3(36, 3, 0.27), Vector3(0, 1.45, 14.15))
	Geometry.collision(_terrain, Vector3(36, 3, 0.27), Vector3(0, 1.45, -15.15))
	for side: float in [-1.0, 1.0]:
		Geometry.collision(_terrain, Vector3(0.27, 3, 30), Vector3(side * 18.15, 1.45, -0.5))
	# Short tangent colliders preserve the bank outline while keeping the walkway clear.
	for index in 48:
		var a := index * TAU / 48.0
		var b := (index + 1) * TAU / 48.0
		var start := POND + Vector2(cos(a), sin(a)) * SHORE * 0.997
		var finish := POND + Vector2(cos(b), sin(b)) * SHORE * 0.997
		var middle := (start + finish) * 0.5
		Geometry.collision(_terrain, Vector3(start.distance_to(finish) + 0.04, 0.78, 0.13),
			Vector3(middle.x, 0.22, middle.y), -(finish - start).angle())


func _soil_point(p: Vector2) -> Vector3:
	return Vector3(p.x, meadow_height(p), p.y)

func meadow_height(p: Vector2) -> float:
	var border:=smoothstep(16.7,27.0,maxf(absf(p.x),absf(p.y)))
	var relief:=border*(1.45+.75*sin(p.x*.28)+.83*cos(p.y*.34)+.25*sin(p.x*.72+p.y*.41))
	var bank := Shoreline.bank_height((p - POND) / SHORE) if environment_candidate else -0.009
	return bank + relief

func _meadow_ink(ground: bool) -> ShaderMaterial:
	var material := ShaderMaterial.new()
	material.shader = MEADOW
	material.set_shader_parameter(&"ground", ground)
	material.set_shader_parameter(&"wind_strength", 0.20 if not ground else 0.0)
	LivingInk.bind_swatches(material, {
		&"palette_swatch": &"meadow" if ground else &"grass", &"palette_shadow": &"grass_shadows",
		&"palette_highlight": &"sunlit_grass", &"moss_colour": &"moss", &"flower_colour": &"meadow_flowers",
	})
	return material


func _trail_ink() -> ShaderMaterial:
	var material := _meadow_ink(true)
	LivingInk.bind_swatches(material, {&"palette_swatch": &"dirt_path", &"palette_shadow": &"soil",
		&"palette_highlight": &"dirt_path", &"moss_colour": &"dry_ground"})
	return material

func _rocks() -> void:
	var meshes: Array[Mesh] = []
	if environment_candidate:
		meshes = LibraryScenery.meshes(LibraryScenery.STONES)
	else:
		meshes.append_array([_rock_mesh(71), _rock_mesh(92), _rock_mesh(104)])
	var shale := Geometry.ink(0.58, 0.13, 0.0, 0.0, &"stone", &"moss")
	var gravel := Geometry.ink(0.60, 0.06, 0.0, 0.0, &"stone")
	if environment_candidate:
		gravel.set_shader_parameter(&"moisture", 0.18)
	for index in 34:
		var angle := index * TAU / 34.0 + _random.randf_range(-0.048, 0.048)
		if index in [28, 29, 30, 31]:
			continue
		var site := POND + Vector2(cos(angle), sin(angle)) * SHORE * _random.randf_range(1.025, 1.092)
		var radius := 0.12 + pow(_random.randf(), 2.1) * 0.53
		var ground := meadow_height(site) if environment_candidate else 0.0
		var rise := 0.0 if environment_candidate else radius * 0.27
		_placed_rock(meshes[index % meshes.size()], gravel, Vector3(site.x, ground + rise, site.y), radius)
	var outcrops := [Vector3(4, 0.74, 3), Vector3(7, 1.05, 4), Vector3(6.8, 0.58, 3.7),
		Vector3(-3, 0.74, 5), Vector3(-5, 0.73, -11), Vector3(4, 1.2, -11)]
	for index in outcrops.size():
		var site: Vector3 = outcrops[index]
		var rise := 0.0 if environment_candidate else site.y * 0.27
		var outcrop := _placed_rock(meshes[index % meshes.size()], shale, Vector3(site.x, rise, site.z), site.y)
		outcrop.name = "BankOutcrop%d" % index
		Geometry.collision(_terrain, Vector3(site.y * 1.46, site.y * 0.94, site.y * 1.25),
			Vector3(site.x, site.y * 0.32, site.z))


func _placed_rock(mesh: Mesh, material: Material, position: Vector3, radius: float) -> MeshInstance3D:
	var rock := Geometry.node(self, mesh, material, position)
	rock.rotation.y = _random.randf_range(0.0, TAU)
	rock.rotation.z = _random.randf_range(-0.25, 0.25)
	rock.scale = Vector3(radius * 1.1, radius * 0.66, radius * 0.85)
	return rock


func _rock_mesh(seed: int) -> ArrayMesh:
	var batch := Geometry.Batch.new(true)
	var phase := float(seed % 47)
	for row in 11:
		var y := row * PI / 11.0
		var next_y := (row + 1) * PI / 11.0
		for column in 19:
			var a := column * TAU / 19.0
			var b := (column + 1) * TAU / 19.0
			batch.quad(_rock_point(y, a, phase), _rock_point(y, b, phase),
				_rock_point(next_y, b, phase), _rock_point(next_y, a, phase),
				0.96)
	return batch.build()


func _rock_point(ring: float, angle: float, phase: float) -> Vector3:
	var x := cos(angle) * sin(ring)
	var y := cos(ring)
	var z := sin(angle) * sin(ring)
	var ridge := 1.0 + 0.13 * sin(x * 5.0 + y * 3.0 + phase) * sin(z * 4.0 - x * 2.0)
	ridge += 0.049 * cos(y * 8.0 - z * 6.0 + phase)
	var cap := 0.84 - x * 0.15 + z * 0.08
	var high := y * ridge
	high -= maxf(0.0, high - cap) * 0.61 * smoothstep(0.0, 0.30, high - cap)
	return Vector3(x * ridge + 0.09 * y * z, high, z * ridge)


func _fence() -> void:
	var rails := Geometry.ink(0.31, 0.51, 1.0, 0.0, &"timber")
	var fence := [Vector3(-2.9, 0, 3.55), Vector3(-1.7, 0, 2.57), Vector3(-1.32, 0, 1.18),
		Vector3(-0.86, 0, -0.21), Vector3(-0.37, 0, -1.55)]
	for index in fence.size():
		var site: Vector3 = fence[index]
		var post := Geometry.box(self, Vector3(0.17, 0.83, 0.18), site + Vector3.UP * 0.42, rails)
		post.rotation.z = _random.randf_range(-0.085, 0.085)
		post.rotation.y = _random.randf_range(-0.19, 0.19)
		Geometry.collision(_terrain, Vector3(0.17, 0.86, 0.18), site + Vector3.UP * 0.42)
		if index == 0:
			continue
		var previous: Vector3 = fence[index - 1]
		for height: float in [0.33, 0.64]:
			Geometry.beam(self, previous + Vector3.UP * height, site + Vector3.UP * (height + 0.035), 0.10, 0.11, rails)
		var delta := site - previous
		Geometry.collision(_terrain, Vector3(delta.length(), 0.72, 0.14), (site + previous) * 0.5 + Vector3.UP * 0.36,
			-Vector2(delta.x, delta.z).angle())


func _horizon() -> void:
	for index in 3:
		var ridge := Geometry.Batch.new()
		var z := -39.0 - 17.0 * index
		var height := 8.6 + 7.7 * index
		var profile:=FastNoiseLite.new()
		profile.seed=375+index*78
		profile.frequency = 0.034
		profile.fractal_octaves = 3
		for column in 240:
			var x:float=-76.0+column*.66
			var left := _ridge_crest(x, z, height, profile)
			x+=.66
			var right := _ridge_crest(x, z, height, profile)
			for slope in 9:
				var t := slope / 9.0
				var u := (slope + 1) / 9.0
				ridge.quad(_ridge_point(left,t),_ridge_point(right,t),_ridge_point(right,u),_ridge_point(left,u),1.0)
		var wash:=ShaderMaterial.new()
		wash.shader=preload("res://world/ridge_wash.gdshader")
		LivingInk.bind_swatches(wash, {&"palette_swatch": &"distant_mountains", &"haze_colour": &"atmospheric_haze"})
		wash.set_shader_parameter("distance_wash",float(index))
		Geometry.node(self,ridge.build(),wash,Vector3.ZERO,false)
	var rock := Geometry.node(self, _rock_mesh(44), Geometry.ink(0.51, 0.08, 0.0, 0.0, &"distant_mountains"), Vector3(-7, 2.55, -28), false)
	rock.scale = Vector3(7.4, 6.0, 6.2)
	var castle := Node3D.new()
	castle.name = "DistantKeep"
	castle.position = Vector3(-7, 7.1, -29)
	add_child(castle)
	var gray := Geometry.ink(0.53, 0.08)
	Geometry.box(castle, Vector3(5.6, 1.65, 2.25), Vector3(0, 1.05, 0), gray, false)
	for tower in [Vector3(-2.65, 3.0, 1.12), Vector3(-0.48, 4.8, 1.45), Vector3(2.60, 3.65, 1.16)]:
		Geometry.box(castle, Vector3(tower.z, tower.y, tower.z), Vector3(tower.x, tower.y * 0.5, -0.17), gray, false)
		for offset: float in [-0.38, 0.0, 0.38]:
			Geometry.box(castle, Vector3(0.19, 0.41, 0.19), Vector3(tower.x + offset, tower.y + 0.15, 0.39), gray, false)
		Geometry.box(castle, Vector3(0.14, 0.70, 0.052), Vector3(tower.x, tower.y - 0.89, tower.z * 0.5 - 0.145),
			Geometry.ink(0.32, 0.07), false)


func _ridge_crest(x: float, z: float, height: float, profile: FastNoiseLite) -> Vector3:
	var crest := 0.59 + 0.55 * profile.get_noise_1d(x) + 0.16 * sin(x * 0.12 + z * 0.21)
	return Vector3(x, height * crest, z + 2.5 * sin(x * 0.09) + 1.6 * cos(x * 0.18))


func _ridge_point(crest: Vector3, t: float) -> Vector3:
	var ravine := sin(crest.x * 0.38 + t * 2.6) + 0.36 * cos(crest.x * 0.81 - t * 4.1)
	return Vector3(crest.x + ravine * t, lerpf(crest.y, -1.0, pow(t, 0.84)) + t * (1.0 - t) * 3.7 * ravine,
		crest.z + t * (12.0 + 2.9 * ravine))


func _practice_targets() -> void:
	var pebble := _movable("Pebble", "pebble", Vector3(1.12, 0.19, 2.31), 0.75)
	var stone := Geometry.node(pebble, _rock_mesh(84), Geometry.ink(0.43, 0.42, 0.0, 0.0, &"stone"), Vector3.ZERO)
	stone.scale = Vector3(0.27, 0.18, 0.22)
	Geometry.collision(pebble, Vector3(0.47, 0.32, 0.37), Vector3.ZERO)
	_timber = _movable("Beam", "beam", Vector3(3.99, 0.14, -1.31), 2.75)
	_timber.set_meta("thermal_material", {"capacity": 8.0, "ignition": 240.0, "working": 355.0})
	_timber_ink = Geometry.ink(0.37, 0.52, 1.0, 0.0, &"timber")
	var iron := Geometry.ink(0.22, 0.28)
	_timber.rotation.y = -0.36
	Geometry.box(_timber, Vector3(1.55, 0.24, 0.29), Vector3.ZERO, _timber_ink)
	for side: float in [-1.0, 1.0]:
		Geometry.box(_timber, Vector3(0.11, 0.252, 0.30), Vector3(side * 0.60, 0, 0), iron)
	Geometry.collision(_timber, Vector3(1.55, 0.24, 0.29), Vector3.ZERO)
	var wall := StaticBody3D.new()
	wall.name = "TrainingWall"
	wall.position = Vector3(5.79, 0, -4.01)
	wall.set_meta("entity_id", "training_wall")
	add_child(wall)
	var stones := Geometry.ink(0.54, 0.36, 0.0, 0.0, &"stone")
	for row in 5:
		for block in 4:
			var x := (block - 1.5) * 0.402 + (row % 2) * 0.084
			var block_mesh := Geometry.box(wall, Vector3(0.392, 0.283, 0.33),
				Vector3(x, 0.146 + row * 0.277, 0), stones)
			block_mesh.rotation.y = _random.randf_range(-0.04, 0.04)
	Geometry.collision(wall, Vector3(1.68, 1.39, 0.34), Vector3(0.04, 0.695, 0))


func _update_timber_ink() -> void:
	var moisture := clampf(float(_timber.get_meta("moisture", 0.0)), 0.0, 1.0)
	var burning := bool(_timber.get_meta("burning", false))
	if moisture != _timber_moisture:
		_timber_moisture = moisture
		_timber_ink.set_shader_parameter("moisture", moisture)
	if burning != _timber_burning:
		_timber_burning = burning
		_timber_ink.set_shader_parameter("burning", burning)


func _movable(label: String, id: String, position: Vector3, mass: float) -> RigidBody3D:
	var body := RigidBody3D.new()
	body.name = label
	body.mass = mass
	body.position = position
	body.set_meta("entity_id", id)
	body.add_to_group("movable")
	add_child(body)
	return body


func _ambient_life() -> void:
	_latent_motes.name = "LatentAether"
	_latent_motes.visible = false
	add_child(_latent_motes)
	var aether := LivingInk.activity_material(LivingInk.magic(&"free_aether"), 1)
	for index in 17:
		var site := Vector3(-3.78 + _random.randf() * 1.55, 0.19 + _random.randf() * 0.65, 0.85 + _random.randf() * 1.75)
		var mote := Geometry.box(_latent_motes, Vector3.ONE * _random.randf_range(0.012, 0.034), site, aether, false)
		mote.rotation = Vector3(0.7, index, 0.6)
	var wing := Geometry.Batch.new()
	wing.triangle(Vector3(0, 0, 0.078), Vector3(-0.18, 0.064, 0), Vector3(-0.38, 0.034, -0.14), 1.0)
	wing.triangle(Vector3(0, 0, 0.078), Vector3(-0.38, 0.034, -0.14), Vector3(-0.12, 0.016, -0.09), 1.0)
	var silhouette := wing.build()
	var ink := Geometry.ink(0.18, 0.05)
	for index in 3:
		var swallow := Node3D.new()
		add_child(swallow)
		Geometry.node(swallow, silhouette, ink, Vector3.ZERO, false)
		Geometry.node(swallow, silhouette, ink, Vector3.ZERO, false).scale.x = -1
		_swallows.append(swallow)


func _pose_swallows() -> void:
	for index in _swallows.size():
		var bird := _swallows[index]
		var angle := _time * 0.39 + index * 2.06
		bird.position = Vector3(-7 + cos(angle) * 6, 4.1 + sin(2.0 * angle + index) * 0.8, -8 + sin(angle) * 3)
		bird.rotation.y = atan2(-6.0 * sin(angle), 3.0 * cos(angle))
		var flap := sin(_time * 11.0 + index) * 0.55 * (0.5 + cos(angle) * 0.5)
		(bird.get_child(0) as Node3D).rotation.z = flap
		(bird.get_child(1) as Node3D).rotation.z = -flap
