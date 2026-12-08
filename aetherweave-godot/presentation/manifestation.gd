extends Node3D
## Event-driven geometry. All transient objects are children of their manifestation.
const LivingInk := preload("res://data/living_ink.gd")
const Sigils := preload("res://presentation/sigil_geometry.gd")
const SIGIL_INK := preload("res://presentation/sigil_ink.gdshader")
static var _sigil_materials := {}
static var _fire_body: ArrayMesh
static var _water_ribbon_mesh: ArrayMesh
var plan: Dictionary
var phase: String
var age := 0.0
var life := 0.5
var spin := Node3D.new()
var ink: ShaderMaterial
var bright: ShaderMaterial
var accent: ShaderMaterial
var particles: CPUParticles3D
var reduced := false
var veil: ShaderMaterial
var halo: OmniLight3D
var _halo_pigment := Color.WHITE
var strength_scale := 1.0
var contact_root: Node3D
var full_particle_count := 0
var elapsed_motion := 0.0
var fold: MeshInstance3D
var trace: ShaderMaterial
var _ring_intensity := 0.0
var _caster: WeakRef
var _formation_time := 0.0
var _seal_start_scale := 0.15
var _seal_end_scale := 0.15
var flow_materials: Array[ShaderMaterial] = []
var _pressure_wave: MeshInstance3D
var _particle_budget := 64
var _light_budget := true

