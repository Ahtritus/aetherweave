extends Node3D
## Sculpted body under a swept mane, with a jaw, ears, forelegs and bent hind hocks.

const Sculpt := preload("res://actors/sculpt.gd")
const JointMesh := preload("res://actors/joint_mesh.gd")
const LivingInk := preload("res://data/living_ink.gd")
const STRIDE_METRES := 1.34
# Left fore, right fore, left hind, right hind. The rear pair reverses the foreleg order.
const FOOTFALLS := [0.0, 0.11, 0.65, 0.53]
const STANCE := [0.30, 0.32, 0.25, 0.25]
const HEAD_REST := Vector3(0.0, 0.934, -0.741)
const TAIL_REST := Vector3(0.0, 0.783, 0.521)
const PAW_TIP := Vector3(0.0, -0.198, -0.025)

var _chest: Node3D
var _spine: Node3D
var _head: Node3D
var _jaw: Node3D
var _tail: Node3D
var _ears: Array[Node3D] = []
var _shoulders: Array[Node3D] = []
var _knees: Array[Node3D] = []
var _hocks: Array[Node3D] = []
var _leg_roots := PackedVector3Array()
var _paw_targets := PackedVector3Array()
var _paw_anchors := PackedVector3Array()
var _paw_planted := [false, false, false, false]
var _phase := 0.53
var _stride := 0.0
var _crouch := 0.0
var _extension := 0.0
var _clock := 0.0
var _recoil := 0.0
var _tail_drag := 0.0
var _fall: Tween


func _ready() -> void:
	var coat := Sculpt.pigment(0.265, 0.94, LivingInk.material(&"soil"))
	var black := Sculpt.pigment(0.102, 0.40, LivingInk.material(&"cool_shadows"))
	var mane := Sculpt.pigment(0.328, 1.0, LivingInk.material(&"bark"))
	var exposed := Sculpt.pigment(0.43, 0.85, LivingInk.material(&"dry_ground"))
	var pale := Sculpt.pigment(0.62, 0.46, LivingInk.material(&"sunlight"))
	var ivory := Sculpt.pigment(0.76, 0.10)
	_chest = Sculpt.joint(self, Vector3.ZERO)
	_spine = Sculpt.joint(_chest, Vector3.ZERO)
	Sculpt.sweep(_spine, coat, [
		[Vector3(0.0, 0.879, -0.740), 0.102, 0.137],
		[Vector3(0.0, 0.787, -0.622), 0.152, 0.175],
		[Vector3(0.0, 0.737, -0.471), 0.201, 0.252],
		[Vector3(0.0, 0.699, -0.319), 0.231, 0.285],
		[Vector3(0.0, 0.695, -0.118), 0.205, 0.235],
		[Vector3(0.0, 0.708, 0.129), 0.147, 0.168],
		[Vector3(0.0, 0.739, 0.307), 0.167, 0.186],
		[Vector3(0.0, 0.715, 0.488), 0.187, 0.194],
		[Vector3(0.0, 0.710, 0.592), 0.090, 0.153],
		[Vector3(0.0, 0.703, 0.638), 0.042, 0.105],
	], Vector3.RIGHT, 28)
	_make_mane(mane, exposed, coat)
	_head = Sculpt.joint(_chest, HEAD_REST)
	_head.scale = Vector3(0.89, 0.86, 1.12)
	_make_head(mane, exposed, coat, black, pale, ivory)
	_make_legs(coat, mane, black, pale)
	_tail = Sculpt.joint(_chest, TAIL_REST)
	Sculpt.sweep(_tail, coat, [[Vector3.ZERO, 0.069, 0.064],
		[Vector3(0.018, -0.034, 0.158), 0.075, 0.072], [Vector3(0.034, -0.121, 0.289), 0.076, 0.074],
		[Vector3(0.060, -0.239, 0.423), 0.069, 0.067], [Vector3(0.103, -0.330, 0.530), 0.053, 0.059],
		[Vector3(0.149, -0.344, 0.622), 0.026, 0.034], [Vector3(0.176, -0.320, 0.667), 0.001, 0.002]], Vector3.RIGHT, 18)
	_tuft(_tail, mane, Vector3(0.043, -0.172, 0.340), Vector3(0.052, -0.296, 0.446), Vector3(0.103, -0.374, 0.567), 0.047)
	for side: float in [-1.0, 1.0]:
		for i in 7:
			var along := float(i) / 6.0
			var start := Vector3(side * (0.048 + 0.021 * sin(along * PI)), -0.095 - along * 0.34, 0.14 + along * 0.43)
			_tuft(_tail, exposed if i % 3 == 0 else mane, start,
				start + Vector3(side * 0.021, -0.04, 0.07), start + Vector3(side * 0.02, -0.055, 0.135), 0.030 - along * 0.014)
	var fur := ShaderMaterial.new()
	fur.shader = preload("res://actors/actor_ink.gdshader")
	fur.set_shader_parameter(&"fur", true)
	JointMesh.bake(self, fur)


