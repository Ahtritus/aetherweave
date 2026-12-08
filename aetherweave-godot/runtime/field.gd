extends Node3D
## Authoritative field execution. Presentation consumes events and never reports hits.

signal notice(message: String)
signal manifested(plan: Dictionary, kind: String, where: Vector3, direction: Vector3)
signal cast_started(caster: CharacterBody3D, plan: Dictionary)
signal reserve_changed(value: float)

const FX = preload("res://presentation/manifestation.gd")
const QUERY_MASK := 3
const WORLD_MASK := 1
const WARD_MASK := 4
const FORMATION_TIME := 0.14
const RECOVERY_TIME := 0.32
const MAX_PROJECTILES := 32
const MAX_RINGS := 12
const RINGS_PER_CASTER := 3
const PARTICLE_BUDGET := 180
const REDUCED_PARTICLE_BUDGET := 48
const LIGHT_BUDGET := 3
const ACCENT_BUDGET := 14
const ACCENT_PHASES := ["impact", "aftermath", "push"]
const STATUS_KEYS := ["wet", "burning", "temperature", "moisture", "embers", "wet_seconds", "burning_seconds"]

var reduced := false:
	set(value):
		if reduced == value: return
		reduced = value
		_rebalance_presentation()
var aether_light_chroma := 1.0:
	set(value):
		if is_equal_approx(aether_light_chroma, value):
			return
		aether_light_chroma = value
		for fx in get_children():
			if fx is FX:
				fx.set_light_chroma(value)
var bolts: Array[Dictionary] = []
var rings: Array[Dictionary] = []
var lights: Array[Dictionary] = []
var formations: Array[Dictionary] = []
var walls: Array[Dictionary] = []
var natural_water_contact: Callable
const SurfaceReaction = preload("res://runtime/surface_reaction.gd")
var surface := SurfaceReaction.new()

var reserve: float:
	get: return _primary.reserve
	set(value): _primary.reserve = value
var capacity: float:
	get: return _primary.capacity
	set(value): _primary.capacity = value
var cooldown: float:
	get: return _primary.cooldown
	set(value): _primary.cooldown = value
var regen_delay: float:
	get: return _primary.regen_delay
	set(value): _primary.regen_delay = value

var regen_rate := 2.0
var _primary := {"reserve": 60.0, "capacity": 60.0, "cooldown": 0.0, "regen_delay": 0.0}
var _primary_id := 0
var _accounts: Dictionary = {}
var _statuses: Dictionary = {}
var _effect_sequence := 0

func _ready() -> void:
	surface.bind()

static func range_energy(distance: float, full_strength_metres := 8.0) -> float:
	return pow(full_strength_metres / maxf(full_strength_metres, distance), 2.0)

func register_caster(caster: CharacterBody3D, primary: bool = false, starting_reserve: float = -1.0) -> void:
	var id := caster.get_instance_id()
	if primary or _primary_id == 0:
		if _primary_id != 0 and _primary_id != id:
			var previous: Dictionary = _accounts[_primary_id]
			_accounts[_primary_id] = previous.duplicate()
		_primary_id = id
		if starting_reserve >= 0.0:
			reserve = clampf(starting_reserve, 0.0, capacity)
		_accounts[id] = _primary
	elif not _accounts.has(id):
		var available := capacity if starting_reserve < 0.0 else clampf(starting_reserve, 0.0, capacity)
		_accounts[id] = {"reserve": available, "capacity": capacity, "cooldown": 0.0, "regen_delay": 0.0}
	_accounts[id]["actor"] = weakref(caster)
	if caster.has_signal("damaged"):
		var interrupt := _on_damage.bind(id)
		if not caster.is_connected("damaged", interrupt):
			caster.connect("damaged", interrupt)


func reserve_for(caster: CharacterBody3D) -> float:
	return _account(caster).reserve

func limit_reserve(caster: CharacterBody3D, maximum: float) -> void:
	var account := _account(caster)
	account.capacity = maximum
	account.reserve = minf(account.reserve, maximum)


func ray(start: Vector3, end: Vector3, actor: CollisionObject3D, mask: int = QUERY_MASK) -> Dictionary:
	if start.is_equal_approx(end):
		return {}
	var exclude: Array[RID] = []
	if is_instance_valid(actor):
		exclude.append(actor.get_rid())
	var query := PhysicsRayQueryParameters3D.create(start, end, mask, exclude)
	query.hit_from_inside = true
	return get_world_3d().direct_space_state.intersect_ray(query)


