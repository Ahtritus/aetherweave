shader_type spatial;
render_mode cull_disabled, specular_disabled, diffuse_burley;

#include "res://rendering/world_palette.gdshaderinc"

uniform sampler2D colour_map : source_color, hint_default_white, filter_linear_mipmap_anisotropic;
uniform sampler2D normal_map : hint_normal, filter_linear_mipmap_anisotropic;
uniform vec4 low_pigment : source_color;
uniform vec4 high_pigment : source_color;
uniform vec4 rim_pigment : source_color;
uniform bool foliage = false;
uniform bool skyline = false;
uniform float elapsed;
varying vec3 site;
varying float height_fraction;

void vertex() {
	site = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	height_fraction = smoothstep(0.7, 5.6, VERTEX.y);
	if (foliage) {
		float flex = 0.018 + height_fraction * 0.075;
		float gust = sin(elapsed * 1.35 + site.x * 0.55 + site.z * 0.42);
		VERTEX.xz += vec2(gust, sin(elapsed * 0.95 + site.z * 0.72)) * flex;
	}
}

void fragment() {
	vec4 painted = texture(colour_map, UV);
	float grain = palette_value(painted.rgb);
	ALPHA = foliage ? painted.a : 1.0;
	ALPHA_SCISSOR_THRESHOLD = 0.23;
	ROUGHNESS = 0.93;
	if (foliage) {
		float lightness = clamp(0.12 + sqrt(grain) * 0.70 + height_fraction * 0.18, 0.0, 1.0);
		vec3 pigment = mix(low_pigment.rgb, high_pigment.rgb, lightness);
		pigment = mix(pigment, rim_pigment.rgb, smoothstep(0.65, 0.98, lightness) * 0.30);
		ALBEDO = palette_pigment(pigment, site.xz);
		EMISSION = ALBEDO * (0.045 + 0.065 * height_fraction);
		BACKLIGHT = ALBEDO * 0.16;
	} else {
		float mineral = smoothstep(0.06, 0.77, sqrt(grain));
		vec3 pigment = mix(low_pigment.rgb * 0.64, high_pigment.rgb, mineral);
		float exposure = smoothstep(2.5, 11.5, site.y);
		pigment = mix(pigment, rim_pigment.rgb, skyline ? (exposure * 0.28 + mineral * 0.12) : 0.0);
		ALBEDO = palette_pigment(pigment, site.xz);
		NORMAL_MAP = texture(normal_map, UV).rgb;
		NORMAL_MAP_DEPTH = skyline ? 0.47 : 0.72;
	}
}
