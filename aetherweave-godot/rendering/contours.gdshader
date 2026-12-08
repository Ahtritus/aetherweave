shader_type canvas_item;
render_mode unshaded;
#include "res://rendering/world_palette.gdshaderinc"
uniform sampler2D page : hint_screen_texture, repeat_disable, filter_linear;
uniform vec3 outline_colour : source_color;
uniform vec4 aether_fold = vec4(0.0);
uniform vec3 dodge_rush = vec3(0.0);
float luma(vec3 v){return dot(v,vec3(.299,.587,.114));}
void fragment(){
	vec2 p=SCREEN_PIXEL_SIZE;
	vec2 uv=SCREEN_UV;
	vec2 pixel=SCREEN_UV-vec2(.5);
	float aim_clearance=smoothstep(.025,.095,length(pixel*vec2(p.y/p.x,1.0)));
	if(aether_fold.w>0.0){
		vec2 aspect=vec2(p.y/p.x,1.0);
		vec2 site=(uv-aether_fold.xy)*aspect;
		float reach=length(site)/max(0.001,aether_fold.z);
		float influence=1.0-smoothstep(.43,1.0,reach);
		if(influence>0.0){
			vec2 radial=site/max(.001,length(site));
			vec2 tangent=vec2(-radial.y,radial.x);
			float angle=atan(site.y,site.x+.0001);
			float planes=sin(angle*4.0+reach*8.0);
			float crease=sin(reach*19.0-angle*3.0);
			uv+=((radial*crease*.66+tangent*planes)*aether_fold.w*influence*aim_clearance)/aspect;
		}
	}
	float rush_edge=smoothstep(.12,.64,length(pixel*vec2(.86,1.0)))*aim_clearance;
	if(dodge_rush.z>0.0){
		float stream=sin(length(pixel-dodge_rush.xy*.085)*54.0-dodge_rush.z*7.0);
		vec2 wake=pixel*(.058+.014*stream)+dodge_rush.xy*.016;
		uv+=wake*(rush_edge*dodge_rush.z);
	}
	vec3 src=textureLod(page,uv,0.0).rgb;
	if(dodge_rush.z>0.0){
		vec2 fringe=(pixel*.012+dodge_rush.xy*.003)*(rush_edge*dodge_rush.z);
		src.r=textureLod(page,uv+fringe,0.0).r;
		src.b=textureLod(page,uv-fringe,0.0).b;
		src+=vec3(.07,.13,.15)*(rush_edge*rush_edge*dodge_rush.z);
	}
	float mid=luma(src);
	float hi=max(max(luma(textureLod(page,uv+p*vec2(1.3,.4),0.0).rgb),luma(textureLod(page,uv-p*vec2(.6,1.6),0.0).rgb)),luma(textureLod(page,uv+p*vec2(-1.6,.7),0.0).rgb));
	float ink=smoothstep(.045,.28,hi-mid)*.55;
	// Wider nib on strong silhouette breaks; leave the finest interior strokes alone.
	float broad=luma(textureLod(page,uv+p*vec2(2.5,1.4),0.0).rgb);
	ink+=.22*smoothstep(.16,.47,broad-mid);
	float chroma=max(max(src.r,src.g),src.b)-min(min(src.r,src.g),src.b);
	// Natural material colours still receive contour ink. Reserve the high-chroma bypass for magic.
	ink*=1.0-smoothstep(.25,.49,chroma);
	vec3 paper=.92*pow(src,vec3(1.16))+.012;
	vec3 plate=mix(paper,src,smoothstep(.25,.49,chroma));
	if (bright_finish) {
		plate = src;
		ink *= 0.27 * smoothstep(.035, .16, hi - mid);
	}
	vec3 nib_colour=mix(vec3(luma(outline_colour)),outline_colour,world_palette.x);
	vec3 illustrated = mix(plate, nib_colour, clamp(ink, 0.0, .80));
	if (world_palette.x == 0.0 && world_palette.y == 0.0 && all(equal(aether_chroma.yzw, vec3(0.0)))) {
		illustrated = vec3(luma(illustrated));
	}
	COLOR=vec4(illustrated,1.0);
}
