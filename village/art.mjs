import {cottageSlates} from './stillwater-masonry.mjs';
import {mangaEdition,drawnMaterial,inkRamp} from './book-ink.mjs';
import {grove,fieldMeadow} from './stillwater-plants.mjs';
import * as T from '../node_modules/three/build/three.module.js';
import {paintSurface,surfaceSeed} from './brush-profiles.mjs';
import {foliageBand,grassWind,movingLeaves,windFor} from './vegetation.mjs';
import {random} from './world.mjs';
const mats=new Map(),textures=new Map();
const outline=new T.Shape();outline.moveTo(-.44,-.48);outline.lineTo(.44,-.48);outline.quadraticCurveTo(.48,-.48,.48,-.44);outline.lineTo(.48,.44);outline.quadraticCurveTo(.48,.48,.44,.48);outline.lineTo(-.44,.48);outline.quadraticCurveTo(-.48,.48,-.48,.44);outline.lineTo(-.48,-.44);outline.quadraticCurveTo(-.48,-.48,-.44,-.48);
const cube=new T.ExtrudeGeometry(outline,{depth:.96,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:1,steps:1,curveSegments:2});cube.center();
const sphere=new T.SphereGeometry(1,24,16),cyl=new T.CylinderGeometry(.88,1,1,20);

