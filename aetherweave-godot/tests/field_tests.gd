extends SceneTree
## Actual Godot 3D collision and field integration checks.

const Field = preload("res://runtime/field.gd")
const Compiler = preload("res://core/magic/compiler.gd")
const Manifestation = preload("res://presentation/manifestation.gd")
const FIXTURE := "res://tests/magic_legacy.json"

class Actor extends CharacterBody3D:
	signal damaged(amount: float)
	var health := 100.0
	var dodge := false
	var winding_up := false
	var spell_impulse := Vector3.ZERO

	func casting_origin() -> Vector3:
		return global_position + Vector3.UP * 0.55

	func take_damage(amount: float) -> bool:
		if dodge or health <= 0.0:
			return false
		health = maxf(0.0, health - amount)
		damaged.emit(amount)
		return true

	func can_interrupt() -> bool:
		return winding_up

	func interrupt(direction: Vector3) -> bool:
		if not winding_up:
			return false
		winding_up = false
		spell_impulse = direction
		return true

	func apply_spell_impulse(value: Vector3) -> void:
		spell_impulse += value


func _initialize() -> void:
	_run_standalone.call_deferred()


func _run_standalone() -> void:
	var failures := await run(self)
	for failure in failures:
		printerr(failure)
	if failures.is_empty():
		print("Field checks passed (Push, projectiles, cover, heat and water, swept rings, Light, and caster reserves).")
	quit(0 if failures.is_empty() else 1)


static func run(tree: SceneTree) -> Array[String]:
	var failures: Array[String] = []
	_check(failures, is_equal_approx(Field.range_energy(16.0), 0.25), "Doubling the full-strength radius quarters energy")
	_check(failures, Compiler.compile("Vael Orbis Thren").get("inner_radius") == 0.0, "A filled fire disc has no safe center")
	_check(failures, is_equal_approx(Compiler.compile("Nyris Ghar Draev Tov").damage, 4.0 * Compiler.compile("Nyris Min Draev Tov").damage), "Magnitude scales ice damage")
	var fixture: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(FIXTURE))
	await _test_push(tree, failures, fixture.pushes)
	await _test_bolts(tree, failures, fixture.properties)
	await _test_seeking_visual(tree, failures)
	await _test_accounts(tree, failures)
	await _test_rings(tree, failures)
	await _test_water_ring(tree, failures)
	await _test_ring_fade(tree, failures)
	await _test_light(tree, failures)
	await _test_ward(tree, failures)
	await _test_surface_and_disc(tree, failures)
	return failures

