import * as T from '../node_modules/three/build/three.module.js';
const mats=new Map(),textures=new Map();
const outline=new T.Shape();outline.moveTo(-.44,-.48);outline.lineTo(.44,-.48);outline.quadraticCurveTo(.48,-.48,.48,-.44);outline.lineTo(.48,.44);outline.quadraticCurveTo(.48,.48,.44,.48);outline.lineTo(-.44,.48);outline.quadraticCurveTo(-.48,.48,-.48,.44);outline.lineTo(-.48,-.44);outline.quadraticCurveTo(-.48,-.48,-.44,-.48);
const cube=new T.ExtrudeGeometry(outline,{depth:.96,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:1,steps:1,curveSegments:2});cube.center();
const sphere=new T.SphereGeometry(1,12,9),cyl=new T.CylinderGeometry(.88,1,1,10);
let noiseSeed=218;const noise=()=>{noiseSeed=(Math.imul(noiseSeed,1664525)+1013904223)>>>0;return noiseSeed/4294967296;};
export function paintedMaterial(color,kind='brush'){
 const key=color+':'+kind;if(mats.has(key))return mats.get(key);
 let tex=textures.get(kind);
 if(!tex&&typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const c=canvas.getContext('2d');
  c.fillStyle=kind==='grass'?'#bcc3a2':kind==='cobble'?'#a5a39a':'#dbd8cd';c.fillRect(0,0,256,256);
  for(let i=0;i<700;i++){const x=noise()*256,y=noise()*256;c.fillStyle=i%2?'#ffffff12':'#1c281c0c';c.fillRect(x,y,2+noise()*25,1+noise()*7);}
  if(kind==='wood')for(let i=0;i<34;i++){c.strokeStyle=i%3?'#59452a35':'#fff5ca38';c.lineWidth=.7+noise()*2;c.beginPath();const x=i*8;c.moveTo(x,0);for(let y=0;y<=256;y+=16)c.lineTo(x+Math.sin(y*.05+i)*3,y);c.stroke();}
  if(kind==='roof')for(let row=0;row<8;row++)for(let col=-1;col<8;col++){
   const x=col*40+(row%2)*20,y=row*34;c.fillStyle=noise()>.5?'#ffffff17':'#15263815';c.fillRect(x+1,y+1,38,31);c.strokeStyle='#11213565';c.lineWidth=2;c.strokeRect(x,y,40,34);c.strokeStyle='#fff5ce65';c.beginPath();c.moveTo(x+2,y+3);c.lineTo(x+35,y+3);c.stroke();
  }
  if(kind==='stone'||kind==='cobble')for(let row=-1;row<9;row++)for(let col=-1;col<7;col++){
   const x=col*46+(row%2)*23,y=row*34;c.fillStyle=noise()>.4?'#d2cebd':'#b7b8a7';c.beginPath();c.moveTo(x+4,y+3);c.lineTo(x+41,y+1);c.lineTo(x+44,y+27);c.lineTo(x+36,y+31);c.lineTo(x+3,y+29);c.closePath();c.fill();c.strokeStyle='#e7e3d170';c.lineWidth=2;c.beginPath();c.moveTo(x+5,y+5);c.lineTo(x+39,y+3);c.stroke();
  }
  tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.NearestFilter;tex.anisotropy=2;textures.set(kind,tex);
 }
 const m=new T.MeshStandardMaterial({color,map:tex||null,flatShading:true,roughness:.95});mats.set(key,m);return m;
}
export function piece(g,geo,color,x,y,z,w,h,d){const m=new T.Mesh(geo,paintedMaterial(color));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
export const box=(g,c,x,y,z,w,h,d)=>piece(g,cube,c,x,y,z,w,h,d);
export const round=(g,c,x,y,z,w,h,d)=>piece(g,sphere,c,x,y,z,w,h,d);
export const tube=(g,c,x,y,z,r,h)=>piece(g,cyl,c,x,y,z,r,h,r);
const oak=0x61452e,stone=0xb9ad8c,plaster=0xf0d9a7;
function textured(mesh,color,kind){mesh.material=paintedMaterial(color,kind);return mesh;}
function beam(g,a,b,r=.1,color=oak){const from=new T.Vector3(...a),to=new T.Vector3(...b),v=to.clone().sub(from);const m=new T.Mesh(cyl,paintedMaterial(color,'wood'));m.scale.set(r,v.length(),r);m.position.copy(from.add(to).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());m.castShadow=true;g.add(m);return m;}
function archShape(width,height){const s=new T.Shape(),r=width/2,y=height-r;s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,y);s.absarc(0,y,r,0,Math.PI,false);s.closePath();return s;}
function window(g,x,y,z,rot=0){
 const group=new T.Group();group.position.set(x,y,z);group.rotation.y=rot;g.add(group);
 const frame=new T.Mesh(new T.ExtrudeGeometry(archShape(1.1,1.55),{depth:.14,bevelEnabled:true,bevelSize:.04,bevelThickness:.03,bevelSegments:1,steps:1,curveSegments:10}),paintedMaterial(oak,'wood'));group.add(frame);
 const pane=new T.Mesh(new T.ShapeGeometry(archShape(.84,1.32)),new T.MeshStandardMaterial({color:0xd8ab57,emissive:0xcf8b32,emissiveIntensity:.28,roughness:.7}));pane.position.set(0,.08,.18);group.add(pane);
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
export function house(g,b){
 const {w,d}=b,h=b.id==='manor'?4.7:3.75,rise=b.id==='guild'?3.9:3.3;
 const shell=new T.Group(),cutaway=new T.Group();g.add(shell,cutaway);cutaway.visible=false;
 textured(box(g,stone,0,.03,0,w,.08,d),stone,'stone');
 for(let i=0;i<8;i++)textured(box(g,0xbd9a66,(i+.5)*w/8-w/2,.077,0,w/8-.018,.018,d-.12),0xbd9a66,'wood');
 const half=(w-1.65)/2;
 for(const side of [-1,1]){
  textured(box(cutaway,stone,side*w/2,.22,0,.3,.44,d),stone,'stone');textured(box(cutaway,stone,side*(half/2+.825),.22,d/2,half,.44,.3),stone,'stone');
  textured(box(shell,plaster,side*w/2,h/2,0,.28,h,d),plaster,'brush');
  for(const z of [-d/2,0,d/2])beam(shell,[side*w/2,.2,z],[side*(w/2+.05),h,z],.14);
  beam(shell,[side*w/2,h-.12,-d/2],[side*w/2,h-.12,d/2],.16);
  textured(box(shell,plaster,side*(half/2+.825),h/2,d/2,half,h,.24),plaster,'brush');
  window(shell,side*(w/2+ .16),1.25,0,side*Math.PI/2);
 }
 textured(box(shell,plaster,0,h/2,-d/2,w,h,.28),plaster,'brush');textured(box(cutaway,stone,0,.22,-d/2,w,.44,.28),stone,'stone');
 for(const side of [-1,1]){window(shell,side*w*.27,1.15,-d/2-.16,Math.PI);beam(shell,[side*w*.46,.2,-d/2-.16],[side*w*.46,h,-d/2-.16],.13);}
 textured(box(shell,plaster,0,h-.55,d/2,1.8,1.1,.25),plaster,'brush');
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
 const roofColor=b.id==='guild'?0x3f6794:b.id==='manor'?0x536895:b.id==='apothecary'?0x52716d:b.roof>.54?0x47778a:0xa25f42;
 const run=w/2+.7,front=d/2+.7,roofY=t=>h+rise*Math.pow(1-t,1.32)+Math.pow(t,8)*.22;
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
  const mat=paintedMaterial(plaster).clone();mat.side=T.DoubleSide;const face=new T.Mesh(new T.ShapeGeometry(shape),mat);face.position.set(0,h,z);shell.add(face);
  beam(shell,[0,h,z+.1],[0,h+rise,z+.1],.12);beam(shell,[-w/2,h,z+.1],[0,h+rise-.2,z+.1],.08);beam(shell,[w/2,h,z+.1],[0,h+rise-.2,z+.1],.08);
 }
 beam(shell,[0,h+rise+.03,-front-.1],[0,h+rise+.03,front+.1],.16,0x9b7443);
 // The round attic window and hanging crest break up the long front wall.
 const attic=new T.Mesh(new T.TorusGeometry(.38,.075,6,24),paintedMaterial(oak,'wood'));attic.position.set(0,h+1.12,d/2+.15);shell.add(attic);const glass=new T.Mesh(new T.CircleGeometry(.32,24),new T.MeshStandardMaterial({color:0xe3bd63,emissive:0xa56a23,emissiveIntensity:.25}));glass.position.set(0,h+1.12,d/2+.17);shell.add(glass);
 banner(shell,w/2-.65,h-.2,d/2+.31,roofColor);
 textured(box(shell,stone,-w*.29,h+1.2,-d*.22,.8,3.1,.85),stone,'stone');box(shell,0x826d53,-w*.29,h+2.8,-d*.22,1.02,.2,1.04);
 // Keep the far sides of the room standing when the camera opens the roof.
 const roomWalls=[];
 for(const [nx,nz] of [[-1,0],[1,0],[0,-1],[0,1]]){
  const side=new T.Group();cutaway.add(side);roomWalls.push({side,nx,nz});
  const spans=nz===1?[[-(half/2+.825),half],[half/2+.825,half]]:[[0,nx?d:w]];
  for(const [mid,length] of spans){
   const x=nx*w/2+(nx?0:mid),z=nz*d/2+(nx?mid:0);
   box(side,plaster,x,h/2,z,nx?.26:length,h,nx?length:.26);
   box(side,oak,x,.77,z,nx?.32:length,.14,nx?length:.32);
   box(side,oak,x,h-.12,z,nx?.32:length,.2,nx?length:.32);
   for(const end of [-1,1])box(side,oak,x+(nx?0:end*(length/2-.12)),h/2,z+(nx?end*(length/2-.12):0),.32,h,.32);
  }
  if(nz===-1){
   window(side,w*.24,1,-d/2+.19);
   const shelf=box(side,oak,-w*.23,1.46,-d/2+.27,1.9,.13,.44);
   for(let i=0;i<4;i++)tube(side,[0xc69a63,0x829e94,0x927785,0xbba05e][i],shelf.position.x-.66+i*.43,1.72,-d/2+.27,.12,.4);
  }
 }
 return {shell,cutaway,roomWalls};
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
 const landMat=paintedMaterial(0x78955a,'grass').clone();if(landMat.map){landMat.map=landMat.map.clone();landMat.map.repeat.set(210,210);landMat.map.needsUpdate=true;}
 const land=new T.Mesh(new T.PlaneGeometry(2000,2000),landMat);land.rotation.x=-Math.PI/2;land.receiveShadow=true;scene.add(land);
 for(const road of [true,false]){const mat=paintedMaterial(0xc2b99b,'cobble').clone();if(mat.map){mat.map=mat.map.clone();mat.map.repeat.set(420,1.2);mat.map.needsUpdate=true;}const lane=new T.Mesh(new T.PlaneGeometry(2000,4.6),mat);lane.rotation.x=-Math.PI/2;if(!road)lane.rotation.z=Math.PI/2;lane.position.y=road?.025:.03;lane.receiveShadow=true;scene.add(lane);}
 const flowers=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),paintedMaterial(0xffffff),220),m=new T.Object3D();
 for(let i=0;i<flowers.count;i++){const x=(r()-.5)*85,z=(r()-.5)*70;m.position.set(x,.11,z);m.scale.set(.09,.12,.09);if(Math.abs(x)<3||Math.abs(z)<3||Math.abs(x)<24&&Math.abs(z)<20)m.scale.setScalar(0);m.updateMatrix();flowers.setMatrixAt(i,m.matrix);flowers.setColorAt(i,new T.Color(i%4?0x6b864c:0xc2a2d3));}scene.add(flowers);return land;
}
export function woods(scene,rows){
 const trunk=new T.InstancedMesh(new T.CylinderGeometry(.55,1,1,7),paintedMaterial(0x705037,'wood'),rows.length),crown=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),paintedMaterial(0xffffff),rows.length*3),pine=new T.InstancedMesh(new T.ConeGeometry(1,1,8),paintedMaterial(0xffffff),rows.length*3),m=new T.Object3D();
 const set=(mesh,i,x,y,z,w,h,d,rotation=0)=>{m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(0,rotation,0);m.updateMatrix();mesh.setMatrixAt(i,m.matrix);};
 rows.forEach((e,i)=>{const h=e.h,isPine=e.tint>.48;set(trunk,i,e.x,h*.28,e.z,.38,h*.56,.36);
  for(let k=0;k<3;k++){
   set(crown,i*3+k,e.x+Math.sin(k*2)*h*.13,h*(.62+k*.085),e.z+Math.cos(k*2)*h*.13,isPine?0:h*.26,isPine?0:h*.24,isPine?0:h*.25,e.tint*4+k);
   set(pine,i*3+k,e.x,h*(.48+k*.16),e.z,isPine?h*(.32-k*.055):0,isPine?h*.43:0,isPine?h*(.32-k*.055):0,k*.7);
   const color=new T.Color().setHSL(.245+e.tint*.045,.38,.25+k*.045+e.tint*.025);crown.setColorAt(i*3+k,color);pine.setColorAt(i*3+k,color);
  }
 });
 for(const mesh of [trunk,crown,pine]){mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);}return [trunk,crown,pine];
}

// Identical static pieces can share a draw call. Keep each wall group separate
// so roof and wall cutaways still work independently.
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
