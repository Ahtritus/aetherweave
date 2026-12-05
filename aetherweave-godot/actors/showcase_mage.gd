extends CharacterBody3D
## A measured rival. Only intent lives here; the shared field resolves every spell.

signal defeated
signal damaged(amount: float)

const Compiler = preload("res://core/magic/compiler.gd")
const Traveller = preload("res://actors/traveller_rig.gd")
const Geometry = preload("res://world/ink_geometry.gd")
const LivingInk = preload("res://data/living_ink.gd")
const SkinnedWeaver = preload("res://actors/skinned_weaver.gd")
const CAST_RANGE := 11.5
const CAST_WINDUP := 0.72
const STRIDE_ACCELERATION := 6.8
const PLANT_BRAKING := 17.0
const FOOTWORK_SEED := 7143
@export var max_health := 64.0
@export var reduced_motion := false
var health := 64.0
var target: CharacterBody3D
var field: Node3D
var active := false
var _rig := Traveller.new()
var _skinned: SkinnedWeaver
var _shape := CollisionShape3D.new()
var _home := Vector3.ZERO
var _cooldown := 1.6
var _windup := 0.0
var _cast_pose := 0.0
var _stride_velocity := Vector3.ZERO
var _footwork := RandomNumberGenerator.new()
var _step_left := 0.0
var _step_duration := 0.0
var _step_side := 0.0
var _step_pace := 1.0
var _preferred_range := 8.4
var _impulse := Vector3.ZERO
var _interrupt_recovery := 0.0
var _shot := 0
var _plan: Dictionary
var _locked_aim := Vector3.ZERO
var _tell := MeshInstance3D.new()
var _gravity: float = ProjectSettings.get_setting("physics/3d/default_gravity")

func _ready() -> void:
	collision_layer = 2
	collision_mask = 3
	floor_snap_length = 0.22
	var capsule := CapsuleShape3D.new()
	capsule.radius = 0.30
	capsule.height = 1.72
	_shape.shape = capsule
	_shape.position.y = 0.86
	add_child(_shape)
	_rig.name = "RivalTraveller"
	add_child(_rig)
	# Narrower, upright silhouette and deliberate staff stance distinguish the rival.
	_rig.scale = Vector3(0.96,1.055,0.96)
	_home = global_position
	health = max_health
	_plan = Compiler.compile("Nyr Draev Tov")
	add_to_group("combatant")
	var ward := TorusMesh.new()
	ward.inner_radius=0.40
	ward.outer_radius=0.43
	ward.rings=32
	ward.ring_segments=6
	Geometry.node(self,ward,LivingInk.activity_material(LivingInk.magic(&"water"),1),Vector3.UP*0.025,false)
	var line := BoxMesh.new()
	line.size=Vector3(0.055,0.015,11.0)
	_tell.mesh=line
	_tell.material_override=LivingInk.activity_material(LivingInk.magic(&"water"),1)
	_tell.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(_tell)
	reset_at(_home)

func activate() -> void:
	active = health > 0.0
	if active: add_to_group("combatant")
	visible=active
	collision_layer=2 if active else 0
	_shape.set_deferred("disabled",not active)
	_cooldown = 1.25