static func _test_light(tree: SceneTree, failures: Array[String]) -> void:
	var arena := _arena(tree)
	var field: Field = arena.get_node("Field")
	var caster := _actor(arena, Vector3.ZERO, true)
	var rival := _actor(arena, Vector3(1.0, 0.0, 2.0), true)
	field.register_caster(caster, true)
	field.register_caster(rival)
	field.regen_rate = 0.0
	await _frames(tree, 3)
	var timed := Compiler.compile("Luma (Ghar Orbis)")
	field.reserve = timed.cost - 0.1
	_check(failures, not field.cast(timed, caster, {}) and field.lights.is_empty()
		and is_equal_approx(field.reserve, timed.cost - 0.1), "An unaffordable Light creates no effect and spends nothing")
	field.reserve = 60.0
	_check(failures, field.cast(timed, caster, {}), "Light uses its self anchor without an aim target")
	if field.lights.is_empty():
		await _dispose(tree, arena)
		return
	var light_node: Node3D = field.lights[0].fx
	var start := light_node.global_position
	var step := Vector3(2.0, 0.0, -0.7)
	caster.position += step
	await _frames(tree, 4)
	_check(failures, light_node.global_position.is_equal_approx(start + step), "Timed Light follows its caster in world space")
	_check(failures, is_equal_approx(field.reserve, 60.0 - timed.cost), "Timed Light pays its cost once")
	if light_node is Manifestation:
		var halo: OmniLight3D = light_node.halo
		_check(failures, is_equal_approx(halo.omni_range, 4.8) and is_equal_approx(halo.light_energy, 0.78),
			"A wider Light keeps the standard output and changes the actual light's range")
		field.reduced = true
		_check(failures, halo.visible, "Reduced effects preserve the utility light")
		field.reduced = false
	await _frames(tree, 470)
	_check(failures, field.lights.size() == 1, "Timed Light lasts eight seconds")
	await _frames(tree, 10)
	_check(failures, field.lights.is_empty() and not is_instance_valid(light_node), "Timed Light and its renderer expire")

	var sustained := Compiler.compile("Luma Kaer Sae Aev")
	_check(failures, not sustained.ok, "Binding requires an explicit Light form")
	sustained = Compiler.compile("Luma Orbis Kaer Sae Aev")
	field.reserve = 60.0
	_check(failures, field.cast(sustained, caster, {}) and is_equal_approx(field.reserve, 57.4),
		"Sustained Light pays the legacy initial cost")
	field.regen_rate = 2.0
	await _frames(tree, 61)
	_check(failures, absf(field.reserve - 56.75) < 0.03, "Sustained Light pays upkeep while pausing reserve recovery")
	var other := Compiler.compile("Luma Ghar Orbis Kaer Sae Aev")
	var remaining := field.reserve
	_check(failures, field.cast(other, caster, {}) and field.lights.is_empty() and field.reserve == remaining,
		"Recasting any sustained Light releases the caster's sustained Light without cost")
	_check(failures, field.cast(sustained, caster, {}) and field.cast(sustained, rival, {}),
		"Player and rival can maintain independent Lights")
	await _frames(tree, 25)
	var ring := Compiler.compile("Vael Cyr Thren Kaer Sae Aev")
	_check(failures, field.cast(ring, caster, {}) and field.lights.size() == 2, "Light and Ring can run together")
	var before_upkeep := field.reserve
	await _frames(tree, 13)
	var combined_upkeep: float = (sustained.upkeep + ring.upkeep) * 13.0 / 60.0
	_check(failures, absf(before_upkeep - field.reserve - combined_upkeep) < 0.04,
		"Concurrent Light and Ring collect their separate upkeep from the same caster")
	field.release()
	_check(failures, field.rings.is_empty() and field.lights.size() == 1 and field.lights[0].caster == rival,
		"Backspace releases the player's sustained Light and Ring")
	rival.queue_free()
	await _frames(tree, 4)
	_check(failures, field.lights.is_empty(), "Losing the Light anchor cleans up the effect")
	field.reset()
	_check(failures, field.cast(sustained, caster, {}), "The caster can relight after reset")
	field.reserve = 0.001
	await _frames(tree, 2)
	_check(failures, field.lights.is_empty() and field.reserve < 0.05, "An exhausted reserve stops Light upkeep")
	await _dispose(tree, arena)


static func _test_surface_and_disc(tree: SceneTree, failures: Array[String]) -> void:
	var arena := _arena(tree)
	var field: Field = arena.get_node("Field")
	var caster := _actor(arena, Vector3.ZERO, true)
	var target := _actor(arena, Vector3(0.8, 0.0, 0.0), true)
	field.register_caster(caster, true)
	await _frames(tree, 3)
	var disc := Compiler.compile("Vael Orbis Thren")
	_check(failures, field.cast(disc, caster, {}), "Fire Disc accepts the caster position")
	await _frames(tree, 65)
	_check(failures, target.health < 96.0 and target.get_meta("burning", false), "Disc deals sustained damage and ignites a target inside")
	var charred: Color = field.surface._image.get_pixel(80, 80)
	_check(failures, charred.b > 0.08, "Disc scorches its centre")
	field._wet_actor(target, 4.0)
	_check(failures, target.get_meta("wet", false) and not target.get_meta("burning", false), "Water extinguishes burning flesh")
	field._surface_contact(Compiler.compile("Nyr Draev Tov"), Vector3.ZERO, 1.0)
	await _frames(tree, 8)
	var soaked: Color = field.surface._image.get_pixel(80, 80)
	_check(failures, soaked.r > 0.5 and soaked.g < charred.g and soaked.b >= charred.b, "Water quenches the ground and retains scorch")
	field.reset()
	_check(failures, field.surface._image.get_pixel(80, 80) == Color.BLACK, "Retry clears the material response map")
	await _dispose(tree, arena)


