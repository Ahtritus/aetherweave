extends SceneTree

func _initialize() -> void:
	call_deferred("run")


func run() -> void:
	var path := "user://production-test-%s.json" % Crypto.new().generate_random_bytes(8).hex_encode()
	var route_script := load("res://core/campaign/village_route.gd") as GDScript
	if route_script == null:
		fail("The village route is missing")
		return
	var route = route_script.new(path)
	if not route.open(false) or route.target_id() != "aunt" or route.advance("witch"):
		fail("A new journey must begin at home and reject an early witch interaction")
		return
	for target in ["aunt", "sister", "miller", "aunt", "sister", "forest", "hill_bend", "witch", "stone", "witch", "aunt"]:
		if route.target_id() != target or not route.advance(target):
			fail("Could not complete the authored interaction: " + target)
			return
		var resumed = route_script.new(path)
		if not resumed.open(true) or resumed.target_id() != route.target_id():
			fail("Continue must restore the latest authored interaction")
			return
	if not route.target_id().is_empty() or route.advance("aunt"):
		fail("A completed prologue route must stay complete")
		return
	var trained = route_script.new(path)
	if not trained.open(true) or trained.training_bonus("strength") != 1 or trained.training_bonus("stamina") != 1:
		fail("The climb must grant exactly one point to each attribute and survive reload")
		return
	if not verify_legacy_checkpoint(path):
		return
	var menu := load(ProjectSettings.get_setting("application/run/main_scene")) as PackedScene
	var screen := menu.instantiate()
	root.add_child(screen)
	if screen.name != &"MainMenu" or not screen.has_node("%DeveloperPlayground"):
		fail("The default entry point must expose the Playground separately")
		return
	current_scene = screen
	var capture_dir := OS.get_environment("AETHERWEAVE_PRODUCTION_CAPTURE")
	await capture_frame(capture_dir, "menu.png")
	if not route.open(false):
		fail("A new journey must start over after a completed checkpoint")
		return
	var village: Node3D = load("res://scenes/village_prologue.tscn").instantiate()
	village.route = route
	root.add_child(village)
	current_scene = village
	screen.hide()
	for tick in 20:
		await physics_frame
	var player: CharacterBody3D = village._player
	if not player.has_skinned_appearance():
		fail("The village starter must load its authored child rig through the shared player")
		return
	for character in ["Sister", "Aunt", "Witch", "Miller"]:
		if not village.get_node(character)._animation.has_animation(&"Walk"):
			fail("Missing animated village character: " + character)
			return
	if not player.is_on_floor() or not player.try_jump():
		fail("The childhood-sized shared controller must be able to jump from the village floor")
		return
	for tick in 82:
		await physics_frame
	await capture_frame(capture_dir, "village.png")
	player.interact_requested.emit()
	if route.target_id() != "sister":
		fail("The village player interaction must advance the errand")
		return
	for target in ["sister", "miller", "aunt", "sister", "forest", "hill_bend", "witch", "stone", "witch", "aunt"]:
		if route.target_id() != target:
			fail("The village scene lost its progression target: " + target)
			return
		if target == "miller":
			player.reset_at(Vector3(0, 0.01, -4.4))
			village._sister.position = Vector3(0, 0, -0.85)
			var highest := 0.0
			for tick in 105:
				await physics_frame
				highest = maxf(highest, village._sister.position.y)
			if highest < 0.6 or village._sister.position.z > -2.65:
				fail("The sister must jump over the actual village wall and land beyond it")
				return
		player.reset_at(village.PLACES[target] + Vector3(0, 0.01, 0.0))
		if target == "hill_bend" and (not player.carrying_companion or player.try_jump()):
			fail("The forest encounter must enter the carry state until the witch treats the sister")
			return
		if target == "hill_bend":
			for tick in 25:
				await physics_frame
			if not player.is_on_floor() or player.position.y < 2.40:
				fail("The hillside must support the player at the raised bend")
				return
			await capture_frame(capture_dir, "piggyback.png")
			if DisplayServer.get_name() != "headless":
				player.capture_look()
				for tick in 5:
					await physics_frame
				var foot := player.position
				Input.action_press(&"move_forward")
				for tick in 67:
					await physics_frame
				Input.action_release(&"move_forward")
				player.release_look()
				if player.position.y < foot.y + 0.42:
					fail("The player must be able to walk uphill with the sister on his back")
					return
				player.reset_at(village.PLACES[target] + Vector3.UP * 0.01)
		village._sister.position = player.position + Vector3(1.0, 0, 0)
		player.interact_requested.emit()
		if target == "forest" or (target == "witch" and route.step_id() == "bring_sister_to_witch"):
			if not village._scene_camera.current or route.target_id() != target:
				fail("The story scene must hold progress and take control of its camera")
				return
			if target == "forest":
				village._continue_scene(false)
				await capture_frame(capture_dir, "forest-story.png")
				village._continue_scene(false)
				while not village._scene_pages.is_empty():
					village._continue_scene(false)
			else:
				await capture_frame(capture_dir, target + "-story.png")
				village._continue_scene(true)
			if village._scene_camera.current:
				fail("Finishing or skipping a story scene must return to the player camera")
				return
	if not route.target_id().is_empty():
		fail("The integrated route must complete after the family returns home")
		return
	village.queue_free()
	current_scene = screen
	await process_frame
	var save: String = FileAccess.get_sha256(path)
	screen.get_node("%DeveloperPlayground").pressed.emit()
	await scene_changed
	var field := current_scene
	if field.name != &"WeaversField" or not field._playground or field.book.save_path == path:
		fail("Developer Playground must load the existing Field with its separate save")
		return
	if not field.clearing.illustrated_detail or not is_equal_approx(field.palette.active_aether_saturation(), 1.0):
		fail("The Developer Playground must load illustrated scenery and keep active magic saturated")
		return
	await capture_frame(capture_dir, "playground.png")
	field.player.capture_look()
	field._repeat_waves = true
	field._rival_arrived = true
	field._rival.health = 0.0
	field._tick_repeat_waves(3.1, false)
	if not field._rival_arrived:
		fail("Repeat waves must wait until input resumes")
		return
	field._tick_repeat_waves(3.1, true)
	if field._rival_arrived or field.enemy.target != field.player or field.field.bolts.size() != 0:
		fail("Repeat waves must reset the encounter and reactivate its first enemy")
		return
	if FileAccess.get_sha256(path) != save:
		fail("The Playground must leave the journey checkpoint intact")
		return
	field.book.set_open(true)
	var menu_key := InputEventKey.new()
	menu_key.keycode = KEY_F8
	menu_key.pressed = true
	root.push_input(menu_key)
	await scene_changed
	if current_scene.name != &"MainMenu" or has_meta(&"developer_playground"):
		fail("F8 must return from an open Playground Grimoire to the main menu")
		return
	var loaded = route_script.new(path)
	if not loaded.open(true):
		fail("The journey checkpoint must still load after leaving the Playground")
		return
	current_scene._begin_journey(loaded, true)
	if current_scene.name != &"VillagePrologue" or not current_scene.route.climb_reward_earned():
		fail("The main menu must open the saved story from the Playground")
		return
	DirAccess.remove_absolute(path)
	DirAccess.remove_absolute(path + ".bak")
	print("Production menu, village movement, ordered interactions, checkpoint resume and bounded repeat waves passed.")
	quit()


