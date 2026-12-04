import { flagstones, cottageSlates, cottageJoinery } from './stillwater-masonry.mjs';
import { grove, clothBreeze, meadow, movePlants } from './stillwater-plants.mjs';
import * as T from '../node_modules/three/build/three.module.js';
import { house } from './art.mjs';
import { cloudPlate, portraitEyes, mantleWeave, paintInk, paintPaving } from './manga-brush.mjs';

const daylight={value:0}, canopyPrint={value:null};
const paper = 0xe3e3e3;
const pond = { x: -6.8, z: -2.8, rx: 7.3, rz: 5.5 };
const palette = new Map();
const brushMaps = new Map();
const convertedMaps = new WeakMap();
const ramp = new T.DataTexture(new Uint8Array([9,18,33,68,129,203,245,255]), 8, 1, T.RedFormat);
// MeshToon's gradient sampler uses an unfiltered ramp. Thin bands leave room for the painted shadows.
ramp.needsUpdate = true;
let eyeInk;
const outline = new T.MeshBasicMaterial({ color: 0x191919, side: T.BackSide });
outline.onBeforeCompile = shader => {
 shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', `
  #include <project_vertex>
  vec3 inkNormal = normalize(normalMatrix * normal);
  float width = .007 + .008 * smoothstep(-.3, .8, -inkNormal.y);
  mvPosition.xyz += inkNormal * width;
  gl_Position = projectionMatrix * mvPosition;
 `);
};

function material(color, style = 'paper') {
 const key = color + style;
 if (palette.has(key)) return palette.get(key);
 const ink = new T.MeshToonMaterial({ color, gradientMap: ramp });
 if(['slab','slate'].includes(style)){ink.vertexColors=true;ink.side=T.DoubleSide;}
 const brush = ['ground','cloth','bark','paving','stone','plaster'].includes(style)?style:'paper';
 if(!brushMaps.has(brush))brushMaps.set(brush,brush==='paving'?paintPaving():paintInk(brush));
 ink.onBeforeCompile = shader => {
  shader.uniforms.canopyPrint=canopyPrint;shader.uniforms.daylight=daylight;
  shader.uniforms.brushPaper = {value:brushMaps.get(brush)};
  shader.vertexShader = 'varying vec3 surfaceWorld; varying vec3 inkPos;\n' + shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n inkPos = position; vec4 site=vec4(position,1.);\n#ifdef USE_INSTANCING\nsite=instanceMatrix*site;\n#endif\nsurfaceWorld=(modelMatrix*site).xyz;');
  shader.fragmentShader = 'uniform float daylight; uniform sampler2D canopyPrint; varying vec3 surfaceWorld; varying vec3 inkPos; uniform sampler2D brushPaper;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
    vec2 ink = ${style === 'ground' ? 'inkPos.xy' : ['paving','slab'].includes(style) ? 'inkPos.xz' : 'inkPos.xy + inkPos.zy * vec2(.57,.12)'};
    float lightValue = dot(reflectedLight.directDiffuse,vec3(.3333));
    vec2 paperUV=ink*${style==='paving' ? '.23' : style==='cloth'?'vec2(1.48,1.18)':style==='bark'?'vec2(1.30,.52)':'vec2(.45,.56)'};
    float brush = texture2D(brushPaper,paperUV).r;
    float line = (ink.x+ink.y*.66)*19. + brush*.35;
    float edge = fwidth(line);
    float hatch = (1.-smoothstep(.045,.09+edge,abs(fract(line)-.5))) * (1.-smoothstep(.18,.63,edge));
    float shadow = 1.-smoothstep(.03,.29,lightValue);
    float brushWeight = ${style==='paving' ? '1.' : style==='bark'?'.88':style==='skin'?'.04':style==='hair'?'.24':style==='cloth'?'.21 + .38*shadow':'.48 + .44*shadow'};
    outgoingLight *= (1.-(1.-brush)*brushWeight) * (1.-hatch*shadow*${style==='skin'?'.028':'.18'});
    float crossing=(1.-smoothstep(.035,.09+fwidth(line),abs(fract(ink.x*16.-ink.y*9.)-.5)))*(1.-smoothstep(.18,.65,edge));
    outgoingLight *= 1.-crossing*shadow*shadow*.14;
    ${['ground','paving','slab','stone'].includes(style)?`
     vec2 ground=surfaceWorld.xz-vec2(.88,-.32)*surfaceWorld.y;
     float gust=sin(dot(ground,vec2(1.03,.56))-daylight*2.1);
     vec2 bend=vec2(.085,.048)*gust + .021*sin(ground.yx*4.+daylight*4.);
     float sunlit=texture2D(canopyPrint,(ground+bend)/64.+.5).r;
     outgoingLight *= mix(.33,1.,sunlit);
    `:''}
    #include <opaque_fragment>
  `);
 };
 ink.customProgramCacheKey = () => style;
 palette.set(key, ink);
 return ink;
}

