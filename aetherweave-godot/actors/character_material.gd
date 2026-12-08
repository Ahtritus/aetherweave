extends RefCounted

const Ink = preload("res://actors/skinned_ink.gdshader")


static func from_source(source: StandardMaterial3D) -> ShaderMaterial:
	var ink := ShaderMaterial.new()
	ink.shader = Ink
	ink.set_shader_parameter(&"pigment", source.albedo_color)
	ink.set_shader_parameter(&"detail", source.albedo_texture)
	ink.set_shader_parameter(&"vein", source.normal_texture)
	ink.set_shader_parameter(&"normal_strength", 0.65 if source.normal_enabled else 0.0)
	return ink


static func paint_authored_model(model: Node3D) -> void:
	var painted := {}
	for mesh: MeshInstance3D in model.find_children("*", "MeshInstance3D", true, false):
		for surface in mesh.mesh.get_surface_count():
			var source := mesh.get_active_material(surface) as StandardMaterial3D
			if source == null or source.transparency != BaseMaterial3D.TRANSPARENCY_DISABLED:
				continue
			if not painted.has(source):
				painted[source] = from_source(source)
			mesh.set_surface_override_material(surface, painted[source])
