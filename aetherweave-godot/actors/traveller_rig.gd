extends Node3D
## Fitted volumes, sewn garment panels and an articulated stance in metre scale.

const Sculpt := preload("res://actors/sculpt.gd")
const LivingInk := preload("res://data/living_ink.gd")
const Portrait := preload("res://actors/portrait.gd")
const JointMesh := preload("res://actors/joint_mesh.gd")
const CAPE_SHADER := preload("res://actors/traveller_rig.gdshader")
const HIP_HEIGHT := 0.79
const THIGH_LENGTH := 0.365
const SHIN_LENGTH := 0.356

@export var keeper := false

var _torso_pivot: Node3D
var _torso: Node3D
var _head: Node3D
var _eyes: Array[Node3D] = []
var _cape: Node3D
var _cape_material: ShaderMaterial
var _hand: Marker3D
var _staff: Node3D
var _staff_tip: Marker3D
var _staff_core: ShaderMaterial
var _arms: Array[Node3D] = []
var _elbows: Array[Node3D] = []
var _hands: Array[Node3D] = []
var _fingers: Array[Node3D] = []
var _thumb: Node3D
var _thighs: Array[Node3D] = []
var _shins: Array[Node3D] = []
var _boots: Array[Node3D] = []
var _phase := 0.0
var _strength := 0.0
var _clock := 0.0
var _stride_direction := Vector3.FORWARD
var _coat_panels: Array[Node3D] = []
var _planted := [Vector3.ZERO, Vector3.ZERO]
var _stance := [false, false]
var _cloth_offset := Vector3.ZERO
var _cloth_velocity := Vector3.ZERO
var _previous_local_speed := Vector3.ZERO


func _ready() -> void:
	_torso_pivot = Sculpt.joint(self, Vector3(0.0, 0.94, 0.0))
	_torso = Sculpt.joint(_torso_pivot, Vector3(0.0, -0.94, 0.0))
	_make_clothing()
	_head = Sculpt.joint(_torso, Vector3(0.0, 1.649, -0.015))
	_eyes = Portrait.build(_head, keeper)
	_head.scale = Vector3(0.94, 0.94, 1.0) if keeper else Vector3(0.83, 0.89, 0.97)
	_make_limbs()
	animate_actor(0.01, Vector3.ZERO, Vector3.FORWARD, 0.0, 0.0, false)
	JointMesh.bake(self)


func _make_clothing() -> void:
	var cloth := Sculpt.pigment(0.52 if keeper else 0.48, 0.72, LivingInk.material(&"timber") if keeper else LivingInk.material(&"character_tunic"))
	var edging := Sculpt.pigment(0.31 if keeper else 0.28, 0.72, LivingInk.material(&"character_cloak"))
	var linen := Sculpt.pigment(0.57 if keeper else 0.61)
	var raised := Sculpt.pigment(0.62 if keeper else 0.56, 0.72, LivingInk.material(&"character_tunic"))
	var leather := Sculpt.pigment(0.23, 0.72, LivingInk.material(&"leather"))
	var buckle := Sculpt.pigment(0.63, 0.14)
	var skin := Sculpt.pigment(0.77 if keeper else 0.83, 0.13, LivingInk.material(&"skin"))
	Sculpt.fitted(_torso, cloth, [[0.86, 0.226, 0.153, 0.013], [0.96, 0.207, 0.145],
		[1.075, 0.224, 0.158], [1.19, 0.255, 0.172], [1.31, 0.292, 0.158, 0.009],
		[1.372, 0.247, 0.139], [1.46, 0.125, 0.103], [1.49, 0.088, 0.074]], 30, 0.004)
	Sculpt.fitted(_torso, skin, [[1.42, 0.085, 0.077], [1.52, 0.076, 0.075],
		[1.574, 0.078, 0.068, -0.015]], 20)
	Sculpt.fitted(_torso, edging, [[1.425, 0.115, 0.095], [1.469, 0.101, 0.087],
		[1.507, 0.084, 0.078], [1.532, 0.084, 0.079]], 22)
	Sculpt.fitted(_torso, linen, [[1.509, 0.081, 0.077], [1.528, 0.086, 0.080],
		[1.547, 0.082, 0.071]], 20)
	for side in [-1.0, 1.0]:
		_make_coat_panel(side, cloth if side < 0.0 else raised, edging)
		var seam := [
			Vector3(side * 0.151, 0.956, -0.116), Vector3(side * 0.174, 1.098, -0.116),
			Vector3(side * 0.207, 1.228, -0.111), Vector3(side * 0.242, 1.320, -0.089),
		]
		_pipe(_torso, edging, seam, 0.0033)
	Sculpt.fitted(_torso, leather, [[0.913, 0.227, 0.171], [0.933, 0.231, 0.175],
		[0.982, 0.215, 0.169], [1.002, 0.213, 0.166]], 30)
	_pipe(_torso, buckle, [Vector3(-0.048, 0.937, -0.179), Vector3(0.037, 0.944, -0.182),
		Vector3(0.037, 0.978, -0.180), Vector3(-0.048, 0.970, -0.176),
		Vector3(-0.048, 0.937, -0.179)], 0.005)
	_pipe(_torso, buckle, [Vector3(-0.045, 0.954, -0.183), Vector3(0.007, 0.954, -0.185)], 0.003)
	if keeper:
		_make_apron(linen, edging, leather)
		_make_tools(leather, buckle)
	else:
		_make_mantle(edging, raised, linen, leather, buckle)
		_make_field_book(leather, linen, buckle)
	_make_pouch(Vector3(-0.211, 0.819, 0.098) if keeper else Vector3(-0.205, 0.807, 0.059), leather, edging, buckle)