static func _test_ward(tree: SceneTree, failures: Array[String]) -> void:
	var arena := _arena(tree)
	var field: Node3D = arena.get_node("Field")
	_wall(arena, Vector3(0, -0.25, -3), Vector3(14, 0.5, 20))
	var caster := _actor(arena, Vector3.ZERO, true)
	var opponent := _actor(arena, Vector3(0, 0, -8), true)
	field.register_caster(caster, true)
	field.register_caster(opponent)
	await _frames(tree, 3)
	var wall := Compiler.compile("Nyr Vard Seth Locus")
	_check(failures, field.cast(wall, caster, _aim(Vector3.ZERO, Vector3(0, -0.13, -1))), "Water ward forms on level terrain")
	await _frames(tree, 24)
	var fire := Compiler.compile("Vael Orbis Draev Tov")
	_check(failures, field.cast(fire, opponent, _aim(opponent.position, Vector3.BACK)), "Rival can direct a Fireball at the ward")
	_check(failures, field.cast(fire, caster, _aim(caster.position, Vector3.FORWARD)), "Ward caster can aim a Fireball at the far side")
	await _frames(tree, 58)
	_check(failures, caster.health == 100.0 and opponent.health == 100.0, "Water ward catches both incoming and outgoing projectiles")
	var ward: Node3D = field.walls[0].ward
	var impact := ward.global_position + Vector3(0.0, -0.22, -0.60)
	var protected := _actor(arena, ward.global_position + Vector3(0.0, -0.86, 0.65), true)
	var stone := _wall(arena, impact + Vector3(0.125, 0, 0), Vector3(0.25, 1.0, 0.22))
	await _frames(tree, 3)
	# Exercise the splash from a transverse stone hit beside the source-facing wall.
	field.contact(fire, impact, Vector3.RIGHT, opponent, stone)
	_check(failures, protected.health == 100.0, "A Fireball bursting at adjacent stone cannot wrap through a live ward")
	await _frames(tree, 180)
	_check(failures, field.walls.is_empty(), "Water ward expires")
	field.contact(fire, impact, Vector3.RIGHT, opponent, stone)
	_check(failures, protected.health < 100.0, "The same splash reaches its target when the ward expires")
	protected.queue_free()
	stone.queue_free()
	await _frames(tree, 3)
	_check(failures, field.cast(fire, opponent, _aim(opponent.position, Vector3.BACK)), "Rival can cast again after expiry")
	await _frames(tree, 70)
	_check(failures, caster.health < 100.0, "Expired ward leaves the target exposed")
	await _dispose(tree, arena)