function stroke(mesh) {
 mesh.add(new T.Mesh(mesh.geometry, outline));
}

function organicSurface(phase, detail) {
 const geometry=new T.SphereGeometry(1,detail,Math.ceil(detail*.64));
 const positions=geometry.attributes.position;
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
  const swell=1+.12*Math.sin(x*5+y*3+phase)*Math.sin(z*4-x*2)+.064*Math.cos(y*8-z*5+phase);
  const ledge=.037*Math.tanh(14*Math.sin(y*8+x*2.1+phase));
  const cut=Math.min(y*swell,.78-.20*x+.09*z);
  positions.setXYZ(i,x*(swell+ledge)+.13*y*y*z,cut,z*(swell+ledge)-.12*x*y);
 }
 geometry.computeVertexNormals();
 const norm=geometry.attributes.normal,columns=detail+1;
 // Average corresponding seam normals so moving light crosses the seam cleanly.
 const a=new T.Vector3(),b=new T.Vector3();
 for(let row=0;row<=Math.ceil(detail*.64);row++){
  const first=row*columns,last=first+detail;
  a.fromBufferAttribute(norm,first);
  a.add(b.fromBufferAttribute(norm,last)).normalize();
  norm.setXYZ(first,a.x,a.y,a.z);
  norm.setXYZ(last,a.x,a.y,a.z);
 }
 return geometry;
}

function batchStillScenery(scene) {
 const batches=new Map();
 const cell=new T.Vector3();
 scene.updateMatrixWorld(true);
 scene.traverse(mesh=>{
  if(!mesh.isMesh||mesh.isInstancedMesh||mesh.children.length||mesh.material.transparent||mesh.material===outline)return;
  for(let parent=mesh.parent;parent!==scene;parent=parent.parent)if(parent.userData.sways||parent.isLOD)return;
  cell.setFromMatrixPosition(mesh.matrixWorld);
  const key=[mesh.geometry.uuid,mesh.material.uuid,mesh.castShadow,mesh.receiveShadow,Math.floor(cell.x/16),Math.floor(cell.z/16)].join('/');
  if(!batches.has(key))batches.set(key,[]);
  batches.get(key).push(mesh);
 });
 for(const meshes of batches.values()){
  if(meshes.length<3)continue;
  const first=meshes[0];
  const batch=new T.InstancedMesh(first.geometry,first.material,meshes.length);
  batch.castShadow=first.castShadow;
  batch.receiveShadow=first.receiveShadow;
  meshes.forEach((mesh,i)=>{batch.setMatrixAt(i,mesh.matrixWorld);mesh.removeFromParent();});
  batch.computeBoundingSphere();
  scene.add(batch);
 }
}

