extends SceneTree
const LivingInk := preload("res://data/living_ink.gd")
const Manifestation := preload("res://presentation/manifestation.gd")

var failures: Array[String] = []

func _initialize() -> void:
	run.call_deferred()

func check(condition: bool, message: String) -> void:
	if not condition:
		failures.append(message)

func run() -> void:
	change_scene_to_file("res://scenes/stillwater.tscn")
	await scene_changed
	var game = current_scene
	if not "palette" in game:
		printerr("The normal Stillwater scene has no palette controller")
		quit(1)
		return
	var palette = game.palette
	check(palette.preset == 2 and is_equal_approx(palette.saturation, 1.0), "Full Colour launch value")
	var grass: Color = game.clearing._grass_ink.get_shader_parameter(&"palette_swatch")
	game.set_atmosphere(2, true)
	check(game.clearing._grass_ink.get_shader_parameter(&"palette_swatch") != grass and
		is_equal_approx(palette.saturation, 1.0), "Twilight changes pigments independently of saturation")
	game.set_atmosphere(0, true)
	check(game.clearing._grass_ink.get_shader_parameter(&"palette_swatch") == grass, "Daylight restores its pigments")
	var order := [1, 2, 3, 4]
	var regional_leaves := []
	var plan_before_regions: Dictionary = game.plan.duplicate(true)
	var scene_water: ShaderMaterial = game.clearing.get_node("StillwaterPond").material_override
	var daylight_water: Color = scene_water.get_shader_parameter(&"palette_swatch")
	for region in order:
		game.set_region_grade(region)
		regional_leaves.append(game.clearing._grass_ink.get_shader_parameter(&"palette_swatch"))
		check(is_equal_approx(palette.look.x, 1.0), "Regional colour does not need global desaturation")
	check(regional_leaves.size() == 4 and regional_leaves.all(func(swatch): return regional_leaves.count(swatch) == 1),
		"Each authored region has a distinct live surface pigment")
	game.set_region_grade(5, 2.0)
	palette.advance(1.0)
	check(is_equal_approx(palette.look.x, 0.5), "Eldritch colour loss fades in")
	palette.advance(1.0)
	check(is_zero_approx(palette.look.x) and is_zero_approx(game.field.aether_light_chroma) and
		is_equal_approx(palette.saturation, 1.0), "Eldritch drains the scene and spell light while leaving the user control at 100 percent")
	game.set_region_grade(0)
	check(game.clearing._grass_ink.get_shader_parameter(&"palette_swatch") == grass and
		scene_water.get_shader_parameter(&"palette_swatch") == daylight_water and
		is_equal_approx(palette.look.x, 1.0) and game.plan == plan_before_regions, "Returning to Stillwater restores swatches, light response and equipped working")
	var characters: float = palette.channel_saturation(&"characters")
	palette.set_channel_saturation(&"vegetation", 0.22)
	check(is_equal_approx(palette.channel_saturation(&"vegetation"), 0.22) and
		is_equal_approx(palette.channel_saturation(&"characters"), characters), "Pigment channels are independently adjustable")
	palette.select_preset(3)
	check(is_equal_approx(palette.saturation, 0.82) and palette.channel_saturation(&"vegetation") > 0.22,
		"Atmospheric Colour applies its own profile")
	palette.select_preset(1)
	palette.set_world_saturation(palette.NORMAL_REGION_CANDIDATE)
	check(palette.preset == 1 and is_equal_approx(palette.saturation, 0.50), "Normal-region comparison keeps Living Ink selected at 50%")
	var before: Dictionary = game.plan.duplicate(true)
	game.book.toggle_palette()
	check(game.book.opened and game.book.palette_panel.visible, "Palette inspector takes modal focus")
	game.book.palette_picker.item_selected.emit(2)
	check(is_equal_approx(palette.saturation, 1.0), "Full Colour restores authored saturation")
	game.book.saturation_slider.value = 37
	check(is_equal_approx(palette.saturation, 0.37), "Slider changes environmental saturation")
	game.book.palette_picker.item_selected.emit(0)
	check(is_zero_approx(palette.saturation), "Pure Ink clears the slider override")
	game.book.set_open(false)
	check(not game.book.opened and not game.book.palette_panel.visible, "Closing the inspector releases modal focus")
	check(game.plan == before, "Palette controls cannot change the equipped working")

	palette.select_preset(1)
	palette.set_region(Vector4(0.5, 0.8, 0.2, 0.0))
	check(palette.look.is_equal_approx(Vector4(0.30, 0.8, 0.2, 0.0)), "Region controls compose with the selected preset")
	palette.set_narrative({"saturation": 0.0, "temperature": -0.5, "distortion": 0.5}, 2.0)
	palette.advance(1.0)
	check(palette.look.is_equal_approx(Vector4(0.15, 0.8, -0.15, 0.25)), "Narrative colour drains continuously")
	palette.set_narrative({}, 2.0)
	palette.advance(2.0)
	check(palette.look.is_equal_approx(Vector4(0.30, 0.8, 0.2, 0.0)), "Cancelling partway restores the regional profile")
	palette.set_exposure({"lighting": 0.2, "distortion": 0.6}, 0.5)
	check(palette.look.is_equal_approx(Vector4(0.30, 0.5, 0.2, 0.3)), "Exposure can supply a weighted presentation modifier")
	palette.set_daylight({"temperature": 0.4})
	palette.set_weather({"temperature": -0.3})
	check(is_equal_approx(palette.look.z, -0.3), "Weather can override the day/night temperature")
	palette.set_weather({})
	check(is_equal_approx(palette.look.z, 0.4), "Clearing weather restores the day/night temperature")
	var pond := game.clearing.get_node("StillwaterPond") as MeshInstance3D
	var water := pond.material_override as ShaderMaterial
	var river_before: Variant = water.get_shader_parameter(&"palette_swatch")
	palette.set_region_swatches({&"river": Color("#554433")})
	check(water.get_shader_parameter(&"palette_swatch") != river_before, "Regional swatches reach live material instances")
	palette.set_region_swatches({})
	check(water.get_shader_parameter(&"palette_swatch") == river_before, "Returning to Stillwater restores its water swatch")
	palette.set_local_drain(Vector3(2, 1, -4), 6.0, 1.5)
	check(palette.local_drain == Vector4(2, -4, 6, 1), "Local drain uses a bounded radius and strength")
	var manifestation := Manifestation.new()
	game.add_child(manifestation)
	manifestation.setup(game.plan, "bolt", Vector3.FORWARD, true)
	var fire: Color = manifestation.accent.get_shader_parameter(&"dye")
	palette.select_preset(0)
	check(fire == LivingInk.magic(&"fire") and is_equal_approx(palette.channel_saturation(&"active"), 1.0),
		"Pure Ink retains the active spell pigment")
	palette.set_region(Vector4(0.0, 1.0, 0.0, 0.0))
	check(is_zero_approx(palette.look.x), "A depleted region has no world pigment")
	for failure in failures:
		printerr(failure)
	if failures.is_empty():
		print("Stillwater palette presets, live controls and presentation overrides passed")
	quit(0 if failures.is_empty() else 1)
