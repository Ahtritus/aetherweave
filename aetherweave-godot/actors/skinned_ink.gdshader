shader_type spatial;
render_mode cull_disabled, specular_disabled;

#include "res://rendering/world_palette.gdshaderinc"

uniform vec4 pigment : source_color = vec4(1.0);
uniform vec4 dye : source_color = vec4(0.0);
uniform sampler2D detail : source_color, hint_default_white, filter_linear_mipmap;
uniform sampler2D vein : hint_normal, filter_linear_mipmap;
uniform float normal_strength = 0.0;
uniform bool iris = false;
uniform vec4 aether_dye : source_color = vec4(1.0);
uniform float aether_glint = 0.0;
varying vec2 site;

void vertex() {
	site = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xz;
}

void fragment() {
	vec3 cloth = texture(detail, UV).rgb * pigment.rgb;
	vec3 tinted = dye.rgb * mix(0.60, 1.26, sqrt(palette_value(cloth)));
	vec3 wash = palette_layer(mix(cloth, tinted, dye.a * (bright_finish ? 0.68 : 0.39)), site, aether_chroma.x);
	float silhouette = pow(1.0 - abs(dot(normalize(NORMAL), normalize(VIEW))), 3.0);
	ALBEDO = wash * (1.0 - (bright_finish ? 0.07 : 0.16) * silhouette);
	NORMAL_MAP = texture(vein, UV).rgb;
	NORMAL_MAP_DEPTH = normal_strength * (bright_finish ? 0.62 : 1.0);
	EMISSION = ALBEDO * (bright_finish ? 0.24 : 0.13);
	if (iris && aether_glint > 0.0) {
		float value = palette_value(cloth);
		float mask = smoothstep(0.018, 0.065, value) * (1.0 - smoothstep(0.24, 0.52, value));
		EMISSION += aether_tint(aether_dye.rgb, aether_chroma.w) * (aether_glint * mask * 0.82);
	}
	ROUGHNESS = 0.92;
}