func cast(plan: Dictionary, caster: CharacterBody3D, aim: Dictionary, committed := Callable()) -> bool:
	if not plan.get("ok", false) or not _alive(caster):
		return false
	var account := _account(caster)
	if plan.form == "ring" and plan.upkeep > 0.0:
		for ring in rings:
			if ring.caster == caster and _same_ring(ring.plan, plan):
				end_ring(ring)
				notice.emit("Sustained working released")
				return true
	if plan.form == "light" and plan.upkeep > 0.0:
		for working in lights:
			if working.caster == caster and working.plan.upkeep > 0.0:
				_end_light(working)
				notice.emit("Bound light released")
				return true
	if account.cooldown > 0.0:
		return false
	if account.reserve < float(plan.cost):
		return _reject("Insufficient Aether")
	var aimed: bool = plan.form not in ["ring", "light"]
	var found: Dictionary = _aim_point(aim, caster) if aimed else {}
	var hand := _casting_origin(caster)
	var formation := {}
	if aimed and _staff_blocked(caster, hand):
		return _reject("Staff crown blocked by cover")
	match plan.form:
		"impulse":
			if found.is_empty() or not _push(plan, caster, hand, found):
				return false
		"bolt":
			if found.is_empty():
				return false
			formation = _start_formation(plan, caster, account, hand, found)
			if formation.is_empty():
				return false
		"ring":
			if not _start_ring(plan, caster):
				return false
		"light":
			if not _start_light(plan, caster):
				return false
		"wall":
			if found.is_empty() or not _start_wall(plan, caster, hand, found.position):
				return false
		_:
			return _reject("This working has no field operation")
	if caster.has_method("play_cast"):
		caster.call("play_cast")
	var direction: Vector3 = hand.direction_to(found.position) if found.has("position") else Vector3.FORWARD
	var seal := visual(plan, "seal", hand, direction, FORMATION_TIME if not formation.is_empty() else 0.0)
	if seal.has_method("follow_caster"):
		seal.call("follow_caster", caster)
	if not formation.is_empty():
		formation.seal = seal
		formation.committed = committed
	if plan.form != "bolt":
		_commit(account, plan.cost)
		if committed.is_valid():
			committed.call()
	cast_started.emit(caster, plan)
	return true


func change_reserve(amount: float) -> void:
	_change_account(_primary, amount)


func _account(caster: CharacterBody3D) -> Dictionary:
	if not _accounts.has(caster.get_instance_id()):
		register_caster(caster)
	return _accounts[caster.get_instance_id()]


func _change_account(account: Dictionary, amount: float) -> void:
	account.reserve = clampf(account.reserve + amount, 0.0, account.capacity)
	if is_same(account, _primary):
		reserve_changed.emit(reserve)


func _commit(account: Dictionary, cost: float) -> void:
	_change_account(account, -cost)
	account.regen_delay = 2.4
	account.cooldown = RECOVERY_TIME


func _reject(message: String) -> bool:
	notice.emit(message)
	return false


func _aim_point(aim: Dictionary, caster: CharacterBody3D) -> Dictionary:
	var start: Vector3 = aim.get("origin", Vector3.INF)
	var direction: Vector3 = aim.get("direction", Vector3.ZERO)
	if not start.is_finite() or not direction.is_finite() or direction.length_squared() < 0.000001:
		_reject("Point your spell where you want it to go")
		return {}
	var end := start + direction.normalized() * 80.0
	var target := ray(start, end, caster)
	return target if not target.is_empty() else {"position": end}


func _casting_origin(caster: CharacterBody3D) -> Vector3:
	return caster.call("casting_origin") if caster.has_method("casting_origin") else caster.global_position + Vector3.UP * 1.25


func _staff_blocked(caster: CharacterBody3D, origin: Vector3) -> bool:
	return caster.has_method("casting_anchor") and not ray(caster.call("casting_anchor"), origin, caster, 1).is_empty()


func _push(plan: Dictionary, caster: CharacterBody3D, hand: Vector3, found: Dictionary) -> bool:
	var target: Node3D = found.get("collider")
	if not is_instance_valid(target):
		return _reject("Aim at a movable object")
	var rigid := target is RigidBody3D and target.is_in_group("movable") and not (target as RigidBody3D).freeze
	var interruptible: bool = target.has_method("can_interrupt") and target.has_method("interrupt") and target.call("can_interrupt") == true
	var can_stagger: bool = target.has_method("destabilize") and _effect_target(target)
	if not rigid and not interruptible and not can_stagger:
		return _reject("Target is fixed or cannot be interrupted")
	if caster.global_position.distance_to(target.global_position) > float(plan.range) + 0.000001:
		return _reject("Target beyond %.0f m" % plan.range)
	var where: Vector3 = found.position
	var sight := ray(hand, where + hand.direction_to(where) * 0.02, caster)
	if sight.get("collider") != target:
		return _reject("Working blocked by cover")
	var away := (target.global_position - caster.global_position).slide(Vector3.UP)
	if away.length_squared() < 0.000001:
		return _reject("Step away from the selected object")
	var push := float(plan.impulse) * range_energy(hand.distance_to(where), 3.5)
	if rigid:
		var body := target as RigidBody3D
		var impulse := away.normalized() * push
		body.apply_impulse(impulse, where - body.global_position + Vector3.UP * 0.14)
	elif can_stagger:
		target.call("destabilize", away.normalized() * push * .45)
		target.call("take_damage", push * .28)
	elif not target.call("interrupt", away.normalized()):
		return _reject("Wait for the beast to wind up")
	visual(plan, "impact", where, away.normalized())
	visual(plan, "push", hand, away.normalized())
	return true


