extends Node3D
## Skinned presentation rig. The CharacterBody drives every animation state.

const ASSET := "res://assets/library/characters/humanoids/weaver_humanoid_pilot.glb"
const TRAVELLER := "res://assets/library/characters/humanoids/traveller.glb"
const INK := preload("res://actors/skinned_ink.gdshader")
const VertexSkin := preload("res://actors/traveller_vertex_skin.gd")
const PIGMENTS := preload("res://data/living_ink.gd")
const LOOPING := ["Idle", "Walk", "Run", "Sprint", "Airborne", "CastSustain"]
const ROLES := {
	&"weaver": {"cloth": Color("#536DD7"), "tunic": Color("#455580"), "trim": Color("#E6AC54"), "hair": Color("#49325F"),
		"skin": Color("#F5B887"), "scale": Vector3.ONE},
	&"keeper": {"cloth": Color("#447867"), "tunic": Color("#80603C"), "trim": Color("#CFB276"), "hair": Color("#9C8272"),
		"skin": Color("#C98B68"), "scale": Vector3(1.08, 0.96, 1.07)},
	&"rival": {"cloth": Color("#904878"), "tunic": Color("#603F67"), "trim": Color("#B7C5E4"), "hair": Color("#54778E"),
		"skin": Color("#D6A48D"), "scale": Vector3(0.95, 1.035, 0.96)}
}

var staff: Node3D
var crown: Node3D
var animator: AnimationPlayer
var _skeleton: Skeleton3D
var _grip_index := -1
var _face: MeshInstance3D
var _focus_index := -1
var _iris: ShaderMaterial
var _cast_glint := 0.0
var _vertex_skin: VertexSkin
var _study_ink: Dictionary
var _study_frozen := false
var current: StringName
var reaction := 0.0


func setup(source_staff: Node3D, role: StringName = &"weaver", appearance: PackedScene = null) -> bool:
	var packed := appearance if appearance else load(TRAVELLER if role == &"weaver" else ASSET) as PackedScene
	if packed == null:
		return false
	var model := packed.instantiate() as Node3D
	add_child(model)
	model.rotation.y = PI
	var profile: Dictionary = ROLES[role]
	model.scale = profile.scale
	var skeletons := model.find_children("*", "Skeleton3D", true, false)
	var players := model.find_children("*", "AnimationPlayer", true, false)
	if skeletons.is_empty() or players.is_empty():
		return false
	_skeleton = skeletons[0] as Skeleton3D
	_grip_index = _skeleton.find_bone("SocketStaffGripR")
	if _grip_index < 0:
		return false
	if appearance == null:
		_apply_ink(model, role, profile)
	if appearance == null and role == &"weaver" and OS.has_feature("web") and not JavaScriptBridge.eval(
			"new URLSearchParams(location.search).has('study') && new URLSearchParams(location.search).has('engine-skin')", true):
		var candidate := VertexSkin.new()
		if candidate.setup(_skeleton):
			_vertex_skin = candidate
			print("WEAVER_VERTEX_SKIN")
	animator = players[0] as AnimationPlayer
	animator.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
	for clip: String in LOOPING:
		if animator.has_animation(clip):
			animator.get_animation(clip).loop_mode = Animation.LOOP_LINEAR
	staff = source_staff.duplicate() as Node3D
	add_child(staff)
	staff.top_level = true
	crown = staff.get_node_or_null("CastingCrown")
	_play(&"Idle")
	animator.advance(0.0)
	sync_staff(source_staff.global_basis)
	return true


