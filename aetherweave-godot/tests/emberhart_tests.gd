extends SceneTree

const Trial = preload("res://scenes/emberhart_trial.tscn")
const Boss = preload("res://actors/emberhart.gd")
const Compiler = preload("res://core/magic/compiler.gd")
const PerformanceSample = preload("aw02_performance.gd")
const COMPLETE = &"emberhart_trial_reward"
var failures: Array[String] = []
var game: Node3D


func _initialize() -> void:
	run.call_deferred()


func run() -> void:
	var sample := PerformanceSample.new() if PerformanceSample.requested() else null
	if sample and not sample.prepare(self, "emberhart"):
		quit(1)
		return
	game = Trial.instantiate()
	root.add_child(game)
	await ticks(5)
	check(game._boss_result == "ready" and not game._boss.visible, "The trial should wait for input before starting")
	if sample:
		sample.trace_slow_intervals(_stall_snapshot)
		sample.mark("opening-charge-and-push")
		sample.start()
	game._start_emberhart()
	game.player.global_position = Vector3(0, 0.04, 2.8)
	await ticks(8)
	var boss: Boss = game._boss
	check(boss.can_interrupt() and boss._lane.visible, "The locked charge lane must be marked during windup")
	await capture("charge-tell")
	game.book.equip(4)
	check(cast_at(boss.global_position + Vector3.UP * 1.32), "Prepared Push should be eligible during the charge tell")
	check(boss.state == Boss.State.RECOVERY and not boss._lane.visible, "Push did not interrupt the charge and clear the lane")
	await ticks(144)
	check(boss.state == Boss.State.TELL and boss.attack == Boss.Attack.WAVE, "The next tell should be a directional wave")
	if sample: sample.mark("water-wall-and-wave")
	game.book.equip(3)
	check(cast_at(Vector3(0, -0.012, 1.1)), "Water Wall should fit between the player and the wave")
	var before: float = game.player.health
	await ticks(108)
	check(game.player.health == before, "A wave reached the player through a Water Wall")
	game.inspect()
	await ticks(2)
	check(game._boss_result == "retreated" and game.field.walls.is_empty() and boss.patches.is_empty(),
		"Retreat left the trial active or retained hazards")

	if sample: sample.mark("unblocked-charge-hit")
	game.inspect()
	game.player.global_position = Vector3(0, 0.04, 4.0)
	await ticks(115)
	check(game.player.health == 74.0 and boss.state == Boss.State.RECOVERY,
		"Standing in the marked charge lane did not register a single physical hit")
	game.inspect()
	await ticks(2)

	if sample: sample.mark("prepared-fireball-all-phases")
	game.inspect()
	await ticks(6)
	game.book.equip(0)
	var phases := [boss.phase]
	for attempt in 9:
		if game._boss_result != "active": break
		# This fixture assists aim and lateral position while the ordinary loadout and boss run on physics.
		var retreat: Vector3 = (game.player.global_position - boss.global_position).slide(Vector3.UP).normalized()
		var offset := retreat.rotated(Vector3.UP, 0.70 if attempt % 2 == 0 else -0.70) * 6.0
		game.player.global_position = boss.global_position + offset
		await ticks(3)
		cast_at(boss.global_position + Vector3.UP * 1.35)
		await ticks(64)
		if not phases.has(boss.phase): phases.append(boss.phase)
	check(game._boss_result == "won" and phases == [1, 2, 3] and get_meta(COMPLETE, "") == "emberhart_ember",
		"The prepared Fireball route did not complete across all phases")
	check(boss.patches.is_empty() and game.field.bolts.is_empty(), "Victory left attacks active")

	if sample: sample.mark("reduced-effects-authored-water")
	game.inspect()
	game.reduce(true)
	game.player.global_position = Vector3(0, 0.04, 3.5)
	await ticks(7)
	game.book.set_open(true)
	game.book.slot_list.select(7)
	game.book.edit_slot(7)
	game.book.title_edit.text = "Flood needle"
	game.book.phrase_edit.text = "Nyr Ghar Draev Tov"
	# Keep this integration run isolated from the developer's real practice profile.
	game.book.save_path = "user://emberhart-test-%d.cfg" % Time.get_ticks_usec()
	game.book.save_slot()
	check(game.plan.essence == "water" and game.plan.magnitude == 2.0 and not game.book.opened,
		"The Grimoire did not equip the authored Water working")
	for attempt in 2:
		cast_at(boss.global_position + Vector3.UP * 1.35)
		await ticks(47)
	check(boss.phase == 2, "Authored Water did not reach the Burning Grove phase")
	if sample: sample.mark("burning-grove-ignite-and-quench")
	for tick in 200:
		if not boss.patches.is_empty(): break
		await physics_frame
	check(not boss.patches.is_empty(), "Burning Grove did not light its marked fire patches")
	if not boss.patches.is_empty():
		await ticks(2)
		check(game.player.health < 100.0, "Staying in the marked patch did not deal damage")
		await capture("burning-grove")
		var patch: Vector3 = boss.patches[0].site
		var previous: int = boss.patches.size()
		game.player.global_position = patch + Vector3(0, 0.0, 2.45)
		await ticks(3)
		check(cast_at(patch - Vector3.UP * 0.10), "Authored Water did not cast at the fire patch")
		await ticks(31)
		check(boss.patches.size() < previous, "The real Water impact did not quench the fire patch")
	if sample: sample.mark("authored-water-victory")
	for attempt in 6:
		if game._boss_result != "active": break
		game.player.global_position = boss.global_position + Vector3(3.1, 0.02, 3.9)
		await ticks(6)
		cast_at(boss.global_position + Vector3.UP * 1.35)
		await ticks(58)
	check(game._boss_result == "won" and get_meta(COMPLETE, "") == "emberhart_ember", "Authored Water route did not complete")
	if sample: sample.mark("defeat-and-retry")
	game.inspect()
	game.player.health = 8.0
	boss._ignite(game.player.global_position + Vector3.RIGHT * 3.0)
	boss._ignite(game.player.global_position)
	await ticks(3)
	check(game._boss_result == "defeated" and game.book.dead and boss.patches.is_empty(),
		"Defeat from a fire patch did not clear both hazards and offer retry")
	game.book.retry_requested.emit()
	await ticks(4)
	check(game._boss_result == "active" and game.player.health == 100.0 and boss.health == boss.max_health \
		and game.field.reserve == 60.0 and boss.patches.is_empty(), "Retry did not reset the trial")
	if sample: check(await sample.finish(failures.is_empty()), "AW02 Emberhart performance sample failed")
	if FileAccess.file_exists(game.book.save_path): DirAccess.remove_absolute(game.book.save_path)
	game.queue_free()
	await process_frame
	for message in failures: printerr(message)
	if failures.is_empty(): print("Emberhart phase progression, interrupt, ward, quench, victory, retreat and retry passed.")
	quit(0 if failures.is_empty() else 1)


func _stall_snapshot() -> Dictionary:
	var boss: Boss = game._boss
	return {
		"result": game._boss_result,
		"boss_phase": boss.phase,
		"boss_state": Boss.State.keys()[boss.state],
		"boss_attack": Boss.Attack.keys()[boss.attack],
		"patches": boss.patches.size(),
		"walls": game.field.walls.size(),
		"bolts": game.field.bolts.size(),
		"formations": game.field.formations.size(),
		"rings": game.field.rings.size(),
		"reduced_effects": game.field.reduced,
	}


func cast_at(point: Vector3) -> bool:
	var origin: Vector3 = game.player.global_position + Vector3.UP * 1.65
	return game.field.cast(game.plan, game.player, {"origin": origin, "direction": origin.direction_to(point)})


func ticks(count: int) -> void:
	for index in count: await physics_frame


func capture(label: String) -> void:
	for argument in OS.get_cmdline_user_args():
		if argument.begins_with("--evidence="):
			var path := argument.trim_prefix("--evidence=").path_join(label + ".png")
			await RenderingServer.frame_post_draw
			check(root.get_texture().get_image().save_png(path) == OK, "Could not capture " + label)


func check(condition: bool, message: String) -> void:
	if not condition: failures.append(message)
