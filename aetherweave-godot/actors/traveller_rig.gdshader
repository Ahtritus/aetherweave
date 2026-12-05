shader_type spatial;
render_mode cull_disabled, diffuse_burley, specular_disabled;
#include "res://rendering/world_palette.gdshaderinc"

uniform vec3 palette_swatch : source_color = vec3(0.5);
uniform float clock = 0.0;
uniform vec3 hem_offset = vec3(0.0);
uniform float flutter = 0.0;
varying vec2 world_site;

void vertex() {
	float hem = UV.y * UV.y;
	float flank = pow(abs(UV.x * 2.0 - 1.0), 1.5);
	float wave = sin(clock * 4.5 - UV.y * 6.7 + UV.x * 4.1);
	float crease = sin(clock * 6.7 + UV.x * 14.6 - UV.y * 9.6);
	vec3 billow = vec3(wave * .065, (crease * .025 + wave * .064) * flank,
		wave * .055 + crease * .039 * flank);
	VERTEX += hem * (hem_offset * (1.0 + .27 * flank) + vec3(0.0, 0.0, .04) + flutter * billow);
	world_site = (MODEL_MATRIX * vec4(VERTEX,1.0)).xz;
}

float stroke(float value, float width) {
	float pixel = max(0.001, fwidth(value));
	return 1.0 - smoothstep(width - pixel, width + pixel, abs(value));
}

void fragment() {
	float warp = UV.x * 44.0 + UV.y * 37.0 + sin(UV.y * 14.0) * 0.16;
	float weft = UV.x * 23.0 - UV.y * 29.0;
	float weave = stroke(fract(warp) - 0.5, 0.058) * (1.0 - smoothstep(0.21, 0.45, fwidth(warp)));
	weave += 0.52 * stroke(fract(weft) - 0.5, 0.046) * (1.0 - smoothstep(0.21, 0.45, fwidth(weft)));
	float fold = sin(UV.x * 22.0 + UV.y * 1.6) + sin(UV.x * 10.0 - UV.y * 3.8) * 0.41;
	float ink = pow(max(0.0, fold) * 0.75, 2.0) * UV.y * 0.12;
	ink += pow(1.0 - abs(dot(normalize(VIEW), normalize(NORMAL))), 4.0) * 0.17;
	float edge = min(min(UV.x, 1.0 - UV.x), 1.0 - UV.y);
	float seam = stroke(edge - 0.035, 0.007);
	float hem = 1.0 - smoothstep(0.021, 0.029, edge);
	float stitches = stroke(edge - 0.046, 0.003) * step(0.29, fract((UV.x + UV.y * 0.43) * 77.0));
	float center_seam = stroke(UV.x - 0.49 - sin(UV.y * 2.8) * 0.018, 0.0035);
	float paper = 1.0 - ink - weave * 0.085 - hem * 0.20 - center_seam * 0.075;
	ALBEDO = palette_paint_scoped(0.256, palette_swatch, 1.0, world_palette.x * palette_area(world_site) * aether_chroma.x) * (paper + seam * 0.17 + stitches * 0.22);
	ROUGHNESS = 1.0;
}