func setup(p: Dictionary, kind: String, direction: Vector3, quiet: bool, formation_time := 0.0) -> void:
	plan = p
	phase = kind
	reduced = quiet
	strength_scale = sqrt(float(p.get("magnitude",1.0)))
	var palette := Color("#D9DCD9") if p.essence == "force" else LivingInk.magic(p.essence)
	ink = material(palette.darkened(0.73))
	bright = material(palette.lightened(0.67))
	accent = material(palette)
	add_child(spin)
	if direction.length_squared() > 0.01 and kind != "ring":
		global_basis = direction_basis(direction)
	match kind:
		"aftermath":
			life = 0.85
			accent = material(Color("#b2b9b9"))
			sparks(18,1.2,false)
			particles.gravity = Vector3.UP*2.7
			particles.lifetime=0.8
		"seal":
			_formation_time = formation_time
			life = INF if _formation_time > 0.0 else 0.31
			var glyph := inscribe(palette, 0.59 * strength_scale, false, not reduced and strength_scale >= 1.4)
			if _formation_time > 0.0:
				trace = glyph.material_override.duplicate()
				glyph.material_override = trace
				if fold: fold.material_override = trace
				spin.scale = Vector3.ONE * 0.15
			sparks(12, 1.0, false)
		"bolt":
			# The field ends the projectile on collision, range expiry or reset.
			life = INF
			match str(plan.get("shape", "")):
				"slash": fluid_crescent(palette)
				"spear": ice_lance(palette)
				_:
					if p.essence == "heat":
						fire_projectile(palette)
					else:
						flow_projectile(palette)
						var core := SphereMesh.new()
						core.radius = 0.095
						core.height = core.radius * 2.0
						core.radial_segments = 16
						core.rings = 8
						mesh_node(core, bright).scale = Vector3(1.0, 1.0, 1.36) * strength_scale
			sparks(30, 1.2, true)
		"wall":
			life = INF
			flow_wall(palette, float(p.get("width", 3.0)), float(p.get("height", 2.0)))
			sparks(36, 0.8, true)
			particles.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
			particles.emission_box_extents = Vector3(float(p.get("width", 3.0)) * 0.5, float(p.get("height", 2.0)) * 0.5, 0.12)
			particles.position.y = float(p.get("height", 2.0)) * 0.5
		"push":
			life = 0.55
			pressure_front(palette)
			sparks(24, 3.0, false)
		"light":
			life = INF
			var orb := SphereMesh.new()
			orb.radius = 0.085
			orb.height = 2.0 * orb.radius
			orb.radial_segments = 16
			orb.rings = 8
			mesh_node(orb, bright)
			halo = OmniLight3D.new()
			_halo_pigment = Color.WHITE.lerp(palette, 0.48)
			halo.light_color = _halo_pigment
			halo.light_energy = 0.78 * float(p.strength) / 90.0
			halo.omni_range = float(p.radius)
			add_child(halo)
		"impact":
			life = 1.15
			var heavy := is_heavy_contact(p)
			var impact_size := maxf(strength_scale, float(p.get("radius", 0.0)) * 0.65) if p.essence == "heat" else strength_scale
			var glyph := inscribe(palette, 0.39 * impact_size, false, false)
			glyph.position.z = -0.018
			trace = glyph.material_override.duplicate()
			trace.set_shader_parameter(&"opacity", 0.48)
			glyph.material_override = trace
			contact_root=Node3D.new()
			add_child(contact_root)
			contact_root.position.z=-0.024
			contact_mark(p.essence)
			sparks(42 if heavy else 23, 4.3 if p.essence != "water" else 3.2, false)
			if heavy:
				particles.spread = 83.0
				var wave_ink := sigil_material(palette).duplicate() as ShaderMaterial
				wave_ink.set_shader_parameter(&"opacity", 0.0)
				_pressure_wave = mesh_node(Sigils.ring_trace(p.essence), wave_ink)
				_pressure_wave.name = "PressureWave"
				_pressure_wave.reparent(self, false)
				_pressure_wave.rotation.x = PI * 0.5
				_pressure_wave.position.z = -0.045
			if p.essence != "force": mantle(0.28,0.31*strength_scale,palette)
		"ring":
			life = INF
			var radius := float(p.radius)
			trace = sigil_material(palette).duplicate()
			trace.set_shader_parameter(&"opacity", 0.0)
			var guide := mesh_node(Sigils.ring_trace(p.essence), trace)
			guide.scale = Vector3.ONE * radius
			if p.essence == "water":
				water_ribbon(radius, palette)
			else:
				mantle(radius, 0.70 * strength_scale, palette)
			if float(p.get("inner_radius", radius)) == 0.0:
				var disc := PlaneMesh.new()
				disc.size = Vector2.ONE * radius * 2.0
				var wash := flow_surface(palette, 0.0, 4.0)
				wash.set_shader_parameter("opacity", 0.0)
				mesh_node(disc, wash).position.y = .022
			if veil: veil.set_shader_parameter(&"opacity", 0.0)
			sparks(55, 0.7, true)
			particles.emission_shape = CPUParticles3D.EMISSION_SHAPE_RING
			particles.emission_ring_axis = Vector3.UP
			particles.emission_ring_radius = radius+0.10
			particles.emission_ring_inner_radius = radius-0.10
			particles.emission_ring_height = 0.12
			particles.emitting = false
	if not OS.has_feature("web") and phase in ["bolt","impact","ring","wall","push"]:
		halo=OmniLight3D.new()
		halo.visible=not reduced
		_halo_pigment = Color.WHITE.lerp(palette, 0.64)
		halo.light_color = _halo_pigment
		halo.light_energy=0.0 if phase=="ring" else (0.90 if phase == "impact" and is_heavy_contact(plan) else 0.58)
		halo.omni_range=3.0
		halo.position.y=0.45
		add_child(halo)

static func is_heavy_contact(working: Dictionary) -> bool:
	return working.get("shape") == "sphere" or float(working.get("magnitude", 1.0)) >= 2.0

static func direction_basis(direction: Vector3) -> Basis:
	var axis := direction.normalized()
	var up := Vector3.RIGHT if absf(axis.dot(Vector3.UP)) > 0.99 else Vector3.UP
	return Basis.looking_at(axis, up)

func align_impact_spray(incident: Vector3) -> void:
	var outward := -global_basis.z
	var rebound := (outward + incident.slide(outward) * 0.90).normalized()
	particles.direction = global_basis.inverse() * rebound

func set_light_chroma(amount: float) -> void:
	if halo:
		var value := _halo_pigment.get_luminance()
		halo.light_color = Color(value, value, value).lerp(_halo_pigment, amount)

func follow_caster(caster: Node3D) -> void:
	if caster.has_method("casting_origin"):
		_caster = weakref(caster)

