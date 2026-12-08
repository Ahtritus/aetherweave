extends SceneTree

const Stillwater = preload("res://scenes/stillwater.tscn")
const Compiler = preload("res://core/magic/compiler.gd")
const Manifestation = preload("res://presentation/manifestation.gd")
var failures: Array[String] = []
var game: Node3D


func _initialize() -> void:
	run.call_deferred()


func run() -> void:
	game = Stillwater.instantiate()
	root.add_child(game)
	game.enemy.target = null
	await ticks(45)
	var light := Compiler.compile("Vael Draev Tov")
	var heavy := Compiler.compile("Vael Ghar Orbis Draev Tov")
	var contact: Vector3 = game.player.global_position + Vector3.FORWARD * 3.0
	var light_fx := make_impact(light, contact)
	var heavy_fx := make_impact(heavy, contact)
	check(heavy_fx.particles.spread > light_fx.particles.spread + 12.0
		and heavy_fx.get_node_or_null("PressureWave") is MeshInstance3D
		and light_fx.get_node_or_null("PressureWave") == null,
		"A strong impact needs an expanding pressure wave and a wider rebound")
	for index in 20:
		make_impact(heavy, contact + Vector3(index * 0.07, 0, 0))
	game.reduce(true)
	check(particle_slots() <= 48, "Overlapping reduced effects should reserve at most 48 particles")
	print("REDUCED_FEEDBACK_BUDGET particles=", particle_slots(), " lights=", game.field.presentation_budget().lights)
	# Direct callers, including alternate control paths, must also respect the setting.
	game.press.dodge(contact, Vector3.RIGHT)
	check(game.press._dodge_remaining == 0.0, "Reduced motion must suppress a new dodge distortion")
	var start: Vector3 = game.player.global_position
	game.player._start_dodge()
	await ticks(5)
	check(game.player.global_position.distance_to(start) > 0.25 and game.press._dodge_remaining == 0.0,
		"Reduced motion must keep the real dodge and suppress its screen distortion")
	game.reduce(false)
	check(particle_slots() <= 180, "Overlapping full effects should reserve at most 180 particles")
	var first := game.field.visual(light, "impact", contact, Vector3.BACK) as Node3D
	var second := game.field.visual(heavy, "impact", contact, Vector3.BACK) as Node3D
	var first_id := int(first.get_meta("manifestation_id", -1))
	var second_id := int(second.get_meta("manifestation_id", -1))
	check(first_id > 0 and second_id > first_id, "Simultaneous presentation events need distinct ordered IDs")
	game.press.pulse(contact, "impact", 2.0)
	game.press.pulse(contact + Vector3.RIGHT, "impact", 1.0)
	check(game.press._point == contact, "A simultaneous light hit should leave the strong impact readable")
	game.retry()
	await ticks(3)
	var after_retry := game.field.visual(light, "impact", contact, Vector3.BACK) as Node3D
	check(int(after_retry.get_meta("manifestation_id", -1)) > second_id,
		"Retry should clear effects without reusing live-session event IDs")
	check(particle_slots() < 40, "Retry should clear overlapping presentation work")
	if DisplayServer.get_name() != "headless":
		for index in 24:
			game.field.visual(heavy, "impact", contact + Vector3(index * 0.10, 0, 0), Vector3.BACK)
		var seal := game.field.visual(light, "seal", contact, Vector3.BACK, 0.14) as Node3D
		var budget: Dictionary = game.field.presentation_budget()
		check(seal is Manifestation and budget.accents == 14 and budget.lights <= 3 and budget.particles <= 180,
			"The rendered accent flood should respect all limits and still draw a new formation seal")
		print("FULL_FEEDBACK_BUDGET ", JSON.stringify(budget))
	var verify_audio := DisplayServer.get_name() != "headless"
	# The fixed-step headless run exercises visuals and physics. The rendered
	# fixture uses the actual mixer for playback, the voice cap and teardown.
	if verify_audio:
		game.live_audio = true
		for index in 10: game.sound("hit", -24)
		check(game._voices.size() == 6, "Combat audio should cap the number of simultaneous voices")
	game.retry()
	if verify_audio:
		check(game._voices.is_empty(), "Retry should clear transient audio voices")
		game.live_audio = false
	await ticks(40)
	await play_impact(light, "firebolt-contact")
	game.retry()
	await ticks(40)
	await play_impact(heavy, "greater-fireball-contact")
	game.retry()
	await ticks(3)
	game.queue_free()
	await process_frame

	for failure in failures: printerr(failure)
	if failures.is_empty():
		print("Impact dynamics, reduced dodge, FX budgets, event IDs, retry and actual bolt contacts passed.")
	quit(0 if failures.is_empty() else 1)


func make_impact(plan: Dictionary, point: Vector3) -> Manifestation:
	var effect := Manifestation.new()
	game.field.add_child(effect)
	effect.global_position = point
	effect.setup(plan, "impact", Vector3.BACK, false)
	return effect


func particle_slots() -> int:
	var count := 0
	for effect in game.field.get_children():
		if effect is Manifestation and effect.particles and effect.particles.visible:
			count += effect.particles.amount
	return count


func play_impact(plan: Dictionary, label: String) -> void:
	var target = game.enemy
	target.target = null
	target.max_health = 150.0
	# Offset the target from the cloak so the game camera sees the contact plane.
	target.reset_at(game.player.global_position + Vector3(1.65, 0.0, -4.2))
	target.set_physics_process(false)
	await ticks(4)
	var origin: Vector3 = game.player.casting_origin()
	var aim := origin.direction_to(target.global_position + Vector3.UP * 0.73)
	check(game.field.cast(plan, game.player, {"origin": origin, "direction": aim}), "The " + label + " fixture should launch normally")
	for frame in 65:
		if target.health < target.max_health:
			await ticks(9)
			await capture(label)
			return
		await physics_frame
	check(false, "The " + label + " projectile should contact Hollowfang")


func ticks(count: int) -> void:
	for frame in count: await physics_frame


func capture(label: String) -> void:
	if DisplayServer.get_name() == "headless": return
	for arg in OS.get_cmdline_user_args():
		if not arg.begins_with("--evidence="): continue
		await RenderingServer.frame_post_draw
		var path := arg.trim_prefix("--evidence=").path_join(label + ".png")
		check(root.get_texture().get_image().save_png(path) == OK, "Could not write " + path)


func check(condition: bool, message: String) -> void:
	if not condition: failures.append(message)
