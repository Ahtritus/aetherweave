shader_type canvas_item;
render_mode unshaded;

uniform float page_progress = 0.0;
uniform vec4 pigment : source_color = vec4(0.94, 0.77, 0.51, 0.35);

float motes(vec2 uv, vec2 grid, vec2 drift) {
	vec2 cell = uv * grid + drift * page_progress;
	vec2 seed = floor(cell);
	vec2 offset = 0.18 + 0.64 * fract(sin(vec2(dot(seed, vec2(17.3, 43.1)),
		dot(seed, vec2(31.7, 11.5)))) * 43758.54);
	return 1.0 - smoothstep(0.008, 0.027, length(fract(cell) - offset));
}

void fragment() {
	float near_layer = motes(UV, vec2(15.0, 12.0), vec2(-0.39, 0.64));
	float far_layer = motes(UV, vec2(27.0, 19.0), vec2(-0.15, 0.24));
	vec2 border = smoothstep(vec2(0.0), vec2(0.12), UV) *
		smoothstep(vec2(0.0), vec2(0.12), vec2(1.0) - UV);
	COLOR = vec4(pigment.rgb, pigment.a * border.x * border.y * max(near_layer, far_layer * 0.5));
}
