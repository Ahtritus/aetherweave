shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
#include "res://rendering/world_palette.gdshaderinc"

uniform vec4 dye : source_color;
uniform float opacity : hint_range(0.0, 1.0) = 1.0;

void fragment() {
	vec3 core = mix(dye.rgb, vec3(1.0), .66 * smoothstep(.74, 1.0, COLOR.r));
	ALBEDO = aether_tint(core, aether_chroma.w) * mix(.42, 1.0, COLOR.r);
	ALPHA = opacity;
}
