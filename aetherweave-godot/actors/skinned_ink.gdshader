shader_type spatial;
render_mode cull_disabled, specular_disabled;

#include "res://actors/skinned_ink_material.gdshaderinc"

void vertex() {
	site = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xz;
}
