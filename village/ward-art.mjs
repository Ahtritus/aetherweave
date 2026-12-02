import {riverPaint} from './river-paint.mjs';
import * as T from '../node_modules/three/build/three.module.js';
import {box,round,tube,paintedMaterial} from './art.mjs';

const timber=0x694b39,stone=0xa29d8c,brass=0xd4b572;

export function wardLandmark(g,b){
 const z=b.d/2+.25;
 if(b.id==='hall'||b.id==='court'){
  for(const x of [-2.2,2.2])tube(g,stone,x,1.6,z+.8,.24,3.2);
  box(g,stone,0,3.25,z+.7,5.3,.34,1.7);
  box(g,b.id==='hall'?0x9a514b:0x5e777e,0,3.9,z+.15,1.3,.85,.12);
  box(g,brass,0,3.9,z+.22,.75,.14,.05);
 }
 if(b.id==='temple'||b.id==='tower'){
  const temple=b.id==='temple',height=temple?9.4:11.8;
  const dome=new T.Mesh(new T.ConeGeometry(1.65,3,temple?4:8),paintedMaterial(temple?0x4b666c:0x478579,'roof'));
  dome.rotation.y=Math.PI/4;dome.position.set(0,height+1.45,-1.7);dome.castShadow=true;g.add(dome);
  tube(g,stone,0,height/2,-1.7,1.35,height);
  if(temple){
   box(g,0x344049,0,height-.7,-.35,1.45,1.2,.08);
   tube(g,brass,0,height-.82,-.25,.32,.6);
   round(g,brass,0,height+3,-1.7,.18,.19,.18);
  }else{
   for(const y of [8.4,9.4,10.4])box(g,0x8fe5c6,0,y,-.32,.22,.55,.08);
   for(let i=0;i<3;i++){const ring=new T.Mesh(new T.TorusGeometry(.5+i*.31,.035,8,32),paintedMaterial(brass));ring.position.set(0,height+3.5,-1.7);ring.rotation.set(i*.8,.7*i,0);g.add(ring);}
  }
 }
 if(b.id==='jail'){
  for(const x of [-2.5,2.5])for(let i=-2;i<=2;i++)box(g,0x3d4545,x+i*.16,1.85,z,.06,1.11,.08);
  for(const y of [1.4,2.3])for(const x of [-2.5,2.5])box(g,0x3d4545,x,y,z,.79,.09,.1);
 }
 if(b.id==='stables'){
  for(const x of [-3.6,3.6]){
   box(g,timber,x,1.25,z+.8,.22,2.5,.24);
   box(g,0x586c62,x,2.56,z+.6,2.5,.2,1.8);
   box(g,0xaf884f,x,.39,z+.42,1.55,.5,.62);
  }
 }
}

export function jailCell(g){
 for(let i=0;i<9;i++)tube(g,0x3d4545,1.02+i*.39,1.22,.12,.045,2.44);
 for(let i=0;i<9;i++)tube(g,0x3d4545,.98,1.22,-.27-i*.39,.045,2.44);
 for(const y of [.26,1.12,2.36])box(g,0x454b48,2.6,y,.12,3.25,.09,.09);
 for(const y of [.26,1.12,2.36])box(g,0x454b48,.98,y,-1.7,.09,.09,3.6);
 box(g,0x816443,3.6,.44,-1.9,.68,.13,1.36);
}

export function streetSign(g,name,x,y,z,angle=0){
 if(typeof document==='undefined')return;
 const sign=new T.Group();sign.position.set(x,y,z);sign.rotation.y=angle;g.add(sign);
 box(sign,timber,0,0,0,2.4,.49,.11);
 const canvas=document.createElement('canvas');canvas.width=384;canvas.height=80;
 const pen=canvas.getContext('2d');
 pen.fillStyle='#4e352c';pen.fillRect(0,0,384,80);
 pen.strokeStyle='#bf9c65';pen.lineWidth=4;pen.strokeRect(5,5,374,70);
 pen.fillStyle='#f4dca8';pen.font='bold 31px Georgia';pen.textAlign='center';pen.textBaseline='middle';pen.fillText(name,192,40,352);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const face=new T.Mesh(new T.PlaneGeometry(2.3,.48),new T.MeshBasicMaterial({map:tex}));
 face.position.z=.061;sign.add(face);
}

