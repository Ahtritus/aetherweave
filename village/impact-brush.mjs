import * as T from '../node_modules/three/build/three.module.js';

// One tapered stroke for the leading edge of an impact. Repeat with shorter
// radii for the broken trailing marks. Local +Z is the incoming direction.
const positions=[],indices=[];
for(let i=0;i<=32;i++){
 const u=i/32,angle=(u-.5)*2.9;
 const taper=Math.sin(u*Math.PI)**.65;
 for(const side of [-1,1]){
  const radius=1+side*taper*(.08+.021*Math.sin(i*1.9));
  positions.push(Math.sin(angle)*radius,.06+taper*.23+side*taper*.07,Math.cos(angle)*radius);
 }
 if(i){const a=i*2;indices.push(a-2,a-1,a,a-1,a+1,a);}
}
const ribbon=new T.BufferGeometry();
ribbon.setAttribute('position',new T.Float32BufferAttribute(positions,3));
ribbon.setIndex(indices);

export function impactBrush(color,scale){
 const group=new T.Group();
 for(const [size,offset,tint] of [[1.10,-.06,0x283d51],[1,0,color],[.85,.08,0xffedaf],[.58,-.28,color]]){
  const ink=new T.MeshBasicMaterial({color:tint,side:T.DoubleSide,transparent:true,depthWrite:false});
  const stroke=new T.Mesh(ribbon,ink);
  stroke.scale.setScalar(size);stroke.position.z=offset;group.add(stroke);
 }
 return {
  group,
  update(age){
   const k=1-(1-age)**2;
   group.scale.setScalar(scale*(.38+1.42*k));
   group.position.z=(k-.28)*scale*.8;
   for(const mark of group.children)mark.material.opacity=(1-age**1.4)*.93;
  },
  dispose(){for(const mark of group.children)mark.material.dispose();}
 };
}
