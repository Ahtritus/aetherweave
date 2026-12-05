shader_type spatial;
render_mode cull_disabled, specular_disabled;

#include "res://rendering/marks.gdshaderinc"
#include "res://rendering/world_palette.gdshaderinc"
#include "res://rendering/surface_reaction.gdshaderinc"

uniform vec3 canopy_depth : source_color;
uniform vec3 canopy_colour : source_color;
uniform vec3 leaf_colour : source_color;
uniform vec3 sunlit_colour : source_color;
uniform vec3 highlight_colour : source_color;
uniform float elapsed = 0.0;
uniform bool crown = false;
varying vec3 site;
varying vec3 world_normal;
varying float spray_leaf;

void vertex() {
	site = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	world_normal = normalize(MODEL_NORMAL_MATRIX * NORMAL);
	spray_leaf = step(2.5, UV.x);
	float wind = sin(dot(site.xz, vec2(.46, .29)) - elapsed * 1.67);
	float flutter = sin(site.y * 2.1 + site.z * 4.0 - elapsed * 2.7);
	float tip_flex = UV.y * UV.y;
	float flex = crown ? mix(.48 + UV.y * .31, .17 + tip_flex * .62, spray_leaf) : tip_flex;
	vec3 shift = vec3(wind, .12 * flutter, .37 * wind) * (crown ? .063 : .042) * flex;
	shift += vec3(.008, .016, -.009) * (flutter * tip_flex * spray_leaf);
	VERTEX += (inverse(MODEL_MATRIX) * vec4(shift, 0.0)).xyz;
}

void fragment() {
	vec3 outward = normalize(world_normal);
	float up = crown ? outward.y : abs(outward.y) * .69;
	vec2 pigment_site = vec2(site.x + .31 * site.y, site.z + .75 * site.y);
	float pigment_field = .66 * ink_noise(pigment_site * 2.1) + .34 * ink_noise(pigment_site * 5.2);
	float light_side = dot(outward, normalize(vec3(.63, .74, .25)));
	float crown_top = smoothstep(-.57, .78, up + (pigment_field - .49) * .69);
	vec3 pigment = mix(canopy_depth, canopy_colour, .32 + .68 * crown_top);
	pigment = mix(pigment, leaf_colour, (crown ? .79 : .94) * crown_top);
	float wash = smoothstep(-.03, .94, light_side * .73 + pigment_field * .37) * crown_top;
	pigment = mix(pigment, sunlit_colour, wash * (.51 + .24 * COLOR.r));
	pigment = mix(pigment, highlight_colour, smoothstep(.75, .99, wash) * .38);
	float blade_edge = smoothstep(.36, .96, UV.x - 3.0);
	float edge_wash = .12 * blade_edge * smoothstep(-.45, .78, light_side);
	pigment = mix(pigment, highlight_colour, spray_leaf * edge_wash);
	vec3 exposure = field_exposure(site.xz);
	pigment = exposed_pigment(pigment, exposure);
	EMISSION = ember_glow(exposure, site.xz + site.y, elapsed) * .45;
	ALBEDO = palette_layer(pigment * mix(.75, 1.04, COLOR.r), site.xz, material_chroma.w);
	ROUGHNESS = 1.0;
}

void light() {
	float incidence = crown ? dot(NORMAL, LIGHT) : abs(dot(NORMAL, LIGHT));
	float glow = .34 + .66 * smoothstep(-.19, .80, incidence);
	float transmitted = spray_leaf * smoothstep(.07, .9, -incidence) * (bright_finish ? .20 : .08);
	DIFFUSE_LIGHT += LIGHT_COLOR * ATTENUATION * (glow * (bright_finish ? .53 : .36) + transmitted);
}