export function paintedMaterial(color,kind='brush'){
 const key=color+':'+kind;if(mats.has(key))return mats.get(key);
 if(mangaEdition&&kind!=='roof'){const ink=drawnMaterial(color,kind);mats.set(key,ink);return ink;}
 let tex=textures.get(kind);
 if(!tex&&typeof document!=='undefined'){
  const noise=random(surfaceSeed(kind));
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const c=canvas.getContext('2d');
  c.fillStyle=kind==='grass'?'#bcc3a2':kind==='cobble'?'#a5a39a':'#dbd8cd';c.fillRect(0,0,256,256);
  for(let i=0;i<700;i++){const x=noise()*256,y=noise()*256;c.fillStyle=i%2?'#ffffff12':'#1c281c0c';c.fillRect(x,y,2+noise()*25,1+noise()*7);}
  if(kind==='grass'||kind==='foliage')for(let i=0;i<4500;i++){
   const x=noise()*256,y=noise()*256;
   c.fillStyle=['#2637302b','#d1cc8b65','#47765d4d','#f7dfa344'][i%4];
   c.fillRect(x,y,1+noise()*2,1+noise()*4);
  }
  if(kind==='wood')for(let i=0;i<34;i++){c.strokeStyle=i%3?'#59452a35':'#fff5ca38';c.lineWidth=.7+noise()*2;c.beginPath();const x=i*8;c.moveTo(x,0);for(let y=0;y<=256;y+=16)c.lineTo(x+Math.sin(y*.05+i)*3,y);c.stroke();}
  if(kind==='roof')for(let row=0;row<8;row++)for(let col=-1;col<8;col++){
   const x=col*40+(row%2)*20,y=row*34;c.fillStyle=noise()>.5?'#ffffff17':'#15263815';c.fillRect(x+1,y+1,38,31);c.strokeStyle='#11213565';c.lineWidth=2;c.strokeRect(x,y,40,34);c.strokeStyle='#fff5ce65';c.beginPath();c.moveTo(x+2,y+3);c.lineTo(x+35,y+3);c.stroke();
  }
  if(kind==='stone'||kind==='cobble')for(let row=-1;row<9;row++)for(let col=-1;col<7;col++){
   const x=col*46+(row%2)*23,y=row*34;c.fillStyle=noise()>.4?'#d2cebd':'#b7b8a7';c.beginPath();c.moveTo(x+4,y+3);c.lineTo(x+41,y+1);c.lineTo(x+44,y+27);c.lineTo(x+36,y+31);c.lineTo(x+3,y+29);c.closePath();c.fill();c.strokeStyle='#e7e3d170';c.lineWidth=2;c.beginPath();c.moveTo(x+5,y+5);c.lineTo(x+39,y+3);c.stroke();
  }
  // Bake marks into the surface UVs so they stay attached during camera motion.
  if(['grass','foliage','cobble','stone','roof'].includes(kind)){
   const organic=kind==='grass'||kind==='foliage';
   const count=organic?1800:950;
   for(let i=0;i<count;i++){
    const x=noise()*256,y=noise()*256;
    const flow=Math.sin(x*.027)+Math.cos(y*.033);
    const length=organic?2+noise()*7:1+noise()*2;
    const dx=organic?length*(.28+.25*flow):length;
    const dy=organic?-length:kind==='roof'?-length*.65:0;
    c.strokeStyle=organic?(i%4?'#223f3d52':'#a6c3a37d'):(i%3?'#382e4357':'#ebe3cb95');
    c.lineWidth=organic?.85:1;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke();
    if(i%6===0)c.fillRect(x+dx+1,y+dy-1,1,1);
   }
  }
  paintSurface(c,kind);
  tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.anisotropy=4;textures.set(kind,tex);
 }
 const m=new T.MeshStandardMaterial({name:kind,color,map:tex||null,bumpMap:tex||null,bumpScale:kind==='stone'||kind==='cobble'?.075:.028,roughness:.95});mats.set(key,m);return m;
}
export function piece(g,geo,color,x,y,z,w,h,d){const m=new T.Mesh(geo,paintedMaterial(color));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
export const box=(g,c,x,y,z,w,h,d)=>piece(g,cube,c,x,y,z,w,h,d);
export const round=(g,c,x,y,z,w,h,d)=>piece(g,sphere,c,x,y,z,w,h,d);
export const tube=(g,c,x,y,z,r,h)=>piece(g,cyl,c,x,y,z,r,h,r);
const oak=0x715342,stone=0xbab09e,plaster=0xe3cfb4;
function textured(mesh,color,kind){mesh.material=paintedMaterial(color,kind);return mesh;}
function beam(g,a,b,r=.1,color=oak){const from=new T.Vector3(...a),to=new T.Vector3(...b),v=to.clone().sub(from);const m=new T.Mesh(cyl,paintedMaterial(color,'wood'));m.scale.set(r,v.length(),r);m.position.copy(from.add(to).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());m.castShadow=true;g.add(m);return m;}
function archShape(width,height){const s=new T.Shape(),r=width/2,y=height-r;s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,y);s.absarc(0,y,r,0,Math.PI,false);s.closePath();return s;}
const windowParts=new Map();
function windowTemplate(shallow){
 if(windowParts.has(shallow))return windowParts.get(shallow);
 const group=new T.Group();
 const frame=new T.Mesh(new T.ExtrudeGeometry(archShape(1.1,1.55),{depth:.14,bevelEnabled:true,bevelSize:.04,bevelThickness:.03,bevelSegments:1,steps:1,curveSegments:10}),paintedMaterial(oak,'wood'));group.add(frame);
 const pane=new T.Mesh(new T.ShapeGeometry(archShape(.84,1.32)),new T.MeshStandardMaterial({color:0xd8ab57,emissive:0xcf8b32,emissiveIntensity:.77,roughness:.7}));pane.position.set(0,.08,.18);group.add(pane);
 box(group,0x876039,0,.65,.23,.065,1.18,.065);box(group,0x876039,0,.63,.23,.8,.06,.06);
 for(const side of [-1,1]){const shutter=textured(box(group,0x476c71,side*.73,.55,.08,.32,1.15,.12),0x476c71,'wood');shutter.rotation.y=side*.22;}
 textured(box(group,0x765132,0,-.03,.28,1.45,.15,.47),0x765132,'wood');
 if(!shallow)for(const [i,colour] of [0x6e9055,0x7a9d52,0xa595bc,0xe6c47a].entries()){
  piece(group,windowPlant,colour,-.5+i*.33,.1,.33,.17,.16,.16);
 }
 const parts=group.children.map(mesh=>{
  mesh.updateMatrix();
  const geometry=mesh.geometry.clone().applyMatrix4(mesh.matrix);
  if(shallow)geometry.scale(1,1,.44);
  return {geometry,material:mesh.material,castShadow:mesh.castShadow,receiveShadow:mesh.receiveShadow};
 });
 windowParts.set(shallow,parts);return parts;
}
const windowPlant=new T.SphereGeometry(1,10,7);
function placeWindows(shell,windows){
 const transform=new T.Object3D();
 for(const shallow of [false,true]){
  const placements=windows.filter(window=>window.shallow===shallow);
  if(!placements.length)continue;
  for(const part of windowTemplate(shallow)){
   const mesh=new T.InstancedMesh(part.geometry,part.material,placements.length);
   mesh.castShadow=part.castShadow;mesh.receiveShadow=part.receiveShadow;
   placements.forEach(({x,y,z,angle},index)=>{
    transform.position.set(x,y,z);transform.rotation.y=angle;transform.updateMatrix();
    mesh.setMatrixAt(index,transform.matrix);
   });
   mesh.name='Façade window';mesh.computeBoundingSphere();shell.add(mesh);
  }
 }
}
function banner(g,x,y,z,color){
 const shape=new T.Shape();shape.moveTo(-.43,0);shape.lineTo(.43,0);shape.lineTo(.37,-1.2);shape.lineTo(0,-1.55);shape.lineTo(-.37,-1.2);shape.closePath();
 const flag=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:1}));flag.position.set(x,y,z);flag.name='hanging-banner';g.add(flag);
 beam(g,[x-.55,y+.08,z],[x+.55,y+.08,z],.045,0xc3a354);
 const emblem=new T.Mesh(new T.CircleGeometry(.14,4),new T.MeshStandardMaterial({color:0xf4d88d,side:T.DoubleSide}));emblem.position.set(0,-.57,.02);emblem.rotation.z=Math.PI/4;flag.add(emblem);
}
export function house(g,b,{book=false,shallow={}}={}){
 const {w,d}=b,h=b.id==='manor'?4.7:3.75,rise=b.id==='guild'?3.9:3.3;
 const shell=new T.Group(),roomFrame=new T.Group();g.add(shell);
 const windows=[];
 const placeWindow=(x,y,z,angle,shallow)=>windows.push({x,y,z,angle,shallow:!!shallow});
 textured(box(g,stone,0,.03,0,w,.08,d),stone,'stone');
 const flagstone=book&&['smith','temple','hall','court','jail'].includes(b.id);
 if(flagstone){
  const color=b.id==='smith'?0x79746c:0xa39a82;
  const columns=Math.ceil(w/2),rows=Math.ceil(d/1.65);
  for(let row=0;row<rows;row++)for(let column=0;column<columns;column++){
   const tile=[color,color-0x090703,color-0x060506][(row*7+column*11)%3];
   textured(box(g,tile,(column+.5)*w/columns-w/2,.077,(row+.5)*d/rows-d/2,w/columns-.032,.018,d/rows-.032),tile,'stone');
  }
 }else for(let i=0;i<8;i++){
  const color=book?[0xb99a6d,0xad8b61,0xc1a277][(i+(b.roof>.5?1:0))%3]:0xbd9a66;
  textured(box(g,color,(i+.5)*w/8-w/2,.077,0,w/8-.018,.018,d-.12),color,'wood');
 }
 const half=(w-1.65)/2;
 for(const side of [-1,1]){
  textured(box(roomFrame,stone,side*w/2,.22,0,.3,.44,d),stone,'stone');textured(box(roomFrame,stone,side*(half/2+.825),.22,d/2,half,.44,.3),stone,'stone');
  textured(box(shell,plaster,side*w/2,h/2,0,.28,h,d),plaster,'plaster');
  for(const z of [-d/2,0,d/2])beam(shell,[side*w/2,.2,z],[side*(w/2+.05),h,z],.14);
  beam(shell,[side*w/2,h-.12,-d/2],[side*w/2,h-.12,d/2],.16);
  textured(box(shell,plaster,side*(half/2+.825),h/2,d/2,half,h,.24),plaster,'plaster');
  placeWindow(side*(w/2+.16),1.25,0,side*Math.PI/2,side<0?shallow.west:shallow.east);
 }
 textured(box(shell,plaster,0,h/2,-d/2,w,h,.28),plaster,'plaster');textured(box(roomFrame,stone,0,.22,-d/2,w,.44,.28),stone,'stone');
 for(const side of [-1,1]){placeWindow(side*w*.27,1.15,-d/2-.16,Math.PI,shallow.back);beam(shell,[side*w*.46,.2,-d/2-.16],[side*w*.46,h,-d/2-.16],.13);}
 textured(box(shell,plaster,0,h-.55,d/2,1.8,1.1,.25),plaster,'plaster');
 // A genuine arched opening, with a matching walkable doorway.
 for(const side of [-1,1])for(let i=0;i<4;i++)textured(box(shell,stone,side*.98,.24+i*.45,d/2+.09,.3,.43,.34),stone,'stone');
 for(let i=0;i<12;i++){
  const a=i*Math.PI/12,b=(i+1)*Math.PI/12,shape=new T.Shape();shape.moveTo(Math.cos(a)*.825,1.82+Math.sin(a)*.825);shape.lineTo(Math.cos(a)*1.12,1.82+Math.sin(a)*1.12);shape.absarc(0,1.82,1.12,a,b,false);shape.lineTo(Math.cos(b)*.825,1.82+Math.sin(b)*.825);shape.absarc(0,1.82,.825,b,a,true);shape.closePath();
  const voussoir=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.3,bevelEnabled:false,curveSegments:2}),paintedMaterial(i%2?stone:0xc9ba97,'stone'));voussoir.position.z=d/2-.06;shell.add(voussoir);
 }
 for(const side of [-1,1]){
  const x=side*(half/2+.825);placeWindow(x,1.15,d/2+.16,0,shallow.front);
  beam(shell,[side*.94,.12,d/2+.15],[side*(w/2-.13),h-.2,d/2+.15],.095);
  beam(shell,[side*(w/2-.1),.15,d/2+.15],[side*(w/2-.1),h,d/2+.15],.15);
  for(let i=0;i<Math.ceil(w/2);i++)textured(box(shell,i%2?0xb9ac8b:0xc8b995,side*(1.26+i*.77),.26,d/2+.18,.73,.43,.36),stone,'stone');
 }
 placeWindows(shell,windows);
 beam(shell,[-w/2,h,d/2+.15],[w/2,h,d/2+.15],.19);
 const roofColor=b.id==='guild'?0x3f6794:b.id==='manor'?0x536895:b.id==='apothecary'?0x52716d:b.roof>.79?0x61747a:b.roof>.46?0xb57450:0xa46246;
 const run=w/2+.7,front=d/2+.7,roofY=t=>h+rise*Math.pow(1-t,1.32)+Math.pow(t,8)*(.12+.26*b.roof);
 for(const side of [-1,1]){
  const pos=[],uv=[],indices=[];
  for(let i=0;i<=12;i++){const t=i/12;for(const z of [-front,front]){pos.push(side*t*run,roofY(t),z);uv.push(t*2.2,z<0?0:2.8);}}
  for(let i=0;i<12;i++){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
  const mat=paintedMaterial(roofColor,'roof').clone();mat.side=T.DoubleSide;const roof=new T.Mesh(geo,mat);roof.castShadow=true;roof.receiveShadow=true;shell.add(roof);
  for(const z of [-front,front])for(let i=0;i<12;i++)beam(shell,[side*i/12*run,roofY(i/12)+.03,z],[side*(i+1)/12*run,roofY((i+1)/12)+.03,z],.105,0x775336);
 }
 if(mangaEdition){
  const roofInk=drawnMaterial(0xb4b4b4,'slate');roofInk.vertexColors=true;roofInk.side=T.DoubleSide;
  const slates=new T.Mesh(cottageSlates({w,d,h,rise,roof:b.roof}),roofInk);
  slates.castShadow=slates.receiveShadow=true;shell.add(slates);
 }
 // Curved gables fill the roof, with exposed decorative trusses.
 for(const z of [-d/2,d/2]){
  const shape=new T.Shape();shape.moveTo(-w/2,0);shape.lineTo(w/2,0);for(let i=12;i>=0;i--)shape.lineTo(i/12*w/2,rise*Math.pow(1-i/12,1.32));for(let i=1;i<=12;i++)shape.lineTo(-i/12*w/2,rise*Math.pow(1-i/12,1.32));shape.closePath();
  const mat=paintedMaterial(plaster,'plaster').clone();mat.side=T.DoubleSide;const face=new T.Mesh(new T.ShapeGeometry(shape),mat);face.position.set(0,h,z);shell.add(face);
  beam(shell,[0,h,z+.1],[0,h+rise,z+.1],.12);beam(shell,[-w/2,h,z+.1],[0,h+rise-.2,z+.1],.08);beam(shell,[w/2,h,z+.1],[0,h+rise-.2,z+.1],.08);
 }
 beam(shell,[0,h+rise+.03,-front-.1],[0,h+rise+.03,front+.1],.16,0x9b7443);
 // The round attic window and hanging crest break up the long front wall.
 const attic=new T.Mesh(new T.TorusGeometry(.38,.075,6,24),paintedMaterial(oak,'wood'));attic.position.set(0,h+1.12,d/2+.15);shell.add(attic);const glass=new T.Mesh(new T.CircleGeometry(.32,24),new T.MeshStandardMaterial({color:0xe3bd63,emissive:0xa56a23,emissiveIntensity:.65}));glass.position.set(0,h+1.12,d/2+.17);shell.add(glass);
 banner(shell,w/2-.65,h-.2,d/2+.31,roofColor);
 const flue=box(shell,0x826d53,-w*.29,h+2.8,-d*.22,1.02,.2,1.04);
 textured(box(shell,stone,-w*.29,h+1.2,-d*.22,.8,3.1,.85),stone,'stone');
 if(!book){
  const shelf=box(roomFrame,oak,-w*.23,.96,-d/2+.28,1.9,.13,.44);
  for(let i=0;i<4;i++)tube(roomFrame,[0xc69a63,0x829e94,0x927785,0xbba05e][i],shelf.position.x-.66+i*.43,1.2,-d/2+.28,.11,.31);
 }
 return {shell,roomFrame,chimney:{x:b.x+flue.position.x,y:flue.position.y+.1,z:b.z+flue.position.z}};
}
export function table(g){textured(box(g,oak,0,.91,0,2.5,.16,.85),oak,'wood');for(const x of [-1,1])for(const z of [-.3,.3])beam(g,[x,0,z],[x*.95,.85,z],.09);}
export function person(g,shade){
 const legs=[];for(const x of [-.15,.15]){const leg=new T.Group();leg.position.set(x,.8,0);g.add(leg);round(leg,0x574a39,0,-.31,0,.13,.36,.14);round(leg,0x473629,0,-.66,.07,.15,.17,.24);tube(leg,0x72513a,0,-.56,0,.14,.18);legs.push(leg);}
 const points=[new T.Vector2(.29,0),new T.Vector2(.24,.28),new T.Vector2(.37,.58),new T.Vector2(.3,.7),new T.Vector2(.13,.77)];const tunic=new T.Mesh(new T.LatheGeometry(points,12),paintedMaterial(shade));tunic.position.y=.68;tunic.scale.z=.7;tunic.castShadow=true;g.add(tunic);
 tube(g,0x503f2e,0,.96,0,.263,.12);box(g,0xc6a35a,0,.96,.196,.12,.1,.05);round(g,0xe2bc91,0,1.67,.015,.205,.25,.19);round(g,0xb98b65,0,1.62,.2,.055,.07,.08);
 for(const s of [-1,1]){round(g,0xd8ac80,s*.205,1.68,0,.055,.09,.06);round(g,0xf7ebd0,s*.078,1.73,.178,.045,.027,.015);round(g,0x39423c,s*.078,1.73,.191,.016,.021,.009);const brow=box(g,0x594631,s*.08,1.78,.18,.095,.025,.03);brow.rotation.z=s*-.1;}
 round(g,0x5b4835,0,1.87,-.015,.217,.105,.2);round(g,0x5b4835,-.15,1.81,-.04,.08,.14,.15);round(g,0x5b4835,.15,1.81,-.04,.08,.14,.15);
 const arms=[];for(const s of [-1,1]){const arm=new T.Group();arm.position.set(s*.33,1.34,0);g.add(arm);round(arm,shade,0,-.04,0,.17,.17,.17);round(arm,shade,0,-.22,0,.115,.25,.11);tube(arm,0xb1945f,0,-.36,0,.12,.08);round(arm,0xd8ac80,0,-.44,.02,.09,.11,.085);round(arm,0xd8ac80,-s*.055,-.43,.075,.04,.06,.04);arms.push(arm);}
 return {arms,legs};
}
export function terrain(scene,r){
 const landMat=paintedMaterial(0xa3a76b,'grass').clone();if(landMat.map){landMat.map=landMat.map.clone();landMat.map.repeat.set(34.65,25.2);landMat.map.needsUpdate=true;}
 const land=new T.Mesh(new T.PlaneGeometry(330,240),landMat);land.rotation.x=-Math.PI/2;land.receiveShadow=true;scene.add(land);
 for(const road of [true,false]){const mat=paintedMaterial(0xc2b99b,'cobble').clone();if(mat.map){mat.map=mat.map.clone();mat.map.repeat.set(road?69.3:50.4,1.2);mat.map.needsUpdate=true;}const lane=new T.Mesh(new T.PlaneGeometry(road?330:240,4.6),mat);lane.rotation.x=-Math.PI/2;if(!road)lane.rotation.z=Math.PI/2;lane.position.y=road?.025:.03;// The two roads taper into the slate footpaths at the town common.
 lane.material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 roadPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nroadPosition=(modelMatrix*vec4(position,1.)).xz;');
  shader.fragmentShader='varying vec2 roadPosition;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(max(abs(roadPosition.x),abs(roadPosition.y))<15.5+sin(roadPosition.x+roadPosition.y)*.45)discard;');
 };lane.receiveShadow=true;scene.add(lane);}
 const flowers=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),paintedMaterial(0xffffff),220),m=new T.Object3D();
 for(let i=0;i<flowers.count;i++){const x=(r()-.5)*85,z=(r()-.5)*70;m.position.set(x,.11,z);m.scale.set(.09,.12,.09);if(Math.abs(x)<3||Math.abs(z)<3||Math.abs(x)<24&&Math.abs(z)<20)m.scale.setScalar(0);m.updateMatrix();flowers.setMatrixAt(i,m.matrix);flowers.setColorAt(i,new T.Color(i%4?0x6b864c:0xc2a2d3));}scene.add(flowers);return land;
}
export function meadowGrass(scene,r,groundWaves,keepClear=()=>false,layout){
 if(mangaEdition)return fieldMeadow(scene,inkRamp,r,keepClear,layout);

 const vertices=[],bladeColors=[],indices=[];
 for(let blade=0;blade<5;blade++){
  const x=(r()-.5)*.33,z=(r()-.5)*.28,w=.019+r()*.023,h=.21+r()*.42;
  const angle=blade*2.399963,dx=Math.cos(angle)*w,dz=Math.sin(angle)*w;
  const leanX=Math.cos(angle+.6)*.17,leanZ=Math.sin(angle+.6)*.17;
  const start=vertices.length/3;
  vertices.push(x-dx,0,z-dz,x+dx,0,z+dz,x-dx*.57+leanX*.34,h*.57,z-dz*.57+leanZ*.34,
   x+dx*.57+leanX*.34,h*.57,z+dz*.57+leanZ*.34,x+leanX,h,z+leanZ);
  bladeColors.push(.43,.54,.51,.49,.59,.50,.79,.93,.70,.72,.87,.62,1.15,1.15,.81);
  indices.push(start,start+1,start+2,start+1,start+3,start+2,start+2,start+3,start+4);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);
 geometry.setAttribute('color',new T.Float32BufferAttribute(bladeColors,3));geometry.computeVertexNormals();
 const material=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:1,vertexColors:true});
 material.onBeforeCompile=shader=>{
  // Thin grass transmits sky light on both faces, especially at the tips.
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',
   '#include <normal_fragment_maps>\nnormal=normalize(mix(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz,.78));');
  grassWind(shader,windFor(scene),groundWaves);
 };
 const transform=new T.Object3D(),color=new T.Color(),patches=[];
 function patch(cx,cz,width,depth,count,forest,common=false){
  const grass=new T.InstancedMesh(geometry,material,count);
  let written=0;
  const shades=forest?[0x405f4d,0x516f58,0x7d8560,0x476966]:[0x6c804c,0x82935a,0xa08d59,0x607d66];
  for(let i=0;i<count;i++){
   const x=cx+(r()-.5)*width,z=cz+(r()-.5)*depth;
   if(common&&Math.min(Math.abs(z-1.65*Math.sin(x*.24)),Math.abs(x-1.65*Math.sin(z*.24)))<.7+r()*.55)continue;
   const drift=.44+.29*Math.sin(x*.81+Math.cos(z*.52))+.24*Math.sin(z*1.17);
   if(r()>drift+.25||keepClear(x,z))continue;
   const size=.42+r()*.64;
   transform.position.set(x,.012,z);
   transform.rotation.y=r()*Math.PI*2;
   transform.scale.set(size,(forest?.95:.63)*size,size);
   transform.updateMatrix();
   grass.setMatrixAt(written,transform.matrix);
   grass.setColorAt(written++,color.setHex(shades[i%shades.length]));
  }
  grass.count=written;grass.receiveShadow=true;grass.computeBoundingSphere();
  if(grass.boundingSphere)grass.boundingSphere.radius+=.9;
  scene.add(grass);patches.push({grass,cx,cz,count:written,band:2});
 }
 if(layout){for(const area of layout)patch(...area);}
 else{
  for(let x=-16;x<=16;x+=8)for(let z=-16;z<=16;z+=8)patch(x,z,8,8,750,true,true);
  for(const [x,z] of [[-6,-9],[8,-12],[-21,5],[23,4],[33,18],[38,8],[38,-12]])patch(x,z,4,3,120,false);
  for(let x=53;x<=123;x+=10){patch(x,-5.75,8,4.4,260,true);patch(x,12.8,8,3.8,200,true);}
 }
 return (camera,detail)=>{
  for(const patch of patches){
   const distance=Math.hypot(patch.cx-camera.x,patch.cz-camera.z,camera.y*.35);
   patch.band=foliageBand(distance,patch.band,detail);
   patch.grass.visible=patch.band>0;
   patch.grass.count=patch.band===2?patch.count:Math.ceil(patch.count*.28);
  }
 };
}
export function riverbank(scene,addBarrier,x,z,width,depth,height){
 const geometry=new T.PlaneGeometry(width,depth,32,24).rotateX(-Math.PI/2);
 const positions=geometry.attributes.position,colors=[];
 const soil=new T.Color(0x84956e),stone=new T.Color(0x647973),moss=new T.Color(0x9ea174),color=new T.Color();
 for(let i=0;i<positions.count;i++){
  const u=positions.getX(i)/(width*.5),v=positions.getZ(i)/(depth*.5);
  const edge=Math.max(0,1-(u*u+v*v));
  const waviness=.82+.11*Math.sin(u*6.6+v*2.9)+.07*Math.cos(v*9.8-u*4.7);
  const elevation=height*edge**1.62*waviness-.045;
  positions.setY(i,elevation);
  color.copy(soil).lerp(stone,T.MathUtils.smoothstep(elevation,.18,height*.66));
  const strata=.5+.5*Math.sin(elevation*27+u*2.4+v*1.5);
  color.lerp(moss,strata*.30*T.MathUtils.smoothstep(elevation,.05,.4));
  colors.push(color.r,color.g,color.b);
 }
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geometry.computeVertexNormals();
 const material=paintedMaterial(0xffffff,'grass').clone();material.flatShading=false;material.vertexColors=true;
 const bank=new T.Mesh(geometry,material);
 bank.position.set(x,0,z);
 bank.castShadow=bank.receiveShadow=true;
 scene.add(bank);
 addBarrier(x,z,width*.61,depth*.56);
}

