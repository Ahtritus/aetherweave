extends RefCounted
## Opt-in timing for rendered deterministic combat fixtures.

const RESOLUTION := Vector2i(1920, 1080)
const SLOW_INTERVAL_MS := 50.0
const SLOW_INTERVAL_LIMIT := 8

var _tree: SceneTree
var _route: String
var _intervals_ms := PackedFloat64Array()
var _previous_us := 0
var _first_us := 0
var _peak_draws := 0
var _start_physics_frame := 0
var _active_stage := ""
var _previous_stage := ""
var _previous_physics_tick := 0
var _slow_snapshot: Callable
var _slow_intervals: Array[Dictionary] = []


static func requested() -> bool:
	return "--aw02-performance" in OS.get_cmdline_user_args()


func prepare(tree: SceneTree, route: String) -> bool:
	if DisplayServer.get_name() == "headless":
		printerr("AW02 performance requires a display renderer")
		return false
	for argument: String in OS.get_cmdline_user_args():
		if argument.begins_with("--evidence="):
			printerr("Run AW02 timing and screenshot capture separately")
			return false
	if "--write-movie" in OS.get_cmdline_args():
		printerr("Run AW02 timing and Movie Maker separately")
		return false
	_tree = tree
	_route = route
	_tree.root.content_scale_mode = Window.CONTENT_SCALE_MODE_VIEWPORT
	_tree.root.content_scale_size = RESOLUTION
	return true


func trace_slow_intervals(snapshot: Callable) -> void:
	if "--aw02-slow-intervals" in OS.get_cmdline_user_args():
		_slow_snapshot = snapshot


func mark(stage: String) -> void:
	if _slow_snapshot.is_valid():
		_active_stage = stage


func start() -> void:
	_start_physics_frame = Engine.get_physics_frames()
	_tree.process_frame.connect(_record_frame)


func _record_frame() -> void:
	var now_us := Time.get_ticks_usec()
	var interval_ms := 0.0
	if _previous_us == 0:
		_first_us = now_us
	else:
		interval_ms = (now_us - _previous_us) / 1000.0
		_intervals_ms.append(interval_ms)
	if _slow_snapshot.is_valid():
		var physics_tick := Engine.get_physics_frames() - _start_physics_frame
		if interval_ms >= SLOW_INTERVAL_MS:
			_record_slow_interval(interval_ms, now_us, physics_tick)
		_previous_stage = _active_stage
		_previous_physics_tick = physics_tick
	_previous_us = now_us
	_peak_draws = maxi(_peak_draws, int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)))


func _record_slow_interval(interval_ms: float, now_us: int, physics_tick: int) -> void:
	if _slow_intervals.size() == SLOW_INTERVAL_LIMIT and interval_ms <= _slow_intervals[-1].interval_ms:
		return
	_slow_intervals.append({
		"interval_ms": interval_ms,
		"elapsed_ms": (now_us - _first_us) / 1000.0,
		"stage_before": _previous_stage,
		"stage_after": _active_stage,
		"physics_tick_before": _previous_physics_tick,
		"physics_tick_after": physics_tick,
		"state_at_interval_end": _slow_snapshot.call(),
	})
	_slow_intervals.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return a.interval_ms > b.interval_ms)
	if _slow_intervals.size() > SLOW_INTERVAL_LIMIT:
		_slow_intervals.pop_back()


func finish(route_passed: bool) -> bool:
	_tree.process_frame.disconnect(_record_frame)
	var physics_ticks := Engine.get_physics_frames() - _start_physics_frame
	if _intervals_ms.is_empty():
		printerr("AW02 performance route produced no process intervals")
		return false
	var last_draws := Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)
	var video_bytes := Performance.get_monitor(Performance.RENDER_VIDEO_MEM_USED)
	var static_bytes := Performance.get_monitor(Performance.MEMORY_STATIC)
	await RenderingServer.frame_post_draw
	var window_size := _tree.root.size
	var texture := _tree.root.get_texture()
	var render_size := Vector2i(texture.get_size())
	var readback_size := texture.get_image().get_size()
	var exact_size := window_size == RESOLUTION and render_size == RESOLUTION and readback_size == RESOLUTION
	_intervals_ms.sort()
	print("AW02_PERFORMANCE ", JSON.stringify({
		"route": _route,
		"functional_pass": route_passed,
		"sample_definition": "Wall-clock milliseconds between consecutive SceneTree.process_frame signals, after initial fixture setup and before framebuffer readback",
		"samples": _intervals_ms.size(),
		"sample_wall_seconds": (_previous_us - _first_us) / 1000000.0,
		"route_physics_ticks": physics_ticks,
		"physics_ticks_per_second": Engine.physics_ticks_per_second,
		"fixed_fps_option": "--fixed-fps" in OS.get_cmdline_args(),
		"p50_ms": _percentile(0.50),
		"p95_ms": _percentile(0.95),
		"p99_ms": _percentile(0.99),
		"max_ms": _intervals_ms[-1],
		"peak_observed_draw_calls": _peak_draws,
		"draw_calls_at_end": last_draws,
		"godot_video_bytes_estimated_at_end": video_bytes,
		"godot_static_bytes_at_end": static_bytes,
		"os": OS.get_name(),
		"engine_version": Engine.get_version_info().string,
		"display_driver": DisplayServer.get_name(),
		"renderer": RenderingServer.get_video_adapter_name(),
		"rendering_method": RenderingServer.get_current_rendering_method(),
		"vsync_mode": DisplayServer.window_get_vsync_mode(),
		"window_size": [window_size.x, window_size.y],
		"render_size": [render_size.x, render_size.y],
		"readback_size": [readback_size.x, readback_size.y],
		"exact_1080p": exact_size,
	}))
	if _slow_snapshot.is_valid():
		print("AW02_SLOW_INTERVALS ", JSON.stringify({
			"route": _route,
			"minimum_interval_ms": SLOW_INTERVAL_MS,
			"limit": SLOW_INTERVAL_LIMIT,
			"slow_intervals": _slow_intervals,
		}))
	if not exact_size:
		printerr("AW02 performance requires an exact 1920x1080 window, render texture, and readback")
	return exact_size


func _percentile(rank: float) -> float:
	return _intervals_ms[ceili(rank * _intervals_ms.size()) - 1]
