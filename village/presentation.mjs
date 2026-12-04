import {mangaEdition} from './book-ink.mjs';
import * as T from '../node_modules/three/build/three.module.js';
import {reducedMotion} from './motion-settings.mjs';

const vertex = `
 varying vec2 screenUv;
 void main() {
  screenUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
 }
`;

const fragment = `
 uniform sampler2D world;
 uniform sampler2D depthMap;
 uniform vec2 texel;
 uniform float depthSpan;
 uniform vec2 cameraPlanes;
 uniform bool perspective;
 uniform bool fineContact;
 float sceneDepth(vec2 uv){
  float depth=texture2D(depthMap,uv).r;
  if(!perspective)return depth*depthSpan;
  return cameraPlanes.x*cameraPlanes.y/(cameraPlanes.y-depth*depthSpan);
 }
 // Opposed samples cancel a continuous slope and pick up nearby concavities.
 float contactShade(vec2 uv,vec2 offset,float center){
  float a=center-sceneDepth(uv+offset);
  float b=center-sceneDepth(uv-offset);
  return smoothstep(.025,.32,a+b)*(1.-smoothstep(.45,1.2,max(abs(a),abs(b))));
 }
 uniform vec2 cameraRemainder;
 uniform vec2 rushDirection;
 uniform float rush;
 uniform vec4 forceRipple;
 uniform float viewAspect;
 varying vec2 screenUv;

 // Flat central texels with a short ramp retain painted edges when resampled.
 vec2 paintedUv(vec2 uv){
  vec2 pix=uv/texel-.5;
  vec2 fraction=smoothstep(vec2(.21),vec2(.79),fract(pix));
  return (floor(pix)+fraction+.5)*texel;
 }

 void main() {
  vec2 pixel = screenUv - 0.5;
  float edge = smoothstep(0.12, 0.64, length(pixel * vec2(0.86, 1.0)));
  vec2 sampleUv = screenUv + cameraRemainder;
  vec2 refraction = vec2(0.0);
  float crease = 0.0;
  if (forceRipple.w > 0.0) {
   vec2 delta = (screenUv - forceRipple.xy) * vec2(viewAspect, 1.0);
   float distance = length(delta);
   float band = (distance - forceRipple.z) / 0.04;
   crease = (1.0 - smoothstep(0.05, 0.62, abs(band))) * forceRipple.w;
   vec2 normal = delta / max(0.001, distance) / vec2(viewAspect, 1.0);
   refraction = normal * sin(band * 5.0) * exp(-band * band * 2.3) * forceRipple.w;
   sampleUv += refraction * 0.014;
  }
  if (rush > 0.0) {
   float stream = sin(length(pixel - rushDirection * 0.085) * 54.0 - rush * 7.0);
   vec2 wake = pixel * (0.058 + 0.014 * stream) + rushDirection * 0.016;
   sampleUv += wake * (edge * rush);
  }

  vec3 color = texture2D(world, paintedUv(sampleUv)).rgb;
  if (crease > 0.0) {
   color.r = texture2D(world, sampleUv + refraction * 0.004).r;
   color.b = texture2D(world, sampleUv - refraction * 0.004).b;
   color += vec3(0.026, 0.06, 0.055) * crease;
  }
  if (rush > 0.0) {
   vec2 fringe = (pixel * 0.012 + rushDirection * 0.003) * (edge * rush);
   color.r = texture2D(world, sampleUv + fringe).r;
   color.b = texture2D(world, sampleUv - fringe).b;
   color += vec3(0.07, 0.13, 0.15) * (edge * edge * rush);
  }
  float depth=sceneDepth(sampleUv);
  float contact=contactShade(sampleUv,texel*vec2(3.,2.),depth);
  if(fineContact)contact+=contactShade(sampleUv,texel*vec2(-2.,3.),depth);
  color*=1.-contact*vec3(${mangaEdition?'.12,.12,.12':'.12,.101,.08'});
  float luminance = dot(color, vec3(.2126, .7152, .0722));
  // Tint reflected light gently while preserving the hue of each material.
  float shade = 1.0 - smoothstep(.024, .30, luminance);
  ${mangaEdition?'':'color *= mix(vec3(1.033, 1.018, .98), vec3(.88, .96, 1.08), shade);'}
  color *= 1.-edge*.045;
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`;

const detailTiers=[.58,.76,.9,1];

export function shadowCadence(){
 let currentScene,lastFrame,frames;
 return (scene,now,detail)=>{
  const interval=mangaEdition?(detail<.76?160:80):(detail<.76?66:detail<.9?46:16);
  const stride=mangaEdition?3:(detail<.76?3:detail<.9?2:1);
  if(scene===currentScene&&Number.isFinite(now)&&lastFrame!==-Infinity){
   frames++;
   if(frames<stride||now-lastFrame<interval)return false;
  }
  currentScene=scene;lastFrame=Number.isFinite(now)?now:-Infinity;
  frames=0;
  return true;
 };
}

