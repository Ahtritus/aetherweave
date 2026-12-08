extends Node
## F9 measures real presented-loop intervals. Scripted casts use the normal field.
var running := false
var game: Node
var last := 0
var route_ticks := 0
var marks: Array[float]=[]
var stage := 0
var directory := ""
var initial_ready := 0
var skin_profile := ""
var skin_activation: Dictionary = {}
var accepted_casts: Array[bool] = []
var walk_start := Vector3.ZERO
var walk_metres := 0.0
var fixed_render_size := Vector2i.ZERO

func _ready() -> void:
	initial_ready=Time.get_ticks_msec()


func configure_native_viewport(window: Window) -> void:
	var args := OS.get_cmdline_user_args()
	if OS.get_name() != "Windows" or "--benchmark" not in args or DisplayServer.get_name() == "headless":
		return
	if "--benchmark-render-size=1920x1080" in args:
		fixed_render_size = Vector2i(1920, 1080)
	elif "--benchmark-render-size=1280x720" in args:
		fixed_render_size = Vector2i(1280, 720)
	if fixed_render_size != Vector2i.ZERO:
		window.content_scale_mode = Window.CONTENT_SCALE_MODE_VIEWPORT
		window.content_scale_size = fixed_render_size


static func requested_skin_profile() -> String:
	var profile := ""
	if OS.has_feature("web"):
		profile = str(JavaScriptBridge.eval("new URLSearchParams(location.search).get('skin-profile') || ''", true))
	else:
		for argument in OS.get_cmdline_user_args():
			if argument.begins_with("--skin-profile="):
				profile = argument.trim_prefix("--skin-profile=")
	return profile if profile in ["procedural", "traveller", "both"] else ""

func start(arena: Node) -> void:
	if running: return
	running = true
	set_process(false)
	set_physics_process(false)
	game=arena
	game.retry()
	game.player.capture_look()
	game.book.show_notice("Benchmark · seed 71",1.2)
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--evidence="): directory=arg.trim_prefix("--evidence=")
	skin_profile = "" if game.showcase else requested_skin_profile()
	if not skin_profile.is_empty():
		if DisplayServer.get_name() != "headless":
			await RenderingServer.frame_post_draw
		await _activate_skin_profile()
	last=Time.get_ticks_usec()
	route_ticks = 0
	stage=0
	marks.clear()
	accepted_casts.clear()
	walk_metres = 0.0
	set_process(true)
	set_physics_process(true)

func _activate_skin_profile() -> void:
	var activation_started := Time.get_ticks_usec()
	game.player.set_skinned_appearance(skin_profile != "procedural")
	game.set_companion_appearance(skin_profile == "both")
	var setup_finished := Time.get_ticks_usec()
	if DisplayServer.get_name() != "headless":
		await RenderingServer.frame_post_draw
	var keeper = game._skinned_keeper
	skin_activation = {
		"profile": skin_profile,
		"traveller": game.player.has_skinned_appearance(),
		"keeper": keeper != null and keeper.visible,
		"setup_ms": (setup_finished - activation_started) / 1000.0,
		"through_first_draw_ms": (Time.get_ticks_usec() - activation_started) / 1000.0,
	}

func snap(label: String) -> void:
	if directory.is_empty(): return
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png(directory+"/"+label+".png")

func _process(_dt: float) -> void:
	if not running: return
	var now := Time.get_ticks_usec()
	if stage >= 3: marks.append((now-last)/1000.0)
	last=now

func _physics_process(_dt: float) -> void:
	if not running: return
	# Keep recovery and movement intervals comparable when rendering drops frames.
	route_ticks += 1
	var elapsed := float(route_ticks) / Engine.physics_ticks_per_second
	if stage==0 and elapsed>=1.0:
		snap("native-clearing")
		stage=1
	elif stage==1 and elapsed>=2:
		accepted_casts.append(game.field.cast(game.Compiler.compile("Vael Cyr Thren Kaer Sae Aev"),game.player,game.player.aim_ray()))
		stage=2
	elif stage==2 and elapsed>=3:
		snap("native-crown")
		walk_start = game.player.global_position
		Input.action_press("move_forward")
		stage=3
	elif stage==3 and elapsed>=4:
		Input.action_release("move_forward")
		walk_metres = walk_start.distance_to(game.player.global_position)
		game.book.equip(1)
		accepted_casts.append(game.field.cast(game.plan,game.player,game.player.aim_ray()))
		stage=4
	elif stage==4 and elapsed>=5:
		game.book.equip(2)
		accepted_casts.append(game.field.cast(game.plan,game.player,game.player.aim_ray()))
		stage=5
	elif stage==5 and elapsed>=12 and (marks.size()>=120 or elapsed>=40):
		running = false
		marks.sort()
		var report:={"renderer":RenderingServer.get_video_adapter_name(),"platform":OS.get_name(),"viewport":str(get_viewport().get_visible_rect().size),"scene_ready_ms":initial_ready,"samples":marks.size(),"median_ms":percentile(0.5),"p95_ms":percentile(0.95),"p99_ms":percentile(0.99),"draws_last_frame":Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME),"engine_static_bytes":Performance.get_monitor(Performance.MEMORY_STATIC),"video_bytes_estimated":Performance.get_monitor(Performance.RENDER_VIDEO_MEM_USED),"vegetation":game.clearing.vegetation_counts()}
		report.skinned_weaver = game.player.has_skinned_appearance()
		if game.checkpoint_study: report.checkpoint = game.checkpoint_study.observation()
		report.accepted_casts = accepted_casts
		report.walk_metres = walk_metres
		report.render_size = [get_viewport().get_texture().get_width(), get_viewport().get_texture().get_height()]
		if not skin_profile.is_empty():
			report.skin_activation = skin_activation
		if fixed_render_size != Vector2i.ZERO:
			# Read one frame after sampling ends and verify the timed process itself.
			await RenderingServer.frame_post_draw
			var image := get_viewport().get_texture().get_image()
			report.readback_size = [image.get_width(), image.get_height()]
			report.window_size = [get_window().size.x, get_window().size.y]
		print("WEAVER_BENCH ",JSON.stringify(report))
		game.book.show_notice("Frame time · %.1f ms median / %.1f ms p95" % [report.median_ms,report.p95_ms],12)
		if not directory.is_empty():
			var file:=FileAccess.open(directory+"/native-benchmark.json",FileAccess.WRITE)
			if file: file.store_string(JSON.stringify(report,"  "))
		if "--benchmark" in OS.get_cmdline_user_args(): get_tree().quit()

func percentile(p: float) -> float:
	return marks[clampi(ceili(p*marks.size())-1,0,marks.size()-1)]

