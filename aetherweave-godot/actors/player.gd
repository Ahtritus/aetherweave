extends CharacterBody3D
## The body owns movement and input; the camera and rig have independent facing.

signal cast_requested
signal interact_requested
signal damaged(amount: float)
signal defeated
signal dodge_started(point: Vector3, direction: Vector3)

const WALK_SPEED := 3.75
const SPRINT_SPEED := 5.65
const DODGE_SPEED := 18.0
const DODGE_DURATION := 0.24
const DODGE_COOLDOWN := 0.82
const DODGE_PROTECTION := 0.38
const CAMERA_DISTANCE := 4.02
const CAMERA_HIDE_DISTANCE := 0.65
const CAMERA_SHOW_DISTANCE := 0.85
const DEFAULT_PITCH := 0.20
const CAMERA_FOV := 57.0
const WORLD_MASK := 1
const PLAYER_VISUAL_LAYER := 20

@export var max_health := 100.0
@export_range(0.0004, 0.006, 0.00005) var mouse_sensitivity := 0.00155
@export var reduced_motion := false
@export_range(0.6, 1.0) var stature := 1.0
@export var carries_staff := true
@export var appearance_model: PackedScene
var carrying_companion := false

var health := 100.0
var vitality_floor := 0.0
var _heading := 0.0
var _pitch := DEFAULT_PITCH
var _camera_clearance := CAMERA_DISTANCE
var _camera_probe := SphereShape3D.new()
var _ui_open := false
var _dodge_remaining := 0.0
var _dodge_cooldown := 0.0
var _invulnerable := 0.0
var _dodge_direction := Vector3.FORWARD
var _cast_pose := 0.0
var _rearm_movement := false
var _gravity: float = ProjectSettings.get_setting("physics/3d/default_gravity")
var _jump_age := 0.0
var _landing := 0.0
const JUMP_LOAD_TIME := .066
var _jump_load := 0.0

@onready var _camera: Camera3D = $FollowCamera
var _rig := preload("res://actors/traveller_rig.gd").new()
var _skinned: Node3D
var sustained_pose := false
var _web_pointer


func _ready() -> void:
	_rig.name="Traveller"
	add_child(_rig)
	_place_player_visuals(_rig)
	_rig.scale = Vector3.ONE * stature
	_rig._staff.visible = carries_staff
	if stature != 1.0:
		var body: CollisionShape3D = $Body
		var capsule := body.shape.duplicate() as CapsuleShape3D
		capsule.height *= stature
		capsule.radius *= stature
		body.position.y *= stature
		body.shape = capsule
	if OS.has_feature("web"):
		# Browser pointer lock needs a trusted DOM gesture, before the next game tick.
		JavaScriptBridge.eval("""
			const surface = document.querySelector('canvas');
			window.weaverPointer = {enabled:true, locked:false, captureClick:false};
			surface.addEventListener('mousedown', e => {
				if (e.button !== 0) return;
				window.weaverPointer.captureClick = !document.pointerLockElement;
				if (window.weaverPointer.enabled && window.weaverPointer.captureClick)
					surface.requestPointerLock()?.catch(() => {});
			}, true);
			document.addEventListener('pointerlockchange', () => {
				window.weaverPointer.locked = document.pointerLockElement === surface;
			});
		""", true)
		_web_pointer = JavaScriptBridge.get_interface("weaverPointer")
	health = max_health
	_camera_probe.radius = 0.22
	_update_camera(0.0)
	if appearance_model:
		set_skinned_appearance(true)


func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT and is_inside_tree():
		release_look()


func _input(event: InputEvent) -> void:
	if _ui_open:
		return
	if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and event.pressed:
		if health <= 0.0: return
		if _web_pointer and _web_pointer.captureClick:
			get_viewport().set_input_as_handled()
			return
		if has_aim_capture(): cast_requested.emit()
		else: capture_look()
		get_viewport().set_input_as_handled()


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("ui_cancel") and has_aim_capture():
		release_look()
		get_viewport().set_input_as_handled()
		return
	if _ui_open or health <= 0.0:
		return
	if event is InputEventMouseMotion and has_aim_capture():
		_heading = wrapf(_heading - event.screen_relative.x * mouse_sensitivity, -PI, PI)
		_pitch = clampf(_pitch + event.screen_relative.y * mouse_sensitivity, -0.15, 1.25)
		return
	if not has_aim_capture():
		return
	if event.is_action_pressed("cast"):
		cast_requested.emit()
	elif event.is_action_pressed("interact"):
		interact_requested.emit()
	elif event.is_action_pressed("dodge"):
		_start_dodge()
	elif event.is_action_pressed("jump"):
		try_jump()
	elif event.is_action_pressed("recenter"):
		recenter()
	else:
		return
	get_viewport().set_input_as_handled()