export function daylightAt(hour){
 const sunHeight=Math.sin((hour-6)*Math.PI/12);
 return {daylight:T.MathUtils.clamp(sunHeight*1.6,0,1),skyLight:T.MathUtils.clamp((sunHeight+.20)*1.42,0,1)};
}

export function exteriorLight(daylight,skyLight){
 return {
  fill:.56+.60*skyLight+.25*daylight,
  direct:.22+2.495*daylight,
  hue:T.MathUtils.lerp(.61,.075+.04*daylight,skyLight),
  saturation:.34+.28*skyLight,
  lightness:.68+.22*daylight,
 };
}

export function frameDetail(){
 let tier=detailTiers.length-1,average=16.7,last,slow=0,spare=0,stalls=0;
 return {
  get detail(){return detailTiers[tier];},
  sample(now){
   const elapsed=now-last;last=now;
   if(!Number.isFinite(elapsed)||elapsed<=0){slow=spare=stalls=0;return false;}
   stalls=elapsed>125?stalls+1:0;
   average+=.075*(Math.min(elapsed,50)-average);
   slow=average>21?slow+1:0;
   spare=average<15.5?spare+1:0;
   if((slow>=42||stalls>=8)&&tier>0){tier--;slow=spare=stalls=0;return true;}
   if(spare>=240&&tier<detailTiers.length-1){tier++;slow=spare=0;return true;}
   return false;
  }
 };
}

export function frameReadings(){
 const history=new Float32Array(7200);
 let count=0,write=0,previous,setting;
 function reset(){count=write=0;previous=undefined;}
 return {
  reset,
  sample(now,context){
   if(context!==setting){setting=context;reset();}
   const elapsed=now-previous;previous=now;
   if(!Number.isFinite(elapsed)||elapsed<=0)return;
   history[write]=elapsed;write=(write+1)%history.length;
   count=Math.min(count+1,history.length);
  },
  read(){
   if(!count)return null;
   const ordered=history.slice(0,count).sort();
   let sum=0,onBudget=0;
   for(const interval of ordered){sum+=interval;if(interval<33.4)onBudget++;}
   return {fps:1000*count/sum,p95:ordered[Math.ceil(count*.95)-1],seconds:sum/1000,frames:count,onBudget:onBudget/count};
  }
 };
}