func _start_wall(plan: Dictionary, caster: CharacterBody3D, hand: Vector3, where: Vector3) -> bool:
	if walls.size() >= MAX_RINGS:
		return _reject("Wait for a ward to clear")
	var step := (where - caster.global_position).slide(Vector3.UP)
	if step.length() < 1.2:
		return _reject("Aim at open ground in front of you")
	var direction := step.normalized()
	var site := caster.global_position + step.limit_length(float(plan.range))
	var floor_hit := ray(site + Vector3.UP * 1.4, site - Vector3.UP * 1.5, caster, WORLD_MASK)
	if floor_hit.is_empty() or floor_hit.normal.dot(Vector3.UP) < 0.75:
		return _reject("Find a level place for the ward")
	site = floor_hit.position + Vector3.UP * 0.02
	var up := Vector3.UP * (float(plan.height) * 0.5)
	if not ray(hand, site + up, caster, WORLD_MASK).is_empty():
		return _reject("Working blocked by cover")
	var ward := StaticBody3D.new()
	ward.collision_layer = WARD_MASK
	ward.collision_mask = 0
	var shape := BoxShape3D.new()
	shape.size = Vector3(plan.width, plan.height, 0.22)
	var collider := CollisionShape3D.new()
	collider.shape = shape
	ward.add_child(collider)
	add_child(ward)
	ward.global_position = site + up
	ward.look_at(ward.global_position + direction)
	var effect := visual(plan, "wall", site, direction)
	walls.append({"ward": ward, "fx": effect, "remaining": float(plan.duration), "plan": plan, "caster": caster})
	return true


func _start_formation(plan: Dictionary, caster: CharacterBody3D, account: Dictionary, hand: Vector3, found: Dictionary) -> Dictionary:
	if formations.size() + bolts.size() >= MAX_PROJECTILES:
		_reject("Wait for a working to clear")
		return {}
	var where: Vector3 = found.position
	if hand.distance_squared_to(where) < 0.000001:
		_reject("Point your spell where you want it to go")
		return {}
	var seeker: Node3D = found.get("collider") if plan.seek else null
	if plan.seek and not _can_seek(caster, hand, seeker, where, plan.range):
		_reject("Seek requires a visible target in range")
		return {}
	account.cooldown = FORMATION_TIME
	var formation := {
		"plan": plan.duplicate(true), "caster": caster, "timer": FORMATION_TIME,
		"point": where, "direction": hand.direction_to(where), "seeker": seeker,
	}
	formations.append(formation)
	return formation


func _can_seek(caster: CharacterBody3D, hand: Vector3, seeker: Node3D, point: Vector3, reach: float) -> bool:
	return _alive(seeker) and _effect_target(seeker) \
		and caster.global_position.distance_to(seeker.global_position) <= reach + 0.000001 \
		and ray(hand, point + hand.direction_to(point) * 0.02, caster).get("collider") == seeker


func _on_damage(_amount: float, id: int) -> void:
	for formation in formations.duplicate():
		if is_instance_valid(formation.caster) and formation.caster.get_instance_id() == id:
			formations.erase(formation)
			_end_formation_seal(formation, false)
			notice.emit("Working interrupted")


func _start_ring(plan: Dictionary, caster: CharacterBody3D) -> bool:
	var same_caster := 0
	for ring in rings:
		if ring.caster == caster:
			same_caster += 1
	if same_caster >= RINGS_PER_CASTER or rings.size() >= MAX_RINGS:
		return _reject("Let an active ring end before casting another")
	var center := caster.global_position
	var fx := visual(plan, "ring", center + Vector3.UP * 0.10, Vector3.FORWARD)
	var last := {}
	for target in _effect_targets():
		last[target.get_instance_id()] = target.global_position
	rings.append({
		"plan": plan.duplicate(true), "fx": fx, "caster": caster, "center": center,
		"remaining": float(plan.duration), "last": last,
	})
	return true


func _same_ring(left: Dictionary, right: Dictionary) -> bool:
	return left.get("form") == right.get("form") and left.get("essence") == right.get("essence") \
		and left.get("inner_radius") == right.get("inner_radius") \
		and left.get("radius") == right.get("radius") and left.get("strength") == right.get("strength") \
		and left.get("bound") == right.get("bound") and left.get("upkeep") == right.get("upkeep")


