import * as T from '../node_modules/three/build/three.module.js';

export function contactSplash(event){
 const water=event.resource==='WATER',fire=event.resource==='HEAT',group=new T.Group();
 const tint=water?0x75e3ff:fire?0xff9b32:0xc5fff0;
 const ink=new T.MeshBasicMaterial({color:tint,transparent:true,opacity:1,side:T.DoubleSide,depthWrite:false,toneMapped:false});
 const rays=[],positions=[];
 for(let i=0;i<18;i++){
  const a=i*2.39996,r=.40+(i%5)*.13,width=.032+(i%3)*.02;
  const x=Math.cos(a),z=Math.sin(a);
  positions.push(x*.12,0,z*.12,x*r-z*width,.04,z*r+x*width,x*(r+.27),0,z*(r+.27));
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 const stain=new T.Mesh(geometry,new T.MeshBasicMaterial({color:water?0x414141:0x242424,transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false}));
 stain.position.y=.055;group.add(stain);
 const wave=new T.Mesh(new T.RingGeometry(.88,1,64),ink);wave.rotation.x=-Math.PI/2;wave.position.y=.065;group.add(wave);
 const droplet=new T.SphereGeometry(1,7,5);
 for(let i=0;i<16;i++){
  const mesh=new T.Mesh(droplet,ink);group.add(mesh);rays.push(mesh);
 }
 if(event.y>.20){
  group.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-(event.dx||0),0,-(event.dz||1)).normalize());
 }
 const radius=Math.max(.75,event.radius||1);
 return {group,update(age,reduced){
  const expand=1-(1-age)**3;
  wave.scale.setScalar((.16+expand*1.8)*radius);
  stain.scale.setScalar((.5+expand*.85)*radius);
  stain.material.opacity=(1-age)*.52;
  ink.opacity=(1-age)**.8;
  for(const [i,mesh] of rays.entries()){
   const a=i*2.4,travel=(.3+i%5*.14)*(reduced?.4:expand)*radius;
   mesh.position.set(Math.cos(a)*travel,.06+(reduced?0:Math.sin(age*Math.PI))*(.44+i%4*.19),Math.sin(a)*travel);
   const squash=Math.max(.018,(1-age)*.075);
   mesh.scale.set(squash,water?squash*(2.2-age):squash*.75,fire?squash*3:squash);
   mesh.rotation.set(a,age*5,a*.5);
  }
 }};
}
