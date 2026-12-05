shader_type spatial;
render_mode unshaded, cull_disabled;

#include "res://rendering/world_palette.gdshaderinc"

uniform vec3 dye : source_color;
uniform int activity = 3;
uniform float charge = 0.0;
varying vec2 site;

void vertex() {
	site = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xz;
}

void fragment() {
	float area = activity == 3 ? 1.0 : palette_area(site);
	float facet = activity == 2 ? mix(.73, 1.0, abs(dot(normalize(NORMAL), VIEW))) : 1.0;
	float intensity = activity == 2 ? mix(.55, 1.0, charge) : 1.0;
	ALBEDO = aether_tint(dye, aether_chroma[activity] * area * intensity) * facet * mix(.83, 1.0, intensity) * COLOR.rgb;
}
