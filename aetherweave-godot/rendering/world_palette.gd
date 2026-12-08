extends Node
## One rendered look for Stillwater. Vector order is saturation, light, warmth, distortion.
signal look_changed(look: Vector4)
signal swatches_changed(overrides: Dictionary)

enum Preset { PURE_INK, LIVING_INK, FULL_COLOUR, ATMOSPHERIC_COLOUR }

const LivingInk := preload("res://data/living_ink.gd")
const PRESET_NAMES := ["Pure Ink", "Living Ink", "Full Colour", "Atmospheric Colour"]
const PRESET_SATURATION := [0.0, 0.60, 1.0, 0.82]
const PIGMENT_CHANNELS := [&"inert", &"architecture", &"terrain", &"vegetation", &"characters", &"latent", &"enchanted", &"active"]
const PIGMENT_PROFILES := [
	[0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0],
	[0.31, 0.57, 0.79, 0.93, 0.87, 0.70, 0.84, 1.0],
	[1.0, 1.0, 1.0, 1.0, 1.0, 0.86, 1.0, 1.0],
	[0.51, 0.71, 0.93, 1.0, 0.96, 0.76, 0.91, 1.0],
]
const NORMAL_REGION_CANDIDATE := 0.50
const CHANNELS := [&"saturation", &"lighting", &"temperature", &"distortion"]
const NEUTRAL := Vector4(1.0, 1.0, 0.0, 0.0)

var preset := Preset.LIVING_INK
var saturation: float = PRESET_SATURATION[Preset.LIVING_INK]
var look := Vector4(PRESET_SATURATION[Preset.LIVING_INK], 1.0, 0.0, 0.0)
var bright_art := false
var local_drain := Vector4.ZERO
var _channel_overrides := {}
var _regional_swatches := {}
var _scene_swatches := {}

var _region := NEUTRAL
var _weather := {}
var _daylight := {}
var _narrative := {}
var _exposure := {}
var _exposure_weight := 0.0
var _profile := NEUTRAL
var _from := NEUTRAL
var _target := NEUTRAL
var _duration := 0.0
var _elapsed := 0.0

func _ready() -> void:
	set_process(false)
	RenderingServer.global_shader_parameter_set(&"world_drain", local_drain)
	select_preset(Preset.FULL_COLOUR if bright_art else Preset.LIVING_INK)

func select_preset(index: int) -> void:
	if index < 0 or index >= PRESET_NAMES.size():
		return
	preset = index as Preset
	_channel_overrides.clear()
	set_region_swatches(_regional_swatches)
	set_world_saturation(PRESET_SATURATION[index])

func set_world_saturation(value: float) -> void:
	saturation = clampf(value, 0.0, 1.0)
	_apply()


func use_illustrated_world() -> void:
	select_preset(Preset.LIVING_INK)
	set_world_saturation(0.55)

func set_region(profile: Vector4, seconds := 0.0) -> void:
	_region = profile
	_resolve(seconds)

func set_region_swatches(overrides: Dictionary) -> void:
	_regional_swatches = overrides.duplicate()
	_emit_swatches()

func set_scene_swatches(overrides: Dictionary) -> void:
	_scene_swatches = overrides
	_emit_swatches()

func _emit_swatches() -> void:
	var swatches := LivingInk.FULL_COLOUR_OVERRIDES.duplicate() if preset == Preset.FULL_COLOUR else {}
	if bright_art and preset == Preset.FULL_COLOUR:
		swatches.merge(_scene_swatches, true)
	if preset == Preset.ATMOSPHERIC_COLOUR:
		for role: StringName in LivingInk.FULL_COLOUR_OVERRIDES:
			swatches[role] = LivingInk.material(role).lerp(LivingInk.FULL_COLOUR_OVERRIDES[role], 0.30)
	swatches.merge(_regional_swatches, true)
	swatches_changed.emit(swatches)

func channel_saturation(channel: StringName) -> float:
	var index := PIGMENT_CHANNELS.find(channel)
	return float(_channel_overrides.get(channel, PIGMENT_PROFILES[preset][index])) if index >= 0 else 0.0


func active_aether_saturation() -> float:
	return channel_saturation(&"active") * _profile.x

func set_channel_saturation(channel: StringName, value: float) -> void:
	if channel in PIGMENT_CHANNELS:
		_channel_overrides[channel] = clampf(value, 0.0, 1.0)
		_apply()

func set_local_drain(center: Vector3, radius: float, strength: float) -> void:
	local_drain = Vector4(center.x, center.z, maxf(radius, 0.0), clampf(strength, 0.0, 1.0))
	RenderingServer.global_shader_parameter_set(&"world_drain", local_drain)

func set_weather(overrides: Dictionary, seconds := 0.0) -> void:
	_weather = overrides.duplicate()
	_resolve(seconds)

func set_daylight(overrides: Dictionary, seconds := 0.0) -> void:
	_daylight = overrides.duplicate()
	_resolve(seconds)

func set_narrative(overrides: Dictionary, seconds := 0.0) -> void:
	_narrative = overrides.duplicate()
	_resolve(seconds)

func set_exposure(overrides: Dictionary, weight: float, seconds := 0.0) -> void:
	_exposure = overrides.duplicate()
	_exposure_weight = clampf(weight, 0.0, 1.0)
	_resolve(seconds)

func _resolve(seconds: float) -> void:
	var resolved := _region
	for index in CHANNELS.size():
		var channel: StringName = CHANNELS[index]
		var base := float(_narrative.get(channel, _weather.get(channel, _daylight.get(channel, resolved[index]))))
		resolved[index] = lerpf(base, float(_exposure.get(channel, base)), _exposure_weight)
	_target = resolved.clamp(Vector4(0.0, 0.0, -1.0, 0.0), Vector4(1.0, 2.0, 1.0, 1.0))
	_from = _profile
	_duration = maxf(0.0, seconds)
	_elapsed = 0.0
	if _duration == 0.0:
		_profile = _target
		_apply()
	set_process(_duration > 0.0)

func _process(delta: float) -> void:
	advance(delta)

func advance(delta: float) -> void:
	if _duration <= 0.0:
		return
	_elapsed += delta
	_profile = _from.lerp(_target, smoothstep(0.0, _duration, _elapsed))
	_apply()
	if _elapsed >= _duration:
		_duration = 0.0
		set_process(false)

func _apply() -> void:
	look = _profile
	look.x *= saturation
	var distortion := look.w * saturation
	RenderingServer.global_shader_parameter_set(&"world_palette", Vector2(look.x, distortion))
	RenderingServer.global_shader_parameter_set(&"bright_finish", bright_art and preset == Preset.FULL_COLOUR)
	RenderingServer.global_shader_parameter_set(&"material_chroma", Vector4(channel_saturation(&"inert"),
		channel_saturation(&"architecture"), channel_saturation(&"terrain"), channel_saturation(&"vegetation")))
	RenderingServer.global_shader_parameter_set(&"aether_chroma", Vector4(channel_saturation(&"characters"),
		channel_saturation(&"latent") * _profile.x, channel_saturation(&"enchanted") * _profile.x,
		active_aether_saturation()))
	look_changed.emit(look)

static func painted_value(tone: float, swatch: Color, texture: float) -> Color:
	var gray := swatch.get_luminance()
	var room := 4.0 * tone * (1.0 - tone)
	return Color(tone + (swatch.r - gray) * room, tone + (swatch.g - gray) * room,
		tone + (swatch.b - gray) * room, texture)
