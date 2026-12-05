extends Node
## F9 measures real presented-loop intervals. Scripted casts use the normal field.
var running := false
var game: Node
var started := 0
var last := 0
var marks: Array[float]=[]
var stage := 0
var directory := ""
var initial_ready := 0

func _ready() -> void:
	initial_ready=Time.get_ticks_msec()

func start(arena: Node) -> void:
	if running: return
	game=arena
	game.retry()
	game.player.capture_look()
	game.book.show_notice("Benchmark · seed 71",1.2)
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--evidence="): directory=arg.trim_prefix("--evidence=")
	started=Time.get_ticks_usec()
	last=started
	stage=0
	marks.clear()
	running=true

func snap(label: String) -> void:
	if directory.is_empty(): return
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png(directory+"/"+label+".png")

func _process(_dt: float) -> void:
	if not running: return
	var now := Time.get_ticks_usec()
	var elapsed := (now-started)/1000000.0
	if elapsed>3: marks.append((now-last)/1000.0)
	last=now
	if stage==0 and elapsed>=1.0:
		snap("native-clearing")
		stage=1
	elif stage==1 and elapsed>=2:
		game.field.cast(game.Compiler.compile("Vael Cyr Thren Kaer Sae Aev"),game.player,game.player.aim_ray())
		stage=2
	elif stage==2 and elapsed>=3:
		snap("native-crown")
		Input.action_press("move_forward")
		stage=3
	elif stage==3 and elapsed>=4:
		Input.action_release("move_forward")
		game.book.equip(1)
		game.field.cast(game.plan,game.player,game.player.aim_ray())
		stage=4
	elif stage==4 and elapsed>=5:
		game.book.equip(2)
		game.field.cast(game.plan,game.player,game.player.aim_ray())
		stage=5
	elif stage==5 and elapsed>=12 and (marks.size()>=120 or elapsed>=40):
		marks.sort()
		var report:={"renderer":RenderingServer.get_video_adapter_name(),"platform":OS.get_name(),"viewport":str(get_viewport().get_visible_rect().size),"scene_ready_ms":initial_ready,"samples":marks.size(),"median_ms":percentile(0.5),"p95_ms":percentile(0.95),"p99_ms":percentile(0.99),"draws_last_frame":Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME),"engine_static_bytes":Performance.get_monitor(Performance.MEMORY_STATIC),"video_bytes_estimated":Performance.get_monitor(Performance.RENDER_VIDEO_MEM_USED),"vegetation":game.clearing.vegetation_counts()}
		print("WEAVER_BENCH ",JSON.stringify(report))
		running=false
		game.book.show_notice("Frame time · %.1f ms median / %.1f ms p95" % [report.median_ms,report.p95_ms],12)
		if not directory.is_empty():
			var file:=FileAccess.open(directory+"/native-benchmark.json",FileAccess.WRITE)
			if file: file.store_string(JSON.stringify(report,"  "))
		if "--benchmark" in OS.get_cmdline_user_args(): get_tree().quit()

func percentile(p: float) -> float:
	return marks[clampi(ceili(p*marks.size())-1,0,marks.size()-1)]

