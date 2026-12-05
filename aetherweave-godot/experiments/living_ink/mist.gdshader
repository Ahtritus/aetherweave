shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled, fog_disabled;

#include "res://rendering/world_palette.gdshaderinc"

uniform vec4 mist_pigment : source_color = vec4(0.66, 0.73, 0.73, 1.0);
uniform vec4 pulse_pigment : source_color = vec4(1.0, 0.30, 0.04, 1.0);
uniform vec3 pulse_origin;
uniform float pulse;
uniform float depth;
uniform float drift_time;
varying vec3 world_position;

void vertex() {
	world_position = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	vec2 margins = min(UV, vec2(1.0) - UV);
	float bounds = smoothstep(0.0, 0.22, margins.x) * smoothstep(0.0, 0.23, margins.y);
	vec2 flow = world_position.xz * vec2(0.36, 0.57) + vec2(drift_time * 0.17, drift_time * 0.05);
	float wash = sin(flow.x + cos(flow.y * 0.52) * 1.6) * 0.30 + 0.67;
	wash += sin(flow.y * 0.81 + flow.x * 0.52) * 0.12;
	float distance_fade = smoothstep(1.4, 8.5, distance(CAMERA_POSITION_WORLD, world_position));
	float response = exp(-length((world_position - pulse_origin) * vec3(0.52, 1.8, 0.52))) * pulse;
	vec3 base = palette_layer(mist_pigment.rgb, world_position.xz, material_chroma.x);
	vec3 lit = aether_tint(pulse_pigment.rgb, aether_chroma.w);
	ALBEDO = mix(base, lit, response * 0.69);
	ALPHA = bounds * distance_fade * (wash * depth * 0.36 + response * 0.24);
}
