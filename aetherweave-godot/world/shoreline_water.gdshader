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
uniform vec3 shoal_colour : source_color;
uniform vec3 sky_colour : source_color;
uniform vec3 horizon_colour : source_color;
uniform vec3 reflected_leaves : source_color;
// The anchors carry the grove's x/z position and canopy height in y.
uniform vec3 reflected_oak_a;
uniform vec3 reflected_oak_b;
uniform vec3 reflected_oak_c;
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

float oak_reflection(vec2 surface_point, vec2 along, float rise, vec3 oak, float drift) {
	vec2 offset = oak.xz - surface_point;
	float range_to_oak = dot(along, offset);
	float across = dot(vec2(-along.y, along.x), offset) + drift;
	float height = range_to_oak * rise;
	float width = 0.37 * oak.y;
	float trunk = (1.0 - smoothstep(0.04, 0.24, abs(across))) * (1.0 - smoothstep(0.33, 0.68, height / oak.y));
	vec2 crown = vec2(across / width, (height / oak.y - 0.78) * 3.4);
	float boughs = 1.0 - smoothstep(0.62, 1.0, length(crown));
	vec2 side_bough = vec2(crown.x * 0.91 - 0.43, crown.y * 1.31 + 0.44);
	boughs = max(boughs, 0.74 * (1.0 - smoothstep(0.54, 0.94, length(side_bough))));
	return max(0.63 * trunk, boughs) * smoothstep(0.08, 0.55, range_to_oak);
}

void fragment() {
	vec2 p = site.xz;
	float drift = ink_noise(p * vec2(0.28, 0.48) - elapsed * vec2(0.027, 0.016));
	float patches = ink_noise(p * vec2(0.92, 0.61) + elapsed * vec2(0.031, -0.010));
	float shore = UV.x;
	float shoal = smoothstep(0.64, 0.99, shore + (drift - 0.5) * 0.057);
	float silt = smoothstep(0.87, 1.0, shore + (patches - 0.5) * 0.025);
	vec3 water = mix(deep_colour, palette_swatch, 0.60 + 0.07 * (drift - 0.5));
	water = mix(water, surface_colour, 0.72 * shoal);
	water = mix(water, shoal_colour * 0.73, silt * (0.48 + 0.17 * patches));

	vec3 view = normalize(CAMERA_POSITION_WORLD - site);
	float wave_phase = dot(p, vec2(0.36, 0.94)) + drift * 0.33 - elapsed * 0.13;
	float ripple_bend = sin(wave_phase * TAU) * 0.014 + (patches - 0.5) * 0.10 + (drift - 0.5) * 0.08;
	vec2 reflected = normalize(-view.xz + vec2(0.0001));
	float rise = view.y / max(length(view.xz), 0.15);
	float reflections = 0.08 + 0.50 * pow(1.0 - clamp(view.y, 0.0, 1.0), 3.0);
	vec3 sky = mix(horizon_colour, sky_colour, smoothstep(0.04, 0.49, view.y));
	sky *= 0.69 + 0.11 * drift;
	float oaks = max(oak_reflection(p, reflected, rise, reflected_oak_a, ripple_bend),
		max(oak_reflection(p, reflected, rise, reflected_oak_b, ripple_bend),
			oak_reflection(p, reflected, rise, reflected_oak_c, ripple_bend)));
	vec3 mirror = mix(sky, mix(deep_colour, reflected_leaves, 0.65), oaks * 0.88);
	water = mix(water, mirror, reflections * (1.0 - 0.65 * silt));

	float marks = nib(wave_phase, 0.028) * smoothstep(0.56, 0.78, patches);
	float lapping = smoothstep(0.982, 0.998, shore + 0.001 * sin(wave_phase * TAU));
	lapping *= smoothstep(0.67, 0.85, drift) * (0.72 + 0.28 * patches);
	float wake = 0.0;
	if (ripple_age < 1.65) {
		float radius = distance(p, disturbance);
		float front = radius - ripple_age * 1.43;
		wake = exp(-abs(front) * 7.0) * (0.60 + 0.40 * cos(front * 34.0));
		wake *= smoothstep(0.06, 0.24, radius) * (1.0 - smoothstep(0.25, 1.65, ripple_age));
	}
	float fade = 1.0 - smoothstep(0.055, 0.23, length(fwidth(p)));
	water = mix(water, ripple_colour, 0.14 * marks * fade);
	water = mix(water, highlight_colour, fade * (0.19 * lapping + 0.47 * wake));
	if (bright_finish) {
		float curl = wave_phase * 1.42 + sin(p.x * 0.56 + p.y * 0.48 - elapsed * 0.44) * .34;
		float glint = nib(curl, .018) * smoothstep(.56,.79,patches) * fade;
		water = mix(water, ripple_colour, glint * (.11 + .12 * reflections));
	}
	ALBEDO = palette_pigment(water, p);
	if (latent) {
		float shimmer = (1.0 - smoothstep(.03, .33, length(basin - vec2(.4, .35)))) * (.16 + .16 * drift);
		ALBEDO = mix(ALBEDO, latent_colour, shimmer * aether_chroma.y * palette_area(p));
	}
}
