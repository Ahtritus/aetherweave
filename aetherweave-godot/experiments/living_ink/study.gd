extends "res://runtime/session.gd"
## Stillwater atmosphere and vegetation. The study scene keeps the original bank preset.

const RIDGE = preload("res://assets/generated/living_ink/stillwater_ridge.glb")
const RIDGE_WASH = preload("res://experiments/living_ink/scenic_ridge.gdshader")
const MIST = preload("res://experiments/living_ink/mist.gdshader")
const INK = preload("res://data/living_ink.gd")
const BANK = preload("res://experiments/living_ink/bank_vegetation.gd")
const WOODLAND = preload("res://world/woodland_detail.gd")
const REGION_COLOURS = preload("res://data/region_colours.gd")
const PROFILES := [
	{"density": 0.011, "mist": 0.15, "energy": 1.08, "fill": 1.0, "sun": Vector3(-41, -58, 0), "colour": Color("#b8c7cb"), "light": Color("#f5e8cc")},
	{"density": 0.018, "mist": 0.66, "energy": 0.92, "fill": 1.04, "sun": Vector3(-31, -68, 0), "colour": Color("#a4b4b7"), "light": Color("#f5e8cc")},
	{"density": 0.015, "mist": 0.40, "energy": 0.62, "fill": 0.77, "sun": Vector3(-18, -94, 0), "colour": Color("#a8b8d1"), "light": Color("#bdb7d0")},
]
const BRIGHT_PROFILES := [
	{"sun": Vector3(-41, -54, 0), "key": Color("#FFE7BB"), "fill": Color("#758CC7"), "fog": Color("#A7D5F3"),
		"energy": 0.93, "ambient": 0.30, "density": 0.009, "mist": 0.09, "blur": 1.15, "swatches": {}},
	{"sun": Vector3(-29, 62, 0), "key": Color("#FFD38D"), "fill": Color("#797DB5"), "fog": Color("#D5ACBA"),
		"energy": 0.93, "ambient": 0.24, "density": 0.014, "mist": 0.42, "blur": 1.40,
		"swatches": {&"sky": Color("#75ADE2"), &"clouds": Color("#FFDCC2"), &"atmospheric_haze": Color("#F4C9C2"),
			&"canopy_shadows": Color("#403E59"), &"canopy": Color("#805044"), &"leaves": Color("#BD6540"),
			&"sunlit_leaves": Color("#E98C46"), &"leaf_highlights": Color("#FFC46F"), &"grass": Color("#A6A752"),
			&"sunlit_grass": Color("#E1B85C"), &"distant_mountains": Color("#8A88AD"), &"river": Color("#517294")}},
	{"sun": Vector3(-23, -126, 0), "key": Color("#C4BEFF"), "fill": Color("#6486CF"), "fog": Color("#879DEF"),
		"energy": 0.93, "ambient": 0.27, "density": 0.013, "mist": 0.37, "blur": 1.30,
		"swatches": {&"sky": Color("#526CD2"), &"clouds": Color("#E4B8D9"), &"atmospheric_haze": Color("#A9B6F0"),
			&"canopy_shadows": Color("#234767"), &"leaves": Color("#367E88"), &"sunlit_leaves": Color("#62A5A6"),
			&"leaf_highlights": Color("#90CDCC"), &"grass": Color("#4C9B91"), &"sunlit_grass": Color("#83BDAD"),
			&"deep_water": Color("#1C3C71"), &"river": Color("#396BA3"), &"water_surface": Color("#7FAFCB"),
			&"distant_mountains": Color("#777AC5")}},
]

var atmosphere_enabled := true
var profile := 0
var mist_ink := ShaderMaterial.new()
var mist_layers: Array[MeshInstance3D] = []
var ridge_inks: Array[ShaderMaterial] = []
var pulse := 0.0
var drift_time := 0.0
var bank := BANK.new()
var bank_enabled := true
var woodland: RefCounted
var region_grade := REGION_COLOURS.Grade.STILLWATER