func _physics_process(delta: float) -> void:
	if health <= 0.0:
		if _skinned and _skinned.visible and (_skinned.current != &"Death" or _skinned.animator.is_playing()):
			_update_skinned(delta)
		return
	if not active:
		return
	var before := global_position
	var direction := Vector3.ZERO
	var travel := Vector3.ZERO
	var facing := Vector3.ZERO
	var aim := Vector3.ZERO
	_cast_pose = maxf(0.0,_cast_pose-delta*2.2)
	_cooldown = maxf(0.0,_cooldown-delta)
	_interrupt_recovery = maxf(0.0, _interrupt_recovery - delta)
	if is_instance_valid(target) and float(target.get("health")) > 0.0:
		var offset := (target.global_position - global_position).slide(Vector3.UP)
		var distance := offset.length()
		direction = offset.normalized()
		facing = direction
		aim = direction
		if _interrupt_recovery <= 0.0:
			if _windup > 0.0:
				facing = _locked_aim.slide(Vector3.UP).normalized()
				aim = _locked_aim
				_windup = maxf(0.0, _windup - delta)
				_cast_pose = 0.65
				if _windup <= 0.0:
					if is_instance_valid(field):
						field.call("cast", _plan, self, {"origin": casting_origin(), "direction": _locked_aim})
					_shot += 1
					_cooldown = 2.7 if _shot % 3 == 0 else 2.05
			elif _cooldown <= 0.22 and distance < CAST_RANGE and _line_is_clear():
				# Plant before locking the tell so the casting line stays put during the dodge window.
				if _cooldown <= 0.0 and _stride_velocity.length_squared() < 0.04 and _impulse.length_squared() < 0.09:
					_locked_aim = casting_origin().direction_to(target.global_position + Vector3.UP * 0.95)
					_windup = CAST_WINDUP
					_cast_pose = 0.65
					aim = _locked_aim
			else:
				travel = _duel_step(direction, distance, delta)
	else:
		_windup = 0.0
	_tell.visible = _windup > 0.0
	if _tell.visible:
		var heading := _locked_aim.slide(Vector3.UP).normalized()
		_tell.position=heading*5.8+Vector3.UP*0.028
		_tell.rotation.y=atan2(-heading.x,-heading.z)
	var acceleration := PLANT_BRAKING if travel.is_zero_approx() else STRIDE_ACCELERATION
	_stride_velocity = _stride_velocity.move_toward(travel, acceleration * delta)
	if not travel.is_zero_approx():
		# Lead with the hips on approach or a sidestep while keeping the staff toward the threat.
		var step_facing := _stride_velocity.normalized()
		var turn_weight := lerpf(0.15, 0.62, smoothstep(-0.45, 0.8, step_facing.dot(direction)))
		facing = direction.lerp(step_facing, turn_weight).normalized()
	_impulse = _impulse.move_toward(Vector3.ZERO,15.0*delta)
	velocity.x = _stride_velocity.x + _impulse.x
	velocity.z = _stride_velocity.z + _impulse.z
	if not is_on_floor(): velocity.y -= _gravity*delta
	move_and_slide()
	_rig.animate_actor(delta, global_position - before, facing, _cast_pose, 0.0, reduced_motion, aim)
	if _skinned and _skinned.visible:
		_update_skinned(delta)


func set_skinned_appearance(enabled: bool) -> void:
	if not _skinned and enabled:
		var candidate := SkinnedWeaver.new()
		add_child(candidate)
		if not candidate.setup(_rig._staff, &"rival"):
			candidate.queue_free()
			return
		_skinned = candidate
	if _skinned:
		_skinned.set_active(enabled)
		_rig.visible = not enabled
		if enabled:
			_update_skinned(0.0)


func _update_skinned(delta: float) -> void:
	_skinned.rotation.y = _rig.rotation.y
	_skinned.pose(delta, _stride_velocity.length(), true, false, false, false,
		_cast_pose > 0.66, false, health > 0.0, reduced_motion, _windup > 0.0)
	# The staff orientation and launch point follow the same tell used by the original rig.
	_skinned.sync_staff(_rig._staff.global_basis)