func finish_formation(launched: bool) -> void:
	if phase != "seal" or _formation_time <= 0.0:
		return
	if _caster:
		var caster: Node3D = _caster.get_ref()
		if caster:
			global_position = caster.call("casting_origin")
	_caster = null
	phase = "seal_settle"
	_seal_start_scale = spin.scale.x
	_seal_end_scale = maxf(_seal_start_scale, 1.12) if launched else 0.10
	age = 0.0
	life = 0.10 if launched else 0.14
	particles.emitting = false

func sigil_material(colour: Color) -> ShaderMaterial:
	if not _sigil_materials.has(colour):
		var material := ShaderMaterial.new()
		material.shader = SIGIL_INK
		material.set_shader_parameter(&"dye", colour)
		_sigil_materials[colour] = material
	return _sigil_materials[colour]

func inscribe(colour: Color, radius: float, horizontal: bool, with_fold: bool) -> MeshInstance3D:
	var material := sigil_material(colour)
	var plate := mesh_node(Sigils.plate(plan.essence, horizontal), material)
	plate.scale = Vector3.ONE * radius
	if with_fold:
		fold = mesh_node(Sigils.projection(), material)
		fold.scale = Vector3.ONE * (radius * 1.49)
		fold.rotation.x = 0.35
		fold.position.z = -radius * 0.16
	return plate

func mantle(radius: float, height: float, tint: Color) -> void:
	var surface := SurfaceTool.new()
	surface.begin(Mesh.PRIMITIVE_TRIANGLES)
	for layer in (2 if phase == "ring" else 1):
		for i in 96:
			for corner: Vector2 in [Vector2(0, 0), Vector2(0, 1), Vector2(1, 1), Vector2(0, 0), Vector2(1, 1), Vector2(1, 0)]:
				var u := (i + corner.x) / 96.0
				var angle := u * TAU
				var flare := radius + layer * 0.092 + corner.y * (0.035 + sin(angle * 7.0) * 0.073)
				surface.set_uv(Vector2(u + layer * 0.031, corner.y))
				surface.set_color(Color(1.0 - layer * 0.36, 1.0, 1.0))
				surface.add_vertex(Vector3(cos(angle) * flare, corner.y * height, sin(angle) * flare))
	veil=ShaderMaterial.new()
	veil.shader=preload("res://presentation/weave.gdshader")
	veil.set_shader_parameter("dye",tint)
	veil.set_shader_parameter("strands", roundf(clampf(6.0 * radius, 8.0, 28.0)))
	veil.set_shader_parameter("wet",1.0 if plan.essence=="water" else 0.0)
	mesh_node(surface.commit(),veil)

# Fixed-resolution surfaces keep the cost independent of spell duration and size.
func flow_surface(tint: Color, wet: float, profile := 0.0) -> ShaderMaterial:
	var mat := ShaderMaterial.new()
	mat.shader = preload("res://presentation/flow.gdshader")
	mat.set_shader_parameter("dye", tint)
	mat.set_shader_parameter("wet", wet)
	mat.set_shader_parameter("profile", profile)
	flow_materials.append(mat)
	return mat


func water_ribbon(radius: float, pigment: Color) -> void:
	if _water_ribbon_mesh == null:
		const SIDES := 72
		var band := SurfaceTool.new()
		band.begin(Mesh.PRIMITIVE_TRIANGLES)
		for segment in SIDES:
			for corner: Vector2 in [Vector2.ZERO, Vector2.DOWN, Vector2.ONE, Vector2.ZERO, Vector2.ONE, Vector2.RIGHT]:
				var around := (segment + corner.x) / SIDES
				var angle := around * TAU
				band.set_uv(Vector2(around, corner.y))
				band.add_vertex(Vector3(cos(angle), corner.y, sin(angle)))
		_water_ribbon_mesh = band.commit()
	var ribbon := flow_surface(pigment, 1.0, 5.0)
	ribbon.set_shader_parameter("opacity", 0.0)
	mesh_node(_water_ribbon_mesh, ribbon).scale = Vector3(radius, 0.47 * strength_scale, radius)

