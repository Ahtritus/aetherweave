extends RefCounted
## Modelled brows, cheekbones and jaw profiles with surface-anchored portrait lines.

const LivingInk := preload("res://data/living_ink.gd")
const Sculpt := preload("res://actors/sculpt.gd")
const PROFILE := [
	[-0.156, 0.018, 0.045, 0.043, -0.035],
	[-0.141, 0.060, 0.079, 0.061, -0.035],
	[-0.114, 0.088, 0.099, 0.082, -0.026],
	[-0.081, 0.112, 0.110, 0.102, -0.018],
	[-0.042, 0.132, 0.117, 0.116, -0.006],
	[0.004, 0.140, 0.114, 0.123, 0.004],
	[0.047, 0.139, 0.113, 0.132, 0.005],
	[0.092, 0.132, 0.112, 0.129, 0.009],
	[0.135, 0.112, 0.092, 0.105, 0.016],
	[0.166, 0.077, 0.067, 0.085, 0.020],
	[0.185, 0.010, 0.015, 0.019, 0.026],
]


static func build(head: Node3D, keeper: bool) -> Array[Node3D]:
	var skin := Sculpt.pigment(0.76 if keeper else 0.85, 0.14, LivingInk.material(&"skin"))
	var warm_shadow := Sculpt.pigment(0.47, 0.24, LivingInk.material(&"skin"))
	var ink := Sculpt.pigment(0.13, 0.08)
	var white := Sculpt.pigment(0.82, 0.0)
	var hair := Sculpt.pigment(0.34 if keeper else 0.16, 0.55)
	var scalp := Sculpt.pigment(0.29 if keeper else 0.13, 0.70)
	var highlight := Sculpt.pigment(0.43 if keeper else 0.22, 0.33)
	var brows := Sculpt.pigment(0.29 if keeper else 0.14, 0.12)
	const VERTICAL := 53
	const AROUND := 48
	Sculpt.grid(head, skin, VERTICAL, AROUND, func(row: int, col: int) -> Vector3:
		var y := lerpf(-0.156, 0.185, float(row) / (VERTICAL - 1))
		var section := _section(y)
		var angle := float(col) / AROUND * TAU
		var x := section.x * sin(angle)
		var z := (_face(x, y) if cos(angle) >= 0.0 else section.w - cos(angle) * section.z)
		return Vector3(x, y, z), true, false, true)
	var eyes: Array[Node3D] = []
	for sign in [-1.0, 1.0]:
		var side: float = sign
		var ear := Sculpt.oval(head, skin, Vector3(side * 0.137, -0.028, 0.021), Vector3(0.022, 0.040, 0.033))
		ear.rotation.z = side * 0.24
		Sculpt.oval(head, warm_shadow, Vector3(side * 0.148, -0.025, 0.000), Vector3(0.014, 0.024, 0.013))
		Sculpt.oval(head, skin, Vector3(side * 0.149, -0.038, -0.010), Vector3(0.010, 0.013, 0.010))
		var center := Vector3(side * 0.058, 0.025, 0.0)
		center.z = _face(center.x, center.y)
		var eye := Sculpt.joint(head, center)
		eyes.append(eye)
		_eye_patch(eye, center, ink, side, 1.0 if keeper else 1.10)
		_eye_patch(eye, center, white, side, 0.69 if keeper else 0.78)
		var iris := Sculpt.oval(eye, brows, Vector3(-side * 0.004, 0.0, -0.010), Vector3(0.011, 0.010, 0.005))
		iris.rotation.y = side * -0.32
		Sculpt.oval(eye, ink, Vector3(-side * 0.006, 0.0, -0.015), Vector3(0.006, 0.008, 0.003))
		Sculpt.oval(eye, white, Vector3(-side * 0.008, 0.004, -0.017), Vector3(0.0025, 0.0028, 0.0013))
		_stroke(head, brows, [Vector2(side * 0.021, 0.056), Vector2(side * 0.048, 0.065),
			Vector2(side * 0.076, 0.063), Vector2(side * 0.097, 0.054)], [0.003, 0.006, 0.005, 0.001])
		_stroke(head, warm_shadow, [Vector2(side * 0.009, -0.029), Vector2(side * 0.019, -0.035),
			Vector2(side * 0.024, -0.030)], [0.001, 0.0025, 0.001])
		if keeper:
			_stroke(head, warm_shadow, [Vector2(side * 0.064, 0.007), Vector2(side * 0.084, 0.006),
				Vector2(side * 0.106, 0.014)], [0.001, 0.002, 0.0005])
			_stroke(head, warm_shadow, [Vector2(side * 0.092, 0.029), Vector2(side * 0.112, 0.024),
				Vector2(side * 0.120, 0.016)], [0.001, 0.002, 0.0005])
			_stroke(head, warm_shadow, [Vector2(side * 0.044, -0.043), Vector2(side * 0.056, -0.058),
				Vector2(side * 0.059, -0.074)], [0.001, 0.0026, 0.0004])
		else:
			_stroke(head, warm_shadow, [Vector2(side * 0.072, -0.016), Vector2(side * 0.096, -0.030),
				Vector2(side * 0.112, -0.036)], [0.001, 0.0027, 0.0005])
	_stroke(head, ink, [Vector2(-0.025, -0.073), Vector2(-0.010, -0.076), Vector2(0.0, -0.075),
		Vector2(0.015, -0.076), Vector2(0.027, -0.071)], [0.001, 0.0025, 0.003, 0.0025, 0.001])
	_stroke(head, warm_shadow, [Vector2(-0.016, -0.088), Vector2(0.0, -0.090),
		Vector2(0.019, -0.086)], [0.001, 0.002, 0.001])
	_make_hair(head, scalp, hair, highlight, keeper)
	if keeper:
		_make_beard(head, hair, highlight)
	else:
		_stroke(head, warm_shadow, [Vector2(-0.105, -0.012), Vector2(-0.098, -0.029),
			Vector2(-0.090, -0.042)], [0.0008, 0.0025, 0.0006])
		var stud := Sculpt.oval(head, Sculpt.pigment(0.56, 0.10, LivingInk.material(&"dry_ground")),
			Vector3(-0.147, -0.056, -0.014), Vector3(0.008, 0.010, 0.006))
		stud.rotation.z = 0.25
	return eyes


