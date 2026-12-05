shader_type spatial;
render_mode unshaded,cull_disabled;
#include "res://rendering/marks.gdshaderinc"
#include "res://rendering/world_palette.gdshaderinc"
uniform vec3 palette_swatch : source_color = vec3(0.5);
uniform vec3 haze_colour : source_color = vec3(0.5);
uniform float distance_wash=0.0;
varying vec3 site;
void vertex(){site=VERTEX;}
void fragment(){
	vec2 p = site.xy;
	float folds = ink_noise(vec2(p.x + p.y * .69, site.z) * vec2(.13, .16));
	float variation = ink_noise(vec2(p.x - p.y * .47, p.y) * vec2(.29, .19));
	float wash = smoothstep(.20, .82, .76 * folds + .24 * variation);
	float valley = 1.0 - smoothstep(2.0, 14.0, p.y);
	vec3 ridge = palette_swatch * (.80 + .29 * wash);
	vec3 pigment = mix(ridge, haze_colour, .11 + .13 * distance_wash + .15 * valley);
	ALBEDO = palette_pigment(pigment, site.xz);
}
