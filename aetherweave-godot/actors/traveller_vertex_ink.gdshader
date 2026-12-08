shader_type spatial;
render_mode cull_disabled, specular_disabled;

#include "res://actors/skinned_ink_material.gdshaderinc"

uniform sampler2D joint_pose : filter_nearest, repeat_disable;

mat4 joint_transform(int joint) {
	vec4 x = texelFetch(joint_pose, ivec2(0, joint), 0);
	vec4 y = texelFetch(joint_pose, ivec2(1, joint), 0);
	vec4 z = texelFetch(joint_pose, ivec2(2, joint), 0);
	return transpose(mat4(x, y, z, vec4(0.0)));
}

void vertex() {
	ivec4 joints = ivec4(CUSTOM2);
	vec4 weights = CUSTOM3 / max(dot(CUSTOM3, vec4(1.0)), 0.001);
	mat4 skin = joint_transform(joints.x) * weights.x;
	if (weights.y > 0.0) { skin += joint_transform(joints.y) * weights.y; }
	if (weights.z > 0.0) { skin += joint_transform(joints.z) * weights.z; }
	if (weights.w > 0.0) { skin += joint_transform(joints.w) * weights.w; }
	mat3 basis = mat3(skin);
	VERTEX = (skin * vec4(VERTEX, 1.0)).xyz;
	NORMAL = normalize(basis * NORMAL);
	TANGENT = normalize(basis * TANGENT);
	BINORMAL = normalize(basis * BINORMAL);
	site = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xz;
}