func _physics_process(delta: float) -> void:
	var was_grounded := is_on_floor()
	var spring_load := 0.0
	if _jump_load > 0.0:
		if was_grounded and health > 0.0 and not _ui_open:
			_jump_load = maxf(0.0, _jump_load - delta)
			spring_load = sin((1.0 - _jump_load / JUMP_LOAD_TIME) * PI) * .78
			if _jump_load == 0.0:
				velocity.y = 5.35
		else:
			_jump_load = 0.0
	_invulnerable = maxf(0.0, _invulnerable - delta)
	_dodge_cooldown = maxf(0.0, _dodge_cooldown - delta)
	var movement := _movement_vector()
	var dodge_weight := 0.0
	var before := global_position
	if _dodge_remaining > 0.0:
		dodge_weight = minf(1.0, _dodge_remaining / 0.08)
		var speed := DODGE_SPEED * minf(1.0, _dodge_remaining / delta)
		velocity.x = _dodge_direction.x * speed
		velocity.z = _dodge_direction.z * speed
		_dodge_remaining = maxf(0.0, _dodge_remaining - delta)
	else:
		var speed := SPRINT_SPEED if Input.is_action_pressed("sprint") else WALK_SPEED
		if carrying_companion:
			speed = 2.8
		var response := (18.0 if movement.length_squared() > 0.0 else 25.0) if was_grounded else 3.7
		velocity.x = lerpf(velocity.x, movement.x * speed, 1.0 - exp(-delta * response))
		velocity.z = lerpf(velocity.z, movement.z * speed, 1.0 - exp(-delta * response))
		if absf(velocity.x) < 0.025:
			velocity.x = 0.0
		if absf(velocity.z) < 0.025:
			velocity.z = 0.0
	if not is_on_floor():
		velocity.y -= _gravity * delta
	var vertical_speed := velocity.y
	move_and_slide()
	if not was_grounded and is_on_floor() and vertical_speed < -1.0:
		_landing = clampf(-vertical_speed / 6.0, .30, 1.0)
	else:
		_landing = move_toward(_landing, 0.0, delta * 3.7)
	_jump_age = _jump_age + delta if not is_on_floor() else 0.0
	if dodge_weight > 0.0 and _dodge_remaining <= 0.0:
		velocity.x = 0.0
		velocity.z = 0.0
	_cast_pose = maxf(0.0, _cast_pose - delta * 3.9)
	var facing := movement
	if dodge_weight > 0.0:
		facing = _dodge_direction
	if _cast_pose > 0.0:
		facing = Vector3.FORWARD.rotated(Vector3.UP, _heading)
	var takeoff := 1.0 - smoothstep(.025, .19, _jump_age)
	var airborne := Vector3(takeoff, clampf(vertical_speed / 5.35, -1.0, 1.0), 1.0) if not is_on_floor() else Vector3.ZERO
	_rig.animate_actor(delta, global_position - before, facing, _cast_pose, dodge_weight, reduced_motion,
		-_camera.global_basis.z, airborne, maxf(_landing, spring_load))
	if has_skinned_appearance():
		_skinned.rotation.y = _rig.rotation.y
		_skinned.pose(delta, velocity.slide(Vector3.UP).length(), is_on_floor(), _jump_load > 0.0,
			_landing > 0.05, dodge_weight > 0.0, _cast_pose > 0.0, sustained_pose, health > 0.0, reduced_motion)
		_skinned.sync_staff(_rig._staff.global_basis)
		_skinned.rotation.x = -0.10 if carrying_companion else 0.0
		if carrying_companion:
			_skinned.support_piggyback_rider()
	_update_camera(delta)