function inkAssets(group, style, outlineParts) {
 const parts=[];
 group.traverse(part=>{ if(part.isMesh)parts.push(part); });
 for (const mesh of parts) {
  if(mesh.userData.portraitEyes){
   eyeInk??=new T.MeshBasicMaterial({map:portraitEyes(),transparent:true,depthWrite:false});
   mesh.material=eyeInk;continue;
  }
  const light = mesh.material.color.getHex();
  const r = (light >> 16) & 255, g = (light >> 8) & 255, b = light & 255;
  let gray = Math.round(.21 * r + .72 * g + .07 * b);
  const original=mesh.material;
  const assetStyle=style==='building'&&original.name==='wood'?'bark':style==='building'?(original.name==='stone'?'stone':original.name==='plaster'?'plaster':'paper'):original.name==='skin'?'skin':original.name==='hair'?'hair':style;
  if(style==='building'&&original.emissiveIntensity&&original.emissive?.getHex())gray=Math.round(gray*.35);
  const ink=material(gray*0x010101,assetStyle);
  mesh.material=ink;
  const roof=style==='building'&&original.name==='roof'&&original.map;
  if(roof){
   if(!convertedMaps.has(original.map)){
    const pen=document.createElement('canvas').getContext('2d');
    pen.canvas.width=original.map.image.width;
    pen.canvas.height=original.map.image.height;
    pen.drawImage(original.map.image,0,0);
    const pixels=pen.getImageData(0,0,pen.canvas.width,pen.canvas.height);
    for(let i=0;i<pixels.data.length;i+=4){
     const tone=Math.round(.2126*pixels.data[i]+.7152*pixels.data[i+1]+.0722*pixels.data[i+2]);
     pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=tone;
    }
    pen.putImageData(pixels,0,0);
    const map=new T.CanvasTexture(pen.canvas);
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.anisotropy=4;
    convertedMaps.set(original.map,map);
   }
  }
  if(original.side===T.DoubleSide||roof){
   mesh.material=ink.clone();
   mesh.material.side=original.side;
   mesh.material.onBeforeCompile=ink.onBeforeCompile;
   mesh.material.customProgramCacheKey=ink.customProgramCacheKey;
   if(roof)mesh.material.map=convertedMaps.get(original.map);
   if(mesh.userData.mantle){mesh.material.map=mantleWeave();mesh.material.color.setHex(0x878787);}
  }
  if(outlineParts){
   mesh.geometry.computeBoundingSphere();
   const radius=mesh.geometry.boundingSphere.radius;
   if(radius*Math.min(mesh.scale.x,mesh.scale.y,mesh.scale.z)>.095)stroke(mesh);
  }
 }
}
export function inkCharacter(group,edges=true){inkAssets(group,'cloth',edges);}

function sky(scene) {
 const shader=new T.ShaderMaterial({
  uniforms:{daylight,clouds:{value:cloudPlate()}}, side:T.BackSide, depthWrite:false,
  vertexShader:`varying vec3 skyRay; void main(){skyRay=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   uniform sampler2D clouds; uniform float daylight; varying vec3 skyRay;
   void main(){
    vec3 ray=normalize(skyRay);
    vec2 uv=ray.xz/(.48+max(0.,ray.y))*.86+vec2(daylight*.0016,0.);
    float sky=texture2D(clouds,uv).r;
    float tone=mix(.87,sky,smoothstep(.01,.29,ray.y));
    gl_FragColor=vec4(vec3(tone),1.);
   }`
 });
 const dome=new T.Mesh(new T.SphereGeometry(110,24,14),shader);
 dome.renderOrder=-10;
 scene.add(dome);
}

