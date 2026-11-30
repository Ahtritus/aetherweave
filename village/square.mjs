import * as T from '../node_modules/three/build/three.module.js';
import {box,round,tube} from './art.mjs';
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
 const leaf=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:1,flatShading:true}),88);
 const transform=new T.Object3D();
 const palette=[0x994d69,0xbf687f,0xcc7f89,0xe6a2a3,0xf4bcad];
 for(let i=0;i<8;i++){
  const angle=i*2.4,rad=1+rng(),cx=Math.cos(angle)*rad,cz=Math.sin(angle)*rad,cy=3.6+rng()*1.1;
  branch(g,[.22,1.9+rng(),.1],[cx,cy,cz],.13,0x67433b);
  for(let j=0;j<11;j++){
   const y=rng();transform.position.set(cx+(rng()-.5)*1.9,cy+y*.95,cz+(rng()-.5)*1.9);
   const size=.55+rng()*.72;transform.scale.set(size,size*.65,size*.87);transform.rotation.y=rng()*6;transform.updateMatrix();
   leaf.setMatrixAt(i*11+j,transform.matrix);leaf.setColorAt(i*11+j,new T.Color(palette[Math.min(4,Math.floor(y*4+rng()))]));
  }
 }
 g.add(leaf);leaf.castShadow=true;
}
export function dressSquare(scene,barrier,seed){
 for(const [i,[x,z]] of [[-6,-9],[8,-12],[-21,5],[23,4]].entries()){orchard(scene,x,z,seed+i);barrier(x,z,.7,.7);}
 // A sagging length of dyed festival bunting between the two market stalls.
 const points=[],colors=[],dyes=[0xb65349,0xe4bc70,0x3e8b89,0x6f547e];
 for(let i=0;i<17;i++){
  const x=-8+i,y=3.8+.65*(x/8)**2;
  if(i<16){const right=x+1,ny=3.8+.65*(right/8)**2;branch(scene,[x,y,-4],[right,ny,-4],.025,0x533f38);}
  points.push(x-.26,y,-4,x+.26,y,-4,x+.04,y-.52,-3.95);
  const c=new T.Color(dyes[i%4]);for(let j=0;j<3;j++)colors.push(c.r,c.g,c.b);
 }
 for(const x of [-8,8])tube(scene,0x73523c,x,2.2,-4,.075,4.5);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 scene.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})));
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
