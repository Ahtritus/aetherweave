extends CharacterBody3D
## A measured rival. Only intent lives here; the shared field resolves every spell.

signal defeated
signal damaged(amount: float)

enum Defense { NONE, WARD_WINDUP, DODGE_WINDUP, DODGING }

const Compiler = preload("res://core/magic/compiler.gd")
const Field = preload("res://runtime/field.gd")
const Traveller = preload("res://actors/traveller_rig.gd")
const Geometry = preload("res://world/ink_geometry.gd")
const LivingInk = preload("res://data/living_ink.gd")
const SkinnedWeaver = preload("res://actors/skinned_weaver.gd")
const CAST_RANGE := 11.5
const CAST_WINDUP := 0.72
const CAST_RECOVERY := 0.82
const DEFENSE_COOLDOWN := 4.2
const WARD_WINDUP := 0.18
const WARD_OFFSET := 1.85
const DODGE_WINDUP := 0.10
const DODGE_TIME := 0.28
const DODGE_SPEED := 8.8
const STRIDE_ACCELERATION := 6.8
const PLANT_BRAKING := 17.0
const FOOTWORK_SEED := 7143
@export var max_health := 64.0
@export var reduced_motion := false
var health := 64.0
var vitality_floor := 0.0
var target: CharacterBody3D
var field: Field
var active := false
var defense := Defense.NONE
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
var _ward_plan: Dictionary
var _defense_time := 0.0
var _defense_cooldown := 0.0
var _defense_direction := Vector3.ZERO
var _locked_aim := Vector3.ZERO
var _tell := MeshInstance3D.new()
var _defense_tell := MeshInstance3D.new()
var _ward_marker: Mesh
var _dodge_marker: Mesh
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
	_ward_plan = Compiler.compile("Nyr Vard Seth Locus")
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
	_build_defense_markers()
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
	_defense_cooldown = maxf(0.0, _defense_cooldown - delta)
	_interrupt_recovery = maxf(0.0, _interrupt_recovery - delta)
	if is_instance_valid(target) and float(target.get("health")) > 0.0:
		var offset := (target.global_position - global_position).slide(Vector3.UP)
		var distance := offset.length()
		direction = offset.normalized()
		facing = direction
		aim = direction
		if defense != Defense.NONE:
			travel = _step_defense(delta)
		elif _interrupt_recovery <= 0.0:
			if _windup > 0.0:
				facing = _locked_aim.slide(Vector3.UP).normalized()
				aim = _locked_aim
				_windup = maxf(0.0, _windup - delta)
				_cast_pose = 0.65
				if _windup <= 0.0:
					field.cast(_plan, self, {"origin": casting_origin(), "direction": _locked_aim})
					_shot += 1
					_cooldown = 2.7 if _shot % 3 == 0 else 2.05
					_interrupt_recovery = CAST_RECOVERY
			elif _defense_cooldown <= 0.0 and _read_incoming_bolt():
				travel = Vector3.ZERO
			elif _cooldown <= 0.22 and field.reserve_for(self) >= float(_plan.cost) \
					and distance < CAST_RANGE and _line_is_clear():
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
		_set_defense(Defense.NONE)
	_tell.visible = _windup > 0.0
	if _tell.visible:
		var heading := _locked_aim.slide(Vector3.UP).normalized()
		_tell.position=heading*5.8+Vector3.UP*0.028
		_tell.rotation.y=atan2(-heading.x,-heading.z)
	var acceleration := PLANT_BRAKING if travel.is_zero_approx() else STRIDE_ACCELERATION
	var dodging := defense == Defense.DODGING
	if dodging:
		_stride_velocity = travel
	else:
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
	_rig.animate_actor(delta, global_position - before, facing, _cast_pose, 0.85 if dodging else 0.0,
		reduced_motion, aim)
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
	_skinned.pose(delta, _stride_velocity.length(), true, false, false, defense == Defense.DODGING,
		_cast_pose > 0.66, false, health > 0.0, reduced_motion, can_interrupt())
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
	return field.ray(global_position + Vector3.UP * 1.2, target.global_position + Vector3.UP,
		self, Field.WORLD_MASK | Field.WARD_MASK).is_empty()


func _read_incoming_bolt() -> bool:
	var center := global_position + Vector3.UP * 0.91
	var threat := {}
	var arrival := 0.63
	for bolt in field.bolts:
		if bolt.caster != target: continue
		var toward: float = (center - bolt.pos).dot(bolt.direction)
		var seconds := toward / float(bolt.plan.speed)
		if seconds < 0.24 or seconds >= arrival or toward > float(bolt.remaining): continue
		var miss: Vector3 = bolt.pos + bolt.direction * toward - center
		if absf(miss.y) > 0.72 or miss.slide(Vector3.UP).length() > 0.48 + float(bolt.plan.get("sweep_half_width", 0.0)):
			continue
		if not field.ray(bolt.pos, center, self, Field.WORLD_MASK | Field.WARD_MASK).is_empty(): continue
		threat = bolt
		arrival = seconds
	if threat.is_empty(): return false
	var incoming: Vector3 = -threat.direction.slide(Vector3.UP).normalized()
	if incoming.is_zero_approx(): return false
	if arrival > 0.34 and field.reserve_for(self) >= float(_ward_plan.cost):
		_defense_direction = incoming
		_set_defense(Defense.WARD_WINDUP, WARD_WINDUP)
		return true
	var across := incoming.cross(Vector3.UP) * _step_side
	for side in [across, -across]:
		if test_move(global_transform, side * (DODGE_SPEED * DODGE_TIME)): continue
		_defense_direction = side
		_set_defense(Defense.DODGE_WINDUP, DODGE_WINDUP)
		return true
	return false