static func _test_water_ring(tree: SceneTree, failures: Array[String]) -> void:
	var arena := _arena(tree)
	var field: Field = arena.get_node("Field")
	var caster := _actor(arena, Vector3.ZERO, true)
	var center := _actor(arena, Vector3.ZERO, true)
	var rim := _actor(arena, Vector3(2.6, 0, 0), true)
	var crossing := _actor(arena, Vector3(-4, 0, 0), true)
	var timber := _beam(arena, Vector3(0.0, 0.0, 2.6))
	timber.set_meta("thermal_material", {"capacity": 8.0, "ignition": 240.0})
	timber.set_meta("temperature", 300.0)
	timber.set_meta("burning", true)
	var fire := Compiler.compile("Vael Cyr Thren Kaer Sae Aev")
	var water := Compiler.compile("Nyr Cyr Thren Kaer Sae Aev")
	await _frames(tree, 3)
	_check(failures, field.cast(water, caster, {}), "Water Ring casts through the shared field")
	if field.rings.is_empty():
		await _dispose(tree, arena)
		return
	var reserve_after_cast := field.reserve
	crossing.position.x = 4.0
	await _frames(tree, 3)
	_check(failures, is_equal_approx(reserve_after_cast, 52.0), "Bound Water Ring pays the listed initial cost")
	_check(failures, rim.get_meta("wet", false) and crossing.get_meta("wet", false) and not center.get_meta("wet", false),
		"Water wets the occupied and swept boundary while the centre stays dry")
	_check(failures, rim.health == 100.0 and crossing.health == 100.0, "Water Ring has no direct damage")
	await _frames(tree, 64)
	_check(failures, not timber.get_meta("burning", true) and timber.get_meta("temperature") < 240.0,
		"Water contact cools burning timber below its ignition temperature")
	_check(failures, field.surface._image.get_pixel(85, 80).r > 0.3
		and field.surface._image.get_pixel(80, 80).r == 0.0, "Water leaves a bounded wet annulus on dry ground")
	_check(failures, field.cast(fire, caster, {}), "Fire and Water may be active on the same caster")
	caster.position = Vector3(7, 0, 0)
	await _frames(tree, 3)
	_check(failures, field.rings.size() == 2 and field.rings[0].center == caster.global_position,
		"The two essences coexist and use the same moving anchor")
	var equivalent := Compiler.compile("Nyr Thren Kaer Sae Aev")
	var toggle_reserve := field.reserve
	_check(failures, field.cast(equivalent, caster, {}) and field.rings.size() == 1
		and field.rings[0].plan.essence == "heat" and field.reserve == toggle_reserve,
		"Recasting equivalent Water releases only that working without another debit")
	await _frames(tree, 23)
	_check(failures, field.cast(water, caster, {}), "Water Ring can coexist again after a toggle")
	var before_release := field.reserve
	field.release()
	_check(failures, field.rings.is_empty() and field.reserve == before_release,
		"Backspace releases both sustained rings without paying again")
	await _frames(tree, 24)
	_check(failures, field.cast(water, caster, {}), "Water Ring can be renewed after release")
	field.reserve = 0.001
	await _frames(tree, 2)
	_check(failures, field.rings.is_empty() and field.reserve == 0.0, "Water Ring stops when upkeep runs out")
	field.reserve = 60.0
	await _frames(tree, 24)
	_check(failures, field.cast(water, caster, {}), "Water Ring can form after reserve is restored")
	caster.queue_free()
	await _frames(tree, 3)
	_check(failures, field.rings.is_empty(), "A sustained Water Ring detaches when its anchor leaves")
	await _dispose(tree, arena)


