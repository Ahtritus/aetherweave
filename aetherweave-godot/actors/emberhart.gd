extends CharacterBody3D
## Trial encounter. Movement and attacks run on the physics tick.

const Field = preload("res://runtime/field.gd")
const Rig = preload("res://actors/emberhart_rig.gd")
const Ink = preload("res://data/living_ink.gd")
const CHARGE_LENGTH := 9.0
const WAVE_LENGTH := 14.0
const WAVE_HALF_WIDTH := 1.65
const PATCH_RADIUS := 1.12
const PATCH_LIFE := 5.0
const COMBAT_REACH := 13.5

enum State { DORMANT, APPROACH, TELL, CHARGE, WAVE, RECOVERY, DEFEATED }
enum Attack { CHARGE, WAVE, IGNITE }

signal defeated
signal damaged(amount: float)

var target: CharacterBody3D
var field: Field
var max_health := 112.0
var health := 112.0
var reduced_motion := false
var state := State.DORMANT
var attack := Attack.CHARGE
var phase := 1
var patches: Array[Dictionary] = []

var _home := Vector3.ZERO
var _timer := 0.0
var _attacks := 0
var _direction := Vector3.BACK
var _wave_origin := Vector3.ZERO
var _wave_distance := 0.0
var _wave_resolved := false
var _patch_centres: Array[Vector3] = []
var _rig := Rig.new()
var _lane := Node3D.new()
var _wave := Node3D.new()
var _lights: Array[MeshInstance3D] = []
var _collider := CollisionShape3D.new()
var _gravity: float = ProjectSettings.get_setting("physics/3d/default_gravity")


func _ready() -> void:
	collision_mask = Field.QUERY_MASK
	floor_snap_length = 0.18
	var body := CapsuleShape3D.new()
	body.radius = 0.68
	body.height = 2.5
	_collider.position.y = 1.25
	_collider.shape = body
	add_child(_collider)
	set_meta(&"effect_height", 1.35)
	add_child(_rig)
	_build_tells()
	field.manifested.connect(_on_manifestation)
	reset_at(global_position, false)


func reset_at(spawn: Vector3, active: bool) -> void:
	_home = spawn
	global_position = spawn
	rotation.y = PI
	velocity = Vector3.ZERO
	health = max_health
	phase = 1
	_attacks = 0
	_rig.rotation.z = 0.0
	_timer = 0.0
	clear_attacks()
	visible = active
	state = State.APPROACH if active else State.DORMANT
	collision_layer = 2 if active else 0
	_collider.set_deferred(&"disabled", not active)
	if active: add_to_group("combatant")
	else: remove_from_group("combatant")


func clear_attacks() -> void:
	_hide_telegraph()
	_wave.hide()
	for patch in patches: patch.visual.queue_free()
	patches.clear()


func take_damage(amount: float) -> bool:
	if amount <= 0.0 or state in [State.DORMANT, State.DEFEATED]: return false
	var dealt := minf(health, amount)
	health -= dealt
	damaged.emit(dealt)
	if health <= 0.0:
		state = State.DEFEATED
		collision_layer = 0
		_collider.set_deferred(&"disabled", true)
		clear_attacks()
		_rig.rotation.z = -0.5
		defeated.emit()
	else:
		var next_phase := 3 if health <= max_health * 0.32 else (2 if health <= max_health * 0.66 else 1)
		if next_phase != phase:
			phase = next_phase
			_attacks = 0
			_recover(1.1)
	return true


func can_interrupt() -> bool:
	return state == State.TELL and attack == Attack.CHARGE


func interrupt(_direction: Vector3) -> bool:
	if not can_interrupt(): return false
	_recover(1.85)
	return true


func tell() -> String:
	match state:
		State.TELL:
			match attack:
				Attack.CHARGE: return "Lowering antlers · Dodge sideways or Push"
				Attack.WAVE: return "Directional wave · Leave the lane or take cover"
				Attack.IGNITE: return "Marked ground · Move or quench with Water"
		State.CHARGE: return "Charging"
		State.WAVE: return "Wave released"
		State.RECOVERY: return "Exposed"
		State.DEFEATED: return "Repelled"
	return "Approaching"


