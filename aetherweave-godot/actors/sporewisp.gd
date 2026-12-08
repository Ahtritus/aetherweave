extends CharacterBody3D
## Holds a sight line, then commits a straight bolt through the shared field.

signal defeated
signal damaged(amount: float)

enum State { DORMANT, SEEK, WINDUP, RECOVER, RETURN, DEFEATED }

const Compiler = preload("res://core/magic/compiler.gd")
const Field = preload("res://runtime/field.gd")
const Geometry = preload("res://world/ink_geometry.gd")
const LivingInk = preload("res://data/living_ink.gd")
const ORIGIN := Vector3(0, 0.91, 0)
const ALERT_RANGE := 15.0
const LEASH_RANGE := 18.0
const SHOT_RANGE := 10.5
const WINDUP_TIME := 0.88
const RECOVERY_TIME := 1.22
const SPEED := 2.6

var max_health := 36.0
var health := 36.0
var target: CharacterBody3D
var field: Field
var reduced_motion := false
var state := State.DORMANT
var _home := Vector3.ZERO
var _timer := 0.0
var _sense_timer := 0.0
var _line_clear := false
var _last_seen := Vector3.ZERO
var _search_direction := Vector3.ZERO
var _locked_direction := Vector3.FORWARD
var _facing := Vector3.BACK
var _impulse := Vector3.ZERO
var _hover_phase := 0.0
var _plan: Dictionary
var _shape := CollisionShape3D.new()
var _body := Node3D.new()
var _lane := MeshInstance3D.new()
var _pods: Array[Node3D] = []
var _core: MeshInstance3D
var _rest_core: Material
var _charged_core: Material


func _ready() -> void:
	collision_layer = 2
	collision_mask = 3
	floor_snap_length = 0.24
	var capsule := CapsuleShape3D.new()
	capsule.radius = 0.43
	capsule.height = 1.45
	_shape.shape = capsule
	_shape.position.y = 0.73
	add_child(_shape)
	_plan = Compiler.compile("Nyr Ghar Draev Tov")
	_build_visual()
	reset_at(global_position)


func _physics_process(delta: float) -> void:
	if state == State.DEFEATED: return
	_timer = maxf(0.0, _timer - delta)
	_sense_timer -= delta
	var offset := Vector3.ZERO
	var target_in_lane := is_instance_valid(target) and float(target.get("health")) > 0.0 \
		and target.global_position.distance_to(_home) <= LEASH_RANGE
	if target_in_lane:
		offset = (target.global_position - global_position).slide(Vector3.UP)
		if _sense_timer <= 0.0 and state in [State.DORMANT, State.SEEK]:
			_sense_timer = 0.12
			_line_clear = _can_see_target()
			if _line_clear:
				_last_seen = target.global_position
				_search_direction = Vector3.ZERO
		if state == State.DORMANT and _line_clear and offset.length() <= ALERT_RANGE:
			_change_state(State.SEEK)
	elif state in [State.SEEK, State.WINDUP, State.RECOVER]:
		field.cancel_caster_projectiles(self)
		_change_state(State.RETURN)
	var motion := Vector3.ZERO
	match state:
		State.SEEK:
			motion = _seek_step(offset)
		State.WINDUP:
			if _timer <= 0.0:
				field.cast(_plan, self, {"origin": casting_origin(), "direction": _locked_direction})
				_change_state(State.RECOVER, RECOVERY_TIME)
		State.RECOVER:
			if _timer <= 0.0: _change_state(State.SEEK)
		State.RETURN:
			var homeward := (_home - global_position).slide(Vector3.UP)
			if homeward.length() < 0.15:
				health = max_health
				_line_clear = false
				_change_state(State.DORMANT)
			else:
				_facing = homeward.normalized()
				motion = _steer(_facing)
	_impulse = _impulse.move_toward(Vector3.ZERO, delta * 12.0)
	velocity.x = motion.x + _impulse.x
	velocity.z = motion.z + _impulse.z
	velocity.y = 0.0 if is_on_floor() else velocity.y - 9.8 * delta
	move_and_slide()
	_pose(delta)


func _seek_step(offset: Vector3) -> Vector3:
	var distance := offset.length()
	if _line_clear and distance > 2.7 and distance <= SHOT_RANGE \
			and _can_see_target() and field.reserve_for(self) >= float(_plan.cost):
		_locked_direction = casting_origin().direction_to(target.global_position + Vector3.UP * 0.86)
		_facing = _locked_direction.slide(Vector3.UP).normalized()
		_change_state(State.WINDUP, WINDUP_TIME)
		return Vector3.ZERO
	if _line_clear:
		if distance > 0.001: _facing = offset.normalized()
		if distance <= 2.7: return _steer(-_facing)
		if distance <= SHOT_RANGE: return Vector3.ZERO
		return _steer(_facing)
	return _seek_around_cover()


func _seek_around_cover() -> Vector3:
	var last_offset := (_last_seen - global_position).slide(Vector3.UP)
	if _search_direction.is_zero_approx():
		if last_offset.length_squared() > 0.16:
			_facing = last_offset.normalized()
			return _steer(_facing)
		_search_direction = _facing.rotated(Vector3.UP, PI * 0.5)
	elif last_offset.length_squared() > 36.0:
		_change_state(State.RETURN)
		return Vector3.ZERO
	_facing = _search_direction
	return _steer(_search_direction)