func _apply_ink(model: Node3D, role: StringName, profile: Dictionary) -> void:
	for part: MeshInstance3D in model.find_children("*", "MeshInstance3D", true, false):
		var label := String(part.name)
		if label == "TravellerFace":
			_face = part
			_focus_index = part.find_blend_shape_by_name(&"Focus")
		if role == &"keeper" and label.begins_with("FieldCloak"):
			part.hide()
		for surface in part.mesh.get_surface_count():
			var source := part.get_active_material(surface) as StandardMaterial3D
			if source == null or source.transparency != BaseMaterial3D.TRANSPARENCY_DISABLED:
				continue
			var ink := ShaderMaterial.new()
			ink.shader = INK
			ink.set_shader_parameter(&"pigment", source.albedo_color)
			ink.set_shader_parameter(&"detail", source.albedo_texture)
			ink.set_shader_parameter(&"vein", source.normal_texture)
			ink.set_shader_parameter(&"normal_strength", 0.65 if source.normal_enabled else 0.0)
			var surface_name := source.resource_name
			if label == "TravellerEyes":
				_iris = ink
				_iris.set_shader_parameter(&"iris", true)
			elif surface_name.contains("Binding") or surface_name.contains("Hem"):
				ink.set_shader_parameter(&"dye", profile.trim)
			elif label.begins_with("Hair"):
				ink.set_shader_parameter(&"dye", profile.hair)
			elif label.begins_with("Portrait") and not surface_name.contains("Eye") and not surface_name.contains("Hair"):
				ink.set_shader_parameter(&"dye", profile.skin)
			elif label.begins_with("TravelMantle") or label.begins_with("FieldCloak"):
				ink.set_shader_parameter(&"dye", profile.cloth)
			elif label == "Male_Ranger_Body" or (label == "Male_Ranger_Arms" and surface_name.contains("RangerCloth")):
				ink.set_shader_parameter(&"dye", profile.tunic)
			part.set_surface_override_material(surface, ink)


func sync_staff(orientation: Basis) -> void:
	var hand := _skeleton.get_bone_global_pose(_grip_index)
	staff.global_transform = Transform3D(orientation, _skeleton.to_global(hand.origin))


func support_piggyback_rider() -> void:
	const CharacterPose = preload("res://actors/village_character.gd")
	for side in [-1.0, 1.0]:
		var suffix := "_l" if side > 0.0 else "_r"
		CharacterPose.point_limb(_skeleton, "upperarm" + suffix, "lowerarm" + suffix, Vector3(side * 0.43, -0.78, -0.46))
		CharacterPose.point_limb(_skeleton, "lowerarm" + suffix, "hand" + suffix, Vector3(-side * 0.28, 0.45, -0.85))


func flash_aether(essence: StringName, strength: float) -> void:
	if _iris:
		_iris.set_shader_parameter(&"aether_dye", PIGMENTS.magic(essence))
		_cast_glint = clampf(strength, 0.26, 1.0)
		_set_expression(_cast_glint)


func _set_expression(amount: float) -> void:
	if _iris:
		_iris.set_shader_parameter(&"aether_glint", amount)
	if _face and _focus_index >= 0 and not _study_frozen:
		_face.set_blend_shape_value(_focus_index, amount * 0.64)


func pose(dt: float, speed: float, grounded: bool, loading: bool, landing: bool,
		dodging: bool, casting: bool, sustained: bool, alive: bool, quiet: bool, winding_up := false) -> void:
	if _study_frozen:
		return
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
	elif winding_up:
		clip = &"CastAnticipation"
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
	animator.advance(dt)
	if _cast_glint > 0.0:
		_cast_glint = maxf(0.0, _cast_glint - dt * 2.65)
		_set_expression(_cast_glint)


func set_active(enabled: bool) -> void:
	visible = enabled
	animator.active = enabled


func set_render_study(profile: String) -> void:
	if _study_ink.is_empty():
		for part: MeshInstance3D in _skeleton.get_parent().find_children("*", "MeshInstance3D", true, false):
			var materials: Array[Material] = []
			for surface in part.mesh.get_surface_count():
				materials.append(part.get_surface_override_material(surface))
			_study_ink[part] = {"materials": materials, "skeleton": part.skeleton}
	for part: MeshInstance3D in _study_ink:
		var state: Dictionary = _study_ink[part]
		for surface in state.materials.size():
			part.set_surface_override_material(surface, null if profile == "weaver-source-material" else state.materials[surface])
		part.skeleton = NodePath() if profile == "weaver-no-skeleton" else state.skeleton
	if _face:
		_face.visible = profile != "weaver-face-off"
	staff.visible = profile != "weaver-staff-off"
	_study_frozen = profile == "weaver-frozen"


func reset_pose() -> void:
	reaction = 0.0
	_cast_glint = 0.0
	_set_expression(0.0)
	current = &""
	_play(&"Idle")
	animator.advance(0.0)


func _play(clip: StringName) -> void:
	if current == clip:
		return
	current = clip
	animator.play(clip, 0.10)
