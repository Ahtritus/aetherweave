shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, blend_mix;
#include "res://rendering/world_palette.gdshaderinc"
uniform vec4 dye : source_color = vec4(0.1, 0.5, 0.9, 1.0);
uniform float elapsed = 0.0;
uniform float wet = 1.0;
uniform float opacity = 1.0;
uniform float profile = 0.0;

// Curl of a two-scale streamfunction. Each term has zero divergence in UV space.
vec2 current(vec2 p, float t) {
	vec2 a = p * vec2(12.566, 6.283) + vec2(-1.95, 1.33) * t;
	vec2 b = p * vec2(31.416, 18.85) + vec2(1.73, -2.21) * t;
	return vec2(sin(a.x) * cos(a.y) * .16, -cos(a.x) * sin(a.y) * .32)
		+ vec2(sin(b.x) * cos(b.y) * .05, -cos(b.x) * sin(b.y) * .08333);
}

// Two moving eddies transport the surface, with smaller ripples riding the current.
void vertex() {
	float t = elapsed;
	if (profile > 4.5) {
		float angle = UV.x * 6.283185;
		float swell = .034 * sin(angle * 7.0 - t * 4.1) + .012 * sin(angle * 13.0 - t * 6.6);
		VERTEX.xz *= 1.0 + swell * UV.y;
		VERTEX.y *= 1.0 + sin(angle * 5.0 - t * 4.6) * .19;
	} else {
		vec2 surface = current(UV, t);
		VERTEX.z += surface.y * .31 * smoothstep(.0, .13, UV.y);
		if (profile > .5 && profile < 1.5) {
			VERTEX.xy += surface * .32 * smoothstep(.24, 1.0, UV.y);
		}
		if (profile > 1.5 && profile < 2.5) {
			VERTEX.y += surface.y * .11 * sin(UV.x * 3.14159);
		}
	}
}
void fragment() {
	vec2 p = UV;
	float t = elapsed;
	vec2 drift = vec2(.025, mix(-.69, .39, wet));
	vec2 mid = p - (current(p, t) + drift) * .18;
	vec2 q = p - (current(mid, t - .18) + drift) * .36;
	float broad = sin(q.x * 18.849 + sin(q.y * 12.566 - t * 3.6) * 2.5 - t * 5.0);
	float fine = sin(q.x * 50.265 - q.y * 25.13 + t * 5.5);
	float ridge = .67 * broad + .33 * fine;
	float filament = smoothstep(.23, .86, ridge);
	float folded = .5 + .5 * sin(q.y * 62.8 + 1.6 * broad - t * 8.0);
	float leading = smoothstep(.0, .06, p.y);
	float trailing = 1.0 - smoothstep(.78, .99, p.y);
	float coverage = leading * trailing;
	vec3 deep = dye.rgb * mix(.46, .57, wet);
	vec3 highlight = mix(dye.rgb, vec3(.94, .98, 1.0), wet * .7);
	vec3 core = mix(vec3(1.0, .93, .66), vec3(.9, 1.0, 1.0), wet);
	if (profile > .5 && profile < 1.5) {
		float head = 1.0 - smoothstep(.18, .56, p.y);
		float tongue = smoothstep(-.48, .54, ridge + .20 * folded);
		coverage = mix(coverage * tongue, smoothstep(.0, .04, p.y), head);
		filament = max(filament, head * (.47 + .42 * folded));
		core = mix(dye.rgb, vec3(1.0, .91, .58), head * .83);
	} else if (profile > 4.5) {
		float angle = p.x * 6.283185;
		float current_line = .55 + .14 * sin(angle * 8.0 - t * 6.0);
		float foam = 1.0 - smoothstep(.04, .17, abs(p.y - current_line));
		float ripples = .5 + .5 * sin(angle * 17.0 - t * 13.0 + sin(p.y * 7.0 + angle * 9.0 - t * 5.0));
		filament = .48 * ripples + .52 * foam;
		coverage = coverage * (.53 + .36 * foam);
	} else if (profile > 3.5) {
		float radius = length(p - .5) * 2.0;
		coverage = (1.0 - smoothstep(.91, 1.0, radius)) * (.28 + .49 * filament);
	} else if (profile > 1.5) { // A sheet with broken foam along the edge.
		float sides = smoothstep(.0, .10, p.x) * (1.0 - smoothstep(.90, 1.0, p.x));
		coverage *= sides * (.45 + .55 * folded);
		filament = max(filament, (1.0 - smoothstep(.06, .25, p.y)) * (.42 + .58 * folded));
	}
	vec3 pigment = mix(deep, highlight, .19 + .71 * filament);
	ALBEDO = aether_tint(mix(pigment, core, smoothstep(.73, .99, filament) * .71), aether_chroma.w);
	ALPHA = coverage * opacity * mix(.86, .74, wet);
}
