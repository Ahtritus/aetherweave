extends Node3D

const CharacterMaterial := preload("res://actors/character_material.gd")

var appearance: PackedScene
var _animation: AnimationPlayer
var _skeleton: Skeleton3D
var _clip: StringName


func _ready() -> void:
	var model := appearance.instantiate() as Node3D
	model.rotation.y = PI
	add_child(model)
	CharacterMaterial.paint_authored_model(model)
	_animation = model.find_children("*", "AnimationPlayer", true, false)[0] as AnimationPlayer
	_skeleton = model.find_children("*", "Skeleton3D", true, false)[0] as Skeleton3D
	for clip in [&"Idle", &"Walk", &"Run"]:
		_animation.get_animation(clip).loop_mode = Animation.LOOP_LINEAR
	_play(&"Idle")


func follow_pose(delta: float, displacement: Vector3) -> void:
	var speed := displacement.length() / delta
	if speed > 0.05:
		var yaw := atan2(-displacement.x, -displacement.z)
		rotation.y = lerp_angle(rotation.y, yaw, minf(1.0, delta * 14.0))
	_play(&"Run" if speed > 3.4 else &"Walk" if speed > 0.05 else &"Idle")


func _play(clip: StringName) -> void:
	if _clip != clip:
		_clip = clip
		_animation.play(clip, 0.16)


func airborne_pose() -> void:
	_play(&"Airborne")


func carried_pose() -> void:
	if _clip == &"Piggyback":
		return
	_play(&"Idle")
	_animation.advance(0.0)
	_animation.pause()
	_clip = &"Piggyback"
	for side in [-1.0, 1.0]:
		var suffix := "_l" if side > 0.0 else "_r"
		point_limb(_skeleton, "thigh" + suffix, "calf" + suffix, Vector3(side * 0.65, -0.48, 0.62))
		point_limb(_skeleton, "calf" + suffix, "foot" + suffix, Vector3(side * 0.06, -0.97, -0.24))
		point_limb(_skeleton, "upperarm" + suffix, "lowerarm" + suffix, Vector3(side * 0.24, 0.11, 0.96))
		point_limb(_skeleton, "lowerarm" + suffix, "hand" + suffix, Vector3(-side * 0.50, -0.30, 0.80))


static func point_limb(skeleton: Skeleton3D, joint_name: String, tip_name: String, direction: Vector3) -> void:
	var joint := skeleton.find_bone(joint_name)
	var tip := skeleton.find_bone(tip_name)
	if joint < 0 or tip < 0:
		return
	var pose := skeleton.get_bone_global_pose(joint)
	var axis := skeleton.get_bone_global_pose(tip).origin - pose.origin
	var turn := Quaternion(axis.normalized(), direction.normalized())
	pose.basis = Basis(turn) * pose.basis
	skeleton.set_bone_global_pose(joint, pose)
