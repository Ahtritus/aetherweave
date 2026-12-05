extends CharacterBody3D
## Telegraphs a fixed lunge direction, then commits using body collision.

signal defeated
signal damaged(amount: float)
signal state_changed(state: State)

enum State { DORMANT, PURSUE, WINDUP, LUNGE, RECOVER, RETURN, DEFEATED }

const WALK_SPEED := 3.4
const TRIGGER_RANGE := 3.0
const WINDUP_TIME := 0.70
const LUNGE_TIME := 0.28
const LUNGE_SPEED := 10.0
const RECOVERY_TIME := 0.90
const ATTACK_DAMAGE := 12.0
const SNAP_RANGE := 1.48
const SNAP_WINDUP := 0.49
const SNAP_TIME := 0.17
const SNAP_SPEED := 5.6
const SNAP_DAMAGE := 8.0
const WORLD_MASK := 1

@export var max_health := 42.0
@export var approach_range := 8.0
@export var leash_range := 19.0
@export var reduced_motion := false
@export var target: CharacterBody3D

var health := 42.0
var state := State.DORMANT
var _home := Vector3.ZERO
var _timer := 0.0
var _state_duration := 0.0
var _attack_direction := Vector3.FORWARD
var _impulse := Vector3.ZERO
var _hit := false
var snapping := false
var _gravity: float = ProjectSettings.get_setting("physics/3d/default_gravity")

@onready var _visual := $Creature
@onready var _shape: CollisionShape3D = $Body
@onready var _tell: MeshInstance3D = $Tell


func _ready() -> void:
	_home = global_position
	health = max_health
	_tell.hide()


func _physics_process(delta: float) -> void:
	if state == State.DEFEATED:
		return
	_timer = maxf(0.0, _timer - delta)
	var motion := Vector3.ZERO
	var facing := Vector3.ZERO
	var direction := Vector3.ZERO
	var distance := INF
	if is_instance_valid(target):
		direction = target.global_position - global_position
		direction.y = 0.0
		distance = direction.length()
		direction = direction.normalized()
		if (state == State.DORMANT and distance <= approach_range and _line_is_clear()):
			_change_state(State.PURSUE)
		elif state in [State.PURSUE, State.WINDUP, State.RECOVER] and _should_retreat():
			_change_state(State.RETURN)
	elif state != State.DORMANT:
		_change_state(State.RETURN)
	match state:
		State.PURSUE:
			facing = direction
			if distance <= TRIGGER_RANGE and _line_is_clear():
				_attack_direction = direction if distance > 0.001 else -_visual.global_basis.z
				snapping = distance <= SNAP_RANGE
				_change_state(State.WINDUP, SNAP_WINDUP if snapping else WINDUP_TIME)
			else:
				motion = direction * WALK_SPEED
				if not _line_is_clear():
					motion = _around_cover(direction)
		State.WINDUP:
			facing = _attack_direction
			var windup := SNAP_WINDUP if snapping else WINDUP_TIME
			_tell.scale.x = lerpf(1.0, 0.62, 1.0 - _timer / windup)
			if _timer <= 0.0:
				_change_state(State.LUNGE, SNAP_TIME if snapping else LUNGE_TIME)
		State.LUNGE:
			facing = _attack_direction
			motion = facing * (SNAP_SPEED if snapping else LUNGE_SPEED)
			if _timer <= 0.0:
				_change_state(State.RECOVER, RECOVERY_TIME)
				motion = Vector3.ZERO
		State.RECOVER:
			if _timer <= 0.0:
				_change_state(State.PURSUE)
		State.RETURN:
			direction = _home - global_position
			direction.y = 0.0
			if direction.length() < 0.20:
				health = max_health
				_change_state(State.DORMANT)
			else:
				facing = direction.normalized()
				motion = facing * WALK_SPEED
				if not _direction_is_clear(facing):
					motion = _around_cover(facing)
	var before := global_position
	_impulse = _impulse.move_toward(Vector3.ZERO, 17.0 * delta)
	velocity.x = motion.x + _impulse.x
	velocity.z = motion.z + _impulse.z
	if not is_on_floor():
		velocity.y -= _gravity * delta
	move_and_slide()
	if state == State.LUNGE:
		_check_lunge()
	var travel := global_position - before
	var running := state in [State.PURSUE, State.RETURN] and not motion.is_zero_approx()
	if running and travel.slide(Vector3.UP).dot(motion) > 0.001:
		facing = travel.slide(Vector3.UP).normalized()
	var progress := 1.0 - _timer / _state_duration if _state_duration > 0.0 else 0.0
	_visual.animate(delta, travel, facing, state == State.WINDUP, state == State.LUNGE,
		reduced_motion, state == State.RECOVER, snapping, progress, running)