func _make_field_book(leather: Material, paper: Material, clasp: Material) -> void:
	var book := Sculpt.joint(_torso, Vector3(0.208, 0.814, -0.091))
	book.rotation = Vector3(0.04, 2.68, 0.16)
	Sculpt.box(book, paper, Vector3.ZERO, Vector3(0.128, 0.177, 0.047))
	Sculpt.box(book, leather, Vector3(0.0, 0.0, 0.031), Vector3(0.151, 0.198, 0.019))
	Sculpt.box(book, leather, Vector3(-0.074, 0.0, 0.0), Vector3(0.014, 0.195, 0.075))
	Sculpt.box(book, clasp, Vector3(0.0, -0.024, 0.043), Vector3(0.115, 0.013, 0.005))
	Sculpt.oval(book, clasp, Vector3(0.033, -0.026, 0.045), Vector3(0.014, 0.015, 0.008))


func _make_tools(leather: Material, steel: Material) -> void:
	var tool := Sculpt.joint(_torso, Vector3(-0.218, 0.876, -0.074))
	tool.rotation.z = -0.37
	Sculpt.sweep(tool, leather, [[Vector3(0.0, -0.177, 0.0), 0.022, 0.013],
		[Vector3.ZERO, 0.039, 0.020], [Vector3(0.0, 0.018, 0.0), 0.031, 0.022]], Vector3.RIGHT, 12)
	Sculpt.fitted(tool, steel, [[0.011, 0.037, 0.029], [0.025, 0.034, 0.024]], 12)
	Sculpt.fitted(tool, leather, [[0.021, 0.014, 0.013], [0.086, 0.018, 0.018], [0.112, 0.013, 0.015]], 12)


func _panel_point(side: float, t: float, u: float, offset := 0.0) -> Vector3:
	var angle := lerpf(0.042 + t * 0.090, PI - 0.026 - t * 0.150, u)
	var wave := sin(angle * 5.0 + t * 1.1) * 0.013 + sin(angle * 8.0 - t * 2.3) * 0.007
	var width := lerpf(0.218, 0.305 if keeper else 0.282, t) + wave * t + offset
	var depth := lerpf(0.158, 0.230 if keeper else 0.207, t) + wave * t + offset
	var hem := (0.484 if keeper else 0.521) + 0.073 * cos(angle * 1.3) + 0.018 * sin(angle * 5.0)
	return Vector3(side * sin(angle) * width, lerpf(0.961, hem, t), 0.012 + t * 0.035 - cos(angle) * depth)


func _make_coat_panel(side: float, cloth: Material, edging: Material) -> void:
	const ROWS := 22
	const COLS := 29
	var hinge := Sculpt.joint(_torso, Vector3(0.0, .958, .01))
	var panel := Sculpt.joint(hinge, -hinge.position)
	_coat_panels.append(hinge)
	Sculpt.grid(panel, cloth, ROWS, COLS, func(row: int, col: int) -> Vector3:
		return _panel_point(side, float(row) / (ROWS - 1), float(col) / (COLS - 1)), false, side > 0.0)
	Sculpt.grid(panel, edging, ROWS, COLS, func(row: int, col: int) -> Vector3:
		return _panel_point(side, float(row) / (ROWS - 1), float(col) / (COLS - 1), -0.009), false, side < 0.0)
	var hem: Array = []
	var closure: Array = []
	for i in range(19):
		var t := float(i) / 18.0
		hem.append(_panel_point(side, 0.976, t, 0.002))
		closure.append(_panel_point(side, t, 0.009, 0.005))
	_pipe(panel, edging, hem, .005)
	_pipe(panel, edging, closure, .004)


