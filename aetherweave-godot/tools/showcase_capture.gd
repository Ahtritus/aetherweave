extends SceneTree
## Repeatable plate and fight captures from the playable showcase scene.

var game: Node3D
const Regions = preload("res://data/region_colours.gd")

func _initialize() -> void:
	run.call_deferred()


func run() -> void:
	var phase_review := "--phase-review" in OS.get_cmdline_user_args()
	change_scene_to_file("res://scenes/stillwater.tscn" if phase_review else "res://scenes/showcase.tscn")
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
	if phase_review:
		await travel_review(output, camera)
		return
	if "--recipe-parity" in OS.get_cmdline_user_args():
		await recipe_parity(output, camera)
		return
	if "--formation-review" in OS.get_cmdline_user_args():
		await formation_review(output, camera)
		return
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


func formation_review(output: String, camera: Camera3D) -> void:
	game.field.regen_rate = 0.0
	for interrupted in [false, true]:
		game.retry()
		game.book.equip(0)
		for beast in game._pack:
			beast.set_physics_process(false)
		await ticks(4)
		var origin: Vector3 = game.player.global_position
		camera.position = origin + Vector3(3.2, 1.8, -2.4)
		camera.look_at(origin + Vector3(0.0, 1.18, -0.8))
		var reserve: float = game.field.reserve
		if not game.field.cast(game.plan, game.player, aim(origin + Vector3(0, 1.03, -9))):
			printerr("Formation review cast was rejected")
			quit(1)
			return
		var seal: Node3D = game.field.formations[0].seal
		await ticks(4)
		if interrupted:
			game.player.take_damage(1.0)
		else:
			await plate(output.path_join("formation.png"))
			while not game.field.formations.is_empty():
				await physics_frame
		await ticks(2)
		var expected: float = reserve if interrupted else reserve - game.plan.cost
		if not is_instance_valid(seal) or seal.phase != "seal_settle" or not is_equal_approx(game.field.reserve, expected) \
				or game.field.bolts.is_empty() != interrupted:
			printerr("Formation review outcome did not match. Interrupted: ", interrupted)
			quit(1)
			return
		await plate(output.path_join("interrupted.png" if interrupted else "launched.png"))
		await ticks(18)
		if is_instance_valid(seal):
			printerr("Formation seal persisted after settling")
			quit(1)
			return
	print("FORMATION_REVIEW_OK")
	quit()


func travel_review(output: String, camera: Camera3D) -> void:
	game.field.regen_rate = 0.0
	var fire := game.Compiler.compile("Vael Orbis Draev Tov") as Dictionary
	var crown := game.Compiler.compile("Vael Cyr Thren Kaer Sae Aev") as Dictionary
	for reduced: bool in [false, true]:
		game.retry()
		game.enemy.set_physics_process(false)
		game.book.show_notice("", 0.0)
		game.book.reduced = reduced
		game.reduce(reduced)
		game.set_region_grade(Regions.Grade.ELDRITCH if reduced else Regions.Grade.STILLWATER)
		var prefix := "drain-reduced" if reduced else "colour"
		var origin: Vector3 = game.player.global_position
		game.enemy.global_position = origin + Vector3(0.0, 0.0, -4.1)
		camera.position = origin + Vector3(3.5, 1.98, 1.25)
		camera.look_at(origin + Vector3(0.0, 0.85, -2.35))
		await ticks(4)
		if not game.field.cast(fire, game.player, aim(game.enemy.global_position + Vector3.UP * 0.66)):
			_fail_phase("Fireball cast was rejected")
			return
		await ticks(15)
		if game.field.bolts.size() != 1:
			_fail_phase("Expected a Fireball in flight at the travel capture")
			return
		await plate(output.path_join(prefix + "-travel.png"))
		for tick in 35:
			if game.field.bolts.is_empty(): break
			await physics_frame
		var impact: Node3D
		for effect in game.field.get_children():
			if effect.get("phase") == "impact":
				impact = effect
				break
		if impact == null or game.enemy.health >= game.enemy.max_health \
				or impact.global_position.distance_to(game.enemy.global_position) > 1.1:
			_fail_phase("Expected Fireball contact on Duskfang")
			return
		var outward: Vector3 = -impact.global_basis.z
		var spray: Vector3 = impact.global_basis * impact.particles.direction
		if outward.dot(spray) <= 0.0:
			_fail_phase("Impact spray crossed into the contact surface")
			return
		await ticks(4)
		await plate(output.path_join(prefix + "-contact.png"))
		await ticks(30)
		if not game.field.cast(crown, game.player, {}):
			_fail_phase("Ember Crown cast was rejected")
			return
		await ticks(36)
		var ring: Node3D = game.field.rings[0].fx
		var active := float(ring.trace.get_shader_parameter(&"opacity"))
		await plate(output.path_join(prefix + "-sustained.png"))
		var reserve: float = game.field.reserve
		game.field.release()
		await ticks(12)
		var fading := float(ring.trace.get_shader_parameter(&"opacity"))
		if not game.field.rings.is_empty() or not is_equal_approx(reserve, game.field.reserve) \
				or not (fading > 0.0 and fading < active):
			_fail_phase("Released Ember Crown did not fade or continued spending reserve")
			return
		await plate(output.path_join(prefix + "-release.png"))
		await ticks(41)
		if is_instance_valid(ring):
			_fail_phase("Released Ember Crown outlived its fade")
			return
		print("SPELL_PHASES_REVIEW ", prefix, " · glyph opacity ", active, " -> ", fading, " · reserve ", reserve)
	print("SPELL_PHASES_REVIEW_OK")
	quit()


