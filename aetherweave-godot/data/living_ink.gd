extends RefCounted
## Stillwater's authored sRGB swatches. Gameplay Essences are defined separately.

const MATERIALS := {
	&"meadow": Color("#657B68"),
	&"grass": Color("#657B68"),
	&"sunlit_grass": Color("#B0B9A3"),
	&"grass_shadows": Color("#293D36"),
	&"meadow_flowers": Color("#FFF0B6"),
	&"canopy_shadows": Color("#293D36"),
	&"canopy": Color("#465D52"),
	&"leaves": Color("#657B68"),
	&"sunlit_leaves": Color("#819582"),
	&"leaf_highlights": Color("#B0B9A3"),
	&"bark": Color("#454B4D"),
	&"soil": Color("#A39B88"),
	&"dirt_path": Color("#C1B7A1"),
	&"dry_ground": Color("#A39B88"),
	&"moss": Color("#465D52"),
	&"stone": Color("#77766D"),
	&"cobblestone": Color("#C1B7A1"),
	&"river": Color("#56717E"),
	&"deep_water": Color("#344B58"),
	&"water_surface": Color("#718C96"),
	&"water_ripples": Color("#B8C7CB"),
	&"water_highlights": Color("#DCE2E1"),
	&"sky": Color("#B8C7CB"),
	&"clouds": Color("#E8E6DC"),
	&"distant_mountains": Color("#718C96"),
	&"atmospheric_haze": Color("#DCE2E1"),
	&"sunlight": Color("#FFF1D0"),
	&"cool_shadows": Color("#344E60"),
	&"cottage_plaster": Color("#E1DDCF"),
	&"timber": Color("#454B4D"),
	&"roof": Color("#77766D"),
	&"character_cloak": Color("#34465C"),
	&"character_tunic": Color("#657B91"),
	&"leather": Color("#634A36"),
	&"ink_outlines": Color("#17191B"),
	&"skin": Color("#C59272"),
}

const FULL_COLOUR_OVERRIDES := {
	&"meadow": Color("#468B45"),
	&"grass": Color("#72B94F"),
	&"sunlit_grass": Color("#A3C96C"),
	&"grass_shadows": Color("#285B40"),
	&"canopy_shadows": Color("#173D35"),
	&"canopy": Color("#28634A"),
	&"leaves": Color("#408E50"),
	&"sunlit_leaves": Color("#79B963"),
	&"leaf_highlights": Color("#A8D68A"),
	&"bark": Color("#594637"),
	&"soil": Color("#897358"),
	&"dirt_path": Color("#C9B7A3"),
	&"dry_ground": Color("#B3A082"),
	&"moss": Color("#54824B"),
	&"stone": Color("#777974"),
	&"cobblestone": Color("#A39B88"),
	&"deep_water": Color("#194656"),
	&"river": Color("#2C7487"),
	&"water_surface": Color("#51A4B3"),
	&"water_ripples": Color("#8CCDD1"),
	&"water_highlights": Color("#D5EEE6"),
	&"sky": Color("#51ACE9"),
	&"clouds": Color("#F9F0DF"),
	&"distant_mountains": Color("#6E91C3"),
	&"atmospheric_haze": Color("#B9DFEF"),
	&"cool_shadows": Color("#6079B7"),
	&"sunlight": Color("#FFE1A9"),
	&"character_cloak": Color("#364A8A"),
	&"character_tunic": Color("#6C94BA"),
	&"cottage_plaster": Color("#E3D6BD"),
	&"timber": Color("#69503A"),
	&"roof": Color("#785047"),
}

const MAGIC := {
	&"fire": Color("#FF6518"), &"water": Color("#16C8FF"), &"air": Color("#A5E8DC"),
	&"earth": Color("#C88B38"), &"metal": Color("#A8C3DA"), &"lightning": Color("#FFE32B"),
	&"ice": Color("#83DEFF"), &"light": Color("#FFE9A0"), &"shadow": Color("#6235A2"),
	&"wood": Color("#85B83D"), &"life": Color("#45F58A"), &"force": Color("#6FA8FF"),
	&"gravity": Color("#A65CFF"), &"space": Color("#526BFF"), &"time": Color("#E8BD68"),
	&"mechanical": Color("#E69A45"), &"movement": Color("#28D8DB"), &"mind": Color("#F274CA"),
	&"free_aether": Color("#A5A1FF"),
}

static func material(role: StringName, overrides: Dictionary = {}) -> Color:
	return overrides.get(role, MATERIALS.get(role, Color.GRAY))

static func magic(essence: StringName) -> Color:
	if essence == &"heat":
		essence = &"fire"
	elif essence == &"cold":
		essence = &"ice"
	return MAGIC.get(essence, MAGIC[&"free_aether"])

static func activity_material(colour: Color, activity := 3) -> ShaderMaterial:
	var ink := ShaderMaterial.new()
	ink.shader = preload("res://rendering/aether_pigment.gdshader")
	ink.set_shader_parameter(&"dye", colour)
	ink.set_shader_parameter(&"activity", activity)
	return ink

static func bind_swatches(shader_material: ShaderMaterial, bindings: Dictionary) -> void:
	shader_material.set_meta(&"living_ink_swatches", bindings)
	apply_swatches(shader_material, {})

static func apply_swatches(shader_material: ShaderMaterial, overrides: Dictionary) -> void:
	var bindings: Dictionary = shader_material.get_meta(&"living_ink_swatches", {})
	for uniform_name: StringName in bindings:
		shader_material.set_shader_parameter(uniform_name, material(bindings[uniform_name], overrides))