func _physics_process(delta: float) -> void:
	if state in [State.DORMANT, State.DEFEATED] or not is_instance_valid(target) or target.health <= 0.0: return
	_timer -= delta
	_tick_patches(delta)
	var move := Vector3.ZERO
	var bow := 0.0
	match state:
		State.APPROACH:
			var offset := (target.global_position - global_position).slide(Vector3.UP)
			if offset.length_squared() > 0.001:
				look_at(global_position + offset)
				if offset.length() > COMBAT_REACH:
					move = offset.normalized() * 3.0
				else:
					_begin_tell(offset.normalized())
		State.TELL:
			bow = -0.72 if attack == Attack.CHARGE else 0.33
			if _timer <= 0.0: _commit_attack()
		State.CHARGE:
			bow = -0.65
			var collision := move_and_collide(_direction * 10.2 * delta)
			if collision:
				if collision.get_collider() == target: target.take_damage(26.0)
				_recover(1.55)
			elif _timer <= 0.0: _recover(1.55)
		State.WAVE:
			_tick_wave(delta)
		State.RECOVERY:
			bow = -0.35
			if _timer <= 0.0: state = State.APPROACH
	if state != State.CHARGE:
		velocity.x = move.x
		velocity.z = move.z
		if not is_on_floor(): velocity.y -= _gravity * delta
		move_and_slide()
	_rig.pose(delta, state == State.CHARGE or not move.is_zero_approx(), bow, reduced_motion)


func _begin_tell(direction: Vector3) -> void:
	state = State.TELL
	_direction = direction
	if phase == 1:
		attack = Attack.CHARGE if _attacks % 2 == 0 else Attack.WAVE
	elif phase == 2:
		attack = Attack.IGNITE if _attacks % 2 == 0 else Attack.WAVE
	else:
		attack = Attack.WAVE if _attacks % 2 == 0 else Attack.CHARGE
	_attacks += 1
	_timer = 0.68 if phase == 3 else 1.12
	_wave_origin = global_position
	if attack == Attack.IGNITE:
		var centre := Vector3(target.global_position.x, _home.y, target.global_position.z)
		var across := _direction.cross(Vector3.UP) * 2.7
		_patch_centres = [centre, centre + across, centre - across]
		for index in _lights.size():
			_lights[index].global_position = _patch_centres[index] + Vector3.UP * 0.04
			_lights[index].show()
	else:
		var length := CHARGE_LENGTH if attack == Attack.CHARGE else WAVE_LENGTH
		var width := 0.94 if attack == Attack.CHARGE else WAVE_HALF_WIDTH
		_lane.global_transform = Transform3D(Basis.looking_at(_direction), _wave_origin + Vector3.UP * 0.06)
		_lane.scale = Vector3(width, 1, length)
		_lane.show()


func _commit_attack() -> void:
	_hide_telegraph()
	match attack:
		Attack.CHARGE:
			state = State.CHARGE
			_timer = CHARGE_LENGTH / 10.2
		Attack.WAVE:
			state = State.WAVE
			_wave_distance = 0.0
			_wave_resolved = false
			_wave.global_transform = Transform3D(Basis.looking_at(_direction), _wave_origin + Vector3.UP * 0.45)
			_wave.show()
		Attack.IGNITE:
			for site in _patch_centres: _ignite(site)
			_recover(1.95)


func _tick_wave(delta: float) -> void:
	var prior := _wave_distance
	_wave_distance = minf(WAVE_LENGTH, _wave_distance + 13.0 * delta)
	_wave.global_position = _wave_origin + _direction * _wave_distance + Vector3.UP * 0.45
	if not _wave_resolved:
		var offset := target.global_position - _wave_origin
		var forward := offset.dot(_direction)
		var across := absf(offset.dot(_direction.cross(Vector3.UP)))
		if forward >= prior - 0.38 and forward <= _wave_distance + 0.38 and across <= WAVE_HALF_WIDTH + 0.25 \
				and absf(offset.y) < 1.22:
			_wave_resolved = true
			var raised := Vector3.UP * 0.62
			if field.ray(_wave_origin + raised, target.global_position + raised, self, Field.WORLD_MASK | Field.WARD_MASK).is_empty():
				target.take_damage(22.0 if phase < 3 else 27.0)
	if _wave_distance >= WAVE_LENGTH: _recover(2.35 if phase == 3 else 1.65)


