shader_type spatial;
render_mode unshaded, cull_disabled;

#include "res://rendering/marks.gdshaderinc"
#include "res://rendering/world_palette.gdshaderinc"

uniform vec3 palette_swatch : source_color;
uniform vec3 deep_colour : source_color;
uniform vec3 surface_colour : source_color;
uniform vec3 ripple_colour : source_color;
uniform vec3 highlight_colour : source_color;
uniform vec3 latent_colour : source_color;
uniform float elapsed = 0.0;
uniform bool latent = false;
uniform vec2 disturbance = vec2(-100.0);
uniform float ripple_age = 10.0;
varying vec2 basin;
varying vec3 site;

void vertex() {
	basin = VERTEX.xz;
	site = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	vec2 p = site.xz;
	float shoal = length(basin) + .065 * ink_noise(p * .37);
	float shallow = smoothstep(.64, 1.02, shoal);
	float drift = ink_noise(p * vec2(.44, .81) - elapsed * vec2(.055, .029));
	float ripple_phase = dot(p, vec2(1.6, 5.5)) + (drift - .5) * 2.4 - elapsed * 1.12;
	float wave = sin(ripple_phase);
	float broken = ink_noise(p * vec2(1.1, .61) - vec2(elapsed * .08, 0.0));
	float ripple = smoothstep(.82, .99, wave) * smoothstep(.40, .73, .57 * drift + .43 * broken);
	float finer_wave = sin(dot(p, vec2(-1.7, 8.0)) - elapsed * .82 + drift * 2.0);
	vec3 view = normalize(CAMERA_POSITION_WORLD - site);
	float reflection = 1.0 - smoothstep(.08, .73, view.y);
	float distant = smoothstep(3.0, 21.0, distance(CAMERA_POSITION_WORLD, site));
	vec3 water = mix(deep_colour, palette_swatch, .40 + .27 * drift + .13 * finer_wave);
	water = mix(water, surface_colour, .58 * shallow + .18 * reflection + .10 * distant);
	float reflected_bank = reflection * smoothstep(.56, .95, shoal) * smoothstep(.33, .79, broken);
	water = mix(water, deep_colour, .34 * reflected_bank);
	float fade = 1.0 - smoothstep(.055, .23, length(fwidth(p)));
	water = mix(water, ripple_colour, ripple * fade * (.32 + .16 * reflection));
	float lapping = smoothstep(.972, .995, length(basin) + wave * .006) * smoothstep(.49, .79, drift);
	float radius = distance(p, disturbance);
	float front = radius - ripple_age * 1.43;
	float wake = exp(-abs(front) * 7.0) * (.60 + .40 * cos(front * 34.0));
	wake *= smoothstep(.06, .24, radius) * (1.0 - smoothstep(.25, 1.65, ripple_age));
	water = mix(water, highlight_colour, fade * (.26 * lapping + .49 * wake));
	ALBEDO = palette_pigment(water, p);
	if (latent) {
		float shimmer = (1.0 - smoothstep(.03, .33, length(basin - vec2(.4, .35)))) * (.16 + .16 * drift);
		ALBEDO = mix(ALBEDO, latent_colour, shimmer * aether_chroma.y * palette_area(p));
	}
}
