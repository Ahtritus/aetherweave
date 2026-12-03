import * as T from '../node_modules/three/build/three.module.js';
import {paintedMaterial} from './art.mjs';

export const tileSize=10, townHalf=2500, worldHalf=3500;
const block=5*tileSize;
const plotsPerBatch=3,batchesPerAxis=3;
const plotsPerAxis=plotsPerBatch*batchesPerAxis;
const viewRadius=(plotsPerAxis-1)/2;
const roofGeometry=new T.ExtrudeGeometry(new T.Shape([
 new T.Vector2(-.57,0),new T.Vector2(.57,0),new T.Vector2(0,1)
]),{depth:1.12,bevelEnabled:false});
roofGeometry.translate(0,0,-.56);

export function createRegion(scene,seed){
 const phase=(seed%997)*.041;
 const core=(x,z)=>Math.abs(x)<165&&Math.abs(z)<120;
 const warp=x=>9*Math.sin(x*.008+phase)+3*Math.sin(x*.026-phase);
 function lot(i,j){
  const u=i*block,v=j*block;
  const h=(Math.imul(i,73856093)^Math.imul(j,19349663)^seed)>>>0;
  const x=u+warp(v),z=v+warp(x);
  return {x,z,h};
 }
 function urban(x,z){return Math.max(Math.abs(x),Math.abs(z))<townHalf;}
 function blocked(x,z,r=.32){
  if(!urban(x,z))return false;
  const i=Math.round((x-warp(z-warp(x)))/block),j=Math.round((z-warp(x))/block);
  const site=lot(i,j);
  if(core(site.x,site.z)||!urban(site.x,site.z))return false;
  for(const dx of [-10,10])for(const dz of [-10,10]){
   if(Math.abs(x-site.x-dx)<4+r&&Math.abs(z-site.z-dz)<5+r)return true;
  }
  return false;
 }
 const surface=new T.ShaderMaterial({
  uniforms:{phase:{value:phase},daylight:{value:1}},vertexShader:`
   varying vec2 site;
   void main(){site=(modelMatrix*vec4(position,1.)).xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,fragmentShader:`
   varying vec2 site;
   uniform float phase;
   uniform float daylight;
   float warp(float x){return 9.*sin(x*.008+phase)+3.*sin(x*.026-phase);}
   float hash(vec2 p){return fract(sin(dot(mod(p,1024.),vec2(31.13,73.17)))*4375.63);}
   float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
   void main(){
    vec2 p=site; float v=p.y-warp(p.x);vec2 q=vec2(p.x-warp(v),v);
    vec2 cell=abs(mod(q+25.,50.)-25.);
    float road=25.-max(cell.x,cell.y);
    float grain=noise(p*2.4),brush=noise(p*.17),hill=noise(p*.011);
    vec3 grass=mix(vec3(.065,.124,.088),vec3(.28,.34,.155),hill*.62+brush*.38);
    grass*=0.98+0.04*hash(floor(p/10.));
    float fine=1.-smoothstep(.15,.9,fwidth(p.x)+fwidth(p.y));
    grass+=vec3(.052,.061,.027)*(grain-.5)*fine;
    float town=1.-step(2500.,max(abs(p.x),abs(p.y)));
    float street=1.-smoothstep(2.5,3.7,road+brush*.55);
    vec3 soil=mix(vec3(.22,.19,.145),vec3(.48,.42,.31),brush*.65+grain*.35);
    vec3 c=mix(grass,soil,street*(.28+.72*town));
    float river=abs(p.x-(2830.+135.*sin(p.y*.002+phase)+38.*sin(p.y*.009)));
    c=mix(c,mix(vec3(.07,.23,.235),vec3(.17,.37,.32),brush),1.-smoothstep(21.,28.,river));
    float distant=smoothstep(.17,1.4,fwidth(p.x)+fwidth(p.y));
    vec2 footprint=abs(cell-10.);
    float house=(1.-smoothstep(3.7,4.7,footprint.x))*(1.-smoothstep(4.7,5.7,footprint.y));
    c=mix(c,mix(vec3(.20,.12,.085),vec3(.39,.24,.15),step(10.,cell.x)),house*town*distant);
    gl_FragColor=vec4(c*mix(vec3(.06,.09,.17),vec3(1.),daylight),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 });
 const land=new T.Mesh(new T.PlaneGeometry(worldHalf*2,worldHalf*2),surface);
 land.rotation.x=-Math.PI/2;land.position.y=-.035;scene.add(land);
 const cube=new T.BoxGeometry(),foliage=new T.IcosahedronGeometry(1,2);
 const parts=[
  [cube,paintedMaterial(0xd5bb93,'plaster'),4],[roofGeometry,paintedMaterial(0x875448,'roof'),4],
  [cube,paintedMaterial(0x684d37,'wood'),13],[cube,paintedMaterial(0xe8c184),8],
  [foliage,paintedMaterial(0x74905c,'foliage'),5]
 ];
 // Keep each batch's bounds local so the colour and shadow cameras can cull it.
 const batches=Array.from({length:batchesPerAxis**2},()=>parts.map(([geometry,material,perPlot])=>{
  const mesh=new T.InstancedMesh(geometry,material,perPlot*plotsPerBatch**2);
  mesh.count=0;mesh.visible=false;mesh.receiveShadow=mesh.castShadow=true;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(mesh);return mesh;
 }));
 const pose=new T.Object3D();let last='',cameraBounds=[];
 function piece(batch,x,y,z,w,h,d){
  pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.updateMatrix();batch.setMatrixAt(batch.count++,pose.matrix);
 }
 function update(x,z,span,daylight=1){
  surface.uniforms.daylight.value=daylight;
  const i=Math.round(x/block),j=Math.round(z/block),detail=span<185;
  const key=[i,j,detail].join('/');if(key===last)return;last=key;
  for(const chunk of batches)for(const batch of chunk)batch.count=0;
  cameraBounds=[];
  if(detail)for(let a=0;a<plotsPerAxis;a++)for(let b=0;b<plotsPerAxis;b++){
   const s=lot(i+a-viewRadius,j+b-viewRadius);if(core(s.x,s.z)||Math.max(Math.abs(s.x),Math.abs(s.z))>=worldHalf)continue;
   const [walls,roofs,wood,windows,trees]=batches[Math.floor(a/plotsPerBatch)*batchesPerAxis+Math.floor(b/plotsPerBatch)];
   if(urban(s.x,s.z))for(const dx of [-10,10])for(const dz of [-10,10]){
    const px=s.x+dx,pz=s.z+dz,height=3.3+(s.h%3)*1.18;
    piece(walls,px,height/2,pz,8,height,10);piece(roofs,px,height,pz,8,2.5,10);
    cameraBounds.push(new T.Box3(new T.Vector3(px-4,0,pz-5),new T.Vector3(px+4,height+2.5,pz+5)));
    piece(wood,px+2,height+1.65,pz-2,.7,2.8,.8);
    piece(wood,px,.95,pz+5.02,1.14,1.9,.12);
    for(const side of [-1,1])piece(windows,px+side*2.3,2,pz+5.04,.88,1.15,.12);
   }
   for(let k=0;k<5;k++){
    const tx=s.x+Math.sin(s.h+k*6.7)*3,tz=s.z+Math.cos(s.h+k*3.1)*18;
    piece(wood,tx,1.7,tz,.36,3.4,.36);piece(trees,tx,4,tz,1.7,2.3,1.6);
   }
  }
  for(const chunk of batches)for(const batch of chunk){
   batch.visible=batch.count>0;
   if(batch.visible){batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();}
  }
 }
 return {update,blocked,get cameraBounds(){return cameraBounds;}};
}
