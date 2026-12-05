extends SceneTree
## Isolated camera studies from the normal showcase. Record using --write-movie.
var game: Node3D
var camera: Camera3D

func _initialize() -> void:
	record.call_deferred()

func record() -> void:
	change_scene_to_file("res://scenes/showcase.tscn")
	await scene_changed
	game = current_scene
	camera = Camera3D.new()
	game.add_child(camera)
	camera.fov = 45.0
	camera.make_current()
	var player = game.player
	var wolf = game.enemy
	var rival = game._rival
	await follow(player, Vector3(3.1, 1.5, 2.0), 18)
	game.book.show_notice("Weaver · run, jump and landing", 3.75)
	player.capture_look()
	Input.action_press("move_forward")
	await follow(player, Vector3(3.1, 1.46, 1.5), 30)
	if not player.try_jump():
		printerr("Motion study could not start the grounded jump")
		quit(1)
		return
	await follow(player, Vector3(3.15, 1.22, 1.60), 64)
	Input.action_release("move_forward")
	await follow(player, Vector3(3.15, 1.48, 1.6), 24)
	player.release_look()
	game.retry()
	player.reset_at(Vector3(0, .05, 2.8))
	wolf.reset_at(Vector3(-.5, .05, -7.0))
	wolf.target = player
	game.book.show_notice("Hollowfang · approach, lunge and recovery", 4.5)
	await follow(wolf, Vector3(3.45, 1.05, -0.90), 182)
	wolf.target = null
	wolf.set_physics_process(false)
	wolf.hide()
	game._pack[1].hide()
	player.reset_at(Vector3(0, .05, 5.4))
	rival.reset_at(Vector3(-2.1, .05, -5.6))
	rival.activate()
	game.book.show_notice("Rival Weaver · curved steps, plant and cast", 5.0)
	await follow(rival, Vector3(3.05, 1.33, 1.65), 310)
	print("MOTION_STUDY_READY player=", player.health, " rival_shots=", rival._shot)
	quit()

func follow(actor: Node3D, offset: Vector3, count: int) -> void:
	for tick in count:
		var aim := actor.global_position + Vector3.UP * (.93 if actor != game.enemy else .60)
		var view := actor.global_position + offset
		if tick == 0:
			camera.global_position = view
		else:
			camera.global_position = camera.global_position.lerp(view, .27)
		camera.look_at(aim)
		await physics_frame