func _make_mane(main: Material, light: Material, dark: Material) -> void:
	Sculpt.sweep(_spine, main, [[Vector3(0.0, 0.953, -0.744), 0.126, 0.122],
		[Vector3(0.0, 0.890, -0.626), 0.178, 0.172], [Vector3(0.0, 0.825, -0.468), 0.228, 0.221],
		[Vector3(0.0, 0.767, -0.333), 0.242, 0.231], [Vector3(0.0, 0.793, -0.239), 0.199, 0.171]],
		Vector3.RIGHT, 22)
	for side in [-1.0, 1.0]:
		for i in range(15):
			var t := float(i) / 14.0
			var origin := Vector3(side * (0.059 + 0.119 * t), 0.996 - t * 0.328, -0.609 + t * 0.083)
			var middle := Vector3(side * (0.129 + 0.110 * t), 1.036 - t * 0.360, -0.474 + t * 0.043)
			var tip := Vector3(side * (0.167 + 0.103 * t), 0.990 - t * 0.459, -0.244 + t * 0.14 + 0.057 * sin(i * 2.0))
			_tuft(_spine, light if i % 5 == 0 else main, origin, middle, tip, 0.035)
		for i in range(5):
			var t := float(i) / 4.0
			var origin := Vector3(side * (0.052 + t * 0.061), 0.687 - t * 0.071, -0.643 + t * 0.042)
			_tuft(_spine, dark, origin, origin + Vector3(side * 0.018, -0.069, 0.088),
				origin + Vector3(side * 0.039, -0.170 + t * 0.023, 0.147), 0.033)
		for i in range(10):
			var z := -0.30 + i * 0.065
			var y := 0.87 - 0.048 * sin(i * 0.7)
			var origin := Vector3(side * (0.179 - 0.007 * i), y, z)
			_tuft(_spine, main, origin, origin + Vector3(side * 0.020, -0.033, 0.035),
				origin + Vector3(side * 0.012, -0.092, 0.112), 0.031)
	for i in range(7):
		var t := float(i) / 6.0
		var origin := Vector3(0.0, 0.984 - t * 0.076, -0.483 + t * 0.77)
		_tuft(_spine, main if i % 2 == 0 else dark, origin, origin + Vector3(0.020, 0.037 - t * 0.020, 0.057),
			origin + Vector3(0.031, 0.025 - t * 0.031, 0.145), 0.048 - t * 0.017)