static func _test_push(tree: SceneTree, failures: Array[String], cases: Array) -> void:
	var plan := Compiler.compile("Keth Torr Tov")
	for scenario: Dictionary in cases:
		var arena := _arena(tree)
		var field: Field = arena.get_node("Field")
		var caster := _actor(arena, Vector3.ZERO)
		field.register_caster(caster, true, scenario.reserve)
		var beam: RigidBody3D
		if not scenario.get("missing", false):
			beam = _beam(arena, Vector3(scenario.x, 0.55, 0))
			beam.freeze = scenario.get("fixed", false)
		var aim := _aim(Vector3.ZERO, Vector3.RIGHT)
		if scenario.get("blocked", false):
			_wall(arena, Vector3(2, 0.55, 0), Vector3(0.25, 1.4, 1.4))
			aim = _aim(Vector3(3, 0, 0), Vector3.RIGHT)
		# Place the casting rig's feet at the beam center height for the
		# exact 6 m fixture while the reticle still intersects its box.
		caster.position.y = 0.55 if is_instance_valid(beam) else 0.0
		aim.origin.y = 0.55
		var impacts: Array = []
		field.manifested.connect(func(_plan, kind, _point, _direction) -> void:
			if kind == "impact":
				impacts.append(kind)
		)
		await _frames(tree, 3)
		var hit := field.ray(aim.origin, aim.origin + aim.direction * 8.0, caster)
		var falloff := 1.0 if hit.is_empty() else Field.range_energy(caster.casting_origin().distance_to(hit.position), 3.5)
		var accepted: bool = field.cast(plan, caster, aim)
		await _frames(tree, 3)
		var expected: Dictionary = scenario.expected
		_check(failures, accepted == expected.accepted, "Push %s acceptance" % scenario.id)
		_check(failures, absf(field.reserve - expected.reserve) < 0.000001, "Push %s reserve" % scenario.id)
		_check(failures, absf((beam.linear_velocity.x if is_instance_valid(beam) else 0.0) - expected.vx * falloff) < 0.05, "Push %s range-adjusted impulse" % scenario.id)
		if accepted and is_instance_valid(beam):
			_check(failures, beam.angular_velocity.length() > 0.05, "Push %s produces angular motion" % scenario.id)
		_check(failures, impacts.size() == expected.impacts, "Push %s contact" % scenario.id)
		await _dispose(tree, arena)

	var arena := _arena(tree)
	var field: Field = arena.get_node("Field")
	var caster := _actor(arena, Vector3.ZERO)
	var enemy := _actor(arena, Vector3(2, 0, 0), true)
	await _frames(tree, 3)
	_check(failures, not field.cast(plan, caster, _aim(Vector3.ZERO, Vector3.RIGHT)), "Push rejects an actor outside windup")
	_check(failures, enemy.spell_impulse.is_zero_approx() and field.reserve == field.capacity, "Rejected Push has no actor side effects")
	enemy.winding_up = true
	_check(failures, field.cast(plan, caster, _aim(Vector3.ZERO, Vector3.RIGHT)), "Push interrupts an eligible windup")
	_check(failures, not enemy.winding_up and enemy.spell_impulse == Vector3.RIGHT, "Eligible Push changes windup and direction")
	await _dispose(tree, arena)


