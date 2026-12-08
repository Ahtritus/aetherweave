extends Node3D
## Low-poly trial stag with leg pivots and a separate head for attack tells.

const Ink = preload("res://data/living_ink.gd")
var head := Node3D.new()
var legs: Array[Node3D] = []
var _step := 0.0


func _ready() -> void:
	var coat := _mat(Color("#473529"))
	var chest := _mat(Color("#765136"))
	var hoof := _mat(Color("#201c24"))
	var ember := Ink.activity_material(Color("#f18a3b"))
	_sphere(self, Vector3(0, 1.54, 0.05), Vector3(0.65, 0.57, 1.11), coat)
	_sphere(self, Vector3(0, 1.51, -0.65), Vector3(0.59, 0.69, 0.61), chest)
	_sphere(self, Vector3(0, 1.59, 0.86), Vector3(0.46, 0.51, 0.49), coat)
	_rod(self, Vector3(0, 1.69, -0.64), Vector3(0, 2.48, -0.99), 0.47, 0.27, coat)
	add_child(head)
	head.position = Vector3(0, 2.42, -1.0)
	_sphere(head, Vector3(0, 0.08, -0.15), Vector3(0.32, 0.35, 0.51), chest)
	_sphere(head, Vector3(0, -0.11, -0.50), Vector3(0.21, 0.19, 0.29), hoof)
	for side: float in [-1.0, 1.0]:
		_sphere(head, Vector3(0.28 * side, 0.14, -0.27), Vector3.ONE * 0.065, ember)
		_rod(head, Vector3(0.19 * side, 0.21, 0.12), Vector3(0.48 * side, 0.38, 0.26), 0.12, 0.018, chest)
		_antler(side, ember)
		for z: float in [-0.64, 0.73]:
			var leg := Node3D.new()
			add_child(leg)
			legs.append(leg)
			leg.position = Vector3(side * 0.37, 1.36, z)
			var knee := Vector3(0, -0.68, 0.15 if z > 0.0 else -0.07)
			_rod(leg, Vector3.ZERO, knee, 0.22, 0.11, coat)
			_rod(leg, knee, Vector3(0, -1.26, 0.02), 0.10, 0.084, chest)
			_sphere(leg, Vector3(0, -1.25, -0.04), Vector3(0.13, 0.10, 0.18), hoof)


func pose(delta: float, moving: bool, bow: float, quiet: bool) -> void:
	if moving: _step += delta * 12.0
	head.rotation.x = lerpf(head.rotation.x, bow, minf(1.0, delta * 15.0))
	for index in legs.size():
		var stride := sin(_step + PI * (index % 3)) * (0.24 if quiet else 0.62) if moving else 0.0
		legs[index].rotation.x = lerpf(legs[index].rotation.x, stride, minf(1.0, delta * 18.0))


func _antler(side: float, ember: Material) -> void:
	var trunk := [Vector3(0.18, 0.29, 0.08), Vector3(0.35, 0.65, 0.18),
		Vector3(0.58, 1.00, 0.31), Vector3(0.86, 1.28, 0.52), Vector3(1.02, 1.50, 0.58)]
	for joint in range(1, trunk.size()):
		var a: Vector3 = trunk[joint - 1] * Vector3(side, 1, 1)
		var b: Vector3 = trunk[joint] * Vector3(side, 1, 1)
		_rod(head, a, b, 0.098 - joint * 0.014, 0.085 - joint * 0.017, ember)
		if joint < trunk.size() - 1:
			_rod(head, b, b + Vector3(side * 0.05, 0.37, -0.31), 0.053, 0.006, ember)


func _mat(color: Color) -> StandardMaterial3D:
	var material := StandardMaterial3D.new()
	material.albedo_color = color
	material.roughness = 0.9
	return material


func _sphere(parent: Node3D, at: Vector3, size: Vector3, material: Material) -> void:
	var mesh := SphereMesh.new()
	mesh.radius = 1.0
	mesh.height = 2.0
	mesh.radial_segments = 10
	mesh.rings = 6
	var piece := MeshInstance3D.new()
	piece.mesh = mesh
	piece.material_override = material
	piece.position = at
	piece.scale = size
	parent.add_child(piece)


func _rod(parent: Node3D, from: Vector3, to: Vector3, base: float, tip: float, material: Material) -> void:
	var mesh := CylinderMesh.new()
	mesh.bottom_radius = base
	mesh.top_radius = tip
	mesh.height = from.distance_to(to)
	mesh.radial_segments = 7
	mesh.rings = 0
	var piece := MeshInstance3D.new()
	piece.mesh = mesh
	piece.material_override = material
	piece.position = from.lerp(to, 0.5)
	piece.quaternion = Quaternion(Vector3.UP, from.direction_to(to))
	parent.add_child(piece)
