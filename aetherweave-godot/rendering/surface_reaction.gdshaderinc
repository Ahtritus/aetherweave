global uniform sampler2D field_surface : filter_linear, repeat_disable;

vec3 field_exposure(vec2 site) {
	vec2 uv = site / 80.0 + .5;
	vec2 bounds = step(vec2(0.0), uv) * step(uv, vec2(1.0));
	return texture(field_surface, uv).rgb * bounds.x * bounds.y;
}

vec3 exposed_pigment(vec3 pigment, vec3 exposure) {
	vec3 damp = pigment * vec3(.61, .68, .73);
	vec3 charred = mix(pigment * .38, vec3(.08, .075, .07), exposure.b);
	return mix(mix(pigment, damp, exposure.r * .70), charred, exposure.b);
}

vec3 ember_glow(vec3 exposure, vec2 site, float time) {
	float flicker = pow(.5 + .5 * sin(site.x * 76.0 + time * 10.0) * cos(site.y * 57.0 - time * 19.0), 8.0);
	return aether_tint(vec3(1.0, .27, .047), aether_chroma.w) * flicker * smoothstep(.25, .91, exposure.g);
}
