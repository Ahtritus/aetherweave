extends "res://world/clearing.gd"
## Optional Stillwater outfield: a level fighting lane framed by windbreaks.

const BOUNDS := Vector2(20.0, 21.0)
const SPOREWISP_COVER := Vector3(4, 0.89, -7)
const COVER_SIZE := Vector3(2.5, 1.8, 0.95)

var ranged_cover := false
var illustrated_detail := false

func _ready() -> void:
	_random.seed = 6174
	_terrain.name = "OutfieldTerrain"
	_terrain.collision_layer = 1
	_terrain.collision_mask = 0
	add_child(_terrain)
	_lighting()
	_sky_ink.set_shader_parameter(&"aether_sky", illustrated_detail)
	_open_ground()
	if ranged_cover: _ranged_cover()
	_field_cover()
	if illustrated_detail:
		_illustrated_windbreaks()
	else:
		_windbreaks()
	LibraryScenery.plant_pines(self, 61743, -26.0)
	_horizon()
	_ambient_life()
	set_latent_aether(true)
	_pose_swallows()


func _ranged_cover() -> void:
	var stone := Geometry.ink(0.47, 0.27, 0.0, 0.0, &"stone", &"moss")
	var cap := Geometry.ink(0.61, 0.20, 0.0, 0.0, &"stone")
	Geometry.collision(_terrain, COVER_SIZE, SPOREWISP_COVER)
	for row in 3:
		var split := -0.16 if row % 2 == 0 else 0.16
		var edges := [-COVER_SIZE.x * 0.5, split, COVER_SIZE.x * 0.5]
		for column in 2:
			var offset := Vector3((edges[column] + edges[column + 1]) * 0.5, (row - 1) * 0.57, 0.0)
			var course := BoxMesh.new()
			course.size = Vector3(edges[column + 1] - edges[column] - 0.022, 0.55, COVER_SIZE.z)
			Geometry.node(self, course, stone, SPOREWISP_COVER + offset)
	var coping := BoxMesh.new()
	coping.size = Vector3(2.54, 0.16, 1.0)
	Geometry.node(self, coping, cap, SPOREWISP_COVER + Vector3.UP * 0.84)


func meadow_height(p: Vector2) -> float:
	var edge := smoothstep(21.0, 38.0, maxf(absf(p.x), absf(p.y)))
	return -0.009 + edge * (1.8 + 0.6 * sin(p.x * 0.23) + 0.5 * cos(p.y * 0.28))

func disturb_water(_at: Vector3) -> void:
	pass


func is_natural_water_contact(_point: Vector3, _body: Object) -> bool:
	return false


func _update_timber_ink() -> void:
	pass

func _open_ground() -> void:
	var ground := Geometry.Batch.new()
	for x in range(-60, 60, 3):
		for z in range(-60, 60, 3):
			ground.quad(_soil_point(Vector2(x,z)), _soil_point(Vector2(x+3,z)),
				_soil_point(Vector2(x+3,z+3)), _soil_point(Vector2(x,z+3)), 0.97)
	Geometry.node(self, ground.build(), Geometry.meadow_ink(true, illustrated_detail), Vector3.ZERO, false)
	# Flat, predictable collision under the entire playable lane.
	Geometry.collision(_terrain, Vector3(42, 0.4, 44), Vector3(0,-0.21,0))
	for side in [-1.0, 1.0]:
		Geometry.collision(_terrain, Vector3(0.6,6,44), Vector3(side*20.8,2,0))
		Geometry.collision(_terrain, Vector3(42,6,0.6), Vector3(0,2,side*21.8))
	var shale := Geometry.ink(0.48,0.19,0.0,0.0,&"stone",&"moss")
	var library_rocks: Array[Mesh] = []
	if illustrated_detail:
		library_rocks = LibraryScenery.meshes(LibraryScenery.STONES)
	var index := 0
	for site in [Vector3(-8,1.4,-3),Vector3(9,1.6,-8),Vector3(-12,1.9,-15),
		Vector3(12,1.2,5),Vector3(-13,0.9,11)]:
		var mesh: Mesh = library_rocks[index % library_rocks.size()] if illustrated_detail else _rock_mesh(int(absf(site.x)*17))
		var rise: float = -0.04 if illustrated_detail else site.y * 0.27
		_placed_rock(mesh, shale, Vector3(site.x,rise,site.z),site.y)
		index += 1
		Geometry.collision(_terrain,Vector3(site.y*1.46,site.y*0.94,site.y*1.25),
			Vector3(site.x,site.y*0.32,site.z))