export function waterfront(scene,barrier){
 const quay=new T.Group(),fair=new T.Group();scene.add(quay,fair);
 const river=riverPaint(188,31,true);
 const water=new T.Mesh(new T.PlaneGeometry(31,188),river.material);
 water.rotation.x=-Math.PI/2;water.position.set(-71,.095,0);water.receiveShadow=true;quay.add(water);
 barrier(-74.85,0,23.3,210);
 for(const [start,end] of [[-105,-13.35],[-10.65,-1.35],[1.35,9.65],[12.35,105]]){
  barrier(-59.35,(start+end)/2,7.7,end-start);
 }
 const wake=new T.InstancedMesh(new T.PlaneGeometry(.07,1.1),new T.MeshBasicMaterial({color:0x9ac4bb,transparent:true,opacity:.42}),54);
 wake.frustumCulled=false;scene.add(wake);
 const ripple=new T.Object3D();ripple.rotation.x=-Math.PI/2;
 box(quay,stone,-53,.16,0,5,.32,39);
 for(const z of [-12,0,11]){
  for(let i=0;i<13;i++)box(quay,i%3?0x997251:0x755646,-56-i*.54,.25,z,.52,.2,2.7);
  for(const side of [-1,1])for(const x of [-56,-59.3,-62.5])tube(quay,timber,x,.59,z+side*1.35,.15,1.17);
 }
 for(const [x,z,c] of [[-64,-9,0x644b40],[-64,2,0x806048],[-64.6,14,0x574539]]){
  round(quay,c,x,.27,z,1.26,.38,2.74);
  round(quay,0x3f362d,x,.54,z,1.02,.06,2.34);
  for(const dz of [-.8,.7])box(quay,0xaa8960,x,.61,z+dz,1.82,.13,.32);
  tube(quay,timber,x,.98,z,.06,1.35);
 }
 for(const [x,z] of [[-54,-7],[-54,7],[-50,10],[-52,-10]]){
  box(quay,0x8b6947,x,.49,z,1.15,.65,1.08);barrier(x,z,1.15,1.08);
 }
 tube(quay,timber,-48,1.25,1.5,.13,2.5);
 streetSign(quay,'Lowwater Quay',-48,2.32,1.5,Math.PI/2);
 for(const [x,z] of [[-7,58],[8,57],[13,62],[-13,63]]){
  const cloth=x<0?0x814f56:0xa16b44;
  box(fair,timber,x,.32,z,3.1,.63,2.1);barrier(x,z,3.1,2.1);
  for(const dx of [-1.5,1.5])tube(fair,timber,x+dx,1.38,z,.07,2.75);
  box(fair,cloth,x,2.6,z,3.4,.24,2.36);
  for(const dx of [-1.25,-.42,.42,1.25])box(fair,0xe0c489,x+dx,2.61,z,.31,.25,2.39);
 }
 box(fair,0x573c47,-7,1.72,58.92,2.9,1.53,.15);
 for(const x of [-8.28,-5.72])box(fair,0x9a514b,x,1.66,57.13,.47,1.6,.12);
 streetSign(fair,'The Charter Pageant',-7,2.5,56.74,Math.PI);
 const puppet=new T.Group();puppet.position.set(-7,1.49,57.44);fair.add(puppet);
 tube(puppet,0x6a8075,0,-.17,0,.15,.35);
 round(puppet,0xbd9b6a,0,.08,0,.143,.16,.13);
 box(puppet,0xe3c68b,0,-.07,-.13,.17,.23,.045);
 for(const x of [-.12,.12])tube(puppet,0xc0a78d,x,.56,0,.008,.66);
 const tent=new T.Group();tent.position.set(2,0,64);fair.add(tent);
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,b=(i+1)*Math.PI/6,r=6;
  const vertices=[r*Math.sin(a),2.85,r*Math.cos(a),r*Math.sin(b),2.85,r*Math.cos(b),0,7.4,0];
  const panel=new T.BufferGeometry();panel.setAttribute('position',new T.Float32BufferAttribute(vertices,3));panel.computeVertexNormals();
  const mat=paintedMaterial(i%2?0xe6d4a6:0x985251).clone();mat.side=T.DoubleSide;
  const mesh=new T.Mesh(panel,mat);mesh.castShadow=true;tent.add(mesh);
  if(i===5||i===6)continue;
  const wall=box(tent,i%2?0xceba92:0x8d4a4b,(vertices[0]+vertices[3])/2,1.42,(vertices[2]+vertices[5])/2,3.16,2.85,.1);
  wall.rotation.y=(a+b)/2;
 }
 barrier(2,64,10.4,9);
 tube(tent,timber,0,4.06,0,.08,8.12);box(tent,0xb76b57,.48,7.96,0,.95,.32,.05);
 tube(fair,timber,-4,1.35,50,.13,2.7);
 streetSign(fair,'The Turning Fair',-4,2.4,50,Math.PI);
 return time=>{
  puppet.rotation.z=.13*Math.sin(time*4);puppet.position.y=1.49+Math.sin(time*7)*.065;
  for(let i=0;i<wake.count;i++){
   const z=-90+(i*13.31+time*.83)%180;
   ripple.position.set(-56.2-(i*3.57)%29,.107,z);
   ripple.scale.set(1,1+.55*Math.sin(i*5.3+time*.8),1);ripple.updateMatrix();
   wake.setMatrixAt(i,ripple.matrix);
  }
  river.update(time);
  wake.instanceMatrix.needsUpdate=true;
 };
}

export function streetAnimal(g,type,color){
 const rat=type==='rat',dog=type==='dog',legs=[];
 const scale=rat?.32:dog?1:.65;
 g.scale.setScalar(scale);
 round(g,color,0,.39,0,.23,.22,.52);
 round(g,color,0,.54,.46,.2,.21,.21);
 round(g,dog?0x9a593f:color,0,.47,.63,.14,.1,.15);
 round(g,0x372d2c,0,.5,.74,.065,.04,.035);
 for(const side of [-1,1]){
  const ear=new T.Mesh(new T.ConeGeometry(.088,.23,4),paintedMaterial(color));
  ear.position.set(side*.14,.72,.44);ear.rotation.z=side*(dog?.7:-.15);g.add(ear);
  for(const z of [-.26,.29]){
   const leg=round(g,color,side*.15,.2,z,.075,.22,.08);legs.push(leg);
  }
 }
 const tail=tube(g,rat?0xa68c82:color,0,.42,-.54,rat?.031:.051,.48);
 tail.rotation.x=-1;
 if(dog)tube(g,0x984a41,0,.48,.34,.18,.08).rotation.x=Math.PI/2;
 return (time,phase,waking)=>{tail.rotation.z=Math.sin(time*(dog?6:3)+phase)*.34;legs.forEach((leg,i)=>{leg.rotation.x=waking?Math.sin(time*9+phase+i*Math.PI*.9)*.45:0;});};
}
