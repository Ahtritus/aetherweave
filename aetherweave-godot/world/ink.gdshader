shader_type spatial;
render_mode specular_disabled,cull_disabled;
#include "res://rendering/marks.gdshaderinc"
#include "res://rendering/world_palette.gdshaderinc"
#include "res://rendering/surface_reaction.gdshaderinc"
uniform vec3 palette_swatch : source_color = vec3(0.5);
uniform vec3 palette_shadow : source_color = vec3(0.5);
uniform vec3 palette_highlight : source_color = vec3(0.5);
uniform vec3 ember_colour : source_color;
uniform float tone=.6;
uniform float brush_strength=.25;
uniform float bark=0.0;
uniform float wind_strength=0.0;
uniform float elapsed=0.0;
uniform float moisture=0.0;
uniform bool burning=false;
uniform bool soil=false;
uniform bool vegetation=false;
uniform bool washed_plaster=false;
uniform int pigment_channel = 0;
varying vec3 surface;
varying vec3 place;
varying vec3 facing;

void vertex(){
	surface=VERTEX;
	place=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;
	facing=normalize(MODEL_NORMAL_MATRIX*NORMAL);
	if(wind_strength>0.0){
		float branch=sin(dot(place.xz,vec2(.72,.39))-elapsed*1.67)+.32*sin(place.y*1.6+place.x*2.2-elapsed*2.4);
		float flutter=.17*sin(place.z*17.1+place.x*21.0+elapsed*4.3);
		vec3 shift=vec3(branch+flutter,flutter*.47,branch*.39)*wind_strength*UV.y*UV.y;
		VERTEX+=(inverse(MODEL_MATRIX)*vec4(shift,0.0)).xyz;
	}
}
void fragment(){
	vec3 n=normalize(facing);
	vec3 weights=abs(n);
	vec2 uv=weights.y>.69?surface.xz:vec2(weights.x>weights.z?surface.z:surface.x,surface.y);
	vec2 world_uv=place.xz;
	float wash=ink_noise(uv*1.6)+.40*ink_noise(uv*4.7);
	float grain=ink_noise(uv*68.0);
	float sun=dot(n,normalize(vec3(-.45,.82,.40)));
	float shade=clamp(.52-sun*.47+(wash-.7)*.37,0.0,1.0);
	float slope=uv.x*14.0+uv.y*8.3+.38*wash+.11*sin(uv.y*14.0);
	float strokes=nib(slope,.043+.044*shade)*smoothstep(.12,.69,shade);
	strokes+=nib(uv.y*15.0-uv.x*7.0+.26*wash,.035)*smoothstep(.42,.9,shade);
	float stipple=step(.83,grain)*smoothstep(.18,.68,shade)*(1.0-smoothstep(.12,.48,length(fwidth(uv))*23.0));
	float timber=ink_noise(vec2(uv.x*26.0+sin(uv.y*2.4)*1.8,uv.y*2.6));
	float grainline=nib(uv.x*17.3+timber*1.25+sin(uv.y*1.4)*.45,.085);
	float pigment=clamp(tone*COLOR.r,.016,.97);
	pigment=pow(pigment,bright_finish ? 1.10 : 1.50)*(.80+.22*wash);
	float marks_strength = bright_finish ? 0.29 : 1.0;
	if (washed_plaster) {
		float broad_wash = ink_noise(uv * vec2(2.4, 1.45) + vec2(7.8, 13.1));
		float dry_brush = ink_noise(uv * vec2(8.4, 29.0) + broad_wash * 2.6);
		float rain = ink_noise(uv * vec2(14.3, .92) + vec2(2.1, 4.6));
		float damp_edge = (1.0 - smoothstep(-.10, .60, surface.y + 1.31)) * rain;
		float broken = smoothstep(.49, .74, broad_wash * .78 + dry_brush * .22);
		strokes *= broken * .65;
		pigment *= .87 + .11 * broad_wash + .07 * dry_brush - .19 * damp_edge;
	}
	pigment*=1.0-marks_strength*brush_strength*(.73*strokes+.28*stipple+.85*bark*grainline);
	float penumbra=smoothstep(.48,.88,shade);
	float sunwash=(1.0-penumbra)*smoothstep(.08,.82,sun)*smoothstep(.64,1.0,wash);
	float chroma_depth=1.0;
	if(vegetation){
		float lit=smoothstep(-.08,.76,sun)*smoothstep(.54,.99,wash);
		pigment*=1.0+.24*lit;
		sunwash=max(sunwash,lit*.56);
		chroma_depth=1.48;
	}
	if(soil){
		float loam=ink_noise(world_uv*.59)*.50+ink_noise(world_uv*3.1)*.32+ink_noise(world_uv*12.3)*.18;
		float grit=ink_noise(world_uv*31.6);
		float seams=nib(loam*8.7+.11*wash,.054)*smoothstep(.43,.74,loam);
		pigment*=mix(.43,1.09,smoothstep(.22,.83,loam))*(1.0-.22*seams-.18*smoothstep(.73,.94,grit));
		penumbra=smoothstep(.68,.92,loam)*.36;
		sunwash=1.0-smoothstep(.25,.72,loam);
		chroma_depth=1.34;
	}
	vec3 dye=mix(mix(palette_swatch,palette_highlight,sunwash),palette_shadow,penumbra);
	ALBEDO=palette_paint_scoped(clamp(pigment*(1.0-moisture*.43),.012,.83), dye, chroma_depth, world_palette.x * palette_area(world_uv) * material_chroma[pigment_channel]);
	vec3 exposure = field_exposure(world_uv);
	if (pigment_channel == 3) {
		ALBEDO = exposed_pigment(ALBEDO, exposure);
		ALBEDO = aether_tint(ALBEDO, min(1.0, world_palette.x * 8.0));
		EMISSION = ember_glow(exposure, world_uv + place.y, elapsed) * .48;
	}
	ROUGHNESS=1.0-max(moisture, exposure.r)*.42;
	if(burning)EMISSION=aether_tint(ember_colour, aether_chroma.w)*smoothstep(.55,.88,grain)*(.72+.28*sin(elapsed*3.1+surface.x*13.0));
}
void light(){
	float facing_light=dot(NORMAL,LIGHT);
	float band=.21+.44*smoothstep(-.03,.21,facing_light)+.31*smoothstep(.43,.70,facing_light);
	if (bright_finish) {
		band = .16 + .67 * smoothstep(-.10, .37, facing_light) + .16 * smoothstep(.52,.89,facing_light);
	}
	DIFFUSE_LIGHT+=LIGHT_COLOR*band*ATTENUATION*.58;
}