func _recover(seconds: float) -> void:
	state = State.RECOVERY
	_timer = seconds
	_hide_telegraph()
	_wave.hide()


func _ignite(site: Vector3) -> void:
	# At most two attacks' worth of fire patches can be active.
	if patches.size() >= 6: return
	var disk := CylinderMesh.new()
	disk.top_radius = PATCH_RADIUS
	disk.bottom_radius = PATCH_RADIUS
	disk.height = 0.03
	disk.radial_segments = 24
	var patch := MeshInstance3D.new()
	patch.mesh = disk
	patch.material_override = Ink.activity_material(Color("#e66e38"))
	patch.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(patch)
	patch.top_level = true
	patch.global_position = site + Vector3.UP * 0.02
	patches.append({"site": site, "visual": patch, "left": PATCH_LIFE, "tick": 0.0})
	field.surface.deposit(site, PATCH_RADIUS, 0.0, 0.65, 0.0)


func _tick_patches(delta: float) -> void:
	for index in range(patches.size() - 1, -1, -1):
		var patch := patches[index]
		patch.left -= delta
		if patch.left <= 0.0:
			_remove_patch(index)
			continue
		patch.tick -= delta
		var offset: Vector3 = target.global_position - patch.site
		if patch.tick <= 0.0 and absf(offset.y) < 0.55 and offset.slide(Vector3.UP).length() <= PATCH_RADIUS:
			patch.tick = 0.48
			target.take_damage(9.0)


func _on_manifestation(plan: Dictionary, kind: String, where: Vector3, _facing: Vector3) -> void:
	if kind != "impact" or plan.essence != "water": return
	for index in range(patches.size() - 1, -1, -1):
		var offset: Vector3 = where - patches[index].site
		if absf(offset.y) < 1.5 and offset.slide(Vector3.UP).length() <= PATCH_RADIUS + 0.65:
			_remove_patch(index)


func _remove_patch(index: int) -> void:
	patches[index].visual.queue_free()
	patches.remove_at(index)


func _hide_telegraph() -> void:
	_lane.hide()
	for marker in _lights: marker.hide()


func _build_tells() -> void:
	var pale := Ink.activity_material(Color("#ede0bc"), 1)
	add_child(_lane)
	_lane.top_level = true
	for side: float in [-1.0, 1.0]:
		_line(_lane, Vector3(side, 0, -0.5), Vector3(0.043, 0.023, 1.0), pale)
	for bar: float in [0.32, 0.66, 0.98]:
		_line(_lane, Vector3(0, 0, -bar), Vector3(2.0, 0.023, 0.009), pale)
	add_child(_wave)
	_wave.top_level = true
	_line(_wave, Vector3.ZERO, Vector3(WAVE_HALF_WIDTH * 2.0, 0.18, 0.18), pale)
	_line(_wave, Vector3(0, -0.31, 0.25), Vector3(WAVE_HALF_WIDTH * 1.8, 0.06, 0.10), pale)
	for index in 3:
		var torus := TorusMesh.new()
		torus.inner_radius = PATCH_RADIUS - 0.1
		torus.outer_radius = PATCH_RADIUS
		torus.rings = 24
		torus.ring_segments = 7
		var marker := MeshInstance3D.new()
		marker.mesh = torus
		marker.material_override = pale
		marker.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(marker)
		marker.top_level = true
		_lights.append(marker)


func _line(parent: Node3D, at: Vector3, size: Vector3, material: Material) -> void:
	var mesh := BoxMesh.new()
	mesh.size = size
	var bar := MeshInstance3D.new()
	bar.mesh = mesh
	bar.material_override = material
	bar.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	bar.position = at
	parent.add_child(bar)