func _prepare_presentation() -> void:
	_build_scenery()
	_build_mist()
	bank.setup(clearing, environment_candidate)
	if environment_candidate and bright_art:
		woodland = WOODLAND.new()
		woodland.setup(clearing)
	palette.look_changed.connect(func(_look): _apply_atmosphere())
	palette.swatches_changed.connect(func(swatches):
		for material in ridge_inks:
			INK.apply_swatches(material, swatches)
		_apply_atmosphere())
	field.manifested.connect(observe_manifestation)
	if bright_art:
		palette.set_scene_swatches(BRIGHT_PROFILES[profile].swatches)
	_apply_atmosphere()
	print("LIVING_INK_STUDY_READY")


func _unhandled_key_input(event: InputEvent) -> void:
	if not event is InputEventKey or not event.pressed or event.echo or not bank.ink_material or book.opened:
		return
	match event.keycode:
		KEY_F2: set_atmosphere(0, true)
		KEY_F3: set_atmosphere(1, true)
		KEY_F4: set_atmosphere(2, true)
		KEY_F5: set_atmosphere(profile, not atmosphere_enabled)
		KEY_F7: set_bank_vegetation(not bank_enabled)
		KEY_B, KEY_F10:
			set_region_grade((region_grade + 1) % REGION_COLOURS.PROFILES.size(), 1.2)
			book.show_notice("Colour study · " + REGION_COLOURS.PROFILES[region_grade].name)
		_: return
	get_viewport().set_input_as_handled()


func _process(delta: float) -> void:
	super._process(delta)
	if atmosphere_enabled and not book.reduced:
		drift_time += delta
		mist_ink.set_shader_parameter("drift_time", drift_time)
	if bank.ink_material and not book.reduced:
		bank.ink_material.set_shader_parameter("elapsed", clearing._time)
		if woodland and bank_enabled:
			woodland.update_wind(clearing._time)
	if pulse > 0.0:
		pulse = maxf(0.0, pulse - delta * 0.45)
		mist_ink.set_shader_parameter("pulse", pulse)


func set_bank_vegetation(enabled: bool) -> void:
	bank_enabled = enabled
	if woodland:
		woodland.set_enabled(enabled)
	else:
		bank.set_enabled(enabled)
	print("LIVING_INK_BANK ", enabled, " ", JSON.stringify(clearing.vegetation_counts()))


func set_atmosphere(index: int, enabled: bool) -> void:
	profile = clampi(index, 0, PROFILES.size() - 1)
	atmosphere_enabled = enabled
	if bright_art:
		palette.set_scene_swatches(BRIGHT_PROFILES[profile].swatches)
	_apply_atmosphere()
	print("LIVING_INK_ATMOSPHERE ", profile, " ", atmosphere_enabled)


func set_region_grade(index: int, seconds := 0.0) -> void:
	if index < 0 or index >= REGION_COLOURS.PROFILES.size():
		return
	region_grade = index
	var grade: Dictionary = REGION_COLOURS.PROFILES[region_grade]
	palette.set_region(grade.look, seconds)
	palette.set_region_swatches(grade.get("swatches", {}))
	print("STILLWATER_REGION ", grade.slug)