func fire_projectile(tint: Color) -> void:
	if _fire_body == null:
		var surface := SurfaceTool.new()
		surface.begin(Mesh.PRIMITIVE_TRIANGLES)
		const SIDES := 12
		const SECTIONS := 14
		for step in SECTIONS:
			for side in SIDES:
				for corner: Vector2 in [Vector2.ZERO, Vector2.RIGHT, Vector2.ONE, Vector2.ZERO, Vector2.ONE, Vector2.DOWN]:
					var u := (side + corner.x) / SIDES
					var v := (step + corner.y) / SECTIONS
					var angle := TAU * u
					var radius := 0.20 * pow(sin(PI * v), 0.58) * (1.0 - 0.76 * v)
					var lift := v * v * 0.17
					surface.set_uv(Vector2(u, v))
					surface.add_vertex(Vector3(cos(angle) * radius, sin(angle) * radius + lift, v * 1.36 - 0.20))
		_fire_body = surface.commit()
	var body := mesh_node(_fire_body, flow_surface(tint, 0.0, 1.0))
	var shape_scale := Vector3(1.9, 1.9, 1.18) if plan.get("shape") == "sphere" else Vector3.ONE
	body.scale = shape_scale * strength_scale

func flow_projectile(tint: Color) -> void:
	var surface := SurfaceTool.new()
	surface.begin(Mesh.PRIMITIVE_TRIANGLES)
	var sides := 12
	var steps := 16
	for i in steps:
		for j in sides:
			for corner: Vector2 in [Vector2(0,0), Vector2(1,0), Vector2(1,1), Vector2(0,0), Vector2(1,1), Vector2(0,1)]:
				var u := (j + corner.x) / sides
				var v := (i + corner.y) / steps
				var radius := (0.09 + 0.15 * sin(PI * v)) * (1.0 - 0.72 * v)
				var angle := TAU * u
				surface.set_uv(Vector2(u, v))
				surface.add_vertex(Vector3(cos(angle) * radius, sin(angle) * radius, v * 1.45) * strength_scale)
	mesh_node(surface.commit(), flow_surface(tint, 1.0))

func fluid_crescent(tint: Color) -> void:
	var surface := SurfaceTool.new()
	surface.begin(Mesh.PRIMITIVE_TRIANGLES)
	for strip in 32:
		for step in 8:
			for corner: Vector2 in [Vector2(0,0),Vector2(0,1),Vector2(1,1),Vector2(0,0),Vector2(1,1),Vector2(1,0)]:
				var u := (strip + corner.x) / 32.0
				var v := (step + corner.y) / 8.0
				var x := u * 2.0 - 1.0
				var belly := pow(sin(u * PI), 0.65)
				surface.set_uv(Vector2(u, v))
				surface.add_vertex(Vector3(x * .94, .24 * x + sin(v * PI) * .14 * belly,
					x * x * .64 + v * belly * .81 - .18) * strength_scale)
	mesh_node(surface.commit(), flow_surface(tint, 1.0, 2.0))

func pressure_front(tint: Color) -> void:
	var surface := SurfaceTool.new()
	surface.begin(Mesh.PRIMITIVE_TRIANGLES)
	for front in 3:
		for segment in 32:
			for corner: Vector2 in [Vector2(0,0),Vector2(0,1),Vector2(1,1),Vector2(0,0),Vector2(1,1),Vector2(1,0)]:
				var u := (segment + corner.x) / 32.0
				var angle := TAU * u
				var radius := (.15 + front * .12 + corner.y * .048) * strength_scale
				surface.set_uv(Vector2(u, corner.y * .82 + .08))
				surface.add_vertex(Vector3(cos(angle) * radius, sin(angle) * radius, -.27 - front * .41))
	mesh_node(surface.commit(), flow_surface(tint, 0.4))

func ice_lance(tint: Color) -> void:
	var surface := SurfaceTool.new()
	surface.begin(Mesh.PRIMITIVE_TRIANGLES)
	for side in 6:
		var a := Vector2.from_angle(side * TAU / 6.0) * .13
		var b := Vector2.from_angle((side + 1) * TAU / 6.0) * .13
		var nose := Vector3(0, 0, -.77)
		var tail := Vector3(0, 0, .76)
		var first := Vector3(a.x, a.y, .17)
		var second := Vector3(b.x, b.y, .17)
		var shade := [1.0, .81, .59, .68, .84, .96][side] as float
		surface.set_color(Color(shade, shade, shade))
		for point: Vector3 in [nose, first, second, tail, second, first]:
			surface.add_vertex(point * strength_scale)
	mesh_node(surface.commit(), material(tint.lightened(.28)))
	flow_projectile(tint)