func _start_light(plan: Dictionary, caster: CharacterBody3D) -> bool:
	if lights.size() >= LIGHT_BUDGET:
		return _reject("Let an active light end before casting another")
	var fx := visual(plan, "light", _light_position(caster), Vector3.ZERO)
	lights.append({"plan": plan.duplicate(true), "fx": fx, "caster": caster, "remaining": plan.duration})
	_rebalance_presentation()
	return true


func _light_position(caster: CharacterBody3D) -> Vector3:
	return caster.global_position + Vector3(0.38, 1.45, 0.0)


func _end_light(working: Dictionary) -> void:
	if is_instance_valid(working.fx):
		working.fx.queue_free()
	lights.erase(working)
	_rebalance_presentation()


func visual(plan: Dictionary, kind: String, point: Vector3, direction: Vector3, formation_time := 0.0) -> Node3D:
	var effect: Node3D
	var budget := {}
	if DisplayServer.get_name() == "headless":
		effect = Node3D.new()
	else:
		budget = presentation_budget()
		var capped: bool = kind in ACCENT_PHASES and int(budget.accents) >= ACCENT_BUDGET
		effect = Node3D.new() if capped else FX.new()
	_effect_sequence += 1
	effect.set_meta(&"manifestation_id", _effect_sequence)
	add_child(effect)
	effect.global_position = point
	if effect is FX:
		effect.setup(plan, kind, direction, reduced, formation_time)
		effect.set_light_chroma(aether_light_chroma)
		effect.set_presentation_budget(_particle_limit() - int(budget.particles), int(budget.lights) < LIGHT_BUDGET)
	elif formation_time <= 0.0 and kind not in ["ring", "bolt", "wall", "light"]:
		effect.queue_free()
	manifested.emit(plan, kind, point, direction)
	return effect


func presentation_budget() -> Dictionary:
	var particles := 0
	var lights := 0
	var accents := 0
	for effect in get_children():
		if effect is not FX or effect.is_queued_for_deletion(): continue
		particles += effect.particle_slots()
		lights += int(effect.uses_light())
		accents += int(effect.phase in ACCENT_PHASES)
	return {"particles": particles, "lights": lights, "accents": accents, "last_id": _effect_sequence}


func _particle_limit() -> int:
	return REDUCED_PARTICLE_BUDGET if reduced else PARTICLE_BUDGET


func _rebalance_presentation() -> void:
	var particles := _particle_limit()
	var decorative_lights := LIGHT_BUDGET - lights.size()
	for effect in get_children():
		if effect is not FX or effect.is_queued_for_deletion(): continue
		effect.set_reduced(reduced)
		var authored_light: bool = effect.phase == "light"
		effect.set_presentation_budget(particles, authored_light or decorative_lights > 0)
		particles -= effect.particle_slots()
		if not authored_light:
			decorative_lights -= int(effect.uses_light())


func end_ring(ring: Dictionary) -> void:
	if is_instance_valid(ring.fx):
		if ring.fx.has_method("release_visual"): ring.fx.release_visual()
		else: ring.fx.queue_free()
	rings.erase(ring)


func release() -> void:
	for index in range(rings.size() - 1, -1, -1):
		var ring := rings[index]
		if is_instance_valid(ring.caster) and ring.caster.get_instance_id() == _primary_id and ring.plan.upkeep > 0.0:
			end_ring(ring)
	for working in lights.duplicate():
		if is_instance_valid(working.caster) and working.caster.get_instance_id() == _primary_id and working.plan.upkeep > 0.0:
			_end_light(working)


func cancel_caster_projectiles(caster: CharacterBody3D) -> void:
	for formation in formations.duplicate():
		if formation.caster == caster:
			_end_formation_seal(formation, false)
			formations.erase(formation)
	for bolt in bolts.duplicate():
		if bolt.caster == caster:
			if is_instance_valid(bolt.fx): bolt.fx.queue_free()
			bolts.erase(bolt)


func reset() -> void:
	for fx in get_children():
		fx.queue_free()
	bolts.clear()
	rings.clear()
	lights.clear()
	formations.clear()
	walls.clear()
	surface.clear()
	for account: Dictionary in _accounts.values():
		account.cooldown = 0.0
		account.regen_delay = 0.0
		account.reserve = account.capacity
	_primary.cooldown = 0.0
	_primary.regen_delay = 0.0
	_primary.reserve = _primary.capacity
	reserve_changed.emit(reserve)
	for status: Dictionary in _statuses.values():
		var target: Node = status.actor.get_ref()
		if is_instance_valid(target):
			for key in STATUS_KEYS:
				if status.initial.has(key):
					target.set_meta(key, status.initial[key])
				elif target.has_meta(key):
					target.remove_meta(key)
			_sync_actor_surface(target)
	_statuses.clear()