func _make_apron(linen: Material, edging: Material, leather: Material) -> void:
	const ROWS := 17
	const COLS := 18
	Sculpt.grid(_torso, linen, ROWS, COLS, func(row: int, col: int) -> Vector3:
		var t := float(row) / (ROWS - 1)
		var u := float(col) / (COLS - 1) * 2.0 - 1.0
		var width := lerpf(0.161, 0.222, t)
		var pleat := cos(u * 12.0 + t * 1.35) * (0.008 + 0.010 * t)
		return Vector3(u * width, lerpf(0.916, 0.473 + absf(u) * 0.041, t),
			-0.183 - t * 0.052 + 0.043 * u * u + pleat), false, true)
	for i in range(3):
		var x := -0.079 + i * 0.026
		_pipe(_torso, edging, [Vector3(x, 0.867, -0.194), Vector3(x + 0.010, 0.750, -0.213),
			Vector3(x + 0.012, 0.689, -0.216)], 0.0018)
	_ribbon(_torso, leather, [Vector3(-0.164, 1.384, -0.099), Vector3(-0.131, 1.205, -0.164),
		Vector3(-0.150, 0.957, -0.154)], 0.027)
	_ribbon(_torso, leather, [Vector3(0.164, 1.384, -0.099), Vector3(0.131, 1.205, -0.164),
		Vector3(0.150, 0.957, -0.154)], 0.027)


func _make_mantle(edging: Material, raised: Material, linen: Material, leather: Material, buckle: Material) -> void:
	Sculpt.fitted(_torso, edging, [[1.258, 0.251, 0.178, 0.008], [1.282, 0.280, 0.187, 0.014],
		[1.337, 0.303, 0.189, 0.014], [1.395, 0.250, 0.180, 0.015],
		[1.474, 0.113, 0.113, 0.006], [1.507, 0.087, 0.089]], 32, 0.005)
	for side in [-1.0, 1.0]:
		_pipe(_torso, raised, [Vector3(side * 0.256, 1.311, -0.082),
			Vector3(side * 0.174, 1.321, -0.142), Vector3(side * 0.106, 1.381, -0.163),
			Vector3(side * 0.045, 1.455, -0.122)], 0.004)
	var strap := [Vector3(0.173, 0.915, -0.153), Vector3(0.109, 1.063, -0.182),
		Vector3(0.014, 1.200, -0.206), Vector3(-0.080, 1.306, -0.199), Vector3(-0.181, 1.385, -0.149)]
	_ribbon(_torso, leather, strap, 0.028)
	var stitching: Array = []
	for point in strap:
		stitching.append(point + Vector3(0.019, 0.0, -0.006))
	_pipe(_torso, raised, stitching, 0.002)
	Sculpt.oval(_torso, buckle, Vector3(-0.173, 1.363, -0.145), Vector3(0.034, 0.034, 0.013))
	Sculpt.oval(_torso, leather, Vector3(-0.173, 1.363, -0.158), Vector3(0.021, 0.021, 0.005))
	Sculpt.oval(_torso, linen, Vector3(-0.173, 1.363, -0.165), Vector3(0.008, 0.009, 0.003))
	_make_cape()


func _make_pouch(at: Vector3, leather: Material, edge: Material, buckle: Material) -> void:
	var pouch := Sculpt.joint(_torso, at)
	pouch.rotation.z = -0.14
	pouch.rotation.y = -0.29
	Sculpt.fitted(pouch, leather, [[-0.117, 0.048, 0.034], [-0.097, 0.074, 0.051],
		[-0.038, 0.085, 0.057], [0.045, 0.071, 0.048], [0.057, 0.067, 0.039]], 16)
	Sculpt.fitted(pouch, edge, [[0.002, 0.074, 0.059], [0.037, 0.075, 0.054],
		[0.061, 0.068, 0.038]], 16)
	Sculpt.oval(pouch, buckle, Vector3(0.0, -0.008, -0.059), Vector3(0.011, 0.012, 0.006))


