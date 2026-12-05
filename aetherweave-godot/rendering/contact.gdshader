shader_type spatial;
render_mode unshaded,cull_disabled,depth_draw_never;
#include "res://rendering/world_palette.gdshaderinc"
varying vec2 site;
void vertex(){ site=(MODEL_MATRIX*vec4(VERTEX,1.0)).xz; }
void fragment(){
	vec2 q=(UV-.5)*2.0;
	float r=length(q);
	float boundary=.93+.032*sin(q.x*21.0)*sin(q.y*8.0);
	float opacity=(1.0-smoothstep(.13,boundary,r));
	ALBEDO=palette_pigment(vec3(.067,.112,.119),site);
	ALPHA=opacity*opacity*.65;
}