func flow_wall(tint: Color, width: float, height: float) -> void:
	var surface := SurfaceTool.new()
	surface.begin(Mesh.PRIMITIVE_TRIANGLES)
	for x in 32:
		for y in 16:
			for corner: Vector2 in [Vector2(0,0), Vector2(1,0), Vector2(1,1), Vector2(0,0), Vector2(1,1), Vector2(0,1)]:
				var uv := Vector2((x + corner.x) / 32.0, (y + corner.y) / 16.0)
				surface.set_uv(uv)
				surface.add_vertex(Vector3((uv.x - 0.5) * width, uv.y * height, 0.0))
	mesh_node(surface.commit(), flow_surface(tint, 1.0, 3.0))

func material(c: Color) -> ShaderMaterial:
	return LivingInk.activity_material(c)

func mesh_node(mesh: Mesh, mat: Material) -> MeshInstance3D:
	var n := MeshInstance3D.new()
	n.mesh = mesh
	n.material_override = mat
	n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	spin.add_child(n)
	return n

func contact_mark(essence: String) -> void:
	# The impact frame lies in the collision plane. Thick silhouettes persist past the sparks.
	var surface := SurfaceTool.new()
	surface.begin(Mesh.PRIMITIVE_TRIANGLES)
	var liquid := essence == "water"
	var spokes := 11 if liquid else 15
	for i in spokes:
		var angle := TAU*i/spokes
		var axis := Vector2.from_angle(angle)
		var side := axis.orthogonal()
		var reach := (0.24 + 0.11*sin(i*2.4))*strength_scale
		var root_point := axis*reach*0.28
		var elbow := axis*reach*0.72 + side*0.027
		var tip := axis*reach + side*(0.07 if liquid else -0.025)
		for v: Vector2 in [root_point,elbow+side*0.03,elbow-side*0.02,elbow+side*0.03,tip,elbow-side*0.02]:
			surface.add_vertex(Vector3(v.x,v.y,0))
	var mark := mesh_node(surface.commit(),accent if liquid else ink)
	mark.reparent(contact_root,false)

func sparks(amount: int, speed: float, continuous: bool) -> void:
	particles = CPUParticles3D.new()
	full_particle_count=amount
	particles.amount = maxi(2,amount/6) if reduced else amount
	particles.lifetime = 0.36
	particles.one_shot = not continuous
	particles.explosiveness = 0 if continuous else 0.93
	particles.direction = Vector3.UP
	particles.spread = 38 if phase=="ring" else 160
	if phase in ["impact","aftermath"]:
		particles.direction=Vector3.FORWARD
		particles.spread=58 if phase=="impact" else 25
	particles.gravity = Vector3.DOWN*3.0 if plan.essence=="water" else Vector3.UP*1.4
	match str(plan.essence):
		"heat":
			particles.gravity = Vector3.UP * 2.8
		"cold":
			particles.gravity = Vector3.DOWN * 4.2
		"force":
			particles.gravity = Vector3.ZERO
	particles.initial_velocity_min = speed*0.35
	particles.initial_velocity_max = speed
	particles.scale_amount_min = 0.4
	particles.scale_amount_max = 1.4
	var shard := SphereMesh.new()
	shard.radial_segments = 5
	shard.rings = 2
	var liquid: bool = plan.essence == "water"
	shard.radius = 0.020 if liquid else 0.018
	shard.height = 0.066 if liquid else 0.074
	shard.material = accent
	particles.mesh = shard
	add_child(particles)
	particles.emitting = true

func set_reduced(value: bool) -> void:
	if reduced==value: return
	reduced=value
	_apply_presentation_budget()


func set_presentation_budget(max_particles: int, allow_light: bool) -> void:
	_particle_budget = maxi(0, max_particles)
	_light_budget = allow_light
	_apply_presentation_budget()


func particle_slots() -> int:
	return particles.amount if particles and particles.visible else 0


func uses_light() -> bool:
	return halo != null and halo.visible