func _can_see_target() -> bool:
	var point := target.global_position + Vector3.UP * 0.86
	return field.ray(casting_origin(), point, self, Field.WORLD_MASK | Field.WARD_MASK).is_empty()


func _steer(direction: Vector3) -> Vector3:
	for angle: float in [0.0, 0.9, -0.9, 1.55, -1.55]:
		var step := direction.rotated(Vector3.UP, angle) * SPEED
		if not test_move(global_transform, step * 0.28):
			return step
	return Vector3.ZERO


func casting_origin() -> Vector3:
	return global_position + ORIGIN


func casting_anchor() -> Vector3:
	return global_position + Vector3.UP * 0.58


func tell() -> String:
	match state:
		State.WINDUP: return "Pods closing · Dodge or interrupt"
		State.RECOVER: return "Exposed"
		State.RETURN: return "Returning to the grove"
		State.SEEK: return "Seeking a clear shot"
	return "Waiting"


func can_interrupt() -> bool:
	return state == State.WINDUP


func interrupt(direction: Vector3 = Vector3.ZERO) -> bool:
	if not can_interrupt(): return false
	apply_spell_impulse(direction.slide(Vector3.UP) * 4.0)
	_change_state(State.RECOVER, RECOVERY_TIME)
	return true


func apply_spell_impulse(velocity_delta: Vector3) -> void:
	if state != State.DEFEATED:
		_impulse += velocity_delta.slide(Vector3.UP)


func take_damage(amount: float) -> bool:
	if amount <= 0.0 or state == State.DEFEATED: return false
	var dealt := minf(health, amount)
	health -= dealt
	damaged.emit(dealt)
	if health <= 0.0:
		_change_state(State.DEFEATED)
		_shape.set_deferred("disabled", true)
		hide()
		defeated.emit()
	elif state == State.WINDUP:
		_change_state(State.RECOVER, RECOVERY_TIME)
	return true


func reset_at(spawn: Vector3) -> void:
	_home = spawn
	global_position = spawn
	health = max_health
	velocity = Vector3.ZERO
	_impulse = Vector3.ZERO
	_sense_timer = 0.0
	_hover_phase = 0.0
	_line_clear = false
	_search_direction = Vector3.ZERO
	_facing = Vector3.BACK
	_last_seen = spawn + _facing
	_shape.set_deferred("disabled", false)
	show()
	_change_state(State.DORMANT)
	_pose(0.0)


func _change_state(value: State, seconds := 0.0) -> void:
	state = value
	_timer = seconds
	_lane.visible = state == State.WINDUP
	if _lane.visible:
		var basis := Basis.looking_at(_facing)
		_lane.global_transform = Transform3D(basis, global_position + Vector3.UP * 0.047)
	_core.material_override = _charged_core if _lane.visible else _rest_core


func _pose(delta: float) -> void:
	_hover_phase += delta
	_body.position.y = ORIGIN.y + (0.0 if reduced_motion else sin(_hover_phase * 4.5) * 0.055)
	_body.rotation.y = atan2(-_facing.x, -_facing.z)
	var closure := 0.24 if state == State.WINDUP else 0.0
	if state == State.WINDUP and not reduced_motion:
		closure = lerpf(0.05, 0.28, 1.0 - _timer / WINDUP_TIME)
	for index in _pods.size():
		var angle := TAU * index / _pods.size()
		var radius := 0.51 - closure
		_pods[index].position = Vector3(cos(angle) * radius, sin(angle) * radius * 0.88, -closure * 0.58)


func _build_visual() -> void:
	add_child(_body)
	var shell := Geometry.ink(0.32, 0.11, 0.0, 0.0, &"moss", &"bark")
	var cuticle := Geometry.ink(0.78, 0.15, 0.0, 0.0, &"linen", &"moss")
	_rest_core = Geometry.ink(0.21, 0.20, 0.0, 0.0, &"bark")
	_charged_core = LivingInk.activity_material(Color(0.94, 0.98, 0.78), 1.0)
	var kernel := SphereMesh.new()
	kernel.radial_segments = 12
	kernel.rings = 6
	kernel.radius = 0.25
	kernel.height = 0.50
	_core = Geometry.node(_body, kernel, _rest_core, Vector3(0, 0, -0.12))
	var pod := CapsuleMesh.new()
	pod.radius = 0.13
	pod.height = 0.52
	pod.radial_segments = 8
	pod.rings = 3
	for index in 7:
		var angle := TAU * index / 7.0
		var petal := Geometry.node(_body, pod, cuticle if index % 2 == 0 else shell, Vector3.ZERO)
		petal.rotation = Vector3(0.48, 0, angle - PI * 0.5)
		_pods.append(petal)
	var lane := Geometry.Batch.new()
	for index in 8:
		var z := -0.43 - index * 1.3
		lane.quad(Vector3(-0.27, 0, z), Vector3(0, 0, z - 0.55),
			Vector3(0.27, 0, z), Vector3(0, 0, z - 0.14), 1.0)
	_lane.mesh = lane.build()
	_lane.material_override = _charged_core
	_lane.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_lane.top_level = true
	add_child(_lane)