static func _test_bolts(tree: SceneTree, failures: Array[String], golden: Dictionary) -> void:
	var arena := _arena(tree)
	var field: Field = arena.get_node("Field")
	var caster := _actor(arena, Vector3.ZERO)
	var timber := _beam(arena, Vector3(3, 0.55, 0))
	timber.freeze = true
	timber.set_meta("thermal_material", {"capacity": 8.0, "ignition": 240.0, "working": 355.0})
	var fire := Compiler.compile("Vael Draev Tov")
	var water := Compiler.compile("Nyr Draev Tov")
	var aim := _aim(Vector3.ZERO, Vector3.RIGHT)
	await _frames(tree, 3)
	var prior := field.reserve
	_check(failures, field.cast(fire, caster, aim), "Firebolt starts formation")
	_check(failures, is_equal_approx(field.reserve, prior) and field.bolts.is_empty(), "Formation spends nothing before launch")
	await _frames(tree, 42)
	_check(failures, absf(prior - field.reserve - golden.fire.spent) < 0.000001, "Firebolt spends legacy cost once")
	_check(failures, timber.get_meta("burning", false) == golden.fire.burning, "Firebolt ignites timber on physical contact")
	_check(failures, absf(float(timber.get_meta("temperature", 18.0)) - golden.fire.temperature) < 6.0, "Firebolt produces legacy-range timber temperature")
	prior = field.reserve
	_check(failures, field.cast(water, caster, aim), "Waterbolt starts after Firebolt recovery")
	await _frames(tree, 42)
	_check(failures, absf(prior - field.reserve - golden.quench.spent) < 0.000001, "Waterbolt spends legacy cost once")
	_check(failures, timber.get_meta("burning", true) == golden.quench.burning and timber.get_meta("wet", false), "Waterbolt wets and extinguishes hot timber")
	_check(failures, absf(float(timber.get_meta("moisture", 0.0)) - golden.quench.moisture) < 0.004, "Quenched timber retains legacy-range moisture")
	var moisture: float = timber.get_meta("moisture", 0.0)
	prior = field.reserve
	_check(failures, field.cast(water, caster, _aim(Vector3.ZERO, Vector3.FORWARD)), "An empty direction accepts a Waterbolt")
	await _frames(tree, 55)
	_check(failures, absf(prior - field.reserve - golden.miss.spent) < 0.000001 and field.bolts.is_empty(), "A miss spends once and expires at range")
	_check(failures, float(timber.get_meta("moisture", 0.0)) < moisture, "A miss leaves the unhit timber drying")
	var blocked := _actor(arena, Vector3(4.6, 0, 0), true)
	_wall(arena, Vector3(1.5, 0.7, 0), Vector3(0.3, 1.4, 1.5))
	await _frames(tree, 3)
	var temperature: float = timber.get_meta("temperature", 18.0)
	prior = field.reserve
	_check(failures, field.cast(fire, caster, aim), "A directional cast can hit cover and commit")
	await _frames(tree, 38)
	_check(failures, absf(prior - field.reserve - golden.fire.spent) < 0.000001, "The cover-blocked Firebolt spends once")
	_check(failures, blocked.health == 100.0 and timber.get_meta("temperature") == temperature, "A cover collision cannot damage targets behind it")
	field.reset()
	_check(failures, not timber.has_meta("moisture") and not timber.has_meta("burning"), "Field retry restores initial material properties")
	await _dispose(tree, arena)


static func _test_accounts(tree: SceneTree, failures: Array[String]) -> void:
	var arena := _arena(tree)
	var field: Field = arena.get_node("Field")
	var first := _actor(arena, Vector3.ZERO)
	var second := _actor(arena, Vector3(0, 0, 8))
	field.register_caster(first, true, 5.5)
	field.register_caster(second, false, 3.0)
	var bolt := Compiler.compile("Nyr Draev Tov")
	await _frames(tree, 3)
	_check(failures, field.cast(bolt, first, _aim(first.position, Vector3.FORWARD)), "First caster starts forming")
	_check(failures, field.cast(bolt, second, _aim(second.position, Vector3.BACK)), "Second caster forms during the first caster cooldown")
	var interrupted_seal: Node3D = field.formations[0].get("seal")
	var launched_seal: Node3D = field.formations[1].get("seal")
	_check(failures, is_instance_valid(interrupted_seal) and is_instance_valid(launched_seal),
		"Each pending bolt owns a formation seal")
	await _frames(tree, 3)
	_check(failures, is_instance_valid(interrupted_seal) and is_instance_valid(launched_seal),
		"Both seals stay active during the formation interval")
	first.take_damage(1.0)
	_check(failures, is_instance_valid(interrupted_seal) and interrupted_seal.is_queued_for_deletion(),
		"Interruption ends that caster's formation seal immediately")
	_check(failures, is_instance_valid(launched_seal) and not launched_seal.is_queued_for_deletion(),
		"The other caster's seal remains active")
	await _frames(tree, 12)
	_check(failures, not is_instance_valid(interrupted_seal) and not is_instance_valid(launched_seal),
		"Both interrupted and launched formations release their seals")
	_check(failures, is_equal_approx(field.reserve_for(first), 5.5), "Interrupting formation spends no reserve")
	_check(failures, is_equal_approx(field.reserve_for(second), 3.0 - bolt.cost), "Only the launching caster spends reserve")
	_check(failures, field.bolts.size() == 1 and field.formations.is_empty(), "Only the uninterrupted caster launches")
	await _frames(tree, 48)
	_check(failures, not field.cast(bolt, second, _aim(second.position, Vector3.BACK)), "An empty secondary caster rejects casts")
	_check(failures, is_equal_approx(field.reserve_for(first), 5.5), "Rejection cannot charge the other caster")
	await _dispose(tree, arena)