func fail(message: String) -> void:
	printerr(message)
	quit(1)


func verify_legacy_checkpoint(path: String) -> bool:
	var legacy_path := path.get_basename() + "-legacy.json"
	var checkpoint := preload("res://core/campaign/checkpoint.gd").new()
	checkpoint.character_id = "first_weaver"
	checkpoint.checkpoint_id = "village_evening"
	var store := preload("res://runtime/checkpoint_store.gd").new(legacy_path)
	if store.save(checkpoint, "").status != "saved":
		fail("Could not stage a legacy campaign checkpoint")
		return false
	var legacy := preload("res://core/campaign/village_route.gd").new(legacy_path)
	var migrated := legacy.open(true) and legacy.target_id() == "aunt" and legacy.advance("aunt")
	DirAccess.remove_absolute(legacy_path)
	DirAccess.remove_absolute(legacy_path + ".bak")
	if not migrated:
		fail("An older village checkpoint must retain its errand and resume at the bread handoff")
	return migrated


func capture_frame(directory: String, filename: String) -> void:
	if directory.is_empty() or DisplayServer.get_name() == "headless":
		return
	await process_frame
	await RenderingServer.frame_post_draw
	var image := root.get_texture().get_image()
	if image.save_png(directory.path_join(filename)) != OK:
		fail("Could not save production frame " + filename)