func _make_limbs() -> void:
	var coat := Sculpt.pigment(0.45 if keeper else 0.53, 0.72, LivingInk.material(&"timber") if keeper else LivingInk.material(&"character_tunic"))
	var forearm := Sculpt.pigment(0.47, 0.72,
		LivingInk.material(&"timber" if keeper else &"character_tunic"))
	var leather := Sculpt.pigment(0.24, 0.72, LivingInk.material(&"leather"))
	var seams := Sculpt.pigment(0.37)
	var trousers := Sculpt.pigment(0.35 if keeper else 0.29, 0.72, LivingInk.material(&"character_cloak"))
	var boot := Sculpt.pigment(0.19)
	var skin := Sculpt.pigment(0.77 if keeper else 0.82, 0.13, LivingInk.material(&"skin"))
	for i in range(2):
		var side := -1.0 if i == 0 else 1.0
		var arm := Sculpt.joint(_torso, Vector3(side * (0.270 if keeper else 0.250), 1.321, 0.004))
		var elbow := Sculpt.joint(arm, Vector3(0.0, -0.247, 0.0))
		var wrist := Sculpt.joint(elbow, Vector3(0.0, -0.218, -0.004))
		_arms.append(arm)
		_elbows.append(elbow)
		_hands.append(wrist)
		Sculpt.fitted(arm, coat, [[-0.283, 0.052, 0.053], [-0.245, 0.058, 0.064],
			[-0.161, 0.077, 0.074], [-0.058, 0.087, 0.090], [0.023, 0.091, 0.085],
			[0.081, 0.049, 0.057], [0.094, 0.012, 0.014]], 20, 0.004)
		Sculpt.fitted(elbow, forearm, [[-0.217, 0.041, 0.039], [-0.168, 0.047, 0.049],
			[-0.107, 0.059, 0.053], [-0.019, 0.066, 0.064, 0.006],
			[0.031, 0.055, 0.057, 0.004]], 20, 0.004)
		var cuff_depth := -0.175 if keeper else -0.198
		Sculpt.fitted(elbow, seams, [[cuff_depth - 0.014, 0.049, 0.048],
			[cuff_depth, 0.055, 0.055], [cuff_depth + 0.025, 0.052, 0.055]], 18)
		_make_hand(wrist, skin, leather, i)
		var thigh := Sculpt.joint(self, Vector3.ZERO)
		var shin := Sculpt.joint(self, Vector3.ZERO)
		var foot := Sculpt.joint(self, Vector3.ZERO)
		_thighs.append(thigh)
		_shins.append(shin)
		_boots.append(foot)
		Sculpt.fitted(thigh, trousers, [[-0.390, 0.061, 0.059], [-0.325, 0.067, 0.062],
			[-0.239, 0.075, 0.070], [-0.101, 0.087, 0.085], [0.023, 0.101, 0.095]], 20, 0.003)
		Sculpt.fitted(shin, boot, [[-0.366, 0.047, 0.049], [-0.263, 0.054, 0.062],
			[-0.152, 0.066, 0.072], [-0.036, 0.069, 0.065],
			[0.004, 0.071, 0.065], [0.037, 0.060, 0.055]], 20)
		Sculpt.fitted(shin, leather, [[-0.034, 0.070, 0.067], [-0.021, 0.074, 0.070],
			[0.019, 0.074, 0.070]], 20)
		Sculpt.sweep(foot, boot, [[Vector3(0.0, -0.028, 0.072), 0.025, 0.034],
			[Vector3(0.0, -0.020, 0.019), 0.060, 0.063],
			[Vector3(0.0, -0.025, -0.073), 0.076, 0.053],
			[Vector3(0.0, -0.035, -0.145), 0.069, 0.036],
			[Vector3(0.0, -0.038, -0.195), 0.025, 0.024]], Vector3.RIGHT, 16)
		Sculpt.sweep(foot, leather, [[Vector3(0.0, -0.067, 0.067), 0.030, 0.010],
			[Vector3(0.0, -0.066, 0.025), 0.060, 0.014],
			[Vector3(0.0, -0.068, -0.112), 0.079, 0.012],
			[Vector3(0.0, -0.065, -0.184), 0.048, 0.010]], Vector3.RIGHT, 14)
		_pipe(foot, seams, [Vector3(-0.054, 0.010, -0.100), Vector3(0.0, 0.028, -0.109),
			Vector3(0.054, 0.010, -0.100)], 0.0028)
	if keeper:
		_make_keeper_staff(leather, seams)
	else:
		_make_weaver_staff(leather)