static func _test_seeking_visual(tree: SceneTree, failures: Array[String]) -> void:
	var arena := _arena(tree)
	var field: Field = arena.get_node("Field")
	var caster := _actor(arena, Vector3.ZERO, true)
	var target := _actor(arena, Vector3(0.0, 0.0, -8.0), true)
	field.register_caster(caster, true)
	await _frames(tree, 3)
	var plan := Compiler.compile("Vael Draev Tov Kyren")
	_check(failures, field.cast(plan, caster, _aim(caster.position, Vector3.FORWARD)), "Seeking Firebolt acquires the target")
	await _frames(tree, 12)
	target.position.x = 4.0
	await _frames(tree, 5)
	_check(failures, field.bolts.size() == 1, "Seeking Firebolt is still in flight after target movement")
	if field.bolts.size() == 1:
		var bolt := field.bolts[0]
		var effect: Node3D = bolt.fx
		var direction: Vector3 = bolt.direction
		_check(failures, direction.x > 0.15, "Seeking Firebolt turns toward the displaced target")
		_check(failures, (-effect.global_basis.z).is_equal_approx(direction), "Visible bolt follows the steered physics direction")
	var paused_visual := Manifestation.new()
	arena.add_child(paused_visual)
	paused_visual.set_process(false)
	paused_visual.setup(plan, "bolt", Vector3.FORWARD, false)
	paused_visual._process(5.0)
	_check(failures, not paused_visual.is_queued_for_deletion(), "A bolt visual waits for field cleanup even after a long Grimoire pause")
	await _dispose(tree, arena)


static func _test_ring_fade(tree: SceneTree, failures: Array[String]) -> void:
	var arena := _arena(tree)
	var plan := Compiler.compile("Vael Cyr Thren Kaer Sae Aev")
	for elapsed in [0.06, 0.72]:
		var effect := Manifestation.new()
		arena.add_child(effect)
		effect.set_process(false)
		effect.setup(plan, "ring", Vector3.FORWARD, true)
		effect._process(elapsed)
		var before := float(effect.trace.get_shader_parameter(&"opacity"))
		effect.release_visual()
		effect._process(0.02)
		var after := float(effect.trace.get_shader_parameter(&"opacity"))
		_check(failures, after <= before, "Releasing a ring cannot brighten its glyph")
		effect._process(0.8)
		_check(failures, effect.is_queued_for_deletion(), "Released ring effect is disposed after its fade")
	await _dispose(tree, arena)


