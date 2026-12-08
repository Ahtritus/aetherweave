extends SceneTree

const Showcase = preload("res://scenes/showcase.tscn")
var failures: Array[String] = []


func _initialize() -> void:
	run.call_deferred()


func run() -> void:
	var game = Showcase.instantiate()
	root.add_child(game)
	var player = game.player
	var rival = game._rival
	await ticks(6)
	game._input(spar_key())
	await ticks(6)
	check(game._spar_result == "active" and rival.active and game.field.reserve_for(rival) == 45.0,
		"F7 did not start a fresh duel against a rival with a bounded reserve")
	check(not game.enemy.visible and not game.enemy.is_in_group("combatant"), "The beast encounter interfered with sparring")
	var lethal_events := [0]
	player.defeated.connect(func(): lethal_events[0] += 1)
	rival.defeated.connect(func(): lethal_events[0] += 1)
	var rival_casts := [0]
	game.field.cast_started.connect(func(caster, _plan):
		if caster == rival: rival_casts[0] += 1)
	await ticks(175)
	check(rival_casts[0] > 0 and game.field.reserve_for(rival) < 45.0 and game.field.reserve == 60.0,
		"The rival did not cast from its own reserve")
	player.take_damage(1000.0)
	check(player.health == 1.0 and game._spar_result == "yielded" and lethal_events[0] == 0,
		"A player loss failed to stop at one Vitality")
	await ticks(2)
	check(player.health == player.max_health and game.field.bolts.is_empty() and game.field.formations.is_empty(),
		"Yield failed to reset the player and clear the field")

	game.inspect()
	await ticks(5)
	rival.set_physics_process(false)
	rival.take_damage(rival.health - 10.0)
	player.get_node("FollowCamera").look_at(rival.global_position + Vector3.UP * 0.85)
	player.cast_requested.emit()
	await ticks(65)
	check(game._spar_result == "won" and lethal_events[0] == 0 and game.field.bolts.is_empty(),
		"A normal player spell did not resolve a nonlethal victory")
	game.inspect()
	check(game._spar_result == "active", "The rematch action did not restart the duel")
	game.inspect()
	await ticks(2)
	check(game._spar_result == "retreated" and player.health == player.max_health and not rival.active,
		"Retreat did not return the player safely to the start")
	game._input(spar_key())
	await ticks(2)
	check(game._spar_result.is_empty() and game.enemy.visible and player.vitality_floor == 0.0
		and rival.vitality_floor == 0.0, "Leaving the spar did not restore the ordinary encounter")
	game.queue_free()
	await process_frame
	for failure in failures: printerr(failure)
	if failures.is_empty(): print("Friendly spar win, loss, retreat, rematch and separate caster reserve passed.")
	quit(0 if failures.is_empty() else 1)


func spar_key() -> InputEventKey:
	var event := InputEventKey.new()
	event.keycode = KEY_F7
	event.pressed = true
	return event


func ticks(count: int) -> void:
	for index in count: await physics_frame


func check(condition: bool, message: String) -> void:
	if not condition: failures.append(message)