func _make_head(main: Material, light: Material, dark: Material, black: Material, pale: Material, ivory: Material) -> void:
	Sculpt.sweep(_head, main, [
		[Vector3(0.0, -0.023, 0.107), 0.101, 0.096], [Vector3(0.0, 0.025, 0.036), 0.153, 0.139],
		[Vector3(0.0, 0.037, -0.075), 0.151, 0.124], [Vector3(0.0, 0.031, -0.137), 0.124, 0.098],
		[Vector3(0.0, 0.003, -0.215), 0.092, 0.075], [Vector3(0.0, -0.007, -0.311), 0.074, 0.046],
		[Vector3(0.0, -0.012, -0.390), 0.059, 0.036],
	], Vector3.RIGHT, 24)
	Sculpt.sweep(_head, black, [[Vector3(0.0, -0.017, -0.352), 0.056, 0.035],
		[Vector3(0.0, -0.007, -0.384), 0.070, 0.041],
		[Vector3(0.0, -0.015, -0.429), 0.045, 0.023]], Vector3.RIGHT, 17)
	_jaw = Sculpt.joint(_head, Vector3(0.0, -0.058, -0.057))
	Sculpt.sweep(_jaw, dark, [[Vector3(0.0, -0.036, 0.036), 0.094, 0.047],
		[Vector3(0.0, -0.044, -0.065), 0.107, 0.048], [Vector3(0.0, -0.039, -0.145), 0.089, 0.042],
		[Vector3(0.0, -0.028, -0.217), 0.066, 0.030], [Vector3(0.0, -0.015, -0.310), 0.048, 0.017]],
		Vector3.RIGHT, 18)
	Sculpt.sweep(_jaw, black, [[Vector3(0.0, -0.003, -0.063), 0.075, 0.012],
		[Vector3(0.0, -0.004, -0.206), 0.059, 0.013], [Vector3(0.0, 0.001, -0.298), 0.043, 0.005]], Vector3.RIGHT, 14)
	for side in [-1.0, 1.0]:
		_make_ear(side, dark, light, black)
		var socket := Sculpt.oval(_head, black, Vector3(side * 0.114, 0.064, -0.155), Vector3(0.040, 0.024, 0.034))
		socket.rotation = Vector3(-0.15, side * -0.77, side * -0.28)
		var eye := Sculpt.oval(_head, pale, Vector3(side * 0.129, 0.066, -0.171), Vector3(0.026, 0.009, 0.014))
		eye.rotation = socket.rotation
		var pupil := Sculpt.oval(_head, black, Vector3(side * 0.132, 0.066, -0.181), Vector3(0.008, 0.009, 0.008))
		pupil.rotation = socket.rotation
		_tuft(_head, light, Vector3(side * 0.104, 0.083, -0.188),
			Vector3(side * 0.117, 0.106, -0.133), Vector3(side * 0.142, 0.100, -0.081), 0.019)
		for i in range(4):
			var origin := Vector3(side * (0.126 - i * 0.009), 0.020 - i * 0.026, -0.143 + i * 0.008)
			_tuft(_head, light if i == 1 else main, origin, origin + Vector3(side * 0.038, -0.004, 0.107),
				origin + Vector3(side * 0.030, -0.030, 0.206), 0.030 - i * 0.003)
		for i in range(3):
			var point := Vector3(side * (0.062 + i * 0.011), -0.042 - i * 0.003, -0.334 + i * 0.039)
			var length := 0.074 if i == 0 else 0.029
			_tuft(_head, ivory, point, point + Vector3(0.0, -length * 0.54, 0.002),
				point + Vector3(-side * 0.006, -length, 0.009), 0.009 if i == 0 else 0.007)
		var lower := Vector3(side * 0.057, -0.008, -0.251)
		_tuft(_jaw, ivory, lower, lower + Vector3(0.0, 0.018, -0.004),
			lower + Vector3(-side * 0.002, 0.041, 0.003), 0.008)


func _make_ear(side: float, dark: Material, light: Material, black: Material) -> void:
	var ear := Sculpt.joint(_head, Vector3(side * 0.103, 0.108, 0.046))
	_ears.append(ear)
	Sculpt.sweep(ear, dark, [[Vector3.ZERO, 0.061, 0.041],
		[Vector3(side * 0.014, 0.061, 0.009), 0.074, 0.043],
		[Vector3(side * 0.036, 0.151, 0.023), 0.045, 0.031],
		[Vector3(side * 0.068, 0.191, 0.056), 0.003, 0.004]], Vector3.RIGHT, 16)
	Sculpt.sweep(ear, light, [[Vector3(0.0, 0.030, -0.025), 0.040, 0.014],
		[Vector3(side * 0.020, 0.094, -0.024), 0.044, 0.015],
		[Vector3(side * 0.055, 0.166, 0.028), 0.002, 0.003]], Vector3.RIGHT, 12)
	_tuft(ear, black, Vector3(side * -0.008, 0.029, -0.035), Vector3(side * 0.022, 0.098, -0.035),
		Vector3(side * 0.048, 0.172, 0.005), 0.022)


