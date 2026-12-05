extends RefCounted
## Combine the fitted pieces attached to each animated joint into one indexed draw.
## Shader-driven cloth stays on its own surface.
static func bake(joint: Node3D, ink: Material = null) -> void:
	if not ink:
		var shader_material := ShaderMaterial.new()
		shader_material.shader = preload("res://actors/actor_ink.gdshader")
		ink = shader_material
	var points:=PackedVector3Array()
	var normals:=PackedVector3Array()
	var colors:=PackedColorArray()
	var indices:=PackedInt32Array()
	for part in joint.get_children():
		if not part is MeshInstance3D:
			if part is Node3D: bake(part,ink)
			continue
		if not part.material_override is StandardMaterial3D or part.get_child_count()>0:
			continue
		var arrays: Array=part.mesh.surface_get_arrays(0)
		var vertices: PackedVector3Array=arrays[Mesh.ARRAY_VERTEX]
		var normal_values: PackedVector3Array=arrays[Mesh.ARRAY_NORMAL]
		var base:=points.size()
		var transform_normal: Basis=part.basis.inverse().transposed()
		var tint: Color=part.material_override.albedo_color
		for i in vertices.size():
			points.push_back(part.transform*vertices[i])
			normals.push_back((transform_normal*normal_values[i]).normalized())
			colors.push_back(tint)
		if arrays[Mesh.ARRAY_INDEX]!=null:
			for index in arrays[Mesh.ARRAY_INDEX]: indices.push_back(base+index)
		else:
			for i in vertices.size(): indices.push_back(base+i)
		part.queue_free()
	if points.is_empty(): return
	var result: Array=[]
	result.resize(Mesh.ARRAY_MAX)
	result[Mesh.ARRAY_VERTEX]=points
	result[Mesh.ARRAY_NORMAL]=normals
	result[Mesh.ARRAY_COLOR]=colors
	result[Mesh.ARRAY_INDEX]=indices
	var mesh:=ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,result)
	mesh.surface_set_material(0,ink)
	var solid:=MeshInstance3D.new()
	solid.mesh=mesh
	joint.add_child(solid)

