shader_type spatial;
render_mode unshaded,cull_disabled;
#include "res://rendering/marks.gdshaderinc"
#include "res://rendering/world_palette.gdshaderinc"
uniform vec3 palette_swatch : source_color = vec3(0.5);
uniform float distant_tone = 0.0;
uniform float depth=0.0;
varying vec3 tree;
void vertex(){tree=VERTEX;}
vec3 vegetation_wash(float tone, vec3 colour, float strength) {
	return palette_paint_scoped(tone, colour, strength, world_palette.x * material_chroma.w);
}
void fragment(){
	if (distant_tone > 0.0) {
		ALBEDO = vegetation_wash(distant_tone * COLOR.r, palette_swatch, .65 - depth * .18);
	} else {
		vec2 p=vec2(tree.x+.63*tree.z,tree.y);
		float bough=ink_noise(p*vec2(1.3,1.9))*.55+ink_noise(p*vec2(3.8,3.1))*.3+ink_noise(p*8.3)*.15;
		float lift=smoothstep(.3,4.9,tree.y);
		float ink=nib(p.x*9.0+p.y*4.1+bough*1.7,.052);
		float tone=.30+depth*.085+.15*lift+.10*smoothstep(.39,.64,bough)-.038*ink;
		ALBEDO=vegetation_wash(tone,palette_swatch,.65-depth*.18);
	}
}