func _physics_process(delta: float) -> void:
	for id: int in _accounts.keys():
		var account: Dictionary = _accounts[id]
		if not is_instance_valid(account.actor.get_ref()):
			_accounts.erase(id)
			if id == _primary_id:
				_primary_id = 0
			continue
		account.cooldown = maxf(0.0, account.cooldown - delta)
		account.regen_delay = maxf(0.0, account.regen_delay - delta)
		if account.regen_delay <= 0.0 and account.reserve < account.capacity and not _has_sustained(account.actor.get_ref()):
			_change_account(account, regen_rate * delta)
	_step_formations(delta)
	_step_bolts(delta)
	_step_rings(delta)
	_step_lights(delta)
	_step_walls(delta)
	_step_statuses(delta)
	surface.advance(delta)


func _has_sustained(caster: CharacterBody3D) -> bool:
	for ring in rings:
		if ring.caster == caster and ring.plan.upkeep > 0.0:
			return true
	for working in lights:
		if working.caster == caster and working.plan.upkeep > 0.0:
			return true
	return false


func _step_lights(delta: float) -> void:
	for working in lights.duplicate():
		var caster: CharacterBody3D = working.caster if is_instance_valid(working.caster) else null
		if not _alive(caster):
			_end_light(working)
			continue
		var upkeep: float = working.plan.upkeep
		if upkeep > 0.0:
			var account := _account(caster)
			var due := upkeep * delta
			var exhausted: bool = account.reserve <= due
			_change_account(account, -due)
			if exhausted:
				_end_light(working)
				notice.emit("Bound light faded as your aether ran out")
				continue
		else:
			working.remaining -= delta
			if working.remaining <= 0.000001:
				_end_light(working)
				continue
		working.fx.global_position = _light_position(caster)


func _step_formations(delta: float) -> void:
	for formation in formations.duplicate():
		var caster: CharacterBody3D = formation.caster if is_instance_valid(formation.caster) else null
		if not _alive(caster):
			formations.erase(formation)
			_end_formation_seal(formation, false)
			continue
		formation.timer -= delta
		if formation.timer > 0.0:
			continue
		formations.erase(formation)
		_end_formation_seal(formation, _launch_formation(formation, caster))


func _end_formation_seal(formation: Dictionary, launched: bool) -> void:
	var seal: Node3D = formation.get("seal")
	if is_instance_valid(seal):
		if seal is FX:
			seal.finish_formation(launched)
		else:
			seal.queue_free()


func _launch_formation(formation: Dictionary, caster: CharacterBody3D) -> bool:
	var account := _account(caster)
	var plan: Dictionary = formation.plan
	if account.reserve < float(plan.cost):
		return _reject("Insufficient Aether")
	var origin := _casting_origin(caster)
	if _staff_blocked(caster, origin):
		return _reject("Staff crown blocked by cover")
	var direction := origin.direction_to(formation.point)
	if direction.is_zero_approx():
		direction = formation.direction
	var seeker: Node3D = formation.seeker if is_instance_valid(formation.seeker) else null
	if plan.seek and not _can_seek(caster, origin, seeker, _center(seeker), plan.range):
		return _reject("Seek lost its visible target")
	_commit(account, plan.cost)
	var fx := visual(plan, "bolt", origin, direction)
	bolts.append({
		"plan": plan, "caster": caster, "fx": fx, "pos": origin,
		"direction": direction, "remaining": float(plan.range), "seeker": seeker,
		"distance": 0.0,
	})
	var committed: Callable = formation.committed
	if committed.is_valid():
		committed.call()
	return true


func _step_bolts(delta: float) -> void:
	for bolt in bolts.duplicate():
		var caster: CharacterBody3D = bolt.caster if is_instance_valid(bolt.caster) else null
		if is_instance_valid(bolt.seeker) and _alive(bolt.seeker):
			var wanted: Vector3 = bolt.pos.direction_to(_center(bolt.seeker))
			var blended: Vector3 = bolt.direction.lerp(wanted, minf(1.0, delta * 9.0))
			if not blended.is_zero_approx():
				bolt.direction = blended.normalized()
		var travel := minf(float(bolt.plan.speed) * delta, bolt.remaining)
		var next: Vector3 = bolt.pos + bolt.direction * travel
		var hit := ray(bolt.pos, next, caster, QUERY_MASK | WARD_MASK)
		if bolt.plan.has("sweep_half_width"):
			var side: Vector3 = bolt.direction.cross(Vector3.UP).normalized() * float(bolt.plan.sweep_half_width)
			for offset: Vector3 in [side * -0.53, side * 0.53, -side, side]:
				var sweep := ray(bolt.pos + offset, next + offset, caster, QUERY_MASK | WARD_MASK)
				if not sweep.is_empty() and (hit.is_empty() or (sweep.position - bolt.pos - offset).dot(bolt.direction) < (hit.position - bolt.pos).dot(bolt.direction)):
					hit = sweep
		if not hit.is_empty():
			_resolve_bolt_hit(bolt, caster, hit)
		bolt.remaining -= travel
		if not hit.is_empty() or bolt.remaining <= 0.000001:
			if is_instance_valid(bolt.fx):
				bolt.fx.queue_free()
			bolts.erase(bolt)
		else:
			bolt.pos = next
			bolt.distance += travel
			bolt.fx.global_transform = Transform3D(FX.direction_basis(bolt.direction), next)