static func _section(y: float) -> Vector4:
	for index in range(1, PROFILE.size()):
		var upper: Array = PROFILE[index]
		if y <= upper[0] or index == PROFILE.size() - 1:
			var lower: Array = PROFILE[index - 1]
			var t := clampf(inverse_lerp(lower[0], upper[0], y), 0.0, 1.0)
			return Vector4(lower[1], lower[2], lower[3], lower[4]).lerp(Vector4(upper[1], upper[2], upper[3], upper[4]), t)
	return Vector4.ZERO


static func _face(x: float, y: float) -> float:
	var section := _section(y)
	var w := sqrt(maxf(0.0, 1.0 - pow(x / section.x, 2.0)))
	var nose := 0.053 * exp(-pow(x / 0.021, 2.0) - pow((y + 0.014) / 0.029, 2.0))
	var bridge := 0.021 * exp(-pow(x / 0.023, 2.0) - pow((y - 0.028) / 0.046, 2.0))
	var cheek := 0.020 * exp(-pow((absf(x) - 0.076) / 0.040, 2.0) - pow((y + 0.015) / 0.020, 2.0))
	var eyelid := 0.008 * exp(-pow((absf(x) - 0.061) / 0.028, 2.0) - pow((y - 0.026) / 0.012, 2.0))
	var brow := 0.009 * exp(-pow((absf(x) - 0.055) / 0.046, 2.0) - pow((y - 0.056) / 0.016, 2.0))
	var jaw_plane := 0.012 * exp(-pow((absf(x) - 0.057) / 0.040, 2.0) - pow((y + 0.081) / 0.033, 2.0))
	return section.w - (w * section.y + cheek + nose + bridge + brow - eyelid - jaw_plane)


static func _stroke(parent: Node3D, material: Material, points: Array, widths: Array) -> void:
	var sections: Array = []
	for index in range(points.size()):
		var point: Vector2 = points[index]
		sections.append([Vector3(point.x, point.y, _face(point.x, point.y) - 0.002), widths[index], 0.002])
	Sculpt.sweep(parent, material, sections, Vector3.UP, 6)


static func _eye_patch(parent: Node3D, center: Vector3, material: Material, side: float, size: float) -> void:
	Sculpt.grid(parent, material, 2, 24, func(row: int, col: int) -> Vector3:
		var angle := float(col) / 24.0 * TAU
		var width := (0.025 + 0.002 * sin(angle)) * size
		var x := cos(angle) * width
		var height := 0.013 if sin(angle) >= 0.0 else 0.009
		var y := (sin(angle) * height * (0.74 + 0.26 * absf(sin(angle))) + x * side * 0.17) * size
		var ring := 0.005 if row == 0 else 1.0
		var surface := _face(center.x + x * ring, center.y + y * ring)
		return Vector3(x * ring, y * ring, surface - center.z - lerpf(0.006, 0.003, size)), true, true)