func _make_hand(wrist: Node3D, skin: Material, leather: Material, i: int) -> void:
	var side := -1.0 if i == 0 else 1.0
	Sculpt.fitted(wrist, skin, [[-0.079, 0.034, 0.016, -0.006], [-0.059, 0.044, 0.024, -0.004],
		[-0.028, 0.039, 0.025], [0.011, 0.027, 0.025]], 18)
	if not keeper:
		Sculpt.fitted(wrist, leather, [[-0.018, 0.031, 0.028], [0.005, 0.034, 0.029]], 16)
	for index in range(4):
		var reach := 0.044 - absf(index - 1.25) * 0.005
		var at := Vector3((index - 1.5) * 0.017, -0.063 - (index & 1) * 0.004, -0.006)
		var digit := Sculpt.joint(wrist, at) if i == 1 and not keeper else wrist
		if digit != wrist:
			_fingers.append(digit)
			at = Vector3.ZERO
		Sculpt.sweep(digit, skin, [[at + Vector3(0.0, 0.009, 0.0), 0.0085, 0.009],
			[at + Vector3(0.0, -reach * 0.43, -0.004), 0.0086, 0.008],
			[at + Vector3(0.0, -reach * 0.85, -0.011), 0.0068, 0.006],
			[at + Vector3(0.0, -reach, -0.015), 0.003, 0.004]], Vector3.RIGHT, 8)
	var thumb_site := Vector3(-side * 0.035, -0.033, -0.006)
	var thumb := Sculpt.joint(wrist, thumb_site) if i == 1 and not keeper else wrist
	if thumb != wrist:
		_thumb = thumb
		thumb_site = Vector3.ZERO
	Sculpt.sweep(thumb, skin, [[thumb_site, 0.013, 0.012],
		[thumb_site + Vector3(-side * 0.011, -0.029, -0.007), 0.010, 0.010],
		[thumb_site + Vector3(-side * 0.009, -0.046, -0.011), 0.005, 0.006]], Vector3.RIGHT, 9)
	if i == 1:
		_hand = Marker3D.new()
		_hand.position = Vector3(0.0, -0.105, -0.031)
		wrist.add_child(_hand)


func _make_keeper_staff(leather: Material, seams: Material) -> void:
	_staff = Sculpt.joint(_hands[1], Vector3(0.037, -0.050, -0.012))
	Sculpt.sweep(_staff, seams, [[Vector3(-0.028, -0.795, 0.019), 0.013, 0.016],
		[Vector3(-0.009, -0.414, 0.011), 0.021, 0.020], [Vector3.ZERO, 0.021, 0.026],
		[Vector3(-0.012, 0.335, -0.002), 0.021, 0.024], [Vector3(0.009, 0.486, -0.014), 0.025, 0.027],
		[Vector3(0.046, 0.518, -0.007), 0.029, 0.029], [Vector3(0.079, 0.505, -0.018), 0.014, 0.017]], Vector3.RIGHT, 14)
	Sculpt.fitted(_staff, leather, [[-0.101, 0.026, 0.029], [-0.091, 0.029, 0.031],
		[0.086, 0.027, 0.031], [0.103, 0.023, 0.027]], 18, 0.0015)


func _make_weaver_staff(leather: Material) -> void:
	var wood := Sculpt.pigment(0.35, 0.85, LivingInk.material(&"timber"))
	var brass := Sculpt.pigment(0.63, 0.27, LivingInk.material(&"dry_ground"))
	_staff_core = LivingInk.activity_material(Color("#87BCBE"), 2)
	_staff = Sculpt.joint(_hands[1], Vector3(-0.007, -0.066, -0.026))
	_staff.name = "WeaverStaff"
	Sculpt.sweep(_staff, wood, [[Vector3(0.0, -0.76, -0.029), 0.013, 0.012],
		[Vector3(0.022, -0.47, -0.006), 0.019, 0.016], [Vector3.ZERO, 0.022, 0.021],
		[Vector3(-0.018, 0.29, 0.012), 0.024, 0.021], [Vector3(0.0, 0.50, 0.0), 0.026, 0.027]], Vector3.RIGHT, 16)
	Sculpt.fitted(_staff, leather, [[-0.128, 0.024, 0.024], [-0.081, 0.029, 0.026],
		[0.092, 0.028, 0.026], [0.133, 0.024, 0.024]], 16, 0.0015)
	for band: float in [-0.747, -0.128, 0.121, 0.415, 0.462]:
		Sculpt.fitted(_staff, brass, [[band, 0.023, 0.023], [band + 0.017, 0.028, 0.027],
			[band + 0.029, 0.023, 0.023]], 12)
	for side: float in [-1.0, 1.0]:
		var claw_rings := [[Vector3(0, 0.46, 0), 0.020, 0.021],
			[Vector3(side * 0.047, 0.52, 0.0), 0.020, 0.017],
			[Vector3(side * 0.088, 0.60, 0.0), 0.016, 0.016],
			[Vector3(side * 0.057, 0.704, -0.014), 0.012, 0.011],
			[Vector3(side * 0.016, 0.741, -0.009), 0.003, 0.004]]
		Sculpt.sweep(_staff, brass, claw_rings, Vector3.FORWARD, 12)
	var stone := Sculpt.fitted(_staff, _staff_core, [[0.544, 0.006, 0.006], [0.583, 0.038, 0.035],
		[0.635, 0.038, 0.034], [0.690, 0.004, 0.004]], 6)
	stone.rotation.y = 0.27
	_staff_tip = Marker3D.new()
	_staff_tip.name = "CastingCrown"
	_staff_tip.position = Vector3(0.0, 0.744, -0.009)
	_staff.add_child(_staff_tip)


