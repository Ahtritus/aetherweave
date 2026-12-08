extends SceneTree

const Reader = preload("res://presentation/age_of_embers.gd")
const Menu = preload("res://scenes/main_menu.tscn")
const VillageRoute = preload("res://core/campaign/village_route.gd")
var _completions := 0


func _initialize() -> void:
	call_deferred("_run")


func _run() -> void:
	var reader := Reader.new()
	root.add_child(reader)
	var capture_directory := OS.get_environment("AETHERWEAVE_PRODUCTION_CAPTURE")
	if not capture_directory.is_empty() and DisplayServer.get_name() != "headless":
		await reader._crossfade.finished
		await RenderingServer.frame_post_draw
		var image := root.get_texture().get_image()
		if image.save_png(capture_directory.path_join("intro.png")) != OK:
			printerr("Could not save the rendered opening frame")
			quit(1)
			return
	reader.finished.connect(func(): _completions += 1)
	for index in Reader.BOOK.size():
		var plate := reader._art.texture as AtlasTexture
		var half := plate.atlas.get_size() * 0.5
		var expected := Vector2(index % 2, index >> 1) * half
		if plate.region.position != expected or reader._caption.text != Reader.BOOK[index][1]:
			printerr("The introduction showed the wrong art or caption for plate ", index)
			quit(1)
			return
		reader._next.pressed.emit()
	reader._finish()
	if _completions != 1:
		printerr("The intro must emit completion only once")
		quit(1)
		return
	var skipped := Reader.new()
	root.add_child(skipped)
	skipped.finished.connect(func(): _completions += 1)
	var cancel := InputEventAction.new()
	cancel.action = &"ui_cancel"
	cancel.pressed = true
	skipped._unhandled_input(cancel)
	if _completions != 2:
		printerr("Escape must skip the opening")
		quit(1)
		return
	var path := "user://intro-test-%s.json" % Crypto.new().generate_random_bytes(8).hex_encode()
	var route := VillageRoute.new(path)
	if not route.open(false):
		printerr("Could not create the isolated introduction checkpoint")
		quit(1)
		return
	var menu := Menu.instantiate()
	root.add_child(menu)
	current_scene = menu
	var token := FileAccess.get_sha256(path)
	menu.get_node("%ReplayIntro").pressed.emit()
	menu.get_node("AgeOfEmbers")._unhandled_input(cancel)
	await process_frame
	if current_scene != menu or FileAccess.get_sha256(path) != token:
		printerr("Replaying the opening must leave the menu and campaign checkpoint intact")
		quit(1)
		return
	menu._begin_journey(route, false)
	menu.get_node("AgeOfEmbers")._unhandled_input(cancel)
	var entered: bool = current_scene.name == &"VillagePrologue" and current_scene.route.target_id() == "aunt"
	DirAccess.remove_absolute(path)
	if not entered:
		printerr("Skipping the menu introduction must enter the village at the new journey checkpoint")
		quit(1)
		return
	print("The four opening plates, synchronized captions, completion, skip and village entry passed.")
	quit()
