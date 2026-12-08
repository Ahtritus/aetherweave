extends RefCounted

const Geometry = preload("res://world/ink_geometry.gd")
const Masonry = preload("res://world/masonry.gd")
const Scenery = preload("res://world/library_scenery.gd")
const Trailhead := Vector3(-1.8, 0.0, -23.0)
const Bend := Vector3(4.2, 2.60, -34.5)
const Summit := Vector3(-1.9, 5.55, -45.7)
const Cottage := Vector3(-3.8, 5.61, -48.2)
const Stone := Vector3(2.1, 5.14, -43.75)


static func height_at(z: float) -> float:
	return clampf((-z - 25.0) * 0.274, 0.0, 5.61)


static func build(parent: Node3D, swatches: Dictionary) -> Node3D:
	var hill := Node3D.new()
	hill.name = "HillPath"
	parent.add_child(hill)
	var surface := Geometry.Batch.new(true)
	for x in range(-15, 15):
		for z in range(-53, -25):
			surface.quad(_ground(x, z), _ground(x, z + 1), _ground(x + 1, z + 1), _ground(x + 1, z),
				0.87 + 0.045 * sin(x * 0.57 + z * 0.39))
	var meadow := Geometry.ink(0.54, 0.23, 0.0, 0.0, &"grass", &"grass_shadows")
	Geometry.LivingInk.apply_swatches(meadow, swatches)
	var slope := Geometry.node(hill, surface.build(), meadow, Vector3.ZERO, false)
	slope.create_trimesh_collision()
	var lane := Curve3D.new()
	for point: Vector3 in [Trailhead, Vector3(-4, 0, -26), Vector3(-0.6, 0, -30), Bend,
		Vector3(2, 0, -38), Vector3(-1.4, 0, -42), Summit]:
		lane.add_point(Vector3(point.x, height_at(point.z), point.z))
	var path := Geometry.Batch.new()
	var length := lane.get_baked_length()
	for index in ceili(length / 0.45):
		var distance := index * 0.45
		var start := lane.sample_baked(distance)
		var finish := lane.sample_baked(minf(length, distance + 0.45))
		var side := (finish - start).cross(Vector3.UP).normalized() * (0.9 + 0.13 * sin(distance * 0.31))
		path.quad(_trail_point(start - side), _trail_point(start + side), _trail_point(finish + side),
			_trail_point(finish - side), 0.86 + 0.035 * sin(distance * 0.78))
	var dirt := Geometry.ink(0.64, 0.14, 0.0, 0.0, &"dirt_path", &"soil")
	Geometry.LivingInk.apply_swatches(dirt, swatches)
	Geometry.node(hill, path.build(), dirt, Vector3.ZERO, false)
	var walls := StaticBody3D.new()
	hill.add_child(walls)
	for x in [-15.0, 15.0]:
		Geometry.collision(walls, Vector3(0.5, 14, 29), Vector3(x, 3, -39))
	Geometry.collision(walls, Vector3(30, 5, 0.5), Vector3(0, 7.8, -53))
	var rock := Geometry.ink(0.54, 0.29, 0.0, 0.0, &"stone", &"moss")
	var standing := Geometry.box(hill, Vector3(0.7, 1.35, 0.52), Stone + Vector3.UP * 0.5, rock)
	standing.rotation.z = -0.13
	for marker: Vector2 in [Vector2(-3.03, -24.7), Vector2(-4.9, -26.4), Vector2(-1.14, -29.7),
		Vector2(5.31, -34.6), Vector2(2.80, -38.1), Vector2(-2.4, -42.1)]:
		var post := _ground(marker.x, marker.y)
		for layer in 3:
			var width := 0.44 - layer * 0.11
			var cairn := Geometry.cylinder(hill, post + Vector3.UP * (0.08 + 0.13 * layer),
				width * 0.49, width * 0.43, 0.14, rock, 6)
			cairn.rotation.y = marker.x + 0.7 * layer
	var pines := Scenery.meshes(Scenery.PINES)
	var needles := ShaderMaterial.new()
	needles.shader = preload("res://world/forest_wash.gdshader")
	needles.set_shader_parameter(&"palette_swatch", Color("#3a665f"))
	for index in 27:
		var side := -1.0 if index % 2 == 0 else 1.0
		var z := -26.0 - (index % 14) * 2.05
		var x := side * (12.0 + sin(index * 1.8) * 1.6)
		var tree := Geometry.node(hill, pines[index % pines.size()], needles, _ground(x, z), false)
		tree.scale = Vector3.ONE * (1.36 + float(index % 5) * 0.12)
		tree.rotation.y = index * 1.94
	return hill


static func _ground(x: float, z: float) -> Vector3:
	return Vector3(x, height_at(z) - 0.019, z)


static func _trail_point(at: Vector3) -> Vector3:
	return Vector3(at.x, height_at(at.z) + 0.006, at.z)