function weatheredSurface(geometry,phase,amount){
 const p=geometry.getAttribute('position');
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const broad=Math.sin(x*3.3-z*3.6+phase)*Math.cos(y*4.6+phase*.57);
  const small=Math.sin(x*8.7+y*8.1+z*8.4+phase);
  const scale=1+amount*(broad*.68+small*.32);
  p.setXYZ(i,x*scale,y*scale,z*scale);
 }
 geometry.computeVertexNormals();geometry.computeBoundingBox();
 return geometry;
}

const stoneShapes=[.31,2.95,4.72].map(phase=>weatheredSurface(new T.SphereGeometry(1,11,7),phase,.32));
export function groundStones(scene,rows,seed){
 const poses=new T.Object3D(),shade=new T.Color(),rng=random(seed);
 const colors=[0x757d70,0x9b9687,0x6a736f,0x7b786b,0x8b8d85];
 const groups=stoneShapes.map(()=>[]);
 for(const row of rows)groups[Math.floor(rng()*groups.length)].push(row);
 for(const [variant,group] of groups.entries()){
  if(!group.length)continue;
  const mesh=new T.InstancedMesh(stoneShapes[variant],paintedMaterial(0xffffff,'slate'),group.length);
  mesh.castShadow=mesh.receiveShadow=true;
  for(const [i,{x,y,z,w,h,d,color}] of group.entries()){
   poses.position.set(x,y,z);poses.scale.set(w,h,d);
   poses.rotation.set((rng()-.5)*.22,rng()*Math.PI*2,(rng()-.5)*.25);
   poses.updateMatrix();mesh.setMatrixAt(i,poses.matrix);
   shade.setHex(color??colors[Math.floor(rng()*colors.length)]).multiplyScalar(.89+rng()*.25);
   mesh.setColorAt(i,shade);
  }
  mesh.computeBoundingSphere();scene.add(mesh);
 }
}

