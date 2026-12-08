extends SceneTree

const Showcase = preload("res://scenes/showcase.tscn")
const PerformanceSample = preload("aw02_performance.gd")
var failures: Array[String] = []
var game: Node3D
var player: CharacterBody3D
var rival: CharacterBody3D


func _initialize() -> void:
	run.call_deferred()


func run() -> void:
	var sample := PerformanceSample.new() if PerformanceSample.requested() else null
	if sample and not sample.prepare(self, "rival-duel"):
		quit(1)
		return
	game = Showcase.instantiate()
	root.add_child(game)
	player = game.player
	rival = game._rival
	await ticks(40)
	if sample: sample.start()
	await start_spar()
	var health: float = rival.health
	game.book.equip(0)
	check(cast_at(rival.global_position + Vector3.UP * 0.95), "The opening Fireball did not cast")
	for frame in 48:
		if rival_wall(): break
		await physics_frame
	var ward: Node3D = rival_wall()
	check(is_instance_valid(ward), "A visible Fireball should prompt a rival Water Wall")
	if ward:
		await capture("rival-ward")
		await ticks(22)
		check(rival.health == health and game.field.bolts.is_empty(),
			"The rival ward should physically intercept the bolt")
		check(is_equal_approx(game.field.reserve_for(rival), 38.5) and game.field.reserve < 60.0,
			"The two casters should pay for their own workings")
		player.global_position = rival.global_position + Vector3(3.9, 0.03, 0.4)
		await ticks(5)
		check(cast_at(rival.global_position + Vector3.UP * 0.95), "A flank follow-up should cast")
		await ticks(49)
		check(rival.health < health, "Going around the standing ward should expose the rival to a follow-up")

	await start_spar()
	game.field.limit_reserve(rival, 1.0)
	game.reduce(true)
	check(cast_at(rival.global_position + Vector3.UP * 0.95), "The low-reserve dodge fixture did not cast")
	var start: Vector3 = rival.global_position
	await ticks(52)
	check(absf(rival.global_position.x - start.x) > 1.35 and rival.health == health,
		"The low-reserve rival should physically sidestep the locked bolt")
	check(rival_wall() == null and game.field.reserve_for(rival) <= 1.0,
		"The rival cannot raise a ward or spend Aether it does not have")
	await ticks(85)
	check(not rival.can_interrupt() and game.field.bolts.is_empty(),
		"A rival without reserve should hold its fire")
	game.field.limit_reserve(rival, 45.0)
	await wait_for_windup()
	check(rival.can_interrupt() and game.field.reserve_for(rival) > 1.0,
		"The rival should return to its normal cast after passive recovery")

	await start_spar()
	player.global_position = Vector3(0, 0.04, 5.1)
	await wait_for_windup()
	check(rival.can_interrupt(), "The rival should warn before attacking at close range")
	player.global_position = rival.global_position + Vector3(0, 0.04, 4.8)
	await ticks(3)
	game.book.equip(4)
	var reserve: float = game.field.reserve_for(rival)
	check(cast_at(rival.global_position + Vector3.UP * 0.95), "Prepared Force Push should reach the rival during windup")
	check(not rival.can_interrupt(), "Force Push failed to stagger the rival")
	await ticks(52)
	check(game.field.bolts.is_empty() and game.field.formations.is_empty()
		and game.field.reserve_for(rival) == reserve, "An interrupted attack should not launch or spend Aether")

	await start_spar()
	await wait_for_windup()
	for frame in 58:
		if game.field.formations.any(func(work: Dictionary) -> bool: return work.caster == rival): break
		await physics_frame
	game.book.equip(1)
	check(cast_at(rival.global_position + Vector3.UP * 0.95), "The player should cast during the rival’s committed release")
	var both := false
	for frame in 45:
		both = both or (game.field.bolts.any(func(bolt: Dictionary) -> bool: return bolt.caster == player)
			and game.field.bolts.any(func(bolt: Dictionary) -> bool: return bolt.caster == rival))
		await physics_frame
	check(both and rival.health < health and player.health < 100.0,
		"Both bolts should coexist and resolve their own actor contact during recovery")
	game.inspect()
	await ticks(3)
	check(game._spar_result == "retreated" and game.field.walls.is_empty() and game.field.bolts.is_empty(),
		"Leaving the spar should clear both casters’ field effects")

	game.retry()
	game.start_showcase()
	game.enemy.take_damage(100.0)
	game._sporewisp.take_damage(100.0)
	await ticks(4)
	check(game._rival_arrived and rival.active and rival.vitality_floor == 0.0,
		"The same rival should enter the ordinary field after the beasts")
	player.global_position = rival.global_position + Vector3(0, 0.04, -7.4)
	await ticks(4)
	game.book.equip(0)
	check(cast_at(rival.global_position + Vector3.UP * 0.95), "The ordinary field ward fixture could not cast")
	for frame in 46:
		if rival_wall(): break
		await physics_frame
	check(rival_wall() != null, "The hostile rival should use the same ward against a visible bolt")
	game.retry()
	await ticks(3)
	check(not rival.active and not game._rival_arrived and game.field.reserve_for(rival) == 45.0 and game.field.walls.is_empty(),
		"Retry should restore the rival’s reserve and clear its ward")

	if sample: check(await sample.finish(failures.is_empty()), "AW02 rival duel performance sample failed")
	for failure in failures: printerr(failure)
	if failures.is_empty():
		print("Rival ward, flank, depleted dodge and recovery, Push interruption, concurrent bolt contacts, and hostile retry passed.")
	quit(0 if failures.is_empty() else 1)


func start_spar() -> void:
	game._start_spar()
	await ticks(7)


func cast_at(point: Vector3) -> bool:
	var origin: Vector3 = player.casting_origin()
	return game.field.cast(game.plan, player, {"origin": origin, "direction": origin.direction_to(point)})


func rival_wall() -> Node3D:
	for working: Dictionary in game.field.walls:
		if working.caster == rival: return working.ward
	return null


func wait_for_windup() -> void:
	for frame in 220:
		if rival.can_interrupt(): return
		await physics_frame


func ticks(count: int) -> void:
	for frame in count: await physics_frame


func capture(id: String) -> void:
	if DisplayServer.get_name() == "headless": return
	for arg in OS.get_cmdline_user_args():
		if not arg.begins_with("--evidence="): continue
		await RenderingServer.frame_post_draw
		var path := arg.trim_prefix("--evidence=").path_join(id + ".png")
		check(root.get_texture().get_image().save_png(path) == OK, "Could not write " + path)


func check(condition: bool, message: String) -> void:
	if not condition: failures.append(message)