func _fail_phase(message: String) -> void:
	printerr(message)
	quit(1)


func recipe_parity(output: String, camera: Camera3D) -> void:
	game.field.regen_rate = 0.0
	var hits: Array[Vector3] = []
	game.field.manifested.connect(func(_plan, kind, point, _direction):
		if kind == "impact": hits.append(point))
	var authored_slot: int = game.book.slots.size()
	for test in [{"slot": 1, "name": "water-slash"}, {"slot": 5, "name": "ice-spear"}, {"slot": 4, "name": "force-push"}]:
		var recipe: Dictionary = game.book.slots[test.slot]
		var taught: Dictionary = game.book.prepared_plan(test.slot)
		var reference := {}
		for authored: bool in [false, true]:
			game.retry()
			if authored:
				game.book.set_open(true)
				game.book.slot_list.select(authored_slot)
				game.book.edit_slot(authored_slot)
				game.book.title_edit.text = "Authored " + recipe.name
				game.book.phrase_edit.text = recipe.phrase
				game.book.save_slot()
			else:
				game.book.equip(test.slot)
			if game.book.opened or not taught.ok or game.plan != taught:
				_fail_phase("The prepared plan differed for " + test.name)
				return
			for beast in game._pack:
				beast.set_physics_process(false)
			var origin: Vector3 = game.player.global_position
			game.enemy.reset_at(origin + Vector3(0.0, 0.0, -4.2))
			if taught.form == "impulse":
				game.enemy._change_state(game.enemy.State.WINDUP, 0.70)
			game.book.show_notice("", 0.0)
			camera.position = origin + Vector3(3.7, 2.0, 1.25)
			camera.look_at(origin + Vector3(0.0, 0.9, -2.4))
			game.player._rig._clock = 0.0
			# Let the skinned staff settle past the 100 ms reset blend before matching origins.
			await ticks(14)
			var prefix: String = test.name + ("-authored" if authored else "-taught")
			hits.clear()
			game.player._camera.look_at(game.enemy.global_position + Vector3.UP * 0.66)
			game.player._skinned.animator.seek(0.15, true)
			game.player._skinned.sync_staff(game.player._rig._staff.global_basis)
			var crown: Vector3 = game.player.casting_origin()
			game.player.cast_requested.emit()
			if taught.form == "bolt":
				await ticks(14)
				if game.field.bolts.size() != 1:
					_fail_phase("Expected projectile travel for " + prefix)
					return
				await plate(output.path_join(prefix + "-travel.png"))
			for tick in 40:
				if not hits.is_empty(): break
				await physics_frame
			if hits.size() != 1 or game.enemy.health >= game.enemy.max_health:
				_fail_phase("Expected contact with Duskfang for " + prefix)
				return
			var outcome := {"damage": game.enemy.max_health - game.enemy.health,
				"spent": game.field.capacity - game.field.reserve, "wet": game.enemy.get_meta("wet", false),
				"staggered": game.enemy.state == game.enemy.State.RECOVER}
			if not is_equal_approx(float(outcome.spent), float(taught.cost)) \
					or outcome.wet != (taught.essence == "water") \
					or outcome.staggered != (taught.form == "impulse"):
				_fail_phase("Unexpected field outcome for " + prefix + ": " + str(outcome))
				return
			if authored and (reference.outcome != outcome or hits[0].distance_to(reference.point) > 0.03 \
					or crown.distance_to(reference.crown) > 0.001):
				_fail_phase("Taught and authored contacts differ for %s. Taught %s from %s at %s. Authored %s from %s at %s" % [
					test.name, reference.outcome, reference.crown, reference.point, outcome, crown, hits[0]])
				return
			reference = {"outcome": outcome, "crown": crown, "point": hits[0]}
			await ticks(4)
			await plate(output.path_join(prefix + "-contact.png"))
			print("RECIPE_PARITY ", prefix, " ", JSON.stringify(outcome))
	print("RECIPE_PARITY_OK")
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