func _resolve_bolt_hit(bolt: Dictionary, caster: CharacterBody3D, hit: Dictionary) -> void:
	var in_pond: bool = natural_water_contact.is_valid() and natural_water_contact.call(hit.position, hit.collider)
	if in_pond and bolt.plan.essence == "heat":
		visual(bolt.plan, "aftermath", hit.position, Vector3.UP)
		return
	if not in_pond:
		var energy := range_energy(float(bolt.distance) + bolt.pos.distance_to(hit.position))
		contact(bolt.plan, hit.position, bolt.direction, caster, hit.collider, energy)
		if not (hit.collider is StaticBody3D and (hit.collider.collision_layer & WARD_MASK) != 0):
			_surface_contact(bolt.plan, hit.position, energy)
	var normal: Vector3 = hit.normal if not hit.normal.is_zero_approx() else -bolt.direction
	var impact := visual(bolt.plan, "impact", hit.position, normal)
	if impact is FX: impact.align_impact_spray(bolt.direction)


func _step_walls(delta: float) -> void:
	for wall in walls.duplicate():
		var width := float(wall.plan.width)
		var base: Vector3 = wall.ward.global_position - Vector3.UP * float(wall.plan.height) * .5
		for site in maxi(2, ceili(width / .6)):
			var across := (site + .5) * .6 - width * .5
			surface.deposit(base + wall.ward.global_basis.x * across, .58, 0.0, 0.0, delta * .95)
		for actor in get_tree().get_nodes_in_group("combatant"):
			if not actor is Node3D or not _alive(actor) or actor.get_world_3d() != get_world_3d():
				continue
			var local: Vector3 = wall.ward.to_local(_center(actor))
			if absf(local.x) <= width * .5 and absf(local.y) <= float(wall.plan.height) * .5 and absf(local.z) <= .36:
				_wet_actor(actor, 4.0)
		wall.remaining -= delta
		if wall.remaining <= 0.0:
			wall.ward.queue_free()
			if is_instance_valid(wall.fx):
				if wall.fx.has_method("release_visual"):
					wall.fx.release_visual()
				else:
					wall.fx.queue_free()
			walls.erase(wall)


func _step_rings(delta: float) -> void:
	if rings.is_empty():
		return
	var targets := _effect_targets()
	for ring in rings.duplicate():
		var plan: Dictionary = ring.plan
		var caster: CharacterBody3D = ring.caster if is_instance_valid(ring.caster) else null
		if plan.bound and not _alive(caster):
			end_ring(ring)
			continue
		var cycle := delta
		if plan.upkeep > 0.0:
			var account := _account(caster)
			var due: float = plan.upkeep * delta
			var exhausted: bool = account.reserve <= due
			_change_account(account, -due)
			if exhausted:
				end_ring(ring)
				notice.emit("Bound ring faded as your aether ran out")
				continue
		else:
			cycle = minf(delta, ring.remaining)
		var previous_center: Vector3 = ring.center
		if plan.bound:
			ring.center = caster.global_position
		ring.fx.global_position = ring.center + Vector3.UP * 0.10
		var exposure := cycle * 0.95 * float(plan.magnitude)
		var liquid: bool = plan.essence == "water"
		surface.deposit(ring.center, plan.outer_radius, plan.inner_radius, 0.0 if liquid else exposure, exposure if liquid else 0.0)
		var current := {}
		for target in targets:
			if target == caster:
				continue
			var id: int = target.get_instance_id()
			var prior: Vector3 = ring.last.get(id, target.global_position)
			var next: Vector3 = target.global_position
			current[id] = next
			var offset: Vector3 = next - ring.center
			if absf(offset.y) > minf(.83, float(plan.height)):
				continue
			var former := prior - previous_center
			var fraction := _ring_contact(Vector2(former.x, former.z), Vector2(offset.x, offset.z), plan.inner_radius, plan.outer_radius)
			if fraction <= 0.0 or not _unblocked(ring.center + Vector3.UP * 0.45, _center(target), caster, target):
				continue
			var contact_time := cycle * fraction
			if _thermal_contact(target, plan, float(plan.strength) * contact_time, next, contact_time * 0.9 * float(plan.magnitude)):
				continue
			if liquid:
				if target.is_in_group("combatant"): _wet_actor(target, 4.0)
			else:
				_combat_contact(target, plan, float(plan.damage) * contact_time, 1.2, Vector3.ZERO)
		ring.last = current
		ring.remaining -= cycle
		if plan.upkeep <= 0.0 and ring.remaining <= 0.000001:
			end_ring(ring)


