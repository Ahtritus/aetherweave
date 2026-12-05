shader_type spatial;
render_mode diffuse_burley, specular_disabled;
#include "res://rendering/world_palette.gdshaderinc"

varying vec3 local_point;
varying vec2 world_site;
uniform bool fur = false;
instance uniform vec2 body_exposure = vec2(0.0);

float hatch_line(float coordinate, float width) {
	float pixel = max(0.001, fwidth(coordinate));
	float line = 1.0 - smoothstep(width, width + pixel, abs(fract(coordinate) - 0.5));
	return line * (1.0 - smoothstep(0.18, 0.52, pixel));
}

void vertex() {
	local_point = VERTEX;
	world_site = (MODEL_MATRIX * vec4(VERTEX,1.0)).xz;
}

void fragment() {
	vec3 point = local_point;
	float tooth = sin(point.y * 46.0 + point.x * 32.0) * sin(point.z * 54.0 - point.y * 27.0);
	float hatch = hatch_line(dot(point, vec3(27.0, 21.0, 18.0)) + tooth * 0.16, 0.07);
	float crosshatch = hatch_line(dot(point, vec3(-23.0, 15.0, 25.0)), 0.062);
	float contour = pow(1.0 - abs(dot(normalize(NORMAL), normalize(VIEW))), 4.0);
	float wash = sin(dot(point, vec3(8.0, 13.0, 6.0)) + sin(point.z * 32.0) * 0.22);
	float surface = mix(0.018, 0.12, COLOR.a);
	float ink = surface * (0.87 * hatch + 0.44 * crosshatch + 0.30 * wash) + contour * 0.16;
	if (fur) {
		float strand = dot(point, vec3(117.0, 44.0, 11.0)) + tooth * 1.15;
		float guard_hair = hatch_line(strand, .091) * (.60 + .40 * sin(point.z * 67.0 + point.y * 48.0));
		ink += (guard_hair * .21 + .065 * wash) * smoothstep(.42, .93, COLOR.a);
	}
	ALBEDO = palette_layer(COLOR.rgb, world_site, aether_chroma.x) * (1.0 - ink * (bright_finish ? 0.34 : 1.0));
	ALBEDO *= 1.0 - .24 * body_exposure.x - .19 * body_exposure.y;
	// Keep the eyes, nose bridge and cheek planes legible in the oak's deep shade.
	float plane=dot(normalize(NORMAL),normalize(vec3(-.37,.66,.66)));
	float face_fill=.105+.125*smoothstep(-.15,.55,plane);
	float ember = pow(.5 + .5 * sin(point.x * 76.0 + TIME * 8.0) * cos(point.y * 81.0 - TIME * 14.0), 13.0);
	EMISSION=ALBEDO*face_fill + aether_tint(vec3(.95, .23, .065), aether_chroma.w) * body_exposure.y * ember;
	ROUGHNESS = .96 - .51 * body_exposure.x;
}

void light() {
	if (bright_finish) {
		float contour = smoothstep(-0.16, 0.38, dot(normalize(NORMAL), LIGHT));
		DIFFUSE_LIGHT += LIGHT_COLOR * ATTENUATION * (0.11 + 0.52 * contour);
	} else {
		DIFFUSE_LIGHT += LIGHT_COLOR * ATTENUATION * max(0.0, dot(normalize(NORMAL), LIGHT)) / PI;
	}
}
