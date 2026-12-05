extends SceneTree
## Repeatable plate and fight captures from the playable showcase scene.

var game: Node3D

func _initialize() -> void:
	run.call_deferred()


func run() -> void:
	change_scene_to_file("res://scenes/showcase.tscn")
	await scene_changed
	game = current_scene
	await ticks(12)
	if "--film" in OS.get_cmdline_user_args():
		await film()
		return
	var output := OS.get_cmdline_user_args()[0]
	DirAccess.make_dir_recursive_absolute(output)
	var camera := Camera3D.new()
	game.add_child(camera)
	camera.fov = 54.0
	camera.make_current()
	var labels := ["fireball", "water-slash", "fire-circle", "water-wall", "force-push", "ice-spear"]
	for index in labels.size():
		game.retry()
		game.book.equip(index)
		game.book.show_notice("", 0.0)
		for beast in game._pack:
			beast.set_physics_process(false)
		await ticks(4)
		var origin: Vector3 = game.player.global_position
		var target: Vector3 = origin + Vector3(0, 1.03, -9)
		if index == 4:
			game.enemy.reset_at(origin + Vector3(0, 0.05, -4.2))
			game.enemy._change_state(2, 0.70)
			target = game.enemy.global_position + Vector3.UP * 0.76
			await ticks(2)
		elif index == 3:
			target = origin + Vector3(0, 0.02, -4.8)
		camera.position = origin + Vector3(3.9, 2.45, 2.45)
		if index == 1:
			camera.position += Vector3(0, 1.65, -1.45)
		camera.look_at(origin + Vector3(0, 0.89, -2.2))
		if not game.field.cast(game.plan, game.player, aim(target)):
			printerr("Cast rejected: ", labels[index])
			quit(1)
			return
		if index == 0:
			await ticks(6)
			await plate(output.path_join("formation.png"))
			await ticks(15)
		else:
			await ticks(36 if index in [2, 3] else (10 if index == 4 else 16))
		await plate(output.path_join(labels[index] + ".png"))
	game.retry()
	await ticks(10)
	await plate(output.path_join("dodge-rest.png"))
	game.player._start_dodge()
	await ticks(3)
	await plate(output.path_join("dodge-bend.png"))
	print("SHOWCASE_PLATES_READY")
	quit()


func aim(point: Vector3) -> Dictionary:
	var from: Vector3 = game.player.global_position + Vector3.UP * 1.4
	return {"origin": from, "direction": from.direction_to(point)}


func plate(path: String) -> void:
	await RenderingServer.frame_post_draw
	if root.get_texture().get_image().save_png(path) != OK:
		printerr("Cannot write ", path)
		quit(1)


func ticks(count: int) -> void:
	for index in count:
		await physics_frame


func film() -> void:
	game.start_showcase()
	var sequence := [3, 0, 1, 4, 2, 5]
	var cursor := 0
	var rival_cast := false
	for index in 22:
		var target: CharacterBody3D = game.enemy if game.enemy.health > 0.0 else game._pack[1]
		if game._rival_arrived:
			target = game._rival
			if not rival_cast:
				await ticks(135)
				rival_cast = true
		if target.health <= 0.0 or game.player.health <= 0.0:
			break
		var slot: int = sequence[cursor % sequence.size()]
		if index > 8:
			slot = 5 if index % 2 == 0 else 0
		var distance: float = game.player.global_position.distance_to(target.global_position)
		if slot in [0, 1, 4, 5] and distance > (6.0 if slot == 4 else 11.5):
			await ticks(45)
			continue
		cursor += 1
		game.book.equip(slot)
		var point := target.global_position + Vector3.UP * 0.77
		if slot == 3:
			point = game.player.global_position + Vector3(0, 0.02, -4.4)
		game.field.cast(game.plan, game.player, aim(point))
		if index % 3 == 1:
			await ticks(25)
			game.player._start_dodge()
		await ticks(60)
	await ticks(90)
	print("SHOWCASE_FILM beasts=", [game.enemy.health, game._pack[1].health], " rival=", game._rival.health,
		" player=", game.player.health, " rival_entered=", game._rival_arrived)
	quit()
