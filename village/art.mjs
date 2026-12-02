import * as T from '../node_modules/three/build/three.module.js';
import {paintSurface,surfaceSeed} from './brush-profiles.mjs';
import {random} from './world.mjs';
const mats=new Map(),textures=new Map();
const outline=new T.Shape();outline.moveTo(-.44,-.48);outline.lineTo(.44,-.48);outline.quadraticCurveTo(.48,-.48,.48,-.44);outline.lineTo(.48,.44);outline.quadraticCurveTo(.48,.48,.44,.48);outline.lineTo(-.44,.48);outline.quadraticCurveTo(-.48,.48,-.48,.44);outline.lineTo(-.48,-.44);outline.quadraticCurveTo(-.48,-.48,-.44,-.48);
const cube=new T.ExtrudeGeometry(outline,{depth:.96,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:1,steps:1,curveSegments:2});cube.center();
const sphere=new T.SphereGeometry(1,24,16),cyl=new T.CylinderGeometry(.88,1,1,20);

export function paintedMaterial(color,kind='brush'){
 const key=color+':'+kind;if(mats.has(key))return mats.get(key);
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
 const m=new T.MeshStandardMaterial({color,map:tex||null,bumpMap:tex||null,bumpScale:kind==='stone'||kind==='cobble'?.075:.028,roughness:.95});mats.set(key,m);return m;
}
export function piece(g,geo,color,x,y,z,w,h,d){const m=new T.Mesh(geo,paintedMaterial(color));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
export const box=(g,c,x,y,z,w,h,d)=>piece(g,cube,c,x,y,z,w,h,d);
export const round=(g,c,x,y,z,w,h,d)=>piece(g,sphere,c,x,y,z,w,h,d);
export const tube=(g,c,x,y,z,r,h)=>piece(g,cyl,c,x,y,z,r,h,r);
const oak=0x715342,stone=0xbab09e,plaster=0xe3cfb4;
function textured(mesh,color,kind){mesh.material=paintedMaterial(color,kind);return mesh;}
function beam(g,a,b,r=.1,color=oak){const from=new T.Vector3(...a),to=new T.Vector3(...b),v=to.clone().sub(from);const m=new T.Mesh(cyl,paintedMaterial(color,'wood'));m.scale.set(r,v.length(),r);m.position.copy(from.add(to).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());m.castShadow=true;g.add(m);return m;}
function archShape(width,height){const s=new T.Shape(),r=width/2,y=height-r;s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,y);s.absarc(0,y,r,0,Math.PI,false);s.closePath();return s;}
function window(g,x,y,z,rot=0){
 const group=new T.Group();group.position.set(x,y,z);group.rotation.y=rot;g.add(group);
 const frame=new T.Mesh(new T.ExtrudeGeometry(archShape(1.1,1.55),{depth:.14,bevelEnabled:true,bevelSize:.04,bevelThickness:.03,bevelSegments:1,steps:1,curveSegments:10}),paintedMaterial(oak,'wood'));group.add(frame);
 const pane=new T.Mesh(new T.ShapeGeometry(archShape(.84,1.32)),new T.MeshStandardMaterial({color:0xd8ab57,emissive:0xcf8b32,emissiveIntensity:.77,roughness:.7}));pane.position.set(0,.08,.18);group.add(pane);
 box(group,0x876039,0,.65,.23,.065,1.18,.065);box(group,0x876039,0,.63,.23,.8,.06,.06);
 for(const side of [-1,1]){const shutter=textured(box(group,0x476c71,side*.73,.55,.08,.32,1.15,.12),0x476c71,'wood');shutter.rotation.y=side*.22;}
 textured(box(group,0x765132,0,-.03,.28,1.45,.15,.47),0x765132,'wood');
 for(let i=0;i<4;i++)round(group,[0x6e9055,0x7a9d52,0xa595bc,0xe6c47a][i],-.5+i*.33,.1,.33,.17,.16,.16);
}
function banner(g,x,y,z,color){
 const shape=new T.Shape();shape.moveTo(-.43,0);shape.lineTo(.43,0);shape.lineTo(.37,-1.2);shape.lineTo(0,-1.55);shape.lineTo(-.37,-1.2);shape.closePath();
 const flag=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:1}));flag.position.set(x,y,z);g.add(flag);
 beam(g,[x-.55,y+.08,z],[x+.55,y+.08,z],.045,0xc3a354);
 const emblem=new T.Mesh(new T.CircleGeometry(.14,4),new T.MeshStandardMaterial({color:0xf4d88d,side:T.DoubleSide}));emblem.position.set(x,y-.57,z+.02);emblem.rotation.z=Math.PI/4;g.add(emblem);
}
export function house(g,b,{book=false}={}){
 const {w,d}=b,h=b.id==='manor'?4.7:3.75,rise=b.id==='guild'?3.9:3.3;
 const shell=new T.Group(),roomFrame=new T.Group();g.add(shell);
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
  window(shell,side*(w/2+ .16),1.25,0,side*Math.PI/2);
 }
 textured(box(shell,plaster,0,h/2,-d/2,w,h,.28),plaster,'plaster');textured(box(roomFrame,stone,0,.22,-d/2,w,.44,.28),stone,'stone');
 for(const side of [-1,1]){window(shell,side*w*.27,1.15,-d/2-.16,Math.PI);beam(shell,[side*w*.46,.2,-d/2-.16],[side*w*.46,h,-d/2-.16],.13);}
 textured(box(shell,plaster,0,h-.55,d/2,1.8,1.1,.25),plaster,'plaster');
 // A genuine arched opening, with a matching walkable doorway.
 for(const side of [-1,1])for(let i=0;i<4;i++)textured(box(shell,stone,side*.98,.24+i*.45,d/2+.09,.3,.43,.34),stone,'stone');
 for(let i=0;i<12;i++){
  const a=i*Math.PI/12,b=(i+1)*Math.PI/12,shape=new T.Shape();shape.moveTo(Math.cos(a)*.825,1.82+Math.sin(a)*.825);shape.lineTo(Math.cos(a)*1.12,1.82+Math.sin(a)*1.12);shape.absarc(0,1.82,1.12,a,b,false);shape.lineTo(Math.cos(b)*.825,1.82+Math.sin(b)*.825);shape.absarc(0,1.82,.825,b,a,true);shape.closePath();
  const voussoir=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.3,bevelEnabled:false,curveSegments:2}),paintedMaterial(i%2?stone:0xc9ba97,'stone'));voussoir.position.z=d/2-.06;shell.add(voussoir);
 }
 for(const side of [-1,1]){
  const x=side*(half/2+.825);window(shell,x,1.15,d/2+.16);
  beam(shell,[side*.94,.12,d/2+.15],[side*(w/2-.13),h-.2,d/2+.15],.095);
  beam(shell,[side*(w/2-.1),.15,d/2+.15],[side*(w/2-.1),h,d/2+.15],.15);
  for(let i=0;i<Math.ceil(w/2);i++)textured(box(shell,i%2?0xb9ac8b:0xc8b995,side*(1.26+i*.77),.26,d/2+.18,.73,.43,.36),stone,'stone');
 }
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
export function meadowGrass(scene,r,groundWaves,keepClear=()=>false){
 const vertices=[];
 for(let blade=0;blade<5;blade++){
  const x=(r()-.5)*.33,z=(r()-.5)*.28,w=.024+r()*.024,h=.26+r()*.42;
  const angle=blade*2.399963,dx=Math.cos(angle)*w,dz=Math.sin(angle)*w;
  const tipX=x+Math.cos(angle+.6)*.15,tipZ=z+Math.sin(angle+.6)*.15;
  vertices.push(x-dx,0,z-dz,x+dx,0,z+dz,tipX,h,tipZ);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geometry.computeVertexNormals();
 const bladeColors=[];
 for(let i=0;i<vertices.length/9;i++)bladeColors.push(.48,.58,.48, .48,.58,.48, 1.12,1.08,.84);
 geometry.setAttribute('color',new T.Float32BufferAttribute(bladeColors,3));
 const material=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:1,vertexColors:true});
 material.onBeforeCompile=shader=>{
  shader.uniforms.groundWaves={value:groundWaves};
  // Thin grass transmits sky light on both faces, especially at the tips.
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',
   '#include <normal_fragment_maps>\nnormal=normalize(mix(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz,.78));');
  shader.vertexShader=`uniform vec4 groundWaves[${groundWaves.length}];\n`+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec2 stem = instanceMatrix[3].xz;
   vec2 bend = vec2(0.0);
   for (int i = 0; i < ${groundWaves.length}; i++) {
    vec4 wave = groundWaves[i];
    vec2 away = stem - wave.xy;
    float distanceToCenter = length(away);
    float front = 1.0 - smoothstep(0.02, 0.65, abs(distanceToCenter - wave.z));
    bend += away / max(0.01, distanceToCenter) * front * wave.w;
   }
   vec2 localX = instanceMatrix[0].xz;
   vec2 localZ = instanceMatrix[2].xz;
   transformed.xz += vec2(dot(bend, localX) / dot(localX, localX),
                         dot(bend, localZ) / dot(localZ, localZ)) * position.y * position.y * 0.82;
  `);
 };
 const transform=new T.Object3D(),color=new T.Color();
 function patch(cx,cz,width,depth,count,forest){
  const grass=new T.InstancedMesh(geometry,material,count);
  let written=0;
  const shades=forest?[0x405f4d,0x516f58,0x7d8560,0x476966]:[0x6c804c,0x82935a,0xa08d59,0x607d66];
  for(let i=0;i<count;i++){
   const x=cx+(r()-.5)*width,z=cz+(r()-.5)*depth;
   if(count>5000&&Math.min(Math.abs(z-1.65*Math.sin(x*.24)),Math.abs(x-1.65*Math.sin(z*.24)))<.65+r()*.55)continue;
   const size=.42+r()*.64;
   transform.position.set(x,.012,z);
   transform.rotation.y=r()*Math.PI*2;
   transform.scale.set(size,(forest?.95:.63)*size,size);
   if(keepClear(x,z))continue;
   transform.updateMatrix();
   grass.setMatrixAt(written,transform.matrix);
   grass.setColorAt(written++,color.setHex(shades[i%shades.length]));
  }
  grass.count=written;grass.receiveShadow=true;
  scene.add(grass);
 }
 patch(0,0,31,31,18000,true);
 for(const [x,z] of [[-6,-9],[8,-12],[-21,5],[23,4]])patch(x,z,3.8,2.8,65,false);
 for(const x of [53,63,73,83,93]){
  patch(x,-5.75,8,4.4,180,true);
  patch(x,12.8,8,3.8,135,true);
 }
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
export function woods(scene,rows){
 const leaves=paintedMaterial(0xffffff,'foliage').clone();leaves.flatShading=false;
 const needles=new T.LatheGeometry([[0,-.45],[.67,-.46],[1,-.34],[.79,-.17],[.62,.02],[.38,.27],[.14,.51],[0,.61]].map(([x,y])=>new T.Vector2(x,y)),14);
 const bark=new T.CylinderGeometry(.55,1,1,12),broadleaf=new T.IcosahedronGeometry(1,2),m=new T.Object3D(),color=new T.Color();
 const set=(mesh,i,x,y,z,w,h,d,rotation=0)=>{m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(0,rotation,0);m.updateMatrix();mesh.setMatrixAt(i,m.matrix);};
 const groves=new Map();
 for(const tree of rows){
  const key=Math.floor(tree.x/30)+','+Math.floor(tree.z/30);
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
  const dabCount=84;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute([-.9,0,0, .15,.3,.45, 1,.12,0, .1,-.16,-.48],3));
  geometry.setIndex([0,1,2,0,2,3]);geometry.computeVertexNormals();
  const dabs=new T.InstancedMesh(geometry,new T.MeshLambertMaterial({side:T.DoubleSide}),grove.length*dabCount);
  dabs.receiveShadow=true;scene.add(dabs);
  let crownIndex=0,pineIndex=0;
  grove.forEach(({x,z,h,tint},i)=>{
   const brush=random((Math.round(x*1031)^Math.round(z*1223))>>>0);
   for(let j=0;j<dabCount;j++){
    const tier=j%3,angle=brush()*Math.PI*2,vertical=brush()*1.8-.8;
    const pineTree=tint>.48;
    const radius=pineTree?h*(.32-tier*.055)*(1-vertical)*.65:h*.26*Math.sqrt(1-vertical*vertical);
    const cx=pineTree?x:x+Math.sin(tier*2)*h*.13,cz=pineTree?z:z+Math.cos(tier*2)*h*.13;
    const cy=h*(pineTree?.48+tier*.16:.62+tier*.085);
    m.position.set(cx+Math.cos(angle)*radius,cy+vertical*h*.24,cz+Math.sin(angle)*radius);
    m.rotation.set(brush()*.7,brush()*3,.15+brush()*.65);
    const size=h*(.031+brush()*.029);
    m.scale.set(size*1.6,size,size);m.updateMatrix();dabs.setMatrixAt(i*dabCount+j,m.matrix);
    color.setHex(tint<.15?[0xcf904c,0xe8af61,0xb27a42][tier]:[0x93a367,0xaeb677,0x6d8b65][tier]);
    dabs.setColorAt(i*dabCount+j,color.multiplyScalar(.72+.28*vertical));
   }
   set(trunk,i,x,h*.28,z,.38,h*.56,.36);
   for(let k=0;k<3;k++){
    color.setHex(tint<.15?[0xa96939,0xc38b47,0xd3a252][k]:[0x426457,0x63815b,0x8c995e][k]);
    if(tint>.48){
     const radius=h*(.32-k*.055);
     set(pine,pineIndex,x,h*(.48+k*.16),z,radius,h*.69,radius,k*.7);
     pine.setColorAt(pineIndex++,color);
    }else{
     set(crown,crownIndex,x+Math.sin(k*2)*h*.13,h*(.62+k*.085),z+Math.cos(k*2)*h*.13,h*.26,h*.24,h*.25,tint*4+k);
     crown.setColorAt(crownIndex++,color);
    }
   }
  });
 }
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