func _ring_contact(from: Vector2, to: Vector2, inner: float, outer: float) -> float:
	var sweep := to - from
	var motion := sweep.length_squared()
	var radial := from.length_squared()
	if motion < 0.0000000001:
		return 1.0 if radial >= inner * inner and radial <= outer * outer else 0.0
	var projected := from.dot(sweep)
	return maxf(0.0, _circle_fraction(motion, radial, projected, outer) - _circle_fraction(motion, radial, projected, inner))


func _circle_fraction(motion: float, radial: float, projected: float, radius: float) -> float:
	var discriminant := projected * projected - motion * (radial - radius * radius)
	if discriminant <= 0.0:
		return 0.0
	var span := sqrt(discriminant)
	var enter := (-projected - span) / motion
	var leave := (-projected + span) / motion
	return maxf(0.0, minf(1.0, leave) - maxf(0.0, enter))


func _alive(node: Node3D) -> bool:
	if not is_instance_valid(node) or not node.is_inside_tree() or node.is_queued_for_deletion():
		return false
	var health: Variant = node.get("health")
	return health == null or float(health) > 0.0


func _center(node: Node3D) -> Vector3:
	return node.global_position + Vector3.UP * float(node.get_meta("effect_height", 0.55)) if is_instance_valid(node) else Vector3.ZERO


func _effect_target(node: Node3D) -> bool:
	return _alive(node) and (node.is_in_group("combatant") or node.is_in_group("movable") or node.has_meta("thermal_material"))


func _effect_targets() -> Array[Node3D]:
	var targets: Array[Node3D] = []
	for group in ["combatant", "movable", "thermal_target"]:
		for node in get_tree().get_nodes_in_group(group):
			if node is Node3D and node.get_world_3d() == get_world_3d() and _effect_target(node) and not targets.has(node):
				targets.append(node)
	return targets


func _unblocked(start: Vector3, finish: Vector3, caster: CharacterBody3D, target: Node3D, mask := WORLD_MASK) -> bool:
	var hit := ray(start, finish, caster, mask)
	return hit.is_empty() or hit.get("collider") == target


func _surface_contact(plan: Dictionary, point: Vector3, energy: float) -> void:
	var strength := energy * float(plan.magnitude)
	if plan.essence == "heat":
		surface.deposit(point, 1.65 if plan.get("shape") == "sphere" else 0.92, 0.0, strength * 0.92, 0.0)
	elif plan.essence == "water":
		surface.deposit(point, 1.35, 0.0, 0.0, strength * 0.84)

func contact(plan: Dictionary, point: Vector3, direction: Vector3, caster: CharacterBody3D, direct: Object, energy := 1.0) -> void:
	var direct_target: bool = direct is Node3D and _effect_target(direct)
	var detonates: bool = plan.get("shape") == "sphere" and direct is StaticBody3D and (direct.collision_layer & WORLD_MASK) != 0
	if not direct_target and not detonates:
		return
	if direct_target:
		_bolt_contact(direct, plan, direction, point, energy)
	var start := point - direction * 0.04
	for target in _effect_targets():
		if target == caster or target == direct or not target.is_in_group("combatant"):
			continue
		var center := _center(target)
		if point.distance_to(center) <= float(plan.radius) and _unblocked(start, center, caster, target, WORLD_MASK | WARD_MASK):
			if detonates:
				var falloff := 1.0 - smoothstep(0.0, float(plan.radius), point.distance_to(center))
				_combat_contact(target, plan, float(plan.damage) * falloff * .80 * energy, 1.8 * energy, point.direction_to(center) * falloff * energy)
			else:
				var splash := minf(1.0, 1.0 / maxf(1.0, point.distance_squared_to(center)))
				_bolt_contact(target, plan, direction, point, energy * splash)


func _bolt_contact(target: Node3D, plan: Dictionary, direction: Vector3, point: Vector3, power: float) -> void:
	var energy := float(plan.strength) * (90.0 if plan.essence == "heat" else 130.0) * power
	if _thermal_contact(target, plan, energy, point):
		return
	_combat_contact(target, plan, float(plan.damage) * power, 3.0 * power, direction.slide(Vector3.UP) * float(plan.push) * power)
	if target is RigidBody3D and target.is_in_group("movable") and not target.freeze:
		target.apply_impulse(direction.slide(Vector3.UP) * float(plan.push) * target.mass * power, point - target.global_position)