func _make_cape() -> void:
	_cape = Sculpt.joint(_torso, Vector3(0.0, 1.367, 0.136))
	_cape_material = ShaderMaterial.new()
	_cape_material.shader = CAPE_SHADER
	LivingInk.bind_swatches(_cape_material, {&"palette_swatch": &"character_cloak"})
	const ROWS := 37
	const COLUMNS := 49
	var cape := Sculpt.grid(_cape, _cape_material, ROWS, COLUMNS, func(row: int, col: int) -> Vector3:
		var t := float(row) / (ROWS - 1)
		var u := float(col) / (COLUMNS - 1)
		var angle := u * PI
		var width := lerpf(0.255, 0.458, t) + sin(t * PI) * 0.019
		var hem := 0.83 + 0.13 * sin(angle * 1.65) - 0.039 * sin(angle * 8.0) + u * 0.15
		var folds := (0.006 + 0.045 * t * t) * cos(angle * 7.0 + t * 1.1) + sin(angle * 3.0 - t * 1.5) * t * 0.050
		return Vector3(cos(angle) * width - t * t * 0.105, -t * hem + 0.032 * sin(angle) * (1.0 - t),
			-0.092 + sin(angle) * (0.145 + t * 0.235) + folds))
	cape.extra_cull_margin = 0.5


func _ribbon(parent: Node3D, material: Material, sites: Array, half_width: float) -> void:
	Sculpt.grid(parent, material, sites.size(), 3, func(row: int, col: int) -> Vector3:
		var point: Vector3 = sites[row]
		return point + Vector3((col - 1) * half_width, 0.0, -0.006 - float(col == 1) * 0.005), false, true)


func _pipe(parent: Node3D, material: Material, points: Array, radius: float) -> void:
	var rings: Array = []
	for site in points:
		rings.append([site, radius, radius])
	Sculpt.sweep(parent, material, rings, Vector3.RIGHT, 6)


func casting_origin() -> Vector3:
	return _staff_tip.global_position if _staff_tip else _hand.global_position

func casting_anchor() -> Vector3:
	return _staff.global_position