static func _make_hair(head: Node3D, scalp: Material, hair: Material, light: Material, keeper: bool) -> void:
	const ROWS := 20
	const COLS := 36
	Sculpt.grid(head, scalp, ROWS, COLS, func(row: int, col: int) -> Vector3:
		var a := float(col) / COLS * TAU
		var edge := (0.99 if keeper else 1.32) + 0.93 * (1.0 - smoothstep(-0.75, 0.85, cos(a)))
		var angle := lerpf(0.035, edge + 0.09 * sin(a * 3.0 + 0.6), float(row) / (ROWS - 1))
		return Vector3(sin(a) * sin(angle) * 0.150, 0.021 + cos(angle) * 0.183,
			0.025 - cos(a) * sin(angle) * 0.155), true, true)
	for i in range(8):
		var a := lerpf(-1.0, 1.0, float(i) / 7.0)
		var reach := (0.085 + absf(a) * 0.029) if keeper else (0.030 + absf(a - 0.39) * 0.068)
		var skew := (0.051 if keeper else 0.081) * (1.0 - absf(a) * 0.55)
		var root := Vector3(a * 0.102 - 0.025, 0.164 - a * a * 0.023, 0.012 - absf(a) * 0.031)
		Sculpt.sweep(head, light if i % 3 == 0 else hair, [
			[root, 0.017, 0.010],
			[root + Vector3(0.016, 0.026 + sin(i * 1.7) * 0.004, -0.055), 0.022, 0.014],
			[Vector3(a * 0.126 + skew * 0.36, 0.137 - a * a * 0.017, -0.123 + a * a * 0.042), 0.023, 0.012],
			[Vector3(a * 0.136 + skew, reach + 0.045, -0.133 + a * a * 0.051), 0.015, 0.009],
			[Vector3(a * 0.138 + skew * 1.16, reach, -0.126 + a * a * 0.047), 0.001, 0.001],
		], Vector3.RIGHT, 12, 2)
	for i in range(15):
		var a := lerpf(0.86, TAU - 0.86, float(i) / 14.0)
		var radial := Vector3(sin(a), 0.0, -cos(a))
		var edge := Vector3.RIGHT.rotated(Vector3.UP, -a)
		var back := (1.0 + radial.z) * 0.5
		var tip := -0.035 - back * (0.058 if keeper else 0.026) + sin(i * 3.3) * 0.019
		Sculpt.sweep(head, light if i % 4 == 1 else hair, [
			[radial * 0.066 + Vector3(0.0, 0.175, 0.03), 0.019, 0.012],
			[radial * 0.121 + Vector3(0.0, 0.139, 0.03), 0.033, 0.014],
			[radial * 0.148 + Vector3(0.0, 0.063, 0.03), 0.021, 0.009],
			[radial * 0.141 + Vector3(0.0, 0.002, 0.03), 0.016, 0.008],
			[radial * 0.104 + edge * 0.024 + Vector3(0.0, tip, 0.03), 0.001, 0.001],
		], edge, 8, 2)


static func _make_beard(head: Node3D, hair: Material, light: Material) -> void:
	Sculpt.grid(head, hair, 15, 36, func(row: int, col: int) -> Vector3:
		return _beard_surface(lerpf(-1.0, 1.0, col / 35.0), row / 14.0), false, true)
	for i in 16:
		var u := lerpf(-0.94, 0.94, i / 15.0)
		var strand: Array = []
		for t: float in [0.15 + 0.045 * (i % 3), 0.33, 0.57, 0.83 - 0.06 * (i % 4)]:
			var point := _beard_surface(u, t) + Vector3(0, 0, -0.002)
			strand.append([point, 0.0035 * sin(t * PI), 0.0018])
		Sculpt.sweep(head, light if i % 4 == 0 else hair, strand, Vector3.RIGHT, 6)
	for side: float in [-1.0, 1.0]:
		_stroke(head, hair, [Vector2(side * 0.007, -0.046), Vector2(side * 0.026, -0.051),
			Vector2(side * 0.043, -0.055), Vector2(side * 0.052, -0.066)], [0.002, 0.006, 0.005, 0.001])


static func _beard_surface(u: float, t: float) -> Vector3:
	var edge := absf(u)
	var top := -0.092 + 0.063 * pow(edge, 1.7)
	var bottom := -0.184 + 0.061 * edge
	var y := lerpf(bottom, top, t)
	var x := u * lerpf(0.044, 0.126, t)
	var underside := -0.071 + 0.029 * edge
	var z := lerpf(underside, _face(x, y), smoothstep(0.12, 0.80, t)) - 0.006 - sin(t * PI) * (0.035 - edge * 0.019)
	return Vector3(x, y, z)
