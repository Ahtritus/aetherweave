shader_type spatial;
render_mode specular_disabled;

#include "res://rendering/world_palette.gdshaderinc"

uniform vec4 pigment : source_color = vec4(1.0);
uniform sampler2D detail : source_color, hint_default_white, filter_linear_mipmap;
uniform sampler2D vein : hint_normal, filter_linear_mipmap;
uniform float normal_strength = 0.0;
varying vec2 site;

void vertex() {
	site = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xz;
}

void fragment() {
	vec3 wash = palette_layer(texture(detail, UV).rgb * pigment.rgb, site, aether_chroma.x);
	float silhouette = pow(1.0 - abs(dot(normalize(NORMAL), normalize(VIEW))), 3.0);
	ALBEDO = wash * (1.0 - (bright_finish ? 0.07 : 0.16) * silhouette);
	NORMAL_MAP = texture(vein, UV).rgb;
	NORMAL_MAP_DEPTH = normal_strength * (bright_finish ? 0.62 : 1.0);
	EMISSION = ALBEDO * 0.13;
	ROUGHNESS = 0.92;
}