func _make_legs(coat: Material, mane: Material, black: Material, pale: Material) -> void:
	for i in range(4):
		var front := i < 2
		var side := -1.0 if i % 2 == 0 else 1.0
		var upper := Sculpt.joint(_chest, Vector3(side * 0.178, 0.647, -0.379 if front else 0.399))
		var middle := Sculpt.joint(upper, Vector3(0.0, -0.263, 0.021 if front else -0.093))
		var lower := Sculpt.joint(middle, Vector3(0.0, -0.168, 0.012 if front else 0.134))
		_shoulders.append(upper)
		_knees.append(middle)
		_hocks.append(lower)
		_leg_roots.append(upper.position)
		_paw_targets.append(_rest_paw(i))
		_paw_anchors.append(Vector3.ZERO)
		Sculpt.fitted(upper, mane if front else coat, [[-0.290, 0.049, 0.055],
			[-0.229, 0.068, 0.073, 0.010 if front else -0.043], [-0.118, 0.093, 0.100 if front else 0.140],
			[0.012, 0.110, 0.132 if front else 0.151], [0.095, 0.067, 0.088]], 20)
		Sculpt.sweep(middle, coat, [[Vector3(0.0, 0.042, 0.002), 0.051, 0.065],
			[Vector3(0.0, -0.050, 0.006 if front else 0.044), 0.054, 0.051],
			[Vector3(0.0, -0.166, 0.012 if front else 0.129), 0.043, 0.040],
			[Vector3(0.0, -0.195, 0.013 if front else 0.144), 0.038, 0.039]], Vector3.RIGHT, 14)
		Sculpt.sweep(lower, coat, [[Vector3(0.0, 0.025, 0.002), 0.044, 0.043],
			[Vector3(0.0, -0.092, -0.016), 0.034, 0.044],
			[Vector3(0.0, -0.159, -0.027), 0.045, 0.044]], Vector3.RIGHT, 14)
		Sculpt.sweep(lower, black, [[Vector3(0.0, -0.159, 0.018), 0.037, 0.035],
			[Vector3(0.0, -0.167, -0.026), 0.059, 0.041],
			[Vector3(0.0, -0.176, -0.092), 0.060, 0.032],
			[Vector3(0.0, -0.175, -0.116), 0.039, 0.023]], Vector3.RIGHT, 16)
		for toe in range(4):
			var x := (toe - 1.5) * 0.027
			var root := Vector3(x, -0.169, -0.099 - (1.5 - absf(toe - 1.5)) * 0.010)
			Sculpt.oval(lower, coat, root + Vector3(0.0, 0.001, 0.017), Vector3(0.017, 0.026, 0.034))
			_tuft(lower, pale, root, root + Vector3(0.0, -0.004, -0.016),
				root + Vector3(0.0, -0.012, -0.032), 0.008)
		for tuft in range(3):
			var root := Vector3(side * 0.076, -0.025 - tuft * 0.040, 0.057)
			_tuft(upper, mane, root, root + Vector3(side * 0.025, -0.046, 0.047),
				root + Vector3(side * 0.027, -0.084, 0.061), 0.033)


func _tuft(parent: Node3D, material: Material, origin: Vector3, middle: Vector3, tip: Vector3, width: float) -> void:
	Sculpt.sweep(parent, material, [[origin, width * 0.68, width * 0.48],
		[middle, width, width * 0.53], [tip, 0.0012, 0.0012]], Vector3.RIGHT, 8)