func _apply_atmosphere() -> void:
	var look: Dictionary = PROFILES[profile]
	# Reset the base light before applying a profile so switching cannot compound.
	clearing.set_palette_lighting(clearing._palette_look, clearing._palette_chroma)
	var environment: Environment = clearing._environment
	var sunlight: DirectionalLight3D = clearing._sun
	var chroma: float = clearing._palette_chroma
	var region: Dictionary = REGION_COLOURS.PROFILES[region_grade]
	if region.has("key") or (bright_art and palette.preset == palette.Preset.FULL_COLOUR):
		var grade: Dictionary = BRIGHT_PROFILES[profile].merged(region, true)
		var lighting: float = palette.look.y
		sunlight.rotation_degrees = grade.sun
		sunlight.light_color = clearing._light_tint(0.92, grade.key, chroma * 1.28)
		sunlight.light_energy = grade.energy * lighting
		sunlight.directional_shadow_max_distance = 28.0
		sunlight.shadow_normal_bias = 0.78
		sunlight.shadow_blur = grade.blur
		environment.ambient_light_energy = grade.ambient * lighting
		environment.ambient_light_color = clearing._light_tint(0.76, grade.fill, chroma * 1.55)
		environment.fog_enabled = atmosphere_enabled
		environment.fog_density = grade.density
		environment.fog_light_color = clearing._light_tint(0.78, grade.fog, chroma * 1.25)
		_set_mist(grade.fog, grade.mist)
		return
	var fog_pigment: Color = look.colour
	environment.fog_enabled = atmosphere_enabled
	environment.fog_density = look.density
	environment.fog_light_color = clearing._light_tint(0.76, fog_pigment, chroma * 1.12)
	sunlight.light_energy *= look.energy
	sunlight.light_color = sunlight.light_color.lerp(clearing._light_tint(0.95, look.light, chroma * 1.3), 0.68)
	sunlight.rotation_degrees = look.sun
	environment.ambient_light_energy *= look.fill
	if environment_candidate:
		sunlight.directional_shadow_max_distance = 28.0
		sunlight.shadow_normal_bias = 0.78
		sunlight.shadow_blur = [1.0, 1.22, 1.12][profile]
		# A cooler fill shows through the same native shadow map.
		var shade := INK.material(&"cool_shadows", clearing._region_swatches)
		environment.ambient_light_color = environment.ambient_light_color.lerp(
			clearing._light_tint(0.79, shade, chroma * 2.18), 0.36)
	_set_mist(look.colour, look.mist)


func _set_mist(colour: Color, density: float) -> void:
	mist_ink.set_shader_parameter("mist_pigment", colour)
	mist_ink.set_shader_parameter("depth", density)
	for layer in mist_layers:
		layer.visible = atmosphere_enabled


func _build_scenery() -> void:
	# The existing foreground, woodland and keep still compose the approach.
	# The new ridge is beyond the original layers, with zero impact on traversal.
	for index in 2:
		var layer: Node3D = RIDGE.instantiate()
		layer.position = Vector3(-10.0 + 39.0 * index, -3.0 + index, -101.0 - 28.0 * index)
		layer.scale = Vector3(1.12, 1.33 + 0.14 * index, 1.0)
		layer.rotation.y = 0.09 - 0.20 * index
		var wash := ShaderMaterial.new()
		wash.shader = RIDGE_WASH
		INK.bind_swatches(wash, {&"palette_swatch": &"distant_mountains", &"haze_colour": &"atmospheric_haze"})
		wash.set_shader_parameter("distance_wash", 0.15 + 0.30 * index)
		ridge_inks.append(wash)
		for mesh: MeshInstance3D in layer.find_children("*", "MeshInstance3D", true, false):
			mesh.material_override = wash
			mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(layer)


func _build_mist() -> void:
	mist_ink.shader = MIST
	for spec in [
		[Vector3(-6.8, 0.32, -2.8), Vector2(16.0, 12.5)],
		[Vector3(-8.8, 0.81, -7.1), Vector2(24.0, 16.0)],
		[Vector3(2.5, 2.6, -31.0), Vector2(67.0, 20.0)],
	]:
		var plane := PlaneMesh.new()
		plane.size = spec[1]
		var layer := MeshInstance3D.new()
		layer.mesh = plane
		layer.material_override = mist_ink
		layer.position = spec[0]
		layer.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		mist_layers.append(layer)
		add_child(layer)


func observe_manifestation(cast_plan: Dictionary, phase: String, point: Vector3, _direction: Vector3) -> void:
	if not atmosphere_enabled or phase not in ["seal", "impact"]:
		return
	var essence := StringName(cast_plan.get("essence", ""))
	if essence == &"":
		return
	pulse = clampf(0.46 + 0.14 * float(cast_plan.get("magnitude", 1.0)), 0.0, 1.0)
	mist_ink.set_shader_parameter("pulse", pulse)
	mist_ink.set_shader_parameter("pulse_origin", point)
	mist_ink.set_shader_parameter("pulse_pigment", INK.magic(essence))
