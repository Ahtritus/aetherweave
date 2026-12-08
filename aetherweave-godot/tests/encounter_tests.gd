extends SceneTree
const Compiler = preload("res://core/magic/compiler.gd")
var failures: Array[String]=[]

func _initialize() -> void:
	run.call_deferred()

func check(ok: bool, message: String) -> void:
	if not ok: failures.append(message)

func run() -> void:
	change_scene_to_file("res://scenes/stillwater.tscn")
	await scene_changed
	var game=current_scene
	var player=game.player
	var enemy=game.enemy
	for i in 10: await physics_frame
	check(player.has_skinned_appearance() and not player._rig.visible, "Normal Stillwater launch must show the skinned Weaver")
	check(game._skinned_keeper == null, "The default Weaver appearance must not load the optional Keeper skin")
	check(player._rig.has_method("casting_origin") and player._rig.get_child_count()>0,"Missing rendered traveller")
	if not player.has_method("casting_anchor"):
		printerr("The Weaver has no staff grip and casting socket")
		quit(1)
		return
	check(player.casting_origin().distance_to(player.casting_anchor()) > 0.45, "Casting origin should be at the staff crown away from the grip")
	var wall := StaticBody3D.new()
	var shape := CollisionShape3D.new()
	var volume := SphereShape3D.new()
	volume.radius = 0.065
	shape.shape = volume
	wall.add_child(shape)
	game.add_child(wall)
	player.set_physics_process(false)
	wall.global_position = player.casting_anchor().lerp(player.casting_origin(), 0.5)
	await physics_frame
	await physics_frame
	game.book.equip(1)
	var initial_reserve: float = game.field.reserve
	check(not game.field.cast(game.plan, player, player.aim_ray()) and game.field.reserve == initial_reserve,
		"Cover between the staff grip and crown must block launch without spending reserve")
	wall.queue_free()
	player.set_physics_process(true)
	await physics_frame
	var bolt_origins: Array[Vector2] = []
	game.field.manifested.connect(func(_plan: Dictionary, phase: String, point: Vector3, _direction: Vector3):
		if phase == "bolt":
			bolt_origins.append(Vector2(point.distance_to(player.casting_origin()), point.distance_to(player.casting_anchor()))))
	player.capture_look()
	game.book.equip(1)
	# The headless display cannot acquire an OS pointer. Place the actor at the end
	# of the short approach; exported browser QA exercises the physical input path.
	var captured: bool=player.has_aim_capture()
	if not captured: player.reset_at(Vector3(0,0.05,1.8))
	var start: Vector3=player.global_position
	for i in 125:
		if i==2: Input.action_press("move_forward")
		if i==48: Input.action_release("move_forward")
		await physics_frame
	Input.action_release("move_forward")
	if captured: check(start.distance_to(player.global_position)>1,"Controller failed to advance into encounter")
	for attempt in 4:
		if enemy.health<=0: break
		var target: Vector3=enemy.global_position+Vector3.UP*0.65
		# Assist only camera direction. Normal player cast signal uses the center sightline.
		player.get_node("FollowCamera").look_at(target,Vector3.UP)
		player.cast_requested.emit()
		for tick in 55: await physics_frame
	check(enemy.health<=0,"Ordinary Firebolt loadout failed to defeat Hollowfang")
	check(not bolt_origins.is_empty(), "Expected at least one live staff cast")
	for measured in bolt_origins:
		check(measured.x < 0.001 and measured.y > 0.45, "A bolt must launch from the staff crown while it moves")
	check(game.field.reserve<game.field.capacity,"Combat did not spend reserve")
	game.retry()
	check(enemy.health==enemy.max_health and player.health==player.max_health and game.field.rings.is_empty(),"Encounter retry left stale state")
	for failure in failures: printerr(failure)
	if failures.is_empty(): print("Integrated normal scene passed: reticle-assisted Firebolts, beast defeat, reserve and retry. Physical approach tested: ",captured)
	quit(0 if failures.is_empty() else 1)

