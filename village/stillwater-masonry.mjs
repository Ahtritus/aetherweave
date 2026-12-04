import * as T from '../node_modules/three/build/three.module.js';
import { inkRandom } from './manga-brush.mjs';

// A bevel, a broken corner and a darker exposed edge are shared by slates and paving.
// Coordinates follow the underlying road or roof, so relief follows its grade.
function plates(){
 const xyz=[],tones=[];
 function tri(a,b,c,tone){
  xyz.push(...a,...b,...c);
  for(let i=0;i<9;i++)tones.push(tone);
 }
 return {
  add(corners,thickness,bevel,tone){
   const center=corners.reduce((c,p)=>c.map((v,i)=>v+p[i]/corners.length),[0,0,0]);
   const top=corners.map(p=>[p[0]+(center[0]-p[0])*bevel,p[1]+thickness,p[2]+(center[2]-p[2])*bevel]);
   for(let i=0;i<top.length;i++){
    const j=(i+1)%top.length;
    tri([center[0],center[1]+thickness+.004,center[2]],top[i],top[j],tone);
    tri(top[i],corners[i],corners[j],tone*.50);tri(top[i],corners[j],top[j],tone*.69);
   }
  },
  geometry(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   g.setAttribute('color',new T.Float32BufferAttribute(tones,3));
   g.computeVertexNormals();return g;
  }
 };
}

export function flagstones(road){
 const rng=inkRandom(163),batch=plates();
 const trail=new T.CatmullRomCurve3(road.map(([x,z])=>new T.Vector3(x,0,z)));
 const length=trail.getLength();
 function point(dist,side,y){
  const t=T.MathUtils.clamp(dist/length,0,1),p=trail.getPointAt(t),f=trail.getTangentAt(t);
  return [p.x+side*f.z,y,p.z-side*f.x];
 }
 let start=0;
 while(start<length-.1){
  const end=Math.min(length,start+.39+rng()*.49),width=1.36+.11*Math.sin(start*.83);
  let left=-width;
  while(left<width-.08){
   const right=Math.min(width,left+.48+rng()*.72);
   const a=left+.018,b=right-.018,c=start+.014,d=end-.015,chip=.04+rng()*.075;
   const y=.020+rng()*.009;
   const corners=[[a,c+chip],[a+chip,c],[b-.04,c+.015],[b,c+.09],[b,d-.08],[b-chip,d],[a+.06,d],[a,d-.06]];
   batch.add(corners.map(([side,dist])=>point(dist+(rng()-.5)*.039,side+(rng()-.5)*.036,y)),.013+rng()*.024,.065,.49+rng()*.43);
   left=right;
  }
  start=end;
 }
 return batch.geometry();
}

export function cottageSlates({w=5.7,d=5.4,h=3.75,rise=3.3,roof=.62}={}){
 const batch=plates(),rng=inkRandom(191);
 const run=w/2+.7,front=d/2+.7;
 function roofY(t){return h+rise*Math.pow(1-t,1.32)+Math.pow(t,8)*(.12+.26*roof);}
 for(const side of [-1,1])for(let row=0;row<14;row++){
  const high=row/14,low=Math.min(1,(row+1.18)/14);
  for(let col=-1;col<Math.ceil(front*2/.39);col++){
   const z=Math.max(-front,-front+(col+(row%2)*.5)*.39);
   const end=Math.min(front,-front+(col+1+(row%2)*.5)*.39-.012);
   if(end-z<.08)continue;
   const lip=(rng()-.5)*.028;
   const corners=[[high,z],[high,end],[low,end],[low+.004,end-.049],[low+.006,z+.046],[low-.008,z]];
   batch.add(corners.map(([t,v])=>[side*run*t,roofY(Math.min(t,1))+.052+lip*(t-high)*14,v]),.035,.09,.19+rng()*.31);
  }
 }
 return batch.geometry();
}

export function cottageJoinery(group,material){
 const rng=inkRandom(45);
 const timber=material(0x636363,'bark'),iron=material(0x343434,'paper');
 const positions=[],indices=[];
 function board(x0,x1,bottom,leftTop,rightTop,z){
  const base=positions.length/3;
  for(const depth of [z-.055,z]){
   positions.push(x0,bottom,depth,x1,bottom,depth,x1,rightTop,depth,x0,leftTop,depth);
  }
  for(const i of [4,5,6,4,6,7,1,0,4,1,4,5,0,3,7,0,7,4,2,1,5,2,5,6,3,2,6,3,6,7])indices.push(base+i);
 }
 const archHeight=x=>1.80+Math.sqrt(Math.max(0,.81**2-x*x));
 for(let i=0;i<9;i++){
  const x=-.81+i*.18;
  board(x+.009,x+.172,.06,archHeight(x+.009),archHeight(x+.172),2.78+rng()*.012);
 }
 function join(geometry,ink){
  const mesh=new T.Mesh(geometry,ink);mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);return mesh;
 }
 const door=new T.BufferGeometry();door.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 door.setIndex(indices);door.computeVertexNormals();join(door,timber);
 const strap=new T.BoxGeometry(.60,.073,.038);
 for(const y of [.52,1.67])join(strap,iron).position.set(-.48,y,2.815);
 join(new T.TorusGeometry(.067,.015,7,18),iron).position.set(.55,1.11,2.825);
 const staves=new T.LatheGeometry([[.31,0],[.36,.09],[.416,.40],[.422,.62],[.37,.97],[.33,1.05]].map(([x,y])=>new T.Vector2(x,y)),18);
 const lid=new T.CylinderGeometry(.325,.326,.035,18);
 for(const [x,z,size] of [[-2.42,3.31,1.03],[-3.08,2.97,.76]]){
  const barrel=join(staves,timber);barrel.position.set(x,.02,z);barrel.scale.setScalar(size);
  const top=join(lid,timber);top.scale.setScalar(size);top.position.set(x,1.05*size+.02,z);
  for(const [r,y] of [[.38,.15],[.422,.67],[.365,.975]]){
   const hoop=join(new T.CylinderGeometry(r,r,.043,18,1,true),iron);
   hoop.scale.setScalar(size);hoop.position.set(x,y*size+.02,z);
  }
 }
 // Patches of brick exposed in chipped plaster, baked once on a transparent decal.
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=640;
 const pen=canvas.getContext('2d');
 for(const [cx,cy,sx,sy] of [[130,535,115,77],[893,490,91,65],[741,112,72,43],[304,280,48,24]]){
  pen.save();pen.beginPath();
  for(let j=0;j<32;j++){
   const a=j*Math.PI/16,r=.70+rng()*.34,x=cx+Math.cos(a)*sx*r,y=cy+Math.sin(a)*sy*r;
   if(j)pen.lineTo(x,y);else pen.moveTo(x,y);
  }
  pen.closePath();pen.clip();pen.fillStyle='#606060';pen.fillRect(cx-sx,cy-sy,2*sx,2*sy);
  for(let row=-5;row<6;row++)for(let col=-5;col<6;col++){
   const x=cx+col*35+(row%2)*17,y=cy+row*15,gray=105+Math.round(rng()*46);
   pen.fillStyle='rgb('+[gray,gray,gray].join(',')+')';pen.fillRect(x+1,y+1,32,12);
   pen.fillStyle='#bcbcbc';pen.fillRect(x+2,y+1,29,1.4);
  }
  pen.restore();
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const wall=new T.Mesh(new T.PlaneGeometry(5.7,3.65),new T.MeshBasicMaterial({map,alphaTest:.4}));
 wall.position.set(0,1.9,2.851);group.add(wall);
}