func animate_actor(delta: float, travel: Vector3, facing: Vector3, reach: float, dodge: float, subdued: bool,
		aim := Vector3.ZERO, airborne := Vector3.ZERO, landing := 0.0) -> void:
	var old_yaw := rotation.y
	var blend := 1.0 - exp(-18.0 * delta)
	if not facing.is_zero_approx():
		var local_facing := get_parent_node_3d().global_basis.inverse() * facing
		rotation.y = lerp_angle(rotation.y, atan2(-local_facing.x, -local_facing.z), blend)
	var horizontal := travel.slide(Vector3.UP)
	var distance := horizontal.length()
	var pace := minf(1.0, distance / maxf(0.001, delta) / 4.15)
	_strength = lerpf(_strength, pace * (1.0 - dodge) * (1.0 - airborne.z), blend)
	if airborne.z == 0.0:
		_phase = fposmod(_phase + distance / lerpf(0.87, 1.55, pace), 1.0)
	if distance > 0.0003:
		_stride_direction = _stride_direction.lerp(global_basis.inverse() * horizontal.normalized(), blend)
	_clock += delta if not subdued else 0.0
	var cycle := _phase * TAU
	var idle := 0.0 if subdued else sin(_clock * 1.75) * (1.0 - _strength) * (1.0 - dodge)
	var sway := sin(cycle) * _strength
	var emphasis := 0.72 if subdued else 1.0
	var bob := (0.012 - cos(cycle * 2.0) * 0.036 * emphasis) * _strength
	var gather := airborne.z * (1.0 - airborne.x) * (1.0 - smoothstep(.32, .97, absf(airborne.y)))
	var brace := landing * landing
	var local_speed := global_basis.inverse() * travel / maxf(delta, .001)
	var lateral := clampf(local_speed.x * .12, -.41, .41)
	_torso_pivot.position = Vector3(idle * .014 + sway * .024, .94 + bob + idle * .007 - dodge * .29 - brace * .142, -.072 * brace)
	_torso_pivot.rotation = Vector3(-_strength * .188 - dodge * 1.03 + reach * .14 - brace * .37 + airborne.x * .24 - gather * .19,
		sway * -.106 - reach * .20, sway * .073 + idle * .014 - reach * .13 + dodge * .27 - lateral * .54)
	_head.rotation = Vector3(dodge * .42 - idle * .032 + brace * .21 - airborne.x * .14,
		-sway * .077 + idle * .11 + reach * .12, sway * -.024 + lateral * .22)
	var blink_phase := fposmod(_clock + 1.21, 5.36)
	var blink := 1.0 - 0.91 * (1.0 - smoothstep(0.018, 0.102, absf(blink_phase - 3.1)))
	for eye in _eyes:
		eye.scale.y = blink
	for i in range(2):
		_animate_leg(i, bob, dodge, airborne, gather, brace)
		_animate_arm(i, cycle, idle, reach, dodge)
		_arms[i].rotation.x += (airborne.x * .54 + gather * .29 - brace * .55) * (1.0 - reach)
		_elbows[i].rotation.x += (gather * .57 + brace * .34) * (1.0 - reach)
		var trailing := sin(cycle + i * PI - .68) * _strength * .045
		_coat_panels[i].rotation = Vector3(_cloth_offset.z * -.27 + trailing - dodge * .11, 0.0, _cloth_offset.x * .24)
	if keeper:
		_staff.quaternion = _hands[1].global_basis.get_rotation_quaternion().inverse() * Quaternion(Vector3.FORWARD, 0.092)
	else:
		var carry := (Vector3.UP - global_basis.x * 0.19 + global_basis.z * (_strength * 0.35 - 0.07)).normalized()
		var direction := -global_basis.z if aim.is_zero_approx() else aim
		var cast_axis := (Vector3.UP * 0.18 + direction).normalized()
		_staff_core.set_shader_parameter(&"charge", reach)
		var axis := carry.slerp(cast_axis, reach * 0.89)
		_staff.quaternion = _hands[1].global_basis.get_rotation_quaternion().inverse() * Quaternion(Vector3.UP, axis)
	if _cape_material != null:
		_update_cloth(delta, local_speed, old_yaw, sway, reach, dodge, subdued, brace)


func _animate_leg(i: int, bob: float, dodge: float, airborne: Vector3, gather: float, brace: float) -> void:
	var sign := -1.0 if i == 0 else 1.0
	var phase := fposmod(_phase + i * 0.5, 1.0)
	var push := 0.64
	var swing := inverse_lerp(push, 1.0, phase)
	var stride := (lerpf(0.34, -0.34, phase / push) if phase < push else lerpf(-0.34, 0.34, smoothstep(0.0, 1.0, swing))) * _strength
	var lift := sin(swing * PI) * 0.163 * _strength if phase >= push else 0.0
	var hip := Vector3(sign * 0.113, HIP_HEIGHT + bob - dodge * .240 - brace * .142, -.07 * brace)
	var ankle := Vector3(sign * (0.121 + dodge * 0.045), 0.083 + lift, sign * 0.022 + dodge * (0.19 + sign * 0.18))
	ankle += _stride_direction * stride
	var stance := phase < push and _strength > .12 and dodge < .15 and airborne.z == 0.0
	if stance:
		var expected := to_global(ankle)
		if not _stance[i] or _planted[i].distance_to(expected) > .22:
			_planted[i] = expected
		var planted := to_local(_planted[i])
		ankle.x = lerpf(ankle.x, planted.x, .87)
		ankle.z = lerpf(ankle.z, planted.z, .87)
	_stance[i] = stance
	if airborne.z > 0.0:
		var knee_drive := .07 + gather * (.21 if i == 0 else .12)
		ankle.y += knee_drive + airborne.x * (.16 if i == 1 else .038)
		ankle.z += sign * (.11 + gather * .14) - .07 * (1.0 - airborne.x)
	var distance := minf(ankle.distance_to(hip), THIGH_LENGTH + SHIN_LENGTH - 0.001)
	var axis := (ankle - hip).normalized()
	var flex := Vector3.FORWARD.slide(axis).normalized()
	var upper := (THIGH_LENGTH * THIGH_LENGTH - SHIN_LENGTH * SHIN_LENGTH + distance * distance) / (2.0 * distance)
	var knee := hip + axis * upper + flex * sqrt(maxf(0.0, THIGH_LENGTH * THIGH_LENGTH - upper * upper))
	ankle = hip + axis * distance
	_thighs[i].position = hip
	_thighs[i].quaternion = Quaternion(Vector3.DOWN, (knee - hip).normalized())
	_shins[i].position = knee
	_shins[i].quaternion = Quaternion(Vector3.DOWN, (ankle - knee).normalized())
	_boots[i].position = ankle
	_boots[i].rotation = Vector3(-lift * 1.9 + dodge * .19 + airborne.x * .66 + gather * .19 - brace * .09, -sign * .085, 0.0)