static func _test_rings(tree: SceneTree, failures: Array[String]) -> void:
	var arena := _arena(tree)
	var field: Field = arena.get_node("Field")
	var caster := _actor(arena, Vector3.ZERO)
	var center := _actor(arena, Vector3.ZERO, true)
	var rim := _actor(arena, Vector3(2.6, 0, 0), true)
	var crossing := _actor(arena, Vector3(-4, 0, 0), true)
	var shielded := _actor(arena, Vector3(0, 0, -2.6), true)
	var overhead := _actor(arena, Vector3(0, 2.5, 2.6), true)
	_wall(arena, Vector3(0, 0.7, -1.3), Vector3(1.0, 1.4, 0.3))
	var ring := Compiler.compile("Vael Cyr Thren")
	await _frames(tree, 3)
	_check(failures, field.cast(ring, caster, {}), "Fixed ring casts at the caster without an aim target")
	var reserve_after_cast := field.reserve
	crossing.position.x = 4.0
	caster.position.x = 8.0
	await _frames(tree, 2)
	_check(failures, is_equal_approx(reserve_after_cast, field.capacity - ring.cost), "Stationary ring charges correct initial cost")
	_check(failures, field.rings[0].center == Vector3.ZERO, "Stationary ring retains its cast center")
	_check(failures, center.health == 100.0 and shielded.health == 100.0 and overhead.health == 100.0, "Ring leaves center, cover and high targets untouched")
	_check(failures, rim.health < 100.0 and crossing.health < 100.0 and crossing.health > rim.health, "Ring resolves swept crossing as a partial contact")
	crossing.health = 100.0
	crossing.set_meta("burning_seconds", 0.0)
	await _frames(tree, 370)
	_check(failures, field.rings.is_empty(), "Fixed ring expires after its six-second duration")

	var sustain := Compiler.compile("Vael Cyr Thren Kaer Sae Aev")
	var alias := Compiler.compile("Vael Thren Kaer Sae Aev")
	_check(failures, field.cast(sustain, caster, {}), "Sustained ring casts after recovery")
	var initial := field.reserve
	caster.position.x = 9.0
	await _frames(tree, 7)
	_check(failures, field.rings[0].center == caster.global_position, "Bound ring follows its caster")
	_check(failures, absf(initial - field.reserve - sustain.upkeep * 6.0 / 60.0) < 0.05, "Sustained ring debits only upkeep each tick")
	var before_release := field.reserve
	_check(failures, field.cast(alias, caster, {}) and field.rings.is_empty(), "Equivalent sustained phrase releases its existing ring")
	_check(failures, is_equal_approx(field.reserve, before_release), "Release charges no aether")
	await _frames(tree, 23)
	_check(failures, field.cast(sustain, caster, {}), "Released ring can be formed again")
	field.reserve = 0.001
	await _frames(tree, 3)
	_check(failures, field.rings.is_empty() and field.reserve == 0.0, "Insufficient upkeep consumes the remainder and releases")
	await _dispose(tree, arena)


static func _arena(tree: SceneTree) -> Node3D:
	var arena := Node3D.new()
	tree.root.add_child(arena)
	var field := Field.new()
	field.name = "Field"
	field.regen_rate = 0.0
	arena.add_child(field)
	return arena


static func _actor(arena: Node3D, at: Vector3, combatant: bool = false) -> Actor:
	var body := Actor.new()
	body.position = at
	body.collision_layer = 2
	_box(body, Vector3(0.45, 1.1, 0.45), Vector3.UP * 0.55)
	arena.add_child(body)
	if combatant:
		body.add_to_group("combatant")
	return body


static func _beam(arena: Node3D, at: Vector3) -> RigidBody3D:
	var body := RigidBody3D.new()
	body.position = at
	body.mass = 4.0
	body.gravity_scale = 0.0
	body.linear_damp_mode = RigidBody3D.DAMP_MODE_REPLACE
	body.linear_damp = 0.0
	_box(body, Vector3(0.7, 0.6, 0.7), Vector3.ZERO)
	arena.add_child(body)
	body.add_to_group("movable")
	return body


static func _wall(arena: Node3D, at: Vector3, size: Vector3) -> StaticBody3D:
	var body := StaticBody3D.new()
	body.position = at
	_box(body, size, Vector3.ZERO)
	arena.add_child(body)
	return body


static func _box(body: CollisionObject3D, size: Vector3, offset: Vector3) -> void:
	var shape := BoxShape3D.new()
	shape.size = size
	var node := CollisionShape3D.new()
	node.shape = shape
	node.position = offset
	body.add_child(node)


static func _aim(origin: Vector3, direction: Vector3) -> Dictionary:
	return {"origin": origin + Vector3.UP * 0.55, "direction": direction}


static func _frames(tree: SceneTree, count: int) -> void:
	for _index in count:
		await tree.physics_frame


static func _dispose(tree: SceneTree, arena: Node3D) -> void:
	arena.queue_free()
	await _frames(tree, 2)


static func _check(failures: Array[String], result: bool, label: String) -> void:
	if not result:
		failures.append(label)