func _duel_step(direction: Vector3, distance: float, delta: float) -> Vector3:
	if direction.is_zero_approx():
		direction = -_rig.global_basis.z.slide(Vector3.UP).normalized()
	var tangent := direction.cross(Vector3.UP)
	_step_left -= delta
	if _step_left <= 0.0:
		_step_side = -_step_side
		_step_duration = _footwork.randf_range(0.78, 1.72)
		if distance > CAST_RANGE:
			_step_duration += 0.45
		_step_left = _step_duration
		_step_pace = _footwork.randf_range(0.78, 1.16)
		_preferred_range = _footwork.randf_range(7.3, 9.6)

	# Respond early to a charge, but keep side and pace committed for a step at a time.
	var predicted_distance := distance + target.velocity.dot(direction) * 0.32
	var radial_speed := clampf((predicted_distance - _preferred_range) * 0.82, -2.85, 3.4)
	var step_progress := 1.0 - _step_left / _step_duration
	var side_speed := (1.05 + 0.85 * sin(PI * step_progress)) * _step_pace
	var travel := direction * radial_speed + tangent * _step_side * side_speed

	# Ease away from the clearing's enclosure before collision forces the next step.
	var at := global_position
	travel.x -= signf(at.x) * smoothstep(15.0, 17.5, absf(at.x)) * 3.4
	travel.z -= signf(at.z + 0.5) * smoothstep(11.6, 14.0, absf(at.z + 0.5)) * 3.4
	var obstacle := KinematicCollision3D.new()
	if test_move(global_transform, travel * 0.38, obstacle) and absf(obstacle.get_normal().y) < 0.5:
		# Keep a path around cover even when the direct approach is blocked.
		var wall_tangent := obstacle.get_normal().cross(Vector3.UP)
		travel = wall_tangent * (2.2 if wall_tangent.dot(tangent * _step_side) >= 0.0 else -2.2)
	return travel.limit_length(3.6)

func _line_is_clear() -> bool:
	var query := PhysicsRayQueryParameters3D.create(global_position+Vector3.UP*1.2,
		target.global_position+Vector3.UP,1)
	return get_world_3d().direct_space_state.intersect_ray(query).is_empty()

func casting_origin() -> Vector3:
	return _rig.casting_origin()

func casting_anchor() -> Vector3:
	return _rig.casting_anchor()

func play_cast() -> void:
	_cast_pose = 1.0

func take_damage(amount: float) -> bool:
	if amount <= 0.0 or health <= 0.0: return false
	var dealt := minf(health,amount)
	health -= dealt
	if _skinned:
		_skinned.reaction = 0.29
	damaged.emit(dealt)
	if health <= 0.0:
		active = false
		_windup = 0.0
		velocity = Vector3.ZERO
		_shape.set_deferred("disabled",true)
		collision_layer=0
		_tell.hide()
		_rig.rotation.z = -1.20
		_rig.position.y = 0.20
		if _skinned and _skinned.visible:
			_update_skinned(0.0)
		defeated.emit()
	return true

func apply_spell_impulse(velocity_delta: Vector3) -> void:
	if health > 0.0: _impulse += velocity_delta.slide(Vector3.UP)

func can_interrupt() -> bool:
	return health > 0.0 and _windup > 0.0

func destabilize(velocity_delta: Vector3) -> void:
	if health <= 0.0:
		return
	_interrupt_recovery = clampf(.35 + velocity_delta.length() * .11, .4, 1.15)
	_windup = 0.0
	_cooldown = maxf(_cooldown, _interrupt_recovery)
	apply_spell_impulse(velocity_delta)

func interrupt(direction := Vector3.ZERO) -> bool:
	if not can_interrupt(): return false
	_windup=0.0
	_cooldown=1.7
	_impulse+=direction.slide(Vector3.UP).normalized()*4.0
	return true

func reset_at(spawn: Vector3) -> void:
	_home=spawn
	global_position=spawn
	health=max_health
	active=false
	remove_from_group("combatant")
	visible=false
	collision_layer=0
	velocity=Vector3.ZERO
	_stride_velocity = Vector3.ZERO
	_footwork.seed = FOOTWORK_SEED
	_step_left = 0.0
	_step_side = -1.0 if _footwork.randf() < 0.5 else 1.0
	_impulse=Vector3.ZERO
	_interrupt_recovery = 0.0
	_windup=0.0
	_locked_aim = Vector3.ZERO
	_cast_pose=0.0
	_shot=0
	_cooldown=1.6
	_rig.rotation=Vector3.ZERO
	_rig.position=Vector3.ZERO
	if _skinned:
		_skinned.reset_pose()
	_tell.hide()
	_shape.set_deferred("disabled",true)