func animate(delta: float, travel: Vector3, facing: Vector3, winding: bool, lunging: bool, subdued: bool,
		recovering := false, snapping := false, progress := 0.0, running := true) -> void:
	var ground_travel := travel.slide(Vector3.UP)
	var distance := ground_travel.length()
	var can_stride := running and not (winding or lunging or recovering)
	var speed := distance / maxf(0.001, delta) if can_stride else 0.0
	_stride = lerpf(_stride, clampf(speed / 2.7, 0.0, 1.0), 1.0 - exp(-19.0 * delta))
	if can_stride:
		_phase = fposmod(_phase + distance / STRIDE_METRES, 1.0)
	var turn := 0.0
	if not facing.is_zero_approx():
		var heading := atan2(-facing.x, -facing.z)
		turn = angle_difference(rotation.y, heading)
		rotation.y = lerp_angle(rotation.y, heading, 1.0 - exp(-13.0 * delta))

	var load := smoothstep(0.0, 0.65, progress) if winding else 0.0
	var push := smoothstep(0.0, 0.37, progress) if lunging else 0.0
	var catch_weight := smoothstep(0.52, 1.0, progress) if lunging else 0.0
	if recovering:
		catch_weight = 1.0 - smoothstep(0.08, 0.66, progress)
	var attack_blend := 1.0 - exp(-27.0 * delta)
	_crouch = lerpf(_crouch, load * (0.63 if snapping else 1.0), attack_blend)
	_extension = lerpf(_extension, push * (0.40 if snapping else 1.0), attack_blend)
	_recoil = lerpf(_recoil, catch_weight, attack_blend)
	_clock += delta if not subdued else 0.0
	var ambient := 0.0 if subdued else (1.0 - _stride) * (1.0 - _crouch)
	var breathe := sin(_clock * 2.05) * ambient
	var alert := sin(_clock * 0.96) * ambient
	var beat := _phase * TAU
	var gallop := _stride * (0.65 if subdued else 1.0)
	var spring := -cos((beat - 0.12 * TAU) * 2.0) * gallop
	var reach := cos(beat + 0.07 * TAU) * gallop
	var lean := clampf(turn, -0.65, 0.65) * gallop

	_chest.position.y = -0.044 + spring * 0.042 - _crouch * 0.102 + _extension * 0.128 - _recoil * 0.126 + breathe * 0.010
	_chest.position.z = _crouch * 0.103 - _extension * 0.150 + _recoil * 0.045
	_chest.rotation.x = sin(beat - 0.43) * gallop * 0.14 - _crouch * 0.23 + _extension * 0.17 - _recoil * 0.20
	_chest.rotation.z = sin(beat + 0.3) * gallop * 0.045 - lean * 0.12
	_spine.scale.z = 1.0 + reach * 0.092 - _crouch * 0.075 + _extension * 0.13 - _recoil * 0.045
	_head.position.z = HEAD_REST.z * _spine.scale.z
	_tail.position.z = TAIL_REST.z * _spine.scale.z
	_head.rotation = Vector3(-_chest.rotation.x * 0.48 - _crouch * 0.15 + _extension * 0.08 - _recoil * 0.06,
		alert * 0.12 + lean * 0.13, -_chest.rotation.z * 0.6)
	_jaw.rotation.x = -_crouch * (0.74 if snapping else 0.43) - _extension * 0.60 - _recoil * 0.12 - (breathe + 1.0) * 0.035
	_tail_drag = lerpf(_tail_drag, -turn, 1.0 - exp(-5.0 * delta))
	_tail.rotation.x = sin(beat - 1.26) * gallop * 0.17 - _crouch * 0.18 - _extension * 0.30 + _recoil * 0.23 + breathe * 0.05
	_tail.rotation.y = sin(beat - 1.06) * gallop * 0.17 + alert * 0.17 + clampf(_tail_drag, -0.42, 0.42)
	for i in _ears.size():
		var side := -1.0 if i == 0 else 1.0
		_ears[i].rotation.x = -_crouch * 0.24 - _extension * 0.29 + sin(beat - 0.8 + i * 0.15) * gallop * 0.09
		_ears[i].rotation.z = side * (-0.09 - _crouch * 0.26 - _extension * 0.17)
		# The planted hind legs support the lunge until the forequarters reach out to catch it.
	for i in _shoulders.size():
		var fore := i < 2
		var paw := _rest_paw(i)
		var toe_pitch := 0.0
		if can_stride and _stride > 0.025:
			var step := fposmod(_phase - float(FOOTFALLS[i]), 1.0)
			var stance := float(STANCE[i])
			var half_step := STRIDE_METRES * stance * 0.5
			if step < stance:
				paw.z += (step * STRIDE_METRES - half_step) * _stride
				if not _paw_planted[i]:
					_paw_anchors[i] = to_global(paw)
				paw = to_local(_paw_anchors[i])
				_paw_planted[i] = true
			else:
				var swing := (step - stance) / (1.0 - stance)
				var lift := pow(sin(swing * PI), 1.65)
				paw.z += lerpf(half_step, -half_step, smoothstep(0.0, 1.0, swing)) * _stride
				paw.y += lift * _stride * (0.22 if fore else 0.27)
				toe_pitch = -sin(swing * TAU) * _stride * 0.42
				_paw_planted[i] = false
			_paw_targets[i] = paw
		else:
			_paw_planted[i] = false
			paw.z += _crouch * (0.025 if fore else -0.15)
			paw.z += _extension * (-0.43 if fore else 0.28)
			paw.z -= _recoil * (0.165 if fore else 0.02)
			paw.y += _extension * (0.20 if fore else 0.10) * (1.0 - _recoil)
			paw.x += signf(paw.x) * _recoil * 0.052
			toe_pitch = -_extension * (0.34 if fore else 0.51) * (1.0 - _recoil)
			_paw_targets[i] = _paw_targets[i].lerp(paw, attack_blend)
		_pose_leg(i, _paw_targets[i], toe_pitch)


