extends RefCounted
## Draw Traveller's four-weight meshes without a separate skinning pass per surface.

const INK := preload("res://actors/traveller_vertex_ink.gdshader")
const SKIN_FORMAT := (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT) \
	| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM3_SHIFT)
const ART_FORMAT_MASK := (Mesh.ARRAY_FORMAT_CUSTOM_MASK << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT) \
	| (Mesh.ARRAY_FORMAT_CUSTOM_MASK << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)

var _skeleton: Skeleton3D
var _skin: Skin
var _bones := PackedInt32Array()
var _pose: Array[Transform3D]
var _rigid_parts: Dictionary
var _rows := PackedFloat32Array()
var _image: Image
var _texture: ImageTexture


func setup(skeleton: Skeleton3D) -> bool:
	var meshes: Dictionary
	for child: Node in skeleton.get_children():
		var part := child as MeshInstance3D
		if part == null or part.mesh == null or part.skin == null or part.get_blend_shape_count() > 0:
			continue
		if _skin == null:
			_skin = part.skin
		if part.skin != _skin or not part.transform.is_equal_approx(Transform3D.IDENTITY):
			return false
		var replacement := _prepare_mesh(part)
		if replacement.is_empty():
			return false
		meshes[part] = replacement
	if meshes.is_empty():
		return false
	for bind in _skin.get_bind_count():
		var bone := skeleton.find_bone(_skin.get_bind_name(bind))
		if bone < 0:
			return false
		_bones.append(bone)
	_skeleton = skeleton
	_pose.resize(_bones.size())
	_rows.resize(_bones.size() * 12)
	_image = Image.create_empty(3, _bones.size(), false, Image.FORMAT_RGBAF)
	_texture = ImageTexture.create_from_image(_image)
	for part: MeshInstance3D in meshes:
		var replacement: Dictionary = meshes[part]
		part.skeleton = NodePath()
		if replacement.has("joint"):
			_rigid_parts[part] = replacement.joint
			continue
		part.custom_aabb = part.mesh.get_aabb().grow(0.65)
		part.mesh = replacement.mesh
		for surface in part.mesh.get_surface_count():
			var ink := part.get_active_material(surface) as ShaderMaterial
			ink.shader = INK
			ink.set_shader_parameter(&"joint_pose", _texture)
	_skeleton.skeleton_updated.connect(upload)
	upload()
	return true


func _prepare_mesh(part: MeshInstance3D) -> Dictionary:
	var source := part.mesh as ArrayMesh
	if source == null:
		return {}
	var surfaces: Array[Array] = []
	var rigid_joint: int = -1
	var rigid := true
	for surface in source.get_surface_count():
		var ink := part.get_surface_override_material(surface) as ShaderMaterial
		var arrays := source.surface_get_arrays(surface)
		var vertices: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX]
		var joints: PackedInt32Array = arrays[Mesh.ARRAY_BONES]
		var weights: PackedFloat32Array = arrays[Mesh.ARRAY_WEIGHTS]
		if ink == null or joints.size() != vertices.size() * 4 or weights.size() != joints.size() \
				or arrays[Mesh.ARRAY_CUSTOM2] != null or arrays[Mesh.ARRAY_CUSTOM3] != null:
			return {}
		if rigid and not joints.is_empty():
			if rigid_joint < 0:
				rigid_joint = joints[0]
			for index in joints.size():
				if weights[index] > 0.0 and joints[index] != rigid_joint:
					rigid = false
					break
		surfaces.append(arrays)
	if rigid and rigid_joint >= 0:
		return {"joint": rigid_joint}
	var mesh := ArrayMesh.new()
	for surface in surfaces.size():
		var arrays := surfaces[surface]
		var joints: PackedInt32Array = arrays[Mesh.ARRAY_BONES]
		var weights: PackedFloat32Array = arrays[Mesh.ARRAY_WEIGHTS]
		arrays[Mesh.ARRAY_CUSTOM2] = PackedFloat32Array(Array(joints))
		arrays[Mesh.ARRAY_CUSTOM3] = weights
		arrays[Mesh.ARRAY_BONES] = null
		arrays[Mesh.ARRAY_WEIGHTS] = null
		var art_format := source.surface_get_format(surface) & ART_FORMAT_MASK
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays, [], {}, art_format | SKIN_FORMAT)
		mesh.surface_set_material(surface, part.get_surface_override_material(surface))
	return {"mesh": mesh}


func upload() -> void:
	for bind in _bones.size():
		var pose := _skeleton.get_bone_global_pose(_bones[bind]) * _skin.get_bind_pose(bind)
		_pose[bind] = pose
		var basis := pose.basis
		var origin := pose.origin
		for row in 3:
			var offset := bind * 12 + row * 4
			_rows[offset] = basis.x[row]
			_rows[offset + 1] = basis.y[row]
			_rows[offset + 2] = basis.z[row]
			_rows[offset + 3] = origin[row]
	for part: MeshInstance3D in _rigid_parts:
		part.transform = _pose[_rigid_parts[part]]
	_image.set_data(3, _bones.size(), false, Image.FORMAT_RGBAF, _rows.to_byte_array())
	_texture.update(_image)