func _step_defense(delta: float) -> Vector3:
	_defense_time -= delta
	match defense:
		Defense.WARD_WINDUP:
			_cast_pose = 0.65
			if _defense_time <= 0.0:
				var site := global_position + _defense_direction * WARD_OFFSET - Vector3.UP * 0.10
				var hand := casting_origin()
				field.cast(_ward_plan, self, {"origin": hand, "direction": hand.direction_to(site)})
				_set_defense(Defense.NONE)
				_interrupt_recovery = 0.85
		Defense.DODGE_WINDUP:
			if _defense_time <= 0.0:
				_set_defense(Defense.DODGING, DODGE_TIME)
				return _defense_direction * DODGE_SPEED
		Defense.DODGING:
			if _defense_time > 0.0:
				return _defense_direction * DODGE_SPEED
			_stride_velocity = Vector3.ZERO
			_set_defense(Defense.NONE)
			_interrupt_recovery = 0.80
	return Vector3.ZERO


func _set_defense(next: Defense, seconds := 0.0) -> void:
	if next == defense: return
	defense = next
	_defense_time = seconds
	_defense_tell.visible = next in [Defense.WARD_WINDUP, Defense.DODGE_WINDUP]
	if _defense_tell.visible:
		var ward := next == Defense.WARD_WINDUP
		_defense_cooldown = DEFENSE_COOLDOWN
		_stride_velocity = Vector3.ZERO
		_defense_tell.mesh = _ward_marker if ward else _dodge_marker
		var site := global_position + _defense_direction * (WARD_OFFSET if ward else 0.65)
		_defense_tell.global_transform = Transform3D(Basis.looking_at(_defense_direction), site + Vector3.UP * 0.04)


func _build_defense_markers() -> void:
	var rail := BoxMesh.new()
	rail.size = Vector3(2.70, 0.026, 0.15)
	_ward_marker = rail
	var arrow := Geometry.Batch.new()
	arrow.triangle(Vector3(-0.24, 0, 0.15), Vector3(0, 0, -0.52), Vector3(0.24, 0, 0.15), 1.0)
	_dodge_marker = arrow.build()
	_defense_tell.material_override = LivingInk.activity_material(Color(0.85, 0.96, 1.0), 1.0)
	_defense_tell.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_defense_tell.top_level = true
	add_child(_defense_tell)
	_defense_tell.hide()


func tell() -> String:
	if defense == Defense.WARD_WINDUP: return "Raising a ward"
	if defense in [Defense.DODGE_WINDUP, Defense.DODGING]: return "Sidestepping"
	if _windup > 0.0: return "Preparing a cast"
	if _interrupt_recovery > 0.0: return "Recovering"
	if field.reserve_for(self) < float(_plan.cost): return "Gathering Aether"
	return ""

func casting_origin() -> Vector3:
	return _rig.casting_origin()

func casting_anchor() -> Vector3:
	return _rig.casting_anchor()

func play_cast() -> void:
	_cast_pose = 1.0

func take_damage(amount: float) -> bool:
	if amount <= 0.0 or health <= vitality_floor: return false
	var dealt := minf(health - vitality_floor, amount)
	health -= dealt
	if _skinned:
		_skinned.reaction = 0.29
	damaged.emit(dealt)
	if can_interrupt():
		_windup = 0.0
		_set_defense(Defense.NONE)
		_tell.hide()
		_interrupt_recovery = CAST_RECOVERY
	if health <= 0.0:
		active = false
		_windup = 0.0
		velocity = Vector3.ZERO
		_shape.set_deferred("disabled",true)
		collision_layer=0
		_tell.hide()
		_set_defense(Defense.NONE)
		_rig.rotation.z = -1.20
		_rig.position.y = 0.20
		if _skinned and _skinned.visible:
			_update_skinned(0.0)
		defeated.emit()
	return true

func apply_spell_impulse(velocity_delta: Vector3) -> void:
	if health > 0.0: _impulse += velocity_delta.slide(Vector3.UP)

func can_interrupt() -> bool:
	return health > 0.0 and (_windup > 0.0 or defense == Defense.WARD_WINDUP)

func destabilize(velocity_delta: Vector3) -> void:
	if health <= 0.0:
		return
	_interrupt_recovery = clampf(.35 + velocity_delta.length() * .11, .4, 1.15)
	_windup = 0.0
	_set_defense(Defense.NONE)
	_tell.hide()
	_cooldown = maxf(_cooldown, _interrupt_recovery)
	apply_spell_impulse(velocity_delta)

func interrupt(direction := Vector3.ZERO) -> bool:
	if not can_interrupt(): return false
	_windup=0.0
	_set_defense(Defense.NONE)
	_tell.hide()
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
	_defense_cooldown = 0.0
	_set_defense(Defense.NONE)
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
