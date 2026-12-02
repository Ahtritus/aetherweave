import * as T from '../node_modules/three/build/three.module.js';
import {box,round,tube,paintedMaterial} from './art.mjs';
import {random} from './world.mjs';

function branch(g,a,b,r,color){
 const start=new T.Vector3(...a),end=new T.Vector3(...b),axis=end.clone().sub(start);
 const mesh=tube(g,color,0,0,0,r,axis.length());
 mesh.position.copy(start.addScaledVector(axis,.5));
 mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());
}
function orchard(scene,x,z,seed){
 const g=new T.Group(),rng=random(seed);g.position.set(x,0,z);scene.add(g);
 branch(g,[0,0,0],[.25,3.1,.1],.32,0x59403c);
 const petalsPerBranch=115;
 const blossom=paintedMaterial(0xffffff,'foliage').clone();blossom.flatShading=false;
 const leaf=new T.InstancedMesh(new T.OctahedronGeometry(1,0),blossom,8*petalsPerBranch);
 const transform=new T.Object3D();
 const palette=[0x1d4243,0x33635c,0x507e74,0x659b90,0x9ccfc1];
 for(let i=0;i<8;i++){
  const angle=i*2.4,rad=1+rng(),cx=Math.cos(angle)*rad,cz=Math.sin(angle)*rad,cy=3.6+rng()*1.1;
  branch(g,[.22,1.9+rng(),.1],[cx,cy,cz],.13,0x67433b);
  for(let j=0;j<petalsPerBranch;j++){
   const y=rng();transform.position.set(cx+(rng()-.5)*2.25,cy+y*1.05,cz+(rng()-.5)*2.25);
   const size=.18+(1-y)*.23+rng()*.3;transform.scale.set(size*.18,size*1.6,size*.31);transform.rotation.set(.24+rng()*.6,rng()*6,.2+rng()*.5);transform.updateMatrix();
   const index=i*petalsPerBranch+j;
   leaf.setMatrixAt(index,transform.matrix);leaf.setColorAt(index,new T.Color(palette[Math.min(4,Math.floor(y*4+rng()))]));
  }
 }
 g.add(leaf);leaf.castShadow=true;
}
let lanternMist;
function marketLantern(scene,x,z){
 const iron=0x654936,y=2.7;
 tube(scene,iron,x,y*.5,z,.095,y);
 box(scene,iron,x+.23,y,z,.58,.09,.09);
 const lantern=box(scene,0xeac176,x+.49,y-.34,z,.30,.43,.30);
 lantern.material=new T.MeshStandardMaterial({color:0xe5a95b,emissive:0xff963c,emissiveIntensity:1.4});
 if(typeof document!=='undefined'){
  if(!lanternMist){
   const tile=document.createElement('canvas');tile.width=tile.height=96;
   const brush=tile.getContext('2d'),wash=brush.createRadialGradient(48,48,0,48,48,48);
   wash.addColorStop(0,'#fff2c5');wash.addColorStop(.065,'#ffe798ec');
   wash.addColorStop(.18,'#ff963c88');wash.addColorStop(.55,'#f4671c24');wash.addColorStop(1,'#ff701100');
   brush.fillStyle=wash;brush.fillRect(0,0,96,96);
   const texture=new T.CanvasTexture(tile);texture.colorSpace=T.SRGBColorSpace;
   lanternMist=new T.SpriteMaterial({map:texture,blending:T.AdditiveBlending,depthWrite:false});
  }
  const halo=new T.Sprite(lanternMist);halo.position.set(x+.49,y-.34,z+.04);halo.scale.setScalar(2.5);scene.add(halo);
 }
 const glow=new T.PointLight(0xff933d,21,6,2);glow.position.set(x+.49,y-.34,z);scene.add(glow);
 for(const height of [y-.57,y-.11])box(scene,iron,x+.49,height,z,.39,.09,.39);
 for(const dx of [-.14,.14])for(const dz of [-.14,.14])box(scene,iron,x+.49+dx,y-.34,z+dz,.035,.46,.035);
}
export function dressSquare(scene,barrier,seed,{keepMillSiteClear=false}={}){
 const orchardSites=[[-6,-9],[8,-12],[-21,5],[23,4]];
 for(const [i,[x,z]] of (keepMillSiteClear?orchardSites.slice(0,-1):orchardSites).entries()){orchard(scene,x,z,seed+i);barrier(x,z,.7,.7);}
 for(const [x,z] of [[-5.3,-5.1],[5.7,-5.1],[-8.3,8.5],[10.5,5.3]])marketLantern(scene,x,z);
 const cart=new T.Group();cart.position.set(6.9,0,.2);cart.rotation.y=-.55;scene.add(cart);barrier(6.9,.2,2.3,2.1,'medicine_cart');
 const bed=new T.Group();cart.add(bed);
 box(bed,0x997046,0,.78,0,1.6,.19,2);
 for(const s of [-1,1]){
  box(bed,0xaf7652,s*.77,1.05,0,.12,.55,2);
  box(bed,0x7d5638,s*.6,.61,1.55,.11,.12,1.3);
 }
 const wheels=[-1,1].map(s=>{
  const wheel=new T.Group();wheel.position.set(s*.91,.55,0);cart.add(wheel);
  const rim=new T.Mesh(new T.TorusGeometry(.49,.065,4,12),new T.MeshStandardMaterial({color:0x5b4540}));rim.rotation.y=Math.PI/2;wheel.add(rim);
  for(let i=0;i<3;i++)box(wheel,0xb58e61,0,0,0,.08,.94,.065).rotation.x=i*Math.PI/3;
  return wheel;
 });
 const cargo=new T.Group();bed.add(cargo);
 for(let i=0;i<3;i++){box(cargo,0x637e77,0,1.04+i*.23,-.12,1.17,.22,1.12);box(cargo,0xdbbd83,0,1.05+i*.23,-.12,.18,.24,1.15);}
 return {cart,restock(supplied){bed.rotation.z=supplied?0:-.18;wheels[0].rotation.z=supplied?0:1.12;wheels[0].position.x=supplied?-.91:-1.23;cargo.visible=supplied;}};
}
