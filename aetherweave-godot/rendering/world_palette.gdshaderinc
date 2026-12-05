global uniform vec2 world_palette;
global uniform vec4 world_drain;
global uniform vec4 material_chroma;
global uniform vec4 aether_chroma;
global uniform bool bright_finish;

float palette_value(vec3 ink) {
	return dot(ink, vec3(0.2126, 0.7152, 0.0722));
}

float palette_area(vec2 position) {
	if (world_drain.z > 0.0 && world_drain.w > 0.0) {
		float outside = smoothstep(0.22, 1.0, distance(position, world_drain.xy) / world_drain.z);
		return 1.0 - world_drain.w * (1.0 - outside);
	}
	return 1.0;
}

vec3 palette_paint_scoped(float tone, vec3 swatch, float depth, float saturation) {
	vec3 natural = swatch - palette_value(swatch);
	vec3 altered = natural.zxy - palette_value(natural.zxy);
	vec3 chroma = natural * saturation + altered * (0.75 * world_palette.y);
	float tonal_room = 4.0 * tone * (1.0 - tone);
	return clamp(vec3(tone) + chroma * (tonal_room * depth), 0.0, 1.0);
}

vec3 palette_paint(float tone, vec3 swatch, float depth) {
	return palette_paint_scoped(tone, swatch, depth, world_palette.x * material_chroma.x);
}

vec3 aether_tint(vec3 pigment, float chroma) {
	return mix(vec3(palette_value(pigment)), pigment, chroma);
}

vec3 palette_layer(vec3 pigment, vec2 position, float strength) {
	vec3 shifted = pigment.zxy - palette_value(pigment.zxy);
	return clamp(aether_tint(pigment, world_palette.x * palette_area(position) * strength) + shifted * (0.75 * world_palette.y), 0.0, 1.0);
}

vec3 palette_pigment(vec3 pigment, vec2 position) {
	return palette_layer(pigment, position, material_chroma.x);
}
