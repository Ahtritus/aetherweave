extends CanvasLayer
## Print the scene's variable-width edge ink before the interface is drawn.
const LivingInk := preload("res://data/living_ink.gd")
var _material := ShaderMaterial.new()
var _point := Vector3.ZERO
var _radius := 0.0
var _strength := 0.0
var _remaining := 0.0
var _duration := 0.0
var _dodge_remaining := 0.0
var _dodge_direction := Vector3.ZERO
var _priority := 0
var _reduced := false

func _ready() -> void:
	layer=-1
	var print_pass:=ColorRect.new()
	print_pass.mouse_filter=Control.MOUSE_FILTER_IGNORE
	_material.shader=preload("res://rendering/contours.gdshader")
	LivingInk.bind_swatches(_material, {&"outline_colour": &"ink_outlines"})
	print_pass.material=_material
	add_child(print_pass)
	print_pass.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	set_process(false)

func pulse(point: Vector3, phase: String, magnitude: float, heavy := false) -> void:
	if _reduced: return
	var impact := phase == "impact"
	var priority := 2 if impact and (heavy or magnitude >= 2.0) else (1 if impact else 0)
	if _remaining > 0.0 and priority < _priority: return
	_priority = priority
	_point = point
	var scale := sqrt(clampf(magnitude, 0.25, 4.0))
	_radius = (0.77 if impact else 0.48) * scale
	_strength = minf(0.034, (0.028 if impact else 0.017) * scale)
	_duration = 0.39 if impact else 0.26
	_remaining = _duration
	set_process(true)

func clear_fold() -> void:
	_remaining = 0.0
	_priority = 0
	_material.set_shader_parameter(&"aether_fold", Vector4.ZERO)
	if _dodge_remaining <= 0.0:
		set_process(false)

func dodge(_point: Vector3, direction: Vector3) -> void:
	if _reduced: return
	_dodge_direction = direction
	_dodge_remaining = 0.34
	set_process(true)

func clear_dodge() -> void:
	_dodge_remaining = 0.0
	_material.set_shader_parameter(&"dodge_rush", Vector3.ZERO)
	if _remaining <= 0.0:
		set_process(false)

func set_reduced(value: bool) -> void:
	_reduced = value
	if _reduced:
		clear_fold()
		clear_dodge()

func _process(delta: float) -> void:
	_remaining = maxf(0.0, _remaining - delta)
	_dodge_remaining = maxf(0.0, _dodge_remaining - delta)
	var camera := get_viewport().get_camera_3d()
	if _dodge_remaining > 0.0 and camera:
		var side := -camera.global_basis.x.dot(_dodge_direction)
		var forward := -camera.global_basis.z.dot(_dodge_direction)
		_material.set_shader_parameter(&"dodge_rush", Vector3(side, -0.45 * forward, pow(_dodge_remaining / 0.34, 1.4)))
	else:
		clear_dodge()
	if is_zero_approx(_remaining) or not camera or camera.is_position_behind(_point):
		clear_fold()
		return
	var size := get_viewport().get_visible_rect().size
	var center := camera.unproject_position(_point) / size
	var edge := camera.unproject_position(_point + camera.global_basis.y * _radius) / size
	var radius := minf(0.33, center.distance_to(edge))
	var progress := _remaining / _duration
	var envelope := smoothstep(0.0, 0.56, progress) * (1.0 - smoothstep(0.86, 1.0, progress))
	_material.set_shader_parameter(&"aether_fold", Vector4(center.x, center.y, radius, _strength * envelope))