func _field_cover() -> void:
	var tuft := Grove._tuft(_random,0)
	var distant := Grove._tuft(_random,0,2,3)
	for cx in range(-4,4):
		for cz in range(-4,4):
			var center := Vector3((cx+0.5)*5,0,(cz+0.5)*5)
			var placements: Array[Transform3D] = []
			var tones := PackedFloat32Array()
			for i in 280:
				var p := Vector2((cx+_random.randf())*5,(cz+_random.randf())*5)
				if illustrated_detail and sin(p.x * 1.18 + sin(p.y * 0.8)) + cos(p.y * 1.34) < -0.8:
					continue
				# Shorter grass in the center keeps staff crowns and incoming bolts legible.
				var size := _random.randf_range(0.50,0.90) * (0.62 if absf(p.x)<5.5 else 1.0)
				placements.append(Transform3D(Basis(Vector3.UP,_random.randf()*TAU).scaled_local(Vector3.ONE*size),
					Vector3(p.x,0.0,p.y)-center))
				tones.append(_random.randf_range(0.63,1.0))
			Grove._cover_chunk(self,tuft,_grass_ink,placements,tones,center,0.0,16.0)
			Grove._cover_chunk(self,distant,_grass_ink,placements,tones,center,16.0,36.0)

func _windbreaks() -> void:
	var bark := Geometry.ink(0.21,0.3,0.6,0.0,&"bark")
	var crowns := [Grove._crown_mesh(9, 6, 20), Grove._crown_mesh(10, 7, 24), Grove._crown_mesh(8, 7, 20)]
	var trunks: Array[Transform3D] = []
	var crown_a: Array[Transform3D] = []
	var crown_b: Array[Transform3D] = []
	var crown_c: Array[Transform3D] = []
	var crown_groups := [crown_a,crown_b,crown_c]
	var tones := PackedFloat32Array()
	var crown_tones := PackedFloat32Array()
	var trunk := CylinderMesh.new()
	trunk.bottom_radius=0.20
	trunk.top_radius=0.10
	trunk.height=1.0
	trunk.radial_segments=9
	trunk.rings=0
	for i in 52:
		var angle := TAU*i/52.0
		var site := Vector3(cos(angle)*_random.randf_range(24,29),0,sin(angle)*_random.randf_range(25,30))
		site.y=meadow_height(Vector2(site.x,site.z))
		var height := _random.randf_range(5.0,8.0)
		trunks.append(Transform3D(Basis.IDENTITY.scaled(Vector3(1,height*0.76,1)),site+Vector3.UP*height*0.38))
		tones.append(1.0)
		crown_tones.append(1.0)
		for j in 3:
			crown_groups[(i+j)%3].append(Transform3D(Basis.IDENTITY.scaled(Vector3(2.0+0.25*j,1.6,1.9+0.3*j)),
				site+Vector3(_random.randf_range(-1,1),height-0.7*j,_random.randf_range(-1,1))))
	Geometry.instances(self,trunk,bark,trunks,tones)
	for i in 3:
		Geometry.instances(self, crowns[i], _crown_ink, crown_groups[i], crown_tones).add_to_group("canopy_cover")


func _illustrated_windbreaks() -> void:
	var sites: Array[Vector3] = []
	for index in 21:
		var angle := TAU * index / 21.0
		var spread := 25.8 + 2.6 * sin(index * 2.4)
		sites.append(Vector3(cos(angle) * spread, 6.5 + sin(index * 1.3) * 1.5, sin(angle) * spread))
	_branch_ink = Grove.plant(self, null, _leaf_ink, _crown_ink, sites, true, meadow_height)
	var random := RandomNumberGenerator.new()
	random.seed = 7609
	var flowers := Grove._tuft(random, 2)
	for border in [-1.0, 1.0]:
		var patches: Array[Transform3D] = []
		var tones := PackedFloat32Array()
		for index in 72:
			var location := Vector3(border * (10.5 + pow(random.randf(), 1.5) * 8.1), 0.01,
				random.randf_range(-19.0, 19.0))
			var scale := random.randf_range(0.38, 0.73)
			patches.append(Transform3D(Basis(Vector3.UP, random.randf_range(0.0, TAU)).scaled(Vector3.ONE * scale), location))
			tones.append(random.randf_range(0.76, 1.0))
		var blooms := Geometry.instances(self, flowers, _grass_ink, patches, tones, false)
		blooms.visibility_range_end = 31.0