func _movement_vector() -> Vector3:
	if _ui_open or not has_aim_capture() or health <= 0.0:
		return Vector3.ZERO
	var input_dir := Input.get_vector("move_left", "move_right", "move_forward", "move_back")
	if _rearm_movement:
		if not input_dir.is_zero_approx():
			return Vector3.ZERO
		_rearm_movement = false
	return Vector3(input_dir.x, 0.0, input_dir.y).rotated(Vector3.UP, _heading)


func _start_dodge() -> void:
	if carrying_companion or _dodge_cooldown > 0.0 or not is_on_floor():
		return
	var direction := _movement_vector()
	_dodge_direction = direction.normalized() if not direction.is_zero_approx() else Vector3.FORWARD.rotated(Vector3.UP, _heading)
	_dodge_remaining = DODGE_DURATION
	_jump_load = 0.0
	_dodge_cooldown = DODGE_COOLDOWN
	_invulnerable = maxf(_invulnerable, DODGE_PROTECTION)
	if not reduced_motion:
		dodge_started.emit(global_position, _dodge_direction)

func try_jump() -> bool:
	if carrying_companion or health <= 0.0 or _ui_open or not is_on_floor() or _dodge_remaining > 0.0 or _jump_load > 0.0 or velocity.y > 0.1:
		return false
	_jump_load = JUMP_LOAD_TIME
	return true


func _update_camera(delta: float) -> void:
	var pivot := global_position + Vector3.UP * (1.25 * stature)
	var forward := Vector3.FORWARD.rotated(Vector3.UP, _heading)
	var right := Vector3.RIGHT.rotated(Vector3.UP, _heading)
	var boom_pitch := maxf(0.06, _pitch)
	var arm := -forward * cos(boom_pitch) + Vector3.UP * sin(boom_pitch)
	var safe_distance := _clear_camera_distance(pivot, arm)
	if safe_distance < 2.5:
		for raised_pitch in [maxf(boom_pitch, 0.8), maxf(boom_pitch, 1.1), 1.38]:
			var raised_arm := -forward * cos(raised_pitch) + Vector3.UP * sin(raised_pitch)
			var raised_distance := _clear_camera_distance(pivot, raised_arm)
			if raised_distance * cos(raised_pitch) > safe_distance * arm.slide(Vector3.UP).length():
				arm = raised_arm
				safe_distance = raised_distance
		if safe_distance < 2.5:
			var best_score := safe_distance
			for angle in [0.48, -0.48, 0.87, -0.87]:
				var side_arm := (-forward * cos(boom_pitch)).rotated(Vector3.UP, angle) + Vector3.UP * sin(boom_pitch)
				var distance := _clear_camera_distance(pivot, side_arm)
				var score := distance - absf(angle) * 0.61
				if score > best_score:
					best_score = score
					safe_distance = distance
					arm = side_arm
	if safe_distance < _camera_clearance or reduced_motion or delta == 0.0:
		_camera_clearance = safe_distance
	else:
		_camera_clearance = lerpf(_camera_clearance, safe_distance, 1.0 - exp(-12.0 * delta))
	_camera.global_position = pivot + arm * _camera_clearance
	var player_visible := _camera.get_cull_mask_value(PLAYER_VISUAL_LAYER)
	var visibility_distance := CAMERA_HIDE_DISTANCE if player_visible else CAMERA_SHOW_DISTANCE
	var show_player := _camera_clearance >= visibility_distance
	if show_player != player_visible:
		_camera.set_cull_mask_value(PLAYER_VISUAL_LAYER, show_player)
	var look_down := smoothstep(0.52, 1.12, _pitch)
	var lead := maxf(0.01, minf(2.6, _camera_clearance * 0.39) * (1.0 - 0.79 * look_down))
	var shoulder := minf(0.91, _camera_clearance * 0.166)
	var focus := pivot + forward * lead + right * shoulder
	focus.y += minf(0.37, _camera_clearance * 0.079)
	if _pitch < boom_pitch:
		var offset := focus - _camera.global_position
		var horizontal := Vector2(offset.x, offset.z).length()
		var elevation := atan2(offset.y, horizontal) + boom_pitch - _pitch
		focus.y = _camera.global_position.y + horizontal * tan(elevation)
	_camera.look_at(focus, Vector3.UP)
	var wanted_fov := CAMERA_FOV + (1.0 - smoothstep(1.0, 2.7, _camera_clearance)) * 14.0
	_camera.fov = wanted_fov if reduced_motion or delta == 0.0 else lerpf(_camera.fov, wanted_fov, 1.0 - exp(-15.0 * delta))