func _update_cloth(delta: float, speed: Vector3, old_yaw: float, sway: float, reach: float, dodge: float,
		subdued: bool, brace: float) -> void:
	var turn := clampf(angle_difference(old_yaw, rotation.y) / maxf(.008, delta), -4.0, 4.0)
	var gust := sin(_clock * 1.07 + global_position.x * .25) * .11 + sin(_clock * 3.1) * .038
	var acceleration := (speed - _previous_local_speed) / maxf(.008, delta)
	_previous_local_speed = speed
	var drag := Vector3(-speed.x * .065 - turn * .042 + gust,
		clampf(-speed.y * .057, -.24, .38) + brace * .11, clampf(-speed.z * .085, -.09, .56) + .06)
	# A damped hem trails changes in momentum and swings back when the body stops.
	var step := minf(delta, .034)
	if subdued:
		drag = Vector3(0, drag.y * .14, drag.z * .26)
		acceleration = Vector3.ZERO
	_cloth_velocity += ((drag - _cloth_offset) * 31.0 - _cloth_velocity * 6.1 - acceleration.limit_length(30.0) * .22) * step
	_cloth_offset += _cloth_velocity * step
	_cape.rotation.x = _strength * .07 + reach * .07 + dodge * .23
	_cape.rotation.z = -sway * .052
	_cape_material.set_shader_parameter("clock", _clock)
	_cape_material.set_shader_parameter("hem_offset", _cloth_offset)
	_cape_material.set_shader_parameter("flutter", 0.0 if subdued else .34 + _strength * .66 + dodge * .30)


func reset_motion() -> void:
	_stance = [false, false]
	_cloth_offset = Vector3.ZERO
	_cloth_velocity = Vector3.ZERO
	_previous_local_speed = Vector3.ZERO


func _animate_arm(i: int, phase: float, idle: float, reach: float, dodge: float) -> void:
	var sign := -1.0 if i == 0 else 1.0
	var swing := sin(phase + i * PI) * _strength
	_arms[i].rotation = Vector3(-swing * (0.20 if i == 1 and not keeper else 0.61) + dodge * 0.81 + idle * 0.016, sign * 0.035,
		sign * (0.115 + absf(swing) * 0.044))
	_elbows[i].rotation.x = 0.18 + absf(swing) * 0.25 + dodge * 0.63
	_hands[i].rotation = Vector3(-0.025, 0.0, sign * -0.07)
	if keeper and i == 1:
		_arms[i].rotation.x = 0.12 + swing * 0.07
		_elbows[i].rotation.x = 0.47 + idle * 0.07
	if i != 1 or keeper:
		return
	_arms[i].rotation.x = lerpf(_arms[i].rotation.x + 0.27, 1.09, reach)
	_arms[i].rotation.z = lerpf(0.29, 0.05, reach)
	_elbows[i].rotation.x += reach * 0.21
	_hands[i].rotation.x = lerpf(-0.04, -0.36, reach)
	for digit in range(_fingers.size()):
		_fingers[digit].rotation.x = 0.94 + digit * 0.075
		_fingers[digit].rotation.z = (digit - 1.5) * 0.035
	_thumb.rotation.z = -0.39
