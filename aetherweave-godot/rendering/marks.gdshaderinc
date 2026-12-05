float ink_hash(vec2 p){
	vec3 a=fract(vec3(p.xyx)*vec3(0.1031,0.1030,0.0973));
	a+=dot(a,a.yzx+33.33);
	return fract((a.x+a.y)*a.z);
}
float ink_noise(vec2 p){
	vec2 i=floor(p),f=fract(p);
	f=f*f*(3.0-2.0*f);
	return mix(mix(ink_hash(i),ink_hash(i+vec2(1,0)),f.x),mix(ink_hash(i+vec2(0,1)),ink_hash(i+1.0),f.x),f.y);
}
// Analytic antialiasing prevents fine nib marks from shimmering in the distance.
float nib(float phase,float width){
	float w=max(0.012,fwidth(phase));
	return (1.0-smoothstep(width,width+w,abs(fract(phase)-0.5)))*(1.0-smoothstep(0.32,0.95,w));
}