func _clear_camera_distance(pivot: Vector3, arm: Vector3) -> float:
	var query := PhysicsShapeQueryParameters3D.new()
	query.shape = _camera_probe
	query.transform.origin = pivot
	query.motion = arm * CAMERA_DISTANCE
	query.collision_mask = WORLD_MASK
	var fractions := get_world_3d().direct_space_state.cast_motion(query)
	# A minimum boom length can place the camera past a nearby obstruction.
	return maxf(0.0, CAMERA_DISTANCE * fractions[0] - 0.02)


func aim_ray() -> Dictionary:
	var center := get_viewport().get_visible_rect().size * 0.5
	return {"origin": _camera.project_ray_origin(center), "direction": _camera.project_ray_normal(center)}


func casting_origin() -> Vector3:
	if has_skinned_appearance():
		return _skinned.crown.global_position
	return _rig.casting_origin()

func casting_anchor() -> Vector3:
	if has_skinned_appearance():
		return _skinned.staff.global_position
	return _rig.casting_anchor()


func has_skinned_appearance() -> bool:
	return _skinned != null and _skinned.visible


func toggle_skinned_appearance() -> bool:
	return set_skinned_appearance(not has_skinned_appearance())


func set_skinned_appearance(enabled: bool) -> bool:
	if _skinned == null and enabled:
		var candidate := preload("res://actors/skinned_weaver.gd").new()
		add_child(candidate)
		if not candidate.setup(_rig._staff, &"weaver", appearance_model):
			candidate.queue_free()
			return false
		_skinned = candidate
		_place_player_visuals(_skinned)
	if _skinned:
		_skinned.set_active(enabled)
		_rig.visible = not enabled
	return has_skinned_appearance()


func _place_player_visuals(rig: Node3D) -> void:
	# Only the follow camera culls this layer. Rigs and casting sockets remain active.
	for visual: GeometryInstance3D in rig.find_children("*", "GeometryInstance3D", true, false):
		visual.layers = 1 << (PLAYER_VISUAL_LAYER - 1)


func play_cast() -> void:
	_cast_pose = 1.0


func has_aim_capture() -> bool:
	if _web_pointer: return _web_pointer.locked
	return Input.mouse_mode == Input.MOUSE_MODE_CAPTURED


func capture_look() -> void:
	if not _ui_open and health > 0.0:
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED


func release_look() -> void:
	if _web_pointer and _web_pointer.locked:
		JavaScriptBridge.eval("document.exitPointerLock()", true)
	Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
	_dodge_remaining = 0.0
	velocity.x = 0.0
	velocity.z = 0.0
	_rearm_movement = true


func set_ui_open(value: bool) -> void:
	_ui_open = value
	if _web_pointer: _web_pointer.enabled = not value and health > 0.0
	if value:
		release_look()


func recenter() -> void:
	_heading = 0.0
	_pitch = DEFAULT_PITCH


func take_damage(amount: float) -> bool:
	if amount <= 0.0 or health <= vitality_floor or _invulnerable > 0.0:
		return false
	var dealt := minf(health - vitality_floor, amount)
	health -= dealt
	if has_skinned_appearance():
		_skinned.reaction = 0.24
	damaged.emit(dealt)
	if health <= 0.0:
		release_look()
		defeated.emit()
	return true


func heal(amount: float) -> bool:
	if amount <= 0.0 or health <= 0.0 or health >= max_health:
		return false
	health = minf(max_health, health + amount)
	return true


func apply_spell_impulse(velocity_delta: Vector3) -> void:
	if health > 0.0 and _dodge_remaining <= 0.0:
		velocity += velocity_delta.slide(Vector3.UP)


func reset_at(spawn: Vector3) -> void:
	global_position = spawn
	velocity = Vector3.ZERO
	health = max_health
	_dodge_remaining = 0.0
	_dodge_cooldown = 0.0
	_invulnerable = 0.0
	_cast_pose = 0.0
	_jump_age = 0.0
	_landing = 0.0
	_jump_load = 0.0
	sustained_pose = false
	if _skinned:
		_skinned.reset_pose()
	_rig.reset_motion()
	recenter()