export function createInkWorld(scene) {
 const obstacles = [];
 let seed = 71;
 function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
 }
 function mesh(geometry, color, x, y, z, { parent = scene, edge = false, style, cast = true } = {}) {
  const object = new T.Mesh(geometry, material(color, style));
  object.position.set(x, y, z);
  object.castShadow = cast;
  object.receiveShadow = true;
  parent.add(object);
  if (edge) stroke(object);
  return object;
 }
 function lines(color, rows) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(rows, 3));
  scene.add(new T.LineSegments(geometry, new T.LineBasicMaterial({ color })));
 }
 function path(points, width, color) {
  const vertices = [], faces = [];
  for (let i = 0; i < points.length; i++) {
   const [x,z] = points[i];
   const [px,pz] = points[Math.max(0,i-1)], [nx,nz] = points[Math.min(points.length-1,i+1)];
   const length = Math.hypot(nx-px,nz-pz);
   const w = width * (1 + .12 * Math.sin(i * 1.9));
   vertices.push(x-(nz-pz)/length*w,.016,z+(nx-px)/length*w,x+(nz-pz)/length*w,.016,z-(nx-px)/length*w);
   if (i) faces.push(2*i-2,2*i,2*i-1,2*i-1,2*i,2*i+1);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  mesh(geometry,color,0,0,0,{cast:false,style:'stone'});
 }
 function pondDistance(x,z) {
  return Math.hypot((x-pond.x)/pond.rx,(z-pond.z)/pond.rz);
 }
 function block(x,z,halfX,halfZ,height) {
  obstacles.push(new T.Box3(new T.Vector3(x-halfX,0,z-halfZ),new T.Vector3(x+halfX,height,z+halfZ)));
 }
 function bankShape(radius) {
  const shape = new T.Path();
  shape.absellipse(pond.x,-pond.z,pond.rx*radius,pond.rz*radius,0,Math.PI*2,true);
  return shape;
 }
 scene.background = new T.Color(paper);
 scene.fog = new T.FogExp2(paper,.019);
 sky(scene);
 scene.add(new T.HemisphereLight(0xffffff,0x414141,.52));
 const sun = new T.DirectionalLight(0xffffff,3.2);
 sun.position.set(-21.12,24,7.68);
 sun.castShadow = true;
 Object.assign(sun.shadow.camera,{left:-27,right:27,top:23,bottom:-25,near:.5,far:65});
 sun.shadow.mapSize.set(1536,1536);
 sun.shadow.autoUpdate=false;
 sun.shadow.needsUpdate=true;
 sun.shadow.normalBias = .025;
 sun.shadow.bias = -.00008;
 scene.add(sun);

 const ground = new T.Shape();
 ground.moveTo(-105,-105); ground.lineTo(105,-105); ground.lineTo(105,105); ground.lineTo(-105,105); ground.closePath();
 ground.holes.push(bankShape(1));
 const land = mesh(new T.ShapeGeometry(ground,50),0xc3c3c3,0,0,0,{cast:false,style:'ground'});
 land.rotation.x = -Math.PI/2;
 const bank = mesh(new T.RingGeometry(.967,1.044,100),0x575757,pond.x,.008,pond.z,{cast:false});
 bank.rotation.x = -Math.PI/2;
 bank.scale.set(pond.rx,pond.rz,1);
 const water = mesh(new T.CircleGeometry(1,100),0xa5a5a5,pond.x,-.018,pond.z,{cast:false});
 water.rotation.x = -Math.PI/2;
 water.scale.set(pond.rx,pond.rz,1);
 const waterTime = {value:0};
 const reflectionMap={value:null};
 const latentWater = {value:0};
 water.material = new T.MeshToonMaterial({color:0xbcbcbc,gradientMap:ramp});
 water.material.onBeforeCompile = shader => {
  shader.uniforms.reflectionMap=reflectionMap;
  shader.uniforms.rippleTime = waterTime;
  shader.uniforms.latentWater=latentWater;
  shader.fragmentShader = 'uniform samplerCube reflectionMap; uniform float rippleTime; uniform float latentWater; varying vec2 pool;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
   float rip = pool.y * 77.0 + sin(pool.x * 15.0 - rippleTime)*.47 + sin(pool.x*41.0+pool.y*9.0)*.27;
   float paperCut = sin(pool.x*24.0 + sin(pool.y*61.0)*2.0 + rippleTime*.5);
   float reflection = smoothstep(.77,.99,sin(rip)) * smoothstep(-.14,.64,paperCut);
   float darkRip = smoothstep(.91,1.0,cos(rip*1.42)) * smoothstep(.13,.85,-paperCut);
   outgoingLight *= .67 + .29 * pool.y + .62 * reflection - .31 * darkRip;
   vec3 site=vec3(-6.8+pool.x*7.3,-.018,-2.8-pool.y*5.5);
   vec3 rippleNormal=normalize(vec3(.038*sin(rip*.72+rippleTime),1.,.055*cos(rip+paperCut)));
   vec3 mirror=reflect(normalize(site-cameraPosition),rippleNormal);
   float image=textureCube(reflectionMap,mirror).r;
   float shore=1.-smoothstep(.004,.018,abs(length(pool)-.975+.009*sin(rip+rippleTime)));
   outgoingLight=mix(outgoingLight,vec3(image),.64)+vec3(.17*reflection+.32*shore);
   float trace = 1.-smoothstep(.03,.37,length((pool-vec2(.49,.38))*vec2(.9,1.8)));
   outgoingLight += vec3(.075,.03,.34) * trace * latentWater * (.14 + reflection);
   #include <opaque_fragment>
  `);
  shader.vertexShader = 'varying vec2 pool;\n' + shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pool = position.xy;');
 };
 const road=[[-.4,13],[-.5,10],[0,7],[.4,4],[1.6,1],[2.7,-2],[2.1,-5],[.9,-7.5],[-2,-10.6],[-7,-13]];
 path(road,1.51,0x9f9f9f);
 mesh(flagstones(road),0xe3e3e3,0,0,0,{style:'slab',cast:false});

 // A low shoreline, a tall canopy by the water and a small gate frame the walk.
 const stone = organicSurface(0,24);
 const gravel = [stone,organicSurface(1.45,18),organicSurface(3.25,20)];
 function rock(x,z,s,w=1) {
  const variant=Math.floor(random()*gravel.length);
  const obj = mesh(gravel[variant],[0x848484,0xa0a0a0,0x747474][variant],x,s*.24,z,{style:'stone'});
  obj.rotation.set(.48+random(),random()*6.3,.15);
  obj.scale.set(s*w,s*.54,s);
  if(s>.64)block(x,z,s*w*.7,s*.7,s);
 }
 for(let i=0;i<34;i++){
  const a=i*.185 + random()*.13, d=1.035+random()*.065;
  if(i>27 && i<32)continue;
  rock(pond.x+Math.cos(a)*pond.rx*d,pond.z+Math.sin(a)*pond.rz*d,.12+random()**2*.7);
 }
 for (const [x,z,s] of [[4,3,.74],[7,4,1.05],[6.8,3.7,.58],[-3,5,.74],[-5,-11,.73],[4,-11,1.2]]) rock(x,z,s,1.2);

 function branch(parent,start,end,r1,r2,color) {
  const from = new T.Vector3(...start), to = new T.Vector3(...end);
  const length=from.distanceTo(to);
  const cylinder=new T.CylinderGeometry(r2,r1,length,10,4);
  const positions=cylinder.attributes.position;
  for(let i=0;i<positions.count;i++){
   const y=positions.getY(i),x=positions.getX(i),z=positions.getZ(i);
   const t=y/length+.5, twist=Math.sin(t*3.14);
   positions.setXYZ(i,x*(1+twist*.18)+twist*r1*.44,y,z*(1+twist*.12)-twist*r1*.20);
  }
  cylinder.computeVertexNormals();
  const beam = mesh(cylinder,color,0,0,0,{parent,style:'bark'});
  beam.position.copy(from).lerp(to,.5);
  beam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),to.sub(from).normalize());
 }
 const trees=grove(scene,ramp);
 // Fixed planting sites keep the seed-71 clearing and its collision layout.
 const sites=[[-8,-8.8,6],[-13.7,-3,5.4],[-3.9,1.45,4.9],[7.4,1.5,6.25],[-11.6,3.4,4],[-15.6,-6.5,4.2],[-4,-12,4.9],[9,-10.6,4],...[[-27,-13.77,4.093],[-23.6,-14.406,2.185],[-20.2,-18.981,4.615],[-16.8,-13.642,5.793],[-13.4,-13.315,3.393],[-10,-17.628,4.284],[-6.6,-20.168,4.011],[-3.2,-18.734,4.741],[0.2,-15.289,4.711],[3.6,-18.421,4.02],[7,-18.778,4.14],[10.4,-17.681,5.089],[13.8,-17.383,5.996],[17.2,-14.836,3.911],[20.6,-13.698,3.15],[24,-20.309,3.966]]];
 for(const [x,z,h] of sites){
  trees.plant(x,z,h);block(x,z,h*.055*1.15,h*.055*1.15,h*.63);
 }
 canopyPrint.value=trees.texture();
 seed=2213227665; // Independent scenery stream following the original planting sites.
 const arch={x:1.25,z:-8.45,spring:1.76,radius:1.2};
 for(const side of [-1,1]){
  const x=arch.x+side*(arch.radius+.27);
  for(let i=0;i<5;i++){
   const blockMesh=mesh(new T.BoxGeometry(.62-i*.016,.344,.92,2,2,2),i%2?0x969696:0x838383,x+Math.sin(i)*.024,.21+i*.346,arch.z,{style:'stone'});
   const face=blockMesh.geometry.attributes.position;
   for(let k=0;k<face.count;k++){
    const x=face.getX(k),y=face.getY(k),z=face.getZ(k);
    face.setXYZ(k,x+.033*Math.sin(z*6+y*5+i),y+.02*Math.cos(x*12+z*8+i),z+.023*Math.sin(x*6+y*13));
   }
   blockMesh.geometry.computeVertexNormals();
   blockMesh.rotation.y=(random()-.5)*.12;
  }
  block(x,arch.z,.32,.46,2.1);
 }
 for(let i=0;i<13;i++){
  const start=(i+.09)*Math.PI/13,end=(i+.94)*Math.PI/13;
  const shape = new T.Shape();
  const outer=arch.radius+.53-random()*.10;
  shape.moveTo(arch.radius*Math.cos(start),arch.radius*Math.sin(start));
  shape.absarc(0,0,arch.radius,start,end,false);
  shape.lineTo(outer*Math.cos(end),outer*Math.sin(end));
  shape.absarc(0,0,outer,end,start,true);
  shape.closePath();
  mesh(new T.ExtrudeGeometry(shape,{depth:.85,bevelEnabled:true,bevelSize:.024,bevelThickness:.036,bevelSegments:2,curveSegments:3}),
   i%3===0?0x989898:0x858585,arch.x,arch.spring,arch.z-.43,{style:'stone'});
 }
 const mill = new T.Group();
 mill.position.set(7.8,0,-5.8);
 mill.scale.setScalar(.72);
 scene.add(mill);
 house(mill,{id:'pond-cottage',w:5.7,d:5.4,x:7.8,z:-5.8,roof:.62});
 inkAssets(mill,'building',false);
 cottageJoinery(mill,material);
 mesh(cottageSlates(),0xacacac,0,0,0,{parent:mill,style:'slate'});
 const banner=mill.getObjectByName('hanging-banner');
 const bannerSite=banner.getWorldPosition(new T.Vector3());
 banner.userData.sways=true;
 block(7.8,-5.8,2.02,1.94,4.9);
 const fence=[[-2.9,3.55],[-1.7,2.57],[-1.32,1.18],[-.86,-.21],[-.18,-1.55]];
 for(const [i,[x,z]] of fence.entries()){
  const upright=mesh(new T.BoxGeometry(.17,.85,.18),0x545454,x,.42,z,{edge:true,style:'bark'});
  upright.rotation.z=(random()-.5)*.19;
  block(x,z,.10,.10,.85);
  if(!i)continue;
  const [px,pz]=fence[i-1];
  for(const y of [.35,.67])branch(scene,[px,y,pz],[x,y-.06,z],.066,.052,0x5c5c5c);
 }
 for(const [distance,count,height,shade] of [[40,12,12,0x858585],[63,14,22,0x999999]]){
  const peaks=[];
  for(let i=0;i<=count;i++){
   const x=-73+i*146/count;
   peaks.push([x,height*(.34+random()*.68),-distance-10*random()]);
  }
  const vertices=[],indices=[],columns=count*7;
  for(let row=0;row<=8;row++)for(let i=0;i<=columns;i++){
   const column=Math.min(count-1,Math.floor(i/7)),f=i/7-column,t=row/8;
   const a=peaks[column],b=peaks[column+1],x=T.MathUtils.lerp(a[0],b[0],f);
   const crest=T.MathUtils.lerp(a[1],b[1],f)+1.2*Math.sin(x*.89)+.55*Math.sin(x*2.51);
   const ravine=Math.sin(x*.87+t*2.6)+.55*Math.cos(x*1.73-t*4.1);
   vertices.push(x+ravine*t,crest*(1-t)-t+t*(1-t)*3*ravine,T.MathUtils.lerp(a[2],b[2],f)+t*14+ravine*1.7);
   if(row&&i){
    const p=row*(columns+1)+i;
    indices.push(p-columns-2,p-1,p-columns-1,p-1,p,p-columns-1);
   }
  }
  const ridge=new T.BufferGeometry();
  ridge.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  ridge.setIndex(indices);ridge.computeVertexNormals();
  mesh(ridge,shade,0,0,0,{cast:false,style:'stone'});
 }
 const bluff=mesh(stone,0x777777,-7,2.4,-28,{cast:false});
 bluff.scale.set(7.4,6.9,6.2);
 bluff.rotation.set(.39,.25,.24);
 const keep=new T.Group();
 keep.position.set(-7,7.25,-29);
 scene.add(keep);
 mesh(new T.BoxGeometry(5.6,1.65,2.25),0x666666,0,1.05,0,{parent:keep,cast:false});
 for(const [x,height,width] of [[-2.65,3.0,1.1],[-.48,4.8,1.45],[2.6,3.65,1.16]]){
  mesh(new T.BoxGeometry(width,height,width),0x707070,x,height/2,-.17,{parent:keep,cast:false});
  for(const offset of [-.36,0,.36]){
   mesh(new T.BoxGeometry(.19,.43,.2),0x535353,x+offset,height+.15,.4,{parent:keep,cast:false});
  }
  mesh(new T.BoxGeometry(.15,.8,.045),0x262626,x,height-.82,.34+width*.22,{parent:keep,cast:false});
 }
 const marks=[];
 for(let i=0;i<260;i++){
  const x=(random()-.5)*49,z=12-random()*33;
  if(pondDistance(x,z)<1.03)continue;
  marks.push(x,.025,z,x+random()*.34,.025,z+.065);
 }
 lines(0x838383,marks);
 const updateMeadow=meadow(scene,ramp,pondDistance,road);
 const traces = new T.Group();
 const traceMaterial = new T.MeshBasicMaterial({color:0x9d85e8,transparent:true,opacity:.48,depthWrite:false,toneMapped:false});
 const moteGeometry = new T.OctahedronGeometry(.042,0);
 for(let i=0;i<17;i++){
  const spark=new T.Mesh(moteGeometry,traceMaterial);
  spark.position.set(-3.78+random()*1.55,.19+random()*.65,.85+random()*1.75);
  spark.scale.setScalar(.36+random());
  traces.add(spark);
 }
 traces.visible=false;scene.add(traces);
 batchStillScenery(scene);
 const insects=new T.InstancedMesh(new T.OctahedronGeometry(.014),new T.MeshBasicMaterial({color:0x424242}),12);
 const insect=new T.Object3D();
 insects.frustumCulled=false;
 scene.add(insects);
 const wings=new T.BufferGeometry();
 wings.setAttribute('position',new T.Float32BufferAttribute([0,0,.08,-.19,.065,0,-.39,.03,-.14,0,0,.08,-.39,.03,-.14,-.12,.015,-.09],3));
 const wingInk=new T.MeshBasicMaterial({color:0x383838,side:T.DoubleSide});
 const swallows=Array.from({length:3},()=>{
  const bird=new T.Group();
  for(const side of [-1,1]){
   const wing=new T.Mesh(wings,wingInk);wing.scale.x=side;bird.add(wing);
  }
  scene.add(bird);return bird;
 });

 return {
  obstacles,
  bakeReflection(renderer){
   const target=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
   const camera=new T.CubeCamera(.08,150,target);
   camera.position.set(pond.x,.12,pond.z);water.visible=false;
   try{camera.update(renderer,scene);reflectionMap.value=target.texture;}
   finally{water.visible=true;sun.shadow.needsUpdate=true;}
  },
  setLatent(on){
   traces.visible=on;
   latentWater.value=Number(on);
  },
  blocked(x,z) {
   return Math.abs(x)>18||z>14||z< -15||pondDistance(x,z)<1.04||
    obstacles.some(({min,max})=>x>min.x-.22&&x<max.x+.22&&z>min.z-.22&&z<max.z+.22);
  },
  update(time,camera,density){
   updateMeadow(camera,density);
   waterTime.value=time;
   movePlants(time);
   banner.rotation.x=clothBreeze(time,bannerSite.x,bannerSite.z)*.10;
   daylight.value=time;
   for(let i=0;i<insects.count;i++){
    const a=i*2.4+time*(.66+i%3*.11);
    insect.position.set(-3.7+1.3*Math.cos(i*1.6)+.29*Math.sin(a*1.9),
     .30+.17*Math.cos(a*2.6),2.6+.82*Math.sin(i*2.1)+.25*Math.cos(a*1.2));
    insect.scale.set(1,.54,1.28);insect.updateMatrix();
    insects.setMatrixAt(i,insect.matrix);
   }
   insects.instanceMatrix.needsUpdate=true;
   swallows.forEach((bird,i)=>{
    const a=time*.39+i*2.06;
    bird.position.set(-7+Math.cos(a)*6,4.1+.8*Math.sin(2*a+i),-8+3*Math.sin(a));
    bird.rotation.y=Math.atan2(-6*Math.sin(a),3*Math.cos(a));
    const flap=Math.sin(time*11+i)*.55*(.5+.5*Math.cos(a));
    bird.children[0].rotation.z=flap;bird.children[1].rotation.z=-flap;
   });
   traces.children.forEach((mote,i)=>{mote.rotation.y=i+time*.7;});
  }
 };
}
