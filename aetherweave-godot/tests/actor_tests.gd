extends SceneTree
## Standalone actor physics fixture. Run with --headless --script res://tests/actor_tests.gd.

const PLAYER := preload("res://actors/player.tscn")
const HOLLOWFANG := preload("res://actors/hollowfang.tscn")

var _failures := 0
var _casts := 0


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var arena := Node3D.new()
	root.add_child(arena)
	arena.add_child(_solid(Vector3(34, 1, 34), Vector3(0, -0.5, 0)))
	var player := PLAYER.instantiate()
	arena.add_child(player)
	player.cast_requested.connect(func() -> void: _casts += 1)
	var beast := HOLLOWFANG.instantiate()
	beast.position = Vector3(0, 0, -12)
	beast.target = player
	arena.add_child(beast)
	await create_timer(0.16).timeout
	_check(beast.state == beast.State.DORMANT, "Hollowfang remains dormant out of approach range")
	_check(not beast.can_interrupt() and not beast.interrupt(Vector3.LEFT), "Dormant Hollowfang is not interruptible")
	_check(beast.state == beast.State.DORMANT and beast._impulse.is_zero_approx(), "Rejected interrupt preserves state and motion")
	_check(player.aim_ray().direction.dot(Vector3.FORWARD) > 0.8, "Player aim starts forward")
	_check(player.casting_origin().distance_to(player.global_position) < 1.7, "Casting hand follows the traveller")
	var capture := InputEventMouseButton.new()
	capture.pressed = true
	capture.button_index = MOUSE_BUTTON_LEFT
	player._input(capture)
	_check(_casts == 0, "First click only captures")
	if player.has_aim_capture():
		player._input(capture)
		_check(_casts == 1, "Second click requests one cast")
	player.release_look()

	beast.reset_at(Vector3(0, 0, -2.4))
	await create_timer(0.14).timeout
	_check(beast.state == beast.State.WINDUP, "An approached Hollowfang starts its windup")
	_check(beast.can_interrupt(), "Windup is interruptible")
	_check(beast.interrupt(Vector3.ZERO), "Force can interrupt windup")
	await create_timer(0.72).timeout
	_check(is_equal_approx(player.health, 100.0), "An interrupted lunge cannot hit")

	beast.reset_at(Vector3(0, 0, -2.4))
	await create_timer(0.18).timeout
	_check(beast.state == beast.State.WINDUP, "Retried Hollowfang winds up again")
	var cover := _solid(Vector3(4, 2.5, 0.3), Vector3(0, 1.25, -1.2))
	arena.add_child(cover)
	await create_timer(0.89).timeout
	_check(is_equal_approx(player.health, 100.0), "Cover stops the committed lunge")
	cover.queue_free()

	beast.reset_at(Vector3(0, 0, -2.4))
	await create_timer(0.92).timeout
	_check(is_equal_approx(player.health, 88.0), "One unprotected lunge deals 12 damage")
	_check(player.heal(12.0), "Healing restores missing health")
	_check(not player.heal(12.0), "Full health rejects healing")
	beast.reset_at(Vector3(0, 0, -1.31))
	await create_timer(0.16).timeout
	_check(beast.state == beast.State.WINDUP and beast.snapping, "Crowding Duskfang starts its close-range snap tell")
	await create_timer(0.56).timeout
	_check(is_equal_approx(player.health, 92.0), "One committed snap deals its own damage once")
	player.heal(8.0)

	beast.reset_at(Vector3(0, 0, -2.4))
	await create_timer(0.51).timeout
	player._start_dodge()
	_check(not player.take_damage(12.0), "Dodge starts its invulnerability window")
	await create_timer(0.40).timeout
	_check(is_equal_approx(player.health, 100.0), "Dodge protects through the lunge")
	_check(player.take_damage(12.0), "Dodge invulnerability expires")
	_check(beast.take_damage(42.0), "Hollowfang can be defeated")
	_check(beast.state == beast.State.DEFEATED, "Defeat puts the actor in its terminal state")
	beast.reset_at(Vector3(0, 0, -12))
	player.reset_at(Vector3.ZERO)
	await create_timer(0.11).timeout
	_check(beast.state == beast.State.DORMANT and beast.health == 42.0, "Retry resets Hollowfang")
	_check(player.health == 100.0, "Retry restores player health")
	_check(player.try_jump(), "Grounded player can jump")
	await create_timer(.42).timeout
	_check(player.position.y > 0.85 and not player.try_jump(), "Jump leaves the ground and cannot repeat in air")
	await create_timer(.74).timeout
	_check(player.is_on_floor(), "Player lands under gravity")
	var camera: Camera3D = player.get_node("FollowCamera")
	var open_view_layers := camera.cull_mask
	var wall := _solid(Vector3(12, 8, 0.3), Vector3(0, 4, 0.43))
	arena.add_child(wall)
	await physics_frame
	await physics_frame
	var pivot: Vector3 = player.global_position + Vector3.UP * 1.25
	var wall_clearance: float = player._clear_camera_distance(pivot, Vector3.BACK)
	_check(wall_clearance < 0.1, "Camera boom preserves its collision radius against a wall close to the player")
	_check(camera.global_position.z < 0.28, "Camera center stays in front of the wall")
	_check(camera.cull_mask != open_view_layers and player._rig.visible,
		"Close camera clears the player mesh from view while the casting rig stays active")
	wall.queue_free()
	await create_timer(.35).timeout
	_check(camera.cull_mask == open_view_layers, "Player mesh returns to the camera after the boom extends")
	_check(player.take_damage(100.0) and player.health == 0.0 and not player.try_jump(), "Zero vitality stops jumping")
	if _failures == 0:
		print("Actor checks passed (capture, reticle ray, interrupt, cover, damage, dodge, retry)")
	quit(_failures)


func _solid(size: Vector3, at: Vector3) -> StaticBody3D:
	var shape := BoxShape3D.new()
	shape.size = size
	var collider := CollisionShape3D.new()
	collider.shape = shape
	var body := StaticBody3D.new()
	body.position = at
	body.add_child(collider)
	return body


func _check(condition: bool, text: String) -> void:
	if not condition:
		_failures += 1
		push_error(text)
