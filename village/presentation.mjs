import * as T from '../node_modules/three/build/three.module.js';

const vertex = `
 varying vec2 screenUv;
 void main() {
  screenUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
 }
`;

const fragment = `
 uniform sampler2D world;
 uniform vec2 cameraRemainder;
 uniform vec2 rushDirection;
 uniform float rush;
 varying vec2 screenUv;

 void main() {
  vec2 pixel = screenUv - 0.5;
  float edge = smoothstep(0.12, 0.64, length(pixel * vec2(0.86, 1.0)));
  vec2 sampleUv = screenUv + cameraRemainder;
  if (rush > 0.0) {
   float stream = sin(length(pixel - rushDirection * 0.085) * 54.0 - rush * 7.0);
   vec2 wake = pixel * (0.058 + 0.014 * stream) + rushDirection * 0.016;
   sampleUv += wake * (edge * rush);
  }

  vec3 color = texture2D(world, sampleUv).rgb;
  if (rush > 0.0) {
   vec2 fringe = (pixel * 0.012 + rushDirection * 0.003) * (edge * rush);
   color.r = texture2D(world, sampleUv + fringe).r;
   color.b = texture2D(world, sampleUv - fringe).b;
   color += vec3(0.07, 0.13, 0.15) * (edge * edge * rush);
  }
  float luminance = dot(color, vec3(.2126, .7152, .0722));
  // Tint reflected light gently while preserving the hue of each material.
  float shade = 1.0 - smoothstep(.025, .26, luminance);
  color *= mix(vec3(1.03, 1.01, .98), vec3(.83, .93, 1.08), shade);
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`;

export function createPresentation(renderer) {
 const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
 const target = new T.WebGLRenderTarget(1, 1, {
  type: renderer.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType,
  minFilter: T.NearestFilter,
  magFilter: T.NearestFilter
 });
 const uniforms = {
  world: { value: target.texture },
  cameraRemainder: { value: new T.Vector2() },
  rushDirection: { value: new T.Vector2() },
  rush: { value: 0 }
 };
 const material = new T.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment, depthTest: false, depthWrite: false });
 const screen = new T.Mesh(new T.PlaneGeometry(2, 2), material);
 screen.frustumCulled = false;
 const output = new T.Scene();
 const screenCamera = new T.Camera();
 const right = new T.Vector3(), up = new T.Vector3(), correction = new T.Vector3();
 output.add(screen);
 renderer.domElement.classList.add('pixel-view');

 return {
  get reducedMotion() { return reducedMotion.matches; },
  dispose() {target.dispose();screen.geometry.dispose();material.dispose();},
  resize(width, height) {
   const scale = Math.min(devicePixelRatio || 1, 1920 / width, 1440 / height);
   const columns = Math.max(1, Math.round(width * scale));
   const rows = Math.max(1, Math.round(height * scale));
   target.setSize(columns, rows);
   renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5, 1200 / height));
   renderer.setSize(width, height, false);
  },
  render(scene, camera, rush, direction, heading) {
   uniforms.rush.value = reducedMotion.matches ? 0 : rush;
   uniforms.rushDirection.value.set(
    -Math.cos(heading) * direction.x + Math.sin(heading) * direction.z,
    0.45 * (Math.sin(heading) * direction.x + Math.cos(heading) * direction.z)
   );
   // Move the scene on whole virtual pixels, then restore the fractional motion in the composite.
   right.setFromMatrixColumn(camera.matrixWorld, 0);
   up.setFromMatrixColumn(camera.matrixWorld, 1);
   const width = camera.right - camera.left, height = camera.top - camera.bottom;
   const dx = width / target.width, dy = height / target.height;
   const x = camera.position.dot(right) / dx, y = camera.position.dot(up) / dy;
   const rx = x - Math.round(x), ry = y - Math.round(y);
   uniforms.cameraRemainder.value.set(rx / target.width, ry / target.height);
   correction.copy(right).multiplyScalar(rx * dx).addScaledVector(up, ry * dy);
   camera.position.sub(correction);
   renderer.setRenderTarget(target);
   renderer.render(scene, camera);
   renderer.setRenderTarget(null);
   camera.position.add(correction);
   camera.updateMatrixWorld();
   renderer.render(output, screenCamera);
  }
 };
}
