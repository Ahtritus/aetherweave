shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never;
#include "res://rendering/world_palette.gdshaderinc"
uniform vec4 dye : source_color = vec4(1.0,0.3,0.03,1.0);
uniform float elapsed = 0.0;
uniform float wet = 0.0;
uniform float opacity = 0.91;
uniform float strands = 16.0;
void fragment() {
	float angle = UV.x*6.2831853;
	float y = UV.y;
	float t = elapsed;
	// Nested counter-rotating currents carry each filament around the mantle.
	float eddy = sin(angle * 3.0 - t * 1.3 + y * 4.0) * 0.17;
	float transported = angle + eddy + sin(angle * 7.0 + t * 1.9 - y * 8.0) * 0.035;
	float travelling = transported * strands - t * 5.4;
	float fork = sin(transported * 5.0 - t * 2.0) * (1.3 + .6 * y);
	float lean = y * (2.8 + sin(angle * 4.0 - t)) + y * y * 1.4;
	float flame = .5 + .5 * cos(travelling + fork - lean);
	float envelope = .62 + .19 * sin(angle * 4.0 - t * 2.9) + .14 * cos(angle * 7.0 + t * 1.7);
	float height = .12 + pow(flame, 2.0) * envelope * mix(.67, 1.0, COLOR.r);
	float wave = .43 + .14 * sin(angle * 5.0 - t * 2.5) + .10 * cos(travelling - y * 2.0);
	float crest = mix(height,wave,wet);
	float aa = clamp(fwidth(y-crest),0.007,0.035);
	float body = 1.0-smoothstep(crest-aa,crest+aa,y);
	// Nested cores rise from the root. Keep isolated high tips in pure pigment.
	float core_height = .064 + .47 * envelope * pow(.5 + .5 * cos(travelling + fork - lean * .78 - .31), 2.5);
	float core = 1.0-smoothstep(core_height-0.018,core_height+0.018,y);
	float water_line = smoothstep(wave-0.056,wave-0.022,y);
	vec3 ember = mix(dye.rgb*vec3(.83,.44,.22),dye.rgb,smoothstep(.15,.62,flame));
	vec3 water = mix(dye.rgb*0.65,dye.rgb,clamp(y*1.7,0.0,1.0));
	vec3 core_colour = mix(dye.rgb, vec3(1.0, .87, .58), .69);
	ALBEDO = aether_tint(mix(mix(ember,core_colour,core),mix(water,vec3(0.87,0.98,1.0),water_line),wet), aether_chroma.w);
	ALPHA = body * opacity * mix(.91, .75, wet) * mix(.50, 1.0, COLOR.r) * smoothstep(.0, .034, y);
}