func _check_lunge() -> void:
	for i in range(get_slide_collision_count()):
		var collision := get_slide_collision(i)
		if collision.get_normal().y > 0.55:
			continue
		if collision.get_collider() == target and not _hit and _line_is_clear():
			_hit = true
			target.call("take_damage", SNAP_DAMAGE if snapping else ATTACK_DAMAGE)
		_change_state(State.RECOVER, RECOVERY_TIME)
		return


func _should_retreat() -> bool:
	return target.global_position.distance_to(_home) > leash_range or float(target.get("health")) <= 0.0


func _line_is_clear() -> bool:
	if not is_instance_valid(target):
		return false
	return _world_ray(global_position + Vector3.UP * 0.69, target.global_position + Vector3.UP * 0.80).is_empty()


func _direction_is_clear(direction: Vector3) -> bool:
	var origin := global_position + Vector3.UP * 0.69
	return _world_ray(origin, origin + direction * 1.06).is_empty()


func _around_cover(direction: Vector3) -> Vector3:
	if direction.is_zero_approx():
		return Vector3.ZERO
	for angle in [0.72, -0.72, 1.30, -1.30, 1.80, -1.80]:
		var candidate := direction.rotated(Vector3.UP, angle)
		if _direction_is_clear(candidate):
			return candidate * WALK_SPEED
	return Vector3.ZERO


func _world_ray(from: Vector3, to: Vector3) -> Dictionary:
	return get_world_3d().direct_space_state.intersect_ray(PhysicsRayQueryParameters3D.create(from, to, WORLD_MASK))


func _change_state(value: State, time := 0.0) -> void:
	state = value
	_timer = time
	_state_duration = time
	_tell.visible = value == State.WINDUP
	if value == State.WINDUP:
		_tell.rotation.y = atan2(-_attack_direction.x, -_attack_direction.z)
		_tell.scale.x = 1.0
		_tell.scale.z = 0.62 if snapping else 1.0
	if value == State.LUNGE:
		_hit = false
	state_changed.emit(value)


func take_damage(amount: float) -> bool:
	if amount <= 0.0 or state == State.DEFEATED:
		return false
	var dealt := minf(health, amount)
	health -= dealt
	damaged.emit(dealt)
	if health <= 0.0:
		_change_state(State.DEFEATED)
		_shape.set_deferred("disabled", true)
		_visual.collapse(reduced_motion)
		defeated.emit()
	elif state in [State.DORMANT, State.RETURN]:
		_change_state(State.PURSUE)
	return true


func apply_spell_impulse(velocity_delta: Vector3) -> void:
	if state != State.DEFEATED:
		_impulse += velocity_delta.slide(Vector3.UP)

func destabilize(velocity_delta: Vector3) -> void:
	if health <= 0.0:
		return
	apply_spell_impulse(velocity_delta)
	_change_state(State.RECOVER, clampf(.38 + velocity_delta.length() * .12, .38, 1.25))


func can_interrupt() -> bool:
	return state == State.WINDUP


func interrupt(direction: Vector3 = Vector3.ZERO) -> bool:
	if not can_interrupt():
		return false
	var horizontal := direction.slide(Vector3.UP)
	if not horizontal.is_zero_approx():
		_impulse += horizontal.normalized() * 5.5
	_change_state(State.RECOVER, 1.05)
	return true


func reset_at(spawn: Vector3) -> void:
	_home = spawn
	global_position = spawn
	health = max_health
	velocity = Vector3.ZERO
	_impulse = Vector3.ZERO
	snapping = false
	_visual.reset_pose()
	_shape.set_deferred("disabled", false)
	_change_state(State.DORMANT)