func _rest_paw(index: int) -> Vector3:
	var hip := _leg_roots[index]
	return Vector3(hip.x, 0.018, hip.z + 0.015)


func _pose_leg(index: int, paw: Vector3, toe_pitch: float) -> void:
	var hip := _shoulders[index]
	var knee := _knees[index]
	var ankle := _hocks[index]
	var local_root := _leg_roots[index]
	local_root.z *= _spine.scale.z
	hip.position = local_root
	var hip_at := _chest.transform * local_root
	var paw_basis := Basis(Vector3.RIGHT, toe_pitch)
	var reach := paw - paw_basis * PAW_TIP - hip_at
	var direction := reach.normalized() if reach.length_squared() > 0.000001 else Vector3.DOWN
	var upper_length := knee.position.length()
	var lower_length := ankle.position.length()
	var distance := clampf(reach.length(), absf(upper_length - lower_length) + 0.005, upper_length + lower_length - 0.004)
	# A dog's front elbow folds back. The hind stifle folds forward above the hock.
	var pole := Vector3.BACK if index < 2 else Vector3.FORWARD
	var bend := pole.slide(direction).normalized()
	var along := (upper_length * upper_length - lower_length * lower_length + distance * distance) / (2.0 * distance)
	var first := direction * along + bend * sqrt(maxf(0.0, upper_length * upper_length - along * along))
	var second := direction * distance - first
	var upper_pose := Basis(Quaternion(knee.position.normalized(), first.normalized()))
	var lower_pose := Basis(Quaternion(ankle.position.normalized(), second.normalized()))
	hip.basis = _chest.basis.inverse() * upper_pose
	knee.basis = upper_pose.inverse() * lower_pose
	ankle.basis = lower_pose.inverse() * paw_basis


func collapse(subdued: bool) -> void:
	if _fall:
		_fall.kill()
	_fall = create_tween().set_parallel(true).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	var duration := 0.06 if subdued else 0.39
	_fall.tween_property(self, "rotation:z", -1.48, duration)
	_fall.tween_property(self, "position:y", 0.22, duration)
	_fall.tween_property(_jaw, "rotation:x", -0.17, duration)


func reset_pose() -> void:
	if _fall:
		_fall.kill()
	position.y = 0.0
	rotation.z = 0.0
	_stride = 0.0
	_crouch = 0.0
	_extension = 0.0
	_recoil = 0.0
	_phase = 0.53
	_tail_drag = 0.0
	for i in _paw_planted.size():
		_paw_planted[i] = false
		_paw_targets[i] = _rest_paw(i)
