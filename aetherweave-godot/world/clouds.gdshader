shader_type sky;
#include "res://rendering/world_palette.gdshaderinc"
uniform vec3 palette_swatch : source_color = vec3(0.5);
uniform vec3 cloud_colour : source_color = vec3(0.5);
uniform vec3 haze_colour : source_color = vec3(0.5);
uniform bool aether_sky = false;
float noise_hash(vec2 p){
	vec3 v=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
	v+=dot(v,v.yzx+19.19);
	return fract((v.x+v.y)*v.z);
}
float value_noise(vec2 p){
	vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
	return mix(mix(noise_hash(i),noise_hash(i+vec2(1,0)),f.x),mix(noise_hash(i+vec2(0,1)),noise_hash(i+1.0),f.x),f.y);
}
float clouds(vec2 p){
	float a=.51;
	float v=0.0;
	for(int i=0;i<5;i++){
		v+=a*value_noise(p);
		p=mat2(vec2(1.83,.78),vec2(-.78,1.83))*p+vec2(8.3,13.1);
		a*=.5;
	}
	return v;
}
void sky(){
	vec2 p=EYEDIR.xz/(.27+max(.0,EYEDIR.y))*vec2(3.2,4.8);
	float h=clouds(p+vec2(1.7,3.5)),h2=clouds(p+vec2(1.73,3.54));
	float mass=smoothstep(.44,.70,h);
	float lining=smoothstep(.006,.045,h-h2);
	float height=smoothstep(-.08,.48,EYEDIR.y);
	float blue_value=mix(.81,.65,height);
	float cloud_value=.79+.11*smoothstep(.43,.75,h)+.025*lining;
	if (aether_sky) {
		float wash = value_noise(p * vec2(.62, .42) + vec2(17.0, 8.0));
		cloud_value += (wash - .55) * .13 + .041 * lining;
	}
	vec3 clear_sky=palette_paint(blue_value,mix(haze_colour,palette_swatch,height),1.15);
	vec3 cloud=palette_paint(cloud_value,cloud_colour,.73);
	if (bright_finish) {
		clear_sky = palette_layer(mix(haze_colour, palette_swatch, height), vec2(0.0), 1.0);
		cloud = palette_layer(cloud_colour * (0.86 + 0.13 * mass), vec2(0.0), 1.0);
	}
	COLOR=mix(clear_sky,cloud,mass*smoothstep(-.08,.20,EYEDIR.y));
	if (aether_sky) {
		float angle = acos(clamp(dot(EYEDIR, normalize(vec3(-.39, .44, -.80))), -1.0, 1.0));
		float core = 1.0 - smoothstep(.019, .027, angle);
		float aureole = exp(-angle * 16.0) * .40;
		float rim = (1.0 - smoothstep(.005, .014, abs(angle - .071))) * .098;
		COLOR += ((core + aureole) * vec3(.94, .79, .64) + rim * vec3(.46, .75, .78)) * (1.0 - mass * .87);
	}
}
