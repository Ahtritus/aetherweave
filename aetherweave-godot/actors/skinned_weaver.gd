extends Node3D
## Optional presentation rig. The CharacterBody drives every animation state.

const ASSET := "res://assets/library/characters/humanoids/weaver_humanoid_pilot.glb"
const INK := preload("res://actors/skinned_ink.gdshader")
const LOOPING := ["Idle", "Walk", "Run", "Sprint", "Airborne", "CastSustain"]

var staff: Node3D
var crown: Node3D
var grip: BoneAttachment3D
var animator: AnimationPlayer
var current: StringName
var reaction := 0.0


func setup(source_staff: Node3D) -> bool:
	var packed := load(ASSET) as PackedScene
	if packed == null:
		return false
	var model := packed.instantiate() as Node3D
	add_child(model)
	model.rotation.y = PI
	var skeletons := model.find_children("*", "Skeleton3D", true, false)
	var players := model.find_children("*", "AnimationPlayer", true, false)
	if skeletons.is_empty() or players.is_empty():
		return false
	var skeleton := skeletons[0] as Skeleton3D
	_apply_ink(model)
	animator = players[0] as AnimationPlayer
	for clip: String in LOOPING:
		animator.get_animation(clip).loop_mode = Animation.LOOP_LINEAR
	grip = BoneAttachment3D.new()
	skeleton.add_child(grip)
	grip.bone_name = "SocketStaffGripR"
	grip.on_skeleton_update()
	staff = source_staff.duplicate() as Node3D
	add_child(staff)
	staff.top_level = true
	crown = staff.get_node("CastingCrown")
	_play(&"Idle")
	animator.advance(0.0)
	sync_staff(source_staff.global_basis)
	return true


func _apply_ink(model: Node3D) -> void:
	var inks := {}
	for part: MeshInstance3D in model.find_children("*", "MeshInstance3D", true, false):
		for surface in part.mesh.get_surface_count():
			var source := part.get_active_material(surface) as StandardMaterial3D
			if source == null or source.transparency != BaseMaterial3D.TRANSPARENCY_DISABLED:
				continue
			if not inks.has(source):
				var ink := ShaderMaterial.new()
				ink.shader = INK
				ink.set_shader_parameter("pigment", source.albedo_color)
				ink.set_shader_parameter("detail", source.albedo_texture)
				ink.set_shader_parameter("vein", source.normal_texture)
				ink.set_shader_parameter("normal_strength", 0.65 if source.normal_enabled else 0.0)
				inks[source] = ink
			part.set_surface_override_material(surface, inks[source])


func sync_staff(orientation: Basis) -> void:
	staff.global_transform = Transform3D(orientation, grip.global_position)


func pose(dt: float, speed: float, grounded: bool, loading: bool, landing: bool,
		dodging: bool, casting: bool, sustained: bool, alive: bool, quiet: bool) -> void:
	reaction = maxf(0.0, reaction - dt)
	var clip: StringName = &"Idle"
	if not alive:
		clip = &"Death"
	elif dodging:
		clip = &"Dodge"
	elif loading:
		clip = &"JumpAnticipation"
	elif not grounded:
		clip = &"Airborne"
	elif casting:
		clip = &"CastRelease"
	elif reaction > 0.0:
		clip = &"Hit"
	elif landing:
		clip = &"Land"
	elif speed > 4.4:
		clip = &"Sprint"
	elif speed > 2.5:
		clip = &"Run"
	elif speed > 0.25:
		clip = &"Walk"
	elif sustained:
		clip = &"CastSustain"
	_play(clip)
	animator.speed_scale = 0.85 if quiet else 1.0


func _play(clip: StringName) -> void:
	if current == clip:
		return
	current = clip
	animator.play(clip, 0.10)