func _combat_contact(target: Node3D, plan: Dictionary, damage: float, burn_time: float, impulse: Vector3) -> void:
	if not target.has_method("take_damage"):
		return
	var wet: bool = target.get_meta("wet", false)
	var modifier := 0.65 if plan.essence == "heat" and wet else 1.0
	var accepted: Variant = target.call("take_damage", damage * modifier)
	if accepted == false:
		return
	_remember_status(target)
	if plan.essence == "water":
		_wet_actor(target, 4.0)
	elif plan.essence == "heat" and not wet:
		target.set_meta("burning", true)
		target.set_meta("burning_seconds", maxf(burn_time, float(target.get_meta("burning_seconds", 0.0))))
	if not impulse.is_zero_approx() and target.has_method("apply_spell_impulse"):
		target.call("apply_spell_impulse", impulse)
	_sync_actor_surface(target)

func _wet_actor(actor: Node3D, seconds: float) -> void:
	_remember_status(actor)
	actor.set_meta("wet", true)
	actor.set_meta("wet_seconds", maxf(seconds, float(actor.get_meta("wet_seconds", 0.0))))
	actor.set_meta("burning", false)
	actor.set_meta("burning_seconds", 0.0)
	_sync_actor_surface(actor)

func _sync_actor_surface(actor: Node3D) -> void:
	var state := Vector2(float(bool(actor.get_meta("wet", false))), float(bool(actor.get_meta("burning", false))))
	if actor.get_meta(&"painted_exposure", Vector2.ZERO) == state:
		return
	actor.set_meta(&"painted_exposure", state)
	for mesh: MeshInstance3D in actor.find_children("*", "MeshInstance3D", true, false):
		mesh.set_instance_shader_parameter(&"body_exposure", state)


func _thermal_contact(target: Node3D, plan: Dictionary, energy: float, point: Vector3, wetting := 0.7) -> bool:
	if not target.has_meta("thermal_material"):
		return false
	_remember_status(target)
	var material: Dictionary = target.get_meta("thermal_material")
	var temperature: float = target.get_meta("temperature", 18.0)
	var moisture: float = target.get_meta("moisture", 0.0)
	var burning: bool = target.get_meta("burning", false)
	var thermal_capacity := maxf(0.001, float(material.get("capacity", 8.0)))
	if plan.essence == "heat":
		temperature += energy / thermal_capacity
		moisture = maxf(0.0, moisture - energy / 5000.0)
		if moisture < 0.25 and temperature >= float(material.get("ignition", 240.0)):
			burning = true
			target.set_meta("embers", true)
	elif plan.essence == "water":
		if temperature > 95.0 and moisture <= 0.25 and moisture + wetting > 0.25:
			visual(plan, "aftermath", point, Vector3.UP)
		temperature = maxf(18.0, temperature - energy / thermal_capacity)
		moisture = minf(1.0, moisture + wetting)
		if moisture > 0.25 or temperature < float(material.get("ignition", 240.0)):
			burning = false
	target.set_meta("temperature", temperature)
	target.set_meta("moisture", moisture)
	target.set_meta("wet", moisture > 0.25)
	target.set_meta("burning", burning)
	return true


func _remember_status(target: Node3D) -> void:
	var id := target.get_instance_id()
	if not _statuses.has(id):
		var initial := {}
		for key in STATUS_KEYS:
			if target.has_meta(key):
				initial[key] = target.get_meta(key)
		_statuses[id] = {"actor": weakref(target), "initial": initial}


func _step_statuses(delta: float) -> void:
	for id: int in _statuses.keys():
		var status: Dictionary = _statuses[id]
		var target: Node3D = status.actor.get_ref()
		if not is_instance_valid(target):
			_statuses.erase(id)
			continue
		if target.has_meta("thermal_material"):
			var material: Dictionary = target.get_meta("thermal_material")
			var temperature: float = target.get_meta("temperature", 18.0)
			var burning: bool = target.get_meta("burning", false)
			var change := minf(16.0, (float(material.get("working", 355.0)) - temperature) * 0.16) if burning else -(temperature - 18.0) * 0.025
			temperature = maxf(18.0, temperature + change * delta)
			var moisture := maxf(0.0, float(target.get_meta("moisture", 0.0)) - delta * (0.06 if temperature > 90.0 else 0.007))
			target.set_meta("temperature", temperature)
			target.set_meta("moisture", moisture)
			target.set_meta("wet", moisture > 0.25)
		else:
			var wet := maxf(0.0, float(target.get_meta("wet_seconds", 0.0)) - delta)
			var burning := float(target.get_meta("burning_seconds", 0.0))
			target.set_meta("wet_seconds", wet)
			target.set_meta("wet", wet > 0.0)
			target.set_meta("burning_seconds", maxf(0.0, burning - delta))
			target.set_meta("burning", burning > delta)
			_sync_actor_surface(target)
			if burning > 0.0 and _alive(target) and target.has_method("take_damage"):
				target.call("take_damage", 2.0 * minf(burning, delta))