func _apply_presentation_budget() -> void:
	if halo: halo.visible = _light_budget and (phase == "light" or not reduced)
	if not particles: return
	var was_visible := particles.visible
	var requested := maxi(2, full_particle_count / 6) if reduced else full_particle_count
	particles.visible = _particle_budget > 0
	particles.amount = maxi(1, mini(requested, _particle_budget))
	if not particles.visible:
		particles.emitting = false
	elif not was_visible and (phase in ["bolt", "wall"] or (phase == "ring" and age >= 0.25)):
		particles.emitting = true

func release_visual() -> void:
	if phase == "wall":
		phase = "wall_release"
		life = 0.6
		age = 0.0
		particles.emitting = false
		return
	if phase!="ring":
		queue_free()
		return
	phase="release"
	life=0.65
	age=0.0
	particles.emitting=false

func _set_ring_intensity(intensity: float) -> void:
	if veil: veil.set_shader_parameter(&"opacity", intensity)
	trace.set_shader_parameter(&"opacity", 0.22 * intensity)
	for flow in flow_materials: flow.set_shader_parameter("opacity", intensity)
	if halo: halo.light_energy = 0.7 * intensity

func _process(delta: float) -> void:
	age += delta
	if age >= life:
		queue_free()
		return
	var motion := 0.16 if reduced else 1.0
	elapsed_motion+=delta*motion
	if _caster:
		var caster: Node3D = _caster.get_ref()
		if caster:
			global_position = caster.call("casting_origin")
	if fold:
		fold.rotation.y += delta * 3.3 * motion
		fold.rotation.x += delta * 2.1 * motion
	for flow in flow_materials:
		flow.set_shader_parameter("elapsed", elapsed_motion)
		if phase == "wall_release": flow.set_shader_parameter("opacity", 1.0 - age / life)
	if veil:
		veil.set_shader_parameter("elapsed",elapsed_motion)
		if phase=="impact": veil.set_shader_parameter("opacity",1.0-age/life)
	match phase:
		"release":
			var closing := age/life
			if not reduced: spin.scale.y = maxf(0.01, 1.0 - closing)
			_set_ring_intensity(_ring_intensity * (1.0 - smoothstep(0.0, 1.0, closing)))
		"ring":
			_ring_intensity = smoothstep(0.22, 0.48, age)
			_set_ring_intensity(_ring_intensity)
			if age >= 0.25 and particles.visible and not particles.emitting: particles.emitting = true
		"impact":
			var progress := age/life
			spin.scale = Vector3.ONE*(0.45+minf(progress,0.5)*(1.4 if reduced else 3.4))
			trace.set_shader_parameter(&"opacity", 0.48 * (1.0 - smoothstep(0.08, 0.64, progress)))
			contact_root.scale=Vector3.ONE*(1.0-smoothstep(0.62,1.0,progress))
			if _pressure_wave:
				var expansion := clampf((age - 0.04) / 0.38, 0.0, 1.0)
				_pressure_wave.scale = Vector3.ONE * lerpf(0.16, 0.98, 1.0 - pow(1.0 - expansion, 3.0))
				var opacity := (0.21 if reduced else 0.38) * smoothstep(0.0, 0.16, expansion) * (1.0 - expansion)
				_pressure_wave.material_override.set_shader_parameter(&"opacity", opacity)
		"bolt":
			if plan.get("shape") != "slash" and plan.essence != "heat":
				spin.rotate_z(delta * 2.2 * motion)
		"push":
			spin.scale = Vector3.ONE * (0.7 + age / life * 2.4)
			for flow in flow_materials: flow.set_shader_parameter("opacity", 1.0 - age / life)
		"seal":
			spin.rotate_z(delta*4.0*motion)
			var size := lerpf(0.15, 1.0, smoothstep(0.0, _formation_time, age)) if _formation_time > 0.0 else maxf(0.15, sin(age / life * PI))
			spin.scale = Vector3.ONE * size
		"seal_settle":
			var progress := age / life
			spin.scale = Vector3.ONE * lerpf(_seal_start_scale, _seal_end_scale, progress)
			trace.set_shader_parameter(&"opacity", 1.0 - progress)

