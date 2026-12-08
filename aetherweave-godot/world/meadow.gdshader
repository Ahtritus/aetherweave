shader_type spatial;
render_mode cull_disabled, specular_disabled;

#include "res://rendering/marks.gdshaderinc"
#include "res://rendering/world_palette.gdshaderinc"
#include "res://rendering/surface_reaction.gdshaderinc"

uniform vec3 palette_swatch : source_color;
uniform vec3 palette_shadow : source_color;
uniform vec3 palette_highlight : source_color;
uniform vec3 moss_colour : source_color;
uniform vec3 flower_colour : source_color;
uniform vec3 earth_colour : source_color;
uniform float elapsed = 0.0;
uniform float wind_strength = 0.0;
uniform bool ground = false;
uniform bool worn_ground = false;
varying vec3 site;

void vertex() {
	site = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	if (!ground) {
		float gust = sin(dot(site.xz, vec2(.63, .41)) - elapsed * 1.8);
		float eddy = sin(dot(site.xz, vec2(-1.35, 1.09)) - elapsed * 3.1);
		vec3 wind = vec3(.86, .0, .52) * (gust + .26 * eddy);
		vec3 local_wind = vec3(dot(MODEL_MATRIX[0].xyz, wind), 0.0, dot(MODEL_MATRIX[2].xyz, wind));
		VERTEX += local_wind * wind_strength * UV.y * UV.y;
	}
}

void fragment() {
	vec2 position = site.xz;
	float sweep = ink_noise(position * vec2(.34, .24));
	float island = ink_noise(position * .92 + vec2(3.0, 7.0));
	float wash = smoothstep(.19, .80, .79 * sweep + .21 * island);
	vec3 pigment;
	if (ground) {
		float moss = smoothstep(.54, .87, island) * (1.0 - wash);
		pigment = mix(palette_shadow, palette_swatch, .53 + .47 * wash);
		pigment = mix(pigment, moss_colour, moss * .47);
		pigment = mix(pigment, palette_highlight, wash * wash * .24);
		float bristle = ink_noise(position * vec2(4.8, 2.3) + sweep);
		pigment *= .91 + .11 * smoothstep(.29, .73, bristle);
		if (worn_ground) {
			float wear = ink_noise(position * vec2(.58, .78) + vec2(9.0, -2.4));
			float exposed = smoothstep(.53, .79, .72 * wear + .28 * bristle);
			pigment = mix(pigment, earth_colour * (.69 + .18 * bristle), exposed * .72);
		}
	} else {
		float blade = smoothstep(.03, .93, UV.y);
		pigment = mix(palette_shadow, palette_swatch, .33 + .67 * blade);
		pigment = mix(pigment, palette_highlight, blade * (.18 + .36 * wash));
		pigment *= mix(.77, 1.07, COLOR.r);
		if (UV.x > 1.5) {
			pigment = mix(flower_colour, vec3(1.0, .78, .37), step(2.5, UV.x) * .6);
		}
	}
	vec3 exposure = field_exposure(position);
	pigment = exposed_pigment(pigment, exposure);
	EMISSION = ember_glow(exposure, position, elapsed);
	ALBEDO = palette_layer(pigment * (UV.x > 1.5 ? 1.0 : .79), position, ground ? material_chroma.z : material_chroma.w);
	ROUGHNESS = 1.0 - .38 * exposure.r;
}

void light() {
	float incidence = ground ? 1.0 : mix(.53, 1.0, abs(dot(NORMAL, LIGHT)));
	float key = bright_finish ? .54 : .36;
	DIFFUSE_LIGHT += LIGHT_COLOR * ATTENUATION * incidence * key;
}