export function createPresentation(renderer) {
 const halfFloat=renderer.extensions.has('EXT_color_buffer_float')&&renderer.extensions.has('OES_texture_float_linear');
 const target = new T.WebGLRenderTarget(1, 1, {
  type: halfFloat ? T.HalfFloatType : T.UnsignedByteType,
  minFilter: T.LinearFilter,
  magFilter: T.LinearFilter
 });
 target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
 const uniforms = {
  depthMap: {value:target.depthTexture},depthSpan:{value:1},texel:{value:new T.Vector2()},
  cameraPlanes: {value:new T.Vector2()},perspective:{value:false},
  fineContact: {value:true},
  world: { value: target.texture },
  cameraRemainder: { value: new T.Vector2() },
  rushDirection: { value: new T.Vector2() },
  rush: { value: 0 },forceRipple:{value:new T.Vector4()},viewAspect:{value:1}
 };
 const material = new T.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment, depthTest: false, depthWrite: false });
 const screen = new T.Mesh(new T.PlaneGeometry(2, 2), material);
 screen.frustumCulled = false;
 const output = new T.Scene();
 const screenCamera = new T.Camera();
 const right = new T.Vector3(), up = new T.Vector3(), correction = new T.Vector3();
 const contactPoint=new T.Vector3(),contactEdge=new T.Vector3();
 const budget=frameDetail();let width=1,height=1;
 renderer.shadowMap.autoUpdate=false;
 const refreshShadow=shadowCadence();
 const profiler=new URLSearchParams(location.search).has('profile');
 const readings=profiler?frameReadings():null;
 let readout,readAt=0,profileKey;
 if(profiler){
  readout=document.createElement('output');readout.id='renderProfile';
  document.getElementById('view').append(readout);renderer.info.autoReset=false;
 }
 output.add(screen);
 function drawForceRipple(camera,field){
  const ripple=uniforms.forceRipple.value;
  ripple.w=0;
  const impact=field?.impacts.findLast(e=>e.resource==='FORCE'&&e.origin&&field.time-e.start<.40);
  if(!impact)return;
  const age=T.MathUtils.clamp((field.time-impact.start)/.40,0,1);
  contactPoint.set(impact.x,impact.y+.32,impact.z);
  up.setFromMatrixColumn(camera.matrixWorld,1);
  contactEdge.copy(contactPoint).addScaledVector(up,Math.min(2.5,impact.brushScale||1)*(.22+age*1.35));
  contactPoint.project(camera);contactEdge.project(camera);
  if(Math.abs(contactPoint.z)>1||Math.abs(contactPoint.x)>1.45||Math.abs(contactPoint.y)>1.45)return;
  const radius=T.MathUtils.clamp(Math.abs(contactEdge.y-contactPoint.y)*.5,.012,.24);
  ripple.set(contactPoint.x*.5+.5,contactPoint.y*.5+.5,radius,(1-age)**1.4);
 }
 function resizeTarget(){
  const scale=Math.min(devicePixelRatio||1,1440/width,900/height)*budget.detail;
  const columns=Math.max(1,Math.round(width*scale)),rows=Math.max(1,Math.round(height*scale));
  target.setSize(columns,rows);uniforms.texel.value.set(1/columns,1/rows);
 }

 return {
  get reducedMotion() { return reducedMotion(); },
  get detail(){return budget.detail;},
  dispose() {readout?.remove();target.dispose();screen.geometry.dispose();material.dispose();},
  resize(nextWidth,nextHeight) {
   width=nextWidth;height=nextHeight;resizeTarget();
   renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5, 1200 / height));
   renderer.setSize(width, height, false);
  },
  render(scene, camera, rush, direction, heading,now,profileArea='Forest road',field) {
   if(budget.sample(now))resizeTarget();
   const reduced=reducedMotion();
   if(profiler){
    const nextKey=[scene.id,camera.id,profileArea,width,height,reduced].join('/');
    if(profileKey!==nextKey){profileKey=nextKey;readAt=0;readout.textContent=profileArea;}
    readings.sample(now,profileKey);renderer.info.reset();
   }
   const shadowFrame=refreshShadow(scene,now,budget.detail);
   if(shadowFrame)renderer.shadowMap.needsUpdate=true;
   uniforms.depthSpan.value=camera.far-camera.near;
   uniforms.cameraPlanes.value.set(camera.near,camera.far);
   uniforms.perspective.value=!!camera.isPerspectiveCamera;
   uniforms.fineContact.value=budget.detail>=.76;
   uniforms.rush.value = reduced ? 0 : rush;
   uniforms.viewAspect.value=width/height;
   drawForceRipple(camera,reduced?null:field);
   uniforms.rushDirection.value.set(
    -Math.cos(heading) * direction.x + Math.sin(heading) * direction.z,
    0.45 * (Math.sin(heading) * direction.x + Math.cos(heading) * direction.z)
   );
   // Move the scene on whole virtual pixels, then restore the fractional motion in the composite.
   correction.set(0,0,0);
   uniforms.cameraRemainder.value.set(0,0);
   if(camera.isOrthographicCamera){
    right.setFromMatrixColumn(camera.matrixWorld, 0);
    up.setFromMatrixColumn(camera.matrixWorld, 1);
    const width = camera.right - camera.left, height = camera.top - camera.bottom;
    const dx = width / target.width, dy = height / target.height;
    const x = camera.position.dot(right) / dx, y = camera.position.dot(up) / dy;
    const rx = x - Math.round(x), ry = y - Math.round(y);
    uniforms.cameraRemainder.value.set(rx / target.width, ry / target.height);
    correction.copy(right).multiplyScalar(rx * dx).addScaledVector(up, ry * dy);
    camera.position.sub(correction);
   }
   renderer.setRenderTarget(target);
   renderer.render(scene, camera);
   renderer.setRenderTarget(null);
   if(camera.isOrthographicCamera){camera.position.add(correction);camera.updateMatrixWorld();}
   renderer.render(output, screenCamera);
   if(profiler&&now>=readAt){
    const reading=readings.read(),{calls,triangles}=renderer.info.render;
    if(reading)readout.textContent=`${profileArea} · ${width} × ${height} viewport · ${reduced?'reduced motion':'normal motion'}\n${reading.fps.toFixed(1)} fps · p95 ${reading.p95.toFixed(1)} ms · ${(100*reading.onBudget).toFixed(1)}% under 33.4 ms\n${reading.seconds.toFixed(1)} s · ${reading.frames} frames · ${target.width} × ${target.height} rendered\n${calls} draws · ${triangles.toLocaleString()} tris${shadowFrame?' · shadows refreshed':''}`;
    readAt=now+1000;
   }
  }
 };
}
