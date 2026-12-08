extends SceneTree

const Showcase = preload("res://scenes/showcase.tscn")
const Compiler = preload("res://core/magic/compiler.gd")
const PerformanceSample = preload("aw02_performance.gd")
var game: Node3D
var wisp: CharacterBody3D
var failures: Array[String] = []
var impacts: Array[Vector3] = []


func _initialize() -> void:
	run.call_deferred()


func run() -> void:
	var sample := PerformanceSample.new() if PerformanceSample.requested() else null
	if sample and not sample.prepare(self, "sporewisp"):
		quit(1)
		return
	game = Showcase.instantiate()
	root.add_child(game)
	await ticks(40)
	wisp = game.get_node_or_null("Sporewisp")
	if wisp == null:
		printerr("Weavers’ Field should contain a ranged Sporewisp")
		quit(1)
		return
	game.start_showcase()
	game.enemy.take_damage(100.0)
	game.field.manifested.connect(func(_plan: Dictionary, kind: String, point: Vector3, _direction: Vector3):
		if kind == "impact": impacts.append(point))

	if sample: sample.start()
	game.player.global_position = Vector3(4, 0.03, -8.9)
	await wait_for_tell()
	check(wisp.can_interrupt(), "Sporewisp should plant and warn before firing")
	check(game.field.bolts.is_empty(), "A projectile left during the tell")
	await capture("sporewisp-tell")
	var initial_reserve: float = game.field.reserve_for(wisp)
	game.player.global_position = Vector3(4, 0.03, -5.1)
	await ticks(92)
	check(game.player.health == 100.0, "A projectile dealt damage through the stone cover")
	check(game.field.reserve_for(wisp) < initial_reserve, "The committed projectile spent no Aether")
	check(impacts.any(func(point: Vector3) -> bool: return absf(point.z + 7.0) < 0.85),
		"The projectile should impact the actual stone cover")
	var before_path := wisp.global_position
	await wait_for_tell()
	check(wisp.can_interrupt() and absf(wisp.global_position.x - before_path.x) > 0.6,
		"Sporewisp should sidestep the wall to establish a fresh shot (%s to %s, last sight %s, %s)" %
		[before_path, wisp.global_position, wisp._last_seen, wisp.tell()])

	game.retry()
	game.start_showcase()
	game.enemy.take_damage(100.0)
	game.player.global_position = wisp.global_position + Vector3(0, 0.03, -4.0)
	await wait_for_tell()
	game.book.equip(4)
	check(cast_at(wisp.global_position + Vector3.UP * 0.90), "Prepared Push should interrupt the exposed Sporewisp")
	check(not wisp.can_interrupt(), "Push did not end the tell")
	await ticks(19)
	check(game.field.bolts.is_empty() and game.field.formations.is_empty(), "An interrupted shot still committed")

	await wait_for_tell()
	# Move perpendicular to the locked line so the committed bolt has open ground to miss into.
	game.player.global_position += Vector3.RIGHT * 2.2
	await ticks(89)
	check(game.player.health == 100.0, "The locked projectile tracked a lateral dodge")
	await wait_for_tell()
	await ticks(88)
	check(game.player.health < 100.0, "An unobstructed projectile failed to damage a stationary player")

	await wait_for_tell()
	for frame in 75:
		if not game.field.bolts.is_empty(): break
		await physics_frame
	check(not game.field.bolts.is_empty(), "The retreat fixture needs a live projectile")
	game.field.reserve = 0.0
	game.player.global_position = Vector3(0, 0.03, 16.0)
	await ticks(2)
	check(game.field.bolts.is_empty(), "Crossing the leash did not remove the committed shot")
	await ticks(180)
	check(game.field.reserve > 0.0 and game.player.health > 0.0, "Leaving the fight did not allow free reserve recovery")
	check(game.field.bolts.is_empty() and game.field.formations.is_empty() and wisp.state == wisp.State.DORMANT,
		"Leaving the arena retained a ranged attack or kept Sporewisp away from its den")

	game.retry()
	game.start_showcase()
	game.enemy.take_damage(100.0)
	game.reduce(true)
	game.player.global_position = Vector3(4, 0.03, -16.4)
	await ticks(5)
	game.book.equip(0)
	for shot in 3:
		if wisp.health <= 0.0: break
		cast_at(wisp.global_position + Vector3.UP * 0.90)
		await ticks(55)
	check(wisp.health <= 0.0 and game._rival_arrived, "Prepared Fireball should win and advance the ordinary field")

	game.retry()
	game.start_showcase()
	game.enemy.take_damage(100.0)
	game.player.global_position = Vector3(4, 0.03, -16.4)
	await ticks(5)
	var authored := Compiler.compile("Vael Ghar Draev Tov")
	check(game.field.cast(authored, game.player, aim_at(wisp.global_position + Vector3.UP * 0.90)),
		"Authored heat should use the shared field")
	await ticks(63)
	check(wisp.health <= 0.0, "A direct Greater Firebolt should defeat the wisp")

	game.retry()
	game.start_showcase()
	game.enemy.take_damage(100.0)
	game.player.global_position = Vector3(4, 0.03, -16.4)
	game.player.health = 1.0
	await wait_for_tell()
	await ticks(96)
	check(game.book.dead, "A lethal ranged hit did not enter the normal defeat flow")
	game.book.retry_requested.emit()
	await ticks(4)
	check(not game.book.dead and game.player.health == 100.0 and game.field.reserve == 60.0
		and wisp.health == wisp.max_health and not game._rival_arrived,
		"Retry should restore the player, Sporewisp and encounter stage")
	check(game.field.bolts.is_empty() and game.field.formations.is_empty(), "Retry retained an attack from the old encounter")

	if sample: check(await sample.finish(failures.is_empty()), "AW02 Sporewisp performance sample failed")
	for failure in failures: printerr(failure)
	if failures.is_empty():
		print("Sporewisp tell, cover, interruption, miss, hit, retreat, prepared and authored victory, and defeat retry passed.")
	quit(0 if failures.is_empty() else 1)


func aim_at(point: Vector3) -> Dictionary:
	var origin: Vector3 = game.player.casting_origin()
	return {"origin": origin, "direction": origin.direction_to(point)}


func cast_at(point: Vector3) -> bool:
	return game.field.cast(game.plan, game.player, aim_at(point))


func wait_for_tell() -> void:
	for frame in 225:
		if wisp.can_interrupt(): return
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