export const leafMarksPerTree=156;
export function woods(scene,rows){
 if(mangaEdition){
  const trees=grove(scene,inkRamp,{footprints:false,nearDistance:13});
  for(const {x,z,h} of rows)trees.plant(x,z,h,.72);
  return {canopyBounds:rows.map(({x,z,h})=>new T.Box3(new T.Vector3(x-.3,0,z-.3),new T.Vector3(x+.3,h*.6,z+.3))),updateDetail:trees.updateDetail};
 }

 const leaves=paintedMaterial(0xffffff,'foliage').clone();leaves.flatShading=false;
 movingLeaves(leaves,windFor(scene),false);
 const pineOutline=[[0,-.45],[.61,-.48],[1,-.34],[.79,-.17],[.62,.02],[.38,.27],[.14,.51],[0,.61]].map(([x,y])=>new T.Vector2(x,y));
 const needles=weatheredSurface(new T.LatheGeometry(pineOutline,14),2.1,.19);
 const bark=new T.CylinderGeometry(.47,1,1,12),broadleaf=weatheredSurface(new T.SphereGeometry(1,15,11),.6,.24),m=new T.Object3D(),color=new T.Color();
 const distantNeedles=weatheredSurface(new T.LatheGeometry(pineOutline,7),2.1,.19);
 const distantBroadleaf=weatheredSurface(new T.SphereGeometry(1,8,6),.6,.24);
 const canopyBounds=[],partBounds=new T.Box3(),details=[];
 broadleaf.computeBoundingBox();needles.computeBoundingBox();
 const set=(mesh,i,x,y,z,w,h,d,rotation=0)=>{m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(0,rotation,0);m.updateMatrix();mesh.setMatrixAt(i,m.matrix);};
 const groves=new Map();
 for(const tree of rows){
  const key=Math.floor(tree.x/24)+','+Math.floor(tree.z/24);
  if(!groves.has(key))groves.set(key,[]);
  groves.get(key).push(tree);
 }
 const add=(geometry,material,count)=>{
  const mesh=new T.InstancedMesh(geometry,material,count);
  mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);return mesh;
 };
 for(const grove of groves.values()){
  const pineCount=grove.filter(tree=>tree.tint>.48).length;
  const trunk=add(bark,paintedMaterial(0x705037,'wood'),grove.length);
  const crown=pineCount<grove.length?add(broadleaf,leaves,(grove.length-pineCount)*3):null;
  const pine=pineCount?add(needles,leaves,pineCount*3):null;
  // Broken canopy edges catch the sun as individual leaf clusters. Batch the
  // marks per grove so a wood costs one extra draw call at any tree count.
  const dabCount=leafMarksPerTree;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute([-.94,0,0, -.10,.11,.38, .70,.19,.27, 1,.21,0, .49,.02,-.37, -.30,-.09,-.26, .09,.21,0],3));
  geometry.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);geometry.computeVertexNormals();
  const leafMaterial=new T.MeshLambertMaterial({side:T.DoubleSide});movingLeaves(leafMaterial,windFor(scene),true);
  const dabs=new T.InstancedMesh(geometry,leafMaterial,grove.length*dabCount);
  dabs.receiveShadow=true;scene.add(dabs);
  let crownIndex=0,pineIndex=0;
  grove.forEach(({x,z,h,tint},i)=>{
   const canopy=new T.Box3();
   let markRadius=0;
   const brush=random((Math.round(x*1031)^Math.round(z*1223))>>>0);
   const heading=tint*21+x*.37+z*.22;
   const pineTree=tint>.48;
   const palette=tint<.15?[0xaf7f48,0xc49357,0xbf884c]:pineTree?[0x647d59,0x829364,0x617958]:[0x789158,0x8c9d62,0x738b62];
   const centres=Array.from({length:3},(_,tier)=>{
    const angle=heading+tier*2.39996,lean=h*(.11+.02*tier),radius=h*(pineTree?.32-tier*.055:.26-tier*.022);
    return {x:x+Math.sin(angle)*lean*(pineTree?.20:1),z:z+Math.cos(angle)*lean*(pineTree?.20:1),
     y:h*(pineTree?.45+tier*.16:.64+tier*.085),radius,depth:radius*(pineTree?1:.92),height:h*(pineTree?.70:.25-tier*.022),angle};
   });
   for(let j=0;j<dabCount;j++){
    const tier=j%3,centre=centres[tier],angle=brush()*Math.PI*2,vertical=pineTree?brush()*.72-.33:brush()*1.68-.78;
    const width=pineTree?1-(vertical+.33)*1.1:Math.sqrt(1-vertical*vertical);
    const shell=width*(.99+Math.sin(angle*5.0+tier)*.10+brush()*.085);
    m.position.set(centre.x+Math.cos(angle)*centre.radius*shell,centre.y+vertical*centre.height,centre.z+Math.sin(angle)*centre.depth*shell);
    m.rotation.set((brush()-.5)*.86,angle+Math.PI/2,(brush()-.5)*.98);
    const size=h*(.009+brush()*.013);
    canopy.expandByPoint(m.position);markRadius=Math.max(markRadius,size*1.45);
    const stamp=j*grove.length+i;
    m.scale.set(size*(pineTree?1.45:1.2),size,size*(pineTree?.6:1));m.updateMatrix();dabs.setMatrixAt(stamp,m.matrix);
    color.setHex(palette[tier]);dabs.setColorAt(stamp,color.multiplyScalar(.79+.26*vertical+.22*brush()));
   }
   canopy.expandByScalar(markRadius+.12);
   set(trunk,i,x,h*.28,z,.38,h*.56,.36);
   for(let k=0;k<3;k++){
    const {x,y,z,radius,height,depth,angle}=centres[k],mesh=pineTree?pine:crown,index=pineTree?pineIndex++:crownIndex++;
    color.setHex(palette[k]).multiplyScalar(.54+.12*k);
    set(mesh,index,x,y,z,radius,height,depth,angle);
    mesh.setColorAt(index,color);
    canopy.union(partBounds.copy(mesh.geometry.boundingBox).applyMatrix4(m.matrix));
   }
   canopyBounds.push(canopy);
  });
  dabs.computeBoundingSphere();dabs.boundingSphere.radius+=.7;
  // Keep the culling volume stable when a grove switches crown meshes.
  crown?.computeBoundingSphere();pine?.computeBoundingSphere();
  details.push({dabs,crown,pine,trees:grove.length,dabCount,band:2});
 }
 return {canopyBounds,updateDetail(camera,detail){
  for(const patch of details){
   const {dabs,crown,pine,trees,dabCount}=patch,{center,radius}=dabs.boundingSphere;
   patch.band=foliageBand(center.distanceTo(camera)-radius*.55,patch.band,detail);
   dabs.visible=patch.band>0;
   dabs.count=trees*(patch.band===2?dabCount:Math.ceil(dabCount*.28));
   if(crown)crown.geometry=patch.band>0?broadleaf:distantBroadleaf;
   if(pine)pine.geometry=patch.band>0?needles:distantNeedles;
  }
 }};
}

// Identical static pieces can share a draw call. Keep each wall group separate
// so houses and room geometry can still be drawn independently.
export function instanceScenery(root){
 for(const child of [...root.children])if(child.isGroup)instanceScenery(child);
 const batches=new Map();
 for(const mesh of root.children){
  if(!mesh.isMesh||mesh.isInstancedMesh||Array.isArray(mesh.material))continue;
  const key=mesh.geometry.uuid+mesh.material.uuid+mesh.castShadow+mesh.receiveShadow;
  if(!batches.has(key))batches.set(key,[]);batches.get(key).push(mesh);
 }
 for(const meshes of batches.values()){
  if(meshes.length<4)continue;
  const first=meshes[0],batch=new T.InstancedMesh(first.geometry,first.material,meshes.length);
  batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow;
  meshes.forEach((mesh,i)=>{mesh.updateMatrix();batch.setMatrixAt(i,mesh.matrix);root.remove(mesh);});
  root.add(batch);
 }
}
