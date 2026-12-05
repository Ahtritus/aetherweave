shader_type spatial;
render_mode cull_disabled, specular_disabled;

#include "res://rendering/world_palette.gdshaderinc"
#include "res://rendering/surface_reaction.gdshaderinc"

uniform vec3 root_colour : source_color;
uniform vec3 leaf_colour : source_color;
uniform vec3 lit_colour : source_color;
uniform vec3 edge_colour : source_color;
uniform float elapsed;
varying vec3 site;
varying float height;

void vertex() {
	site = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	height = clamp(VERTEX.y / 0.52, 0.0, 1.0);
	float gust = sin(dot(site.xz, vec2(0.69, 0.39)) - elapsed * 1.35);
	float recoil = sin(dot(site.xz, vec2(-1.6, 1.9)) + elapsed * 2.0);
	VERTEX.xz += vec2(gust, 0.49 * gust + 0.37 * recoil) * height * height * 0.046;
}

void fragment() {
	vec3 pigment = mix(root_colour, leaf_colour, smoothstep(0.08, 0.56, height));
	pigment = mix(pigment, lit_colour, smoothstep(0.46, 1.0, height) * 0.58);
	pigment = mix(pigment, edge_colour, smoothstep(0.73, 1.0, height) * 0.13);
	vec3 exposure = field_exposure(site.xz);
	ALBEDO = palette_layer(exposed_pigment(pigment * mix(0.76, 1.05, COLOR.r), exposure), site.xz, material_chroma.w);
	EMISSION = ember_glow(exposure, site.xz + site.y, elapsed) * 0.30;
	ROUGHNESS = 1.0;
}

void light() {
	float incidence = abs(dot(NORMAL, LIGHT));
	DIFFUSE_LIGHT += LIGHT_COLOR * ATTENUATION * (0.21 + 0.29 * smoothstep(0.22, 0.82, incidence));
}
