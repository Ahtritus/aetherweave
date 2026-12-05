shader_type spatial;
render_mode unshaded, fog_disabled;

#include "res://rendering/marks.gdshaderinc"
#include "res://rendering/world_palette.gdshaderinc"

uniform vec3 palette_swatch : source_color = vec3(0.52);
uniform vec3 haze_colour : source_color = vec3(0.75);
uniform float distance_wash = 0.15;
varying vec3 site;
varying vec3 surface;

void vertex() {
	site = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	surface = normalize(MODEL_NORMAL_MATRIX * NORMAL);
}

void fragment() {
	vec3 n = normalize(surface);
	float facing = 0.5 + 0.5 * dot(n, normalize(vec3(-0.8, 0.72, 0.44)));
	float lit = smoothstep(0.30, 0.78, facing);
	float strata = ink_noise(vec2(site.x - site.y * 1.3, site.y + site.z * 0.17) * vec2(0.11, 0.46));
	float base_haze = 1.0 - smoothstep(1.0, 15.0, site.y);
	vec3 stone = palette_swatch * (0.71 + 0.27 * lit + 0.12 * strata);
	vec3 shade = mix(stone, haze_colour, clamp(0.34 + distance_wash + 0.14 * base_haze, 0.0, 0.9));
	if (bright_finish) {
		float summit = smoothstep(14.0, 34.0, site.y + 4.0 * (strata - 0.5));
		vec3 face = mix(palette_swatch * .61, palette_swatch * 1.12, lit);
		vec3 peak = mix(face, haze_colour * (0.79 + 0.24 * lit), summit * 0.72);
		shade = mix(peak, haze_colour, clamp(.16 + 0.72 * distance_wash + .26 * base_haze, 0.0, .84));
	}
	ALBEDO = palette_pigment(shade, site.xz);
}
