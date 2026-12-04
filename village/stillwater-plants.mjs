import * as T from '../node_modules/three/build/three.module.js';
import { inkRandom } from './manga-brush.mjs';

const tau = Math.PI * 2;
const vec = (x,y,z) => new T.Vector3(x,y,z);
const windTime = {value:0};

export function clothBreeze(time,x,z){
 if(time===0)return 0;
 const wave=.79*x+.43*z;
 return .6*Math.sin(wave*1.3-time*2.1)+.4*Math.sin(wave*.58-time*1.21);
}

// Apply displacement after instancing. The same world-space wave crosses bark,
// attached foliage and ground cover. Geometry stores its own bending weight.
function plantInk(ramp) {
 const ink = new T.MeshToonMaterial({color:0xffffff, gradientMap:ramp, vertexColors:true, side:T.DoubleSide});
 ink.onBeforeCompile = shader => {
  shader.uniforms.windTime = windTime;
  shader.vertexShader = 'uniform float windTime; attribute float flex;\n' + shader.vertexShader.replace(
   '#include <project_vertex>', `
    vec4 plant = vec4(transformed,1.);
    #ifdef USE_INSTANCING
     plant = instanceMatrix * plant;
    #endif
    vec4 site = modelMatrix * plant;
    float wave = dot(site.xz,vec2(.79,.43));
    float gust = sin(wave*1.3-windTime*2.1)*.60 + sin(wave*.58-windTime*1.21)*.40;
    float flutter = sin(windTime*4.8+site.y*3.+wave*3.6);
    site.xz += vec2(.87,.39)*flex*(gust+.14*flutter);
    vec4 mvPosition = viewMatrix*site;
    gl_Position = projectionMatrix*mvPosition;
   `);
 };
 return ink;
}

function surface() {
 const positions=[], colors=[], weights=[], uvs=[], indices=[];
 return {
  point(p,gray,weight,u=0,v=0) {
   positions.push(p.x,p.y,p.z);
   colors.push(gray,gray,gray);
   weights.push(weight);uvs.push(u,v);
   return weights.length-1;
  },
  face(a,b,c){indices.push(a,b,c);},
  geometry(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   g.setAttribute('flex',new T.Float32BufferAttribute(weights,1));
   g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
   g.setIndex(indices);
   g.computeVertexNormals();
   return g;
  }
 };
}

// Both halves roll away from a pale midrib. Dark margins survive at oblique angles.
function leafGeometry(){
 const s=surface(), rows=[];
 for(const [t,w] of [[0,.004],[.24,.18],[.52,.22],[.77,.16],[1,.003]]){
  const bend=-.24*t*t;
  rows.push([[-1,.46],[0,.82],[1,.58]].map(([side,tone])=>
   s.point(vec(side*w,t,bend-Math.abs(side)*w*.39),tone,.054+t*.024,.5+side*w/.45,t)));
 }
 for(let i=1;i<rows.length;i++)for(let j=0;j<2;j++){
  const a=rows[i-1],b=rows[i];
  s.face(a[j],a[j+1],b[j]);s.face(a[j+1],b[j+1],b[j]);
 }
 return s.geometry();
}

function botanicalTexture(bark){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=512;
 const pen=canvas.getContext('2d'),rng=inkRandom(811);
 pen.fillStyle=bark?'#dedede':'#ededed';pen.fillRect(0,0,256,512);
 if(bark){
  for(let i=0;i<340;i++){
   const x=rng()*256,y=rng()*590-78,w=1+rng()*4,len=8+rng()**2*112;
   pen.fillStyle=i%4?'#626262':'#ffffff';
   pen.beginPath();pen.moveTo(x,y);
   pen.bezierCurveTo(x+w+4,y+len*.28,x-4,y+len*.66,x+2,y+len);
   pen.quadraticCurveTo(x+w+10,y+len*.45,x,y);pen.fill();
  }
  for(let k=0;k<5;k++){
   const x=rng()*230+13,y=rng()*440+36;
   for(let j=1;j<=4;j++){
    pen.strokeStyle='#434343';pen.lineWidth=1.5;
    pen.beginPath();pen.ellipse(x,y,j*2.6,j*6,.16,0,tau);pen.stroke();
   }
  }
 }else{
  pen.strokeStyle='#545454';pen.lineWidth=4;
  pen.beginPath();pen.moveTo(128,512);pen.lineTo(128,0);pen.stroke();
  for(let j=0;j<8;j++)for(const side of [-1,1]){
   const y=475-j*58;
   pen.lineWidth=1.8;pen.beginPath();pen.moveTo(128,y);
   pen.quadraticCurveTo(128+side*49,y-15,128+side*124,y-83);pen.stroke();
  }
 }
 const map=new T.CanvasTexture(canvas);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return map;
}

function bankTree(scene,ramp,h,seed){
 const rng=inkRandom(seed), bark=surface(), ink=plantInk(ramp), pose=new T.Object3D();
 const leaves=[], tones=[], limbs=[];
 function limb(a,b,c,r0,r1,steps,sides,weight=0,baseWeight=0){
  const curve=new T.QuadraticBezierCurve3(a,b,c), phase=rng()*tau;
  limbs.push({curve,r0,r1});
  let prev;
  for(let i=0;i<=steps;i++){
   const t=i/steps, p=curve.getPoint(t), axis=curve.getTangent(t);
   const u=vec(0,0,1).cross(axis).normalize(), v=axis.clone().cross(u), ring=[];
   for(let j=0;j<sides;j++){
    const angle=tau*j/sides, flute=Math.sin(angle*5+phase+t*1.3);
    const radius=T.MathUtils.lerp(r0,r1,t)*(1+.13*flute);
    const vertex=p.clone().addScaledVector(u,Math.cos(angle)*radius).addScaledVector(v,Math.sin(angle)*radius);
    ring.push(bark.point(vertex,.10+.052*flute+.034*Math.sin(angle*7-t*2),T.MathUtils.lerp(baseWeight,weight,t),j/sides,t*a.distanceTo(c)*.9));
   }
   if(prev)for(let j=0;j<sides;j++){
    const k=(j+1)%sides;
    bark.face(prev[j],prev[k],ring[j]);bark.face(prev[k],ring[k],ring[j]);
   }
   prev=ring;
  }
  return curve;
 }
 // The original tree sits just inside the waterline. An eroded hummock
 // supports the root flare while preserving the pond and walking boundary.
 const rings=[];
 for(const [radius,y] of [[.014,.13],[.44,.11],[.9,.045],[1.24,-.065]]){
  const ring=[];
  for(let j=0;j<24;j++){
   const a=tau*j/24, r=radius*(1+.14*Math.sin(3*a)+.08*Math.cos(7*a));
   ring.push(bark.point(vec(Math.cos(a)*r,y+.014*Math.cos(5*a),Math.sin(a)*r*.75),.24+.04*Math.sin(a*4),0,Math.cos(a)*r,Math.sin(a)*r));
  }
  if(rings.length){
   const prev=rings.at(-1);
   for(let j=0;j<24;j++){
    const k=(j+1)%24;
    bark.face(prev[j],prev[k],ring[j]);bark.face(prev[k],ring[k],ring[j]);
   }
  }
  rings.push(ring);
 }
 const base=vec(0,-.065,0);
 const trunk=limb(base,vec(-.56,h*.28,.16),vec(.14,h*.61,-.16),.37,.13,12,32);
 for(let i=0;i<8;i++){
  const a=i*2.40, dir=vec(Math.cos(a),0,Math.sin(a));
  limb(trunk.getPoint(.10),dir.clone().multiplyScalar(.44).setY(.22),dir.multiplyScalar(.74+rng()*.57).setY(-.05),.17,.018,6,12);
 }
 function fork(start,angle,length,radius,depth,lift,baseFlex){
  const end=start.clone().add(vec(Math.cos(angle)*length,lift,Math.sin(angle)*length));
  const control=start.clone().lerp(end,.55);
  control.y-=length*(.17+rng()*.18);
  control.x+=(rng()-.5)*length*.37;
  const flex=(4-depth)*.013;
  const axis=limb(start,control,end,radius,radius*(depth?.18:.08),depth>1?7:3,depth>1?11:5,flex,baseFlex);
  if(depth){
   const n=depth===3?3:2;
   for(let i=0;i<n;i++){
    const t=.44+(i+rng()*.55)*.52/n;
    fork(axis.getPoint(t),angle+(i%2?1:-1)*(.42+rng()*1.02),length*(.50+rng()*.36),radius*.47,depth-1,lift*(.27+rng()*.5)+(rng()-.42)*.43,T.MathUtils.lerp(baseFlex,flex,t));
   }
  }
  if(depth<=1){
   for(let i=0;i<16;i++){
    const t=.055+i*.062, facing=angle+(i%2?1:-1)*(.55+rng()*.77);
    pose.position.copy(axis.getPoint(t));
    pose.rotation.set(0,Math.PI/2-facing,0);
    pose.rotateZ((i%2?1:-1)*(.25+rng()*.6));
    pose.rotateX(1.1+rng()*1.15);
    const size=.115+rng()*.174;
    pose.scale.set(size*(.8+rng()*.64),size,size);
    pose.updateMatrix();leaves.push(pose.matrix.clone());tones.push(.25+rng()*.64);
   }
  }
 }
 for(let i=0;i<11;i++){
  const t=.47+i*.052;
  fork(trunk.getPoint(t),i*2.4+.3,1.12+rng()*.86+.44*Math.cos(i*2.4)-i*.029,.12-i*.005,3,.55+rng()*.74+i*.035,0);
 }
 const woodInk=plantInk(ramp);
 woodInk.map=botanicalTexture(true);
 ink.map=botanicalTexture(false);
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});depth.onBeforeCompile=ink.onBeforeCompile;
 const wood=new T.Mesh(bark.geometry(),woodInk);
 const foliage=new T.InstancedMesh(leafGeometry(),ink,leaves.length), gray=new T.Color();
 leaves.forEach((matrix,i)=>{foliage.setMatrixAt(i,matrix);foliage.setColorAt(i,gray.setScalar(tones[i]));});
 for(const part of [wood,foliage]){
  part.receiveShadow=part.castShadow=true;part.customDepthMaterial=depth;scene.add(part);
 }
 return {leaves,tones,limbs};
}

export function movePlants(time){windTime.value=time;}
function tuft(rng,kind){
 const s=surface(), reed=kind==='reed';
 const count=reed?9:13;
 for(let j=0;j<count;j++){
  const a=rng()*tau, dx=Math.cos(a),dz=Math.sin(a);
  const root=vec((rng()-.5)*.19,.009,(rng()-.5)*.19);
  const height=(reed?.53:.23)*(.55+rng()*.95), lean=height*(.3+rng()*.72);
  const width=(reed?.021:.014)*(.65+rng());
  const tone=.08+rng()*.26;
  let previous;
  for(const t of [0,.39,.72,1]){
   const c=root.clone().add(vec(dx*lean*t*t,height*(t-.26*t*t*t),dz*lean*t*t));
   const w=width*(1-t*t);
   const left=s.point(c.clone().add(vec(-dz*w,0,dx*w)),tone*(.27+t),.054*t*t);
   const right=s.point(c.clone().add(vec(dz*w,0,-dx*w)),tone*(.53+t),.054*t*t);
   if(previous){
    s.face(previous[0],previous[1],left);
    if(t<1)s.face(previous[1],right,left);
   }
   previous=[left,right];
  }
 }
 if(kind==='fern'){
  for(let j=0;j<6;j++){
   const a=rng()*tau,dx=Math.cos(a),dz=Math.sin(a);
   const len=.24+rng()*.17,high=.19+rng()*.16;
   let prev=s.point(vec(0,.006,0),.09,0);
   for(let k=1;k<=7;k++){
    const t=k/8,p=vec(dx*t*len,high*Math.sin(t*1.95),dz*t*len);
    const base=s.point(p,.16,.047*t);
    for(const side of [-1,1]){
     const w=.069*Math.sin(t*Math.PI)*side;
     const edge=s.point(p.clone().add(vec(-dz*w+dx*.019,.014,dx*w+dz*.019)),.32,.049*t);
     const rib=s.point(p.clone().add(vec(-dz*w*.44,.012,dx*w*.44)),.12,.047*t);
     s.face(prev,rib,edge);s.face(edge,rib,base);
    }
    prev=base;
   }
  }
 }
 if(kind==='flowers'||reed){
  for(let j=0;j<(reed?2:4);j++){
   const x=(rng()-.5)*.23,z=(rng()-.5)*.23,height=(reed?.64:.24)*(.73+rng()*.5);
   const tip=vec(x+.048,height,z), bend=.054;
   const a=s.point(vec(x-.006,0,z),.09,0),b=s.point(vec(x+.006,0,z),.18,0);
   const c=s.point(tip,.17,bend),d=s.point(tip.clone().add(vec(.01,0,0)),.22,bend);
   s.face(a,b,c);s.face(b,d,c);
   for(let k=0;k<(reed?8:5);k++){
    const angle=k*2.4, radius=reed?.014:.042;
    const petal=tip.clone().add(vec(radius*Math.cos(angle),reed?k*.009:.012,radius*Math.sin(angle)));
    const p=s.point(petal,reed?.12:.93,bend);
    const q=s.point(petal.clone().add(vec(-radius*.51*Math.sin(angle),.005,radius*.51*Math.cos(angle))),reed?.26:.78,bend);
    s.face(c,p,q);
   }
  }
 }
 return s.geometry();
}

export function meadow(scene,ramp,pondDistance,road){
 const rng=inkRandom(43619),ink=plantInk(ramp),cells=new Map(),pose=new T.Object3D();
 const geometries=Object.fromEntries(['grass','flowers','reed','fern'].map(kind=>[kind,tuft(rng,kind)]));
 const pathSegments=road.slice(1).map(([x,z],i)=>{
  const [ax,az]=road[i],dx=x-ax,dz=z-az;
  return {ax,az,dx,dz,length:dx*dx+dz*dz};
 });
 function roadDistance(x,z){
  let best=Infinity;
  for(const {ax,az,dx,dz,length} of pathSegments){
   const t=T.MathUtils.clamp(((x-ax)*dx+(z-az)*dz)/length,0,1);
   best=Math.min(best,(ax+dx*t-x)**2+(az+dz*t-z)**2);
  }
  return Math.sqrt(best);
 }
 for(let i=0;i<2500;i++){
  const cx=-15+rng()*25,cz=-11+rng()*21;
  const patch=.48+.27*Math.sin(cx*1.8+Math.sin(cz*1.2))+.25*Math.cos(cz*1.45-cx*.6);
  if(patch<.28||rng()>patch+.08)continue;
  for(let j=0;j<4;j++){
   const x=cx+(rng()-.5)*.84,z=cz+(rng()-.5)*.85;
   const bank=pondDistance(x,z),distance=roadDistance(x,z);
   if(bank<.992||distance<1.42+.14*Math.sin(z*3.4)||Math.abs(x-7.8)<2.2&&Math.abs(z+5.8)<2.1)continue;
   const kind=bank<1.095?'reed':bank<1.22&&rng()<.21?'fern':rng()<.08?'flowers':'grass';
   const key=[Math.floor(x/6),Math.floor(z/6),kind].join('/');
   if(!cells.has(key))cells.set(key,{kind,poses:[]});
   pose.position.set(x,0,z);
   pose.rotation.set(0,rng()*tau,0);
   const shelter=Math.exp(-Math.min(Math.hypot(x-4,z-3),Math.hypot(x+3.9,z-1.45)));
   const scale=(.68+rng()*.79)*T.MathUtils.clamp(distance-1,.42,1)*(1+.65*shelter);
   pose.scale.set(scale,scale*(.38+patch*.68+rng()*.51),scale);pose.updateMatrix();
   cells.get(key).poses.push(pose.matrix.clone());
  }
 }
 const chunks=[];
 for(const {kind,poses} of cells.values()){
  const batch=new T.InstancedMesh(geometries[kind],ink,poses.length);
  poses.forEach((m,i)=>batch.setMatrixAt(i,m));
  batch.computeBoundingSphere();batch.boundingSphere.radius+=.12;
  batch.receiveShadow=true;scene.add(batch);chunks.push(batch);
 }
 return (camera,density)=>{
  for(const batch of chunks){
   const d=batch.boundingSphere.center.distanceTo(camera);
   const lod=d>21?.30:d>13?.65:1;
   batch.count=Math.ceil(batch.instanceMatrix.count*lod*density);
  }
 };
}

// Rasterize the same fork and leaf placements used by the close mesh. Each
// prototype supplies two orthogonal elevations and a sun-direction footprint.
function treePrint(model,view){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=512;
 const pen=canvas.getContext('2d'), span=view==='sun'?12:9;
 function project(p){
  if(view==='sun')return [(p.x+p.y*.88)/span+.42,(p.z-p.y*.32)/span+.58];
  return [(view==='front'?p.x:-p.z)/span+.5,.88-p.y/span];
 }
 function pixel(p){return project(p).map(k=>k*512);}
 for(const {curve,r0,r1} of model.limbs){
  let start=pixel(curve.v0);
  for(let i=1;i<=6;i++){
   const end=pixel(curve.getPoint(i/6));
   pen.strokeStyle='#323232';pen.lineCap='round';
   pen.lineWidth=Math.max(.55,1024/span*T.MathUtils.lerp(r0,r1,(i-.5)/6));
   pen.beginPath();pen.moveTo(...start);pen.lineTo(...end);pen.stroke();start=end;
  }
 }
 const pos=vec(0,0,0),tip=vec(0,0,0);
 const order=model.leaves.map((_,i)=>i).sort((a,b)=>{
  const axis=view==='front'?14:view==='side'?12:13;
  return model.leaves[a].elements[axis]-model.leaves[b].elements[axis];
 });
 for(const i of order){
  const mat=model.leaves[i],a=pixel(pos.setFromMatrixPosition(mat)),b=pixel(tip.set(0,1,-.24).applyMatrix4(mat));
  const dx=b[0]-a[0],dy=b[1]-a[1],shade=Math.round(28+model.tones[i]*112);
  pen.fillStyle='rgb('+[shade,shade,shade].join(',')+')';
  pen.beginPath();pen.moveTo(...a);
  pen.quadraticCurveTo(a[0]+dx*.5-dy*.34,a[1]+dy*.5+dx*.34,...b);
  pen.quadraticCurveTo(a[0]+dx*.5+dy*.31,a[1]+dy*.5-dx*.31,...a);pen.fill();
 }
 return canvas;
}

const groveModels=new WeakMap();
export function grove(scene,ramp,{footprints=true,nearDistance}={}){
 if(!groveModels.has(ramp))groveModels.set(ramp,new Map());
 const models=groveModels.get(ramp), shadow=document.createElement('canvas');
 shadow.width=shadow.height=footprints?2048:1;
 const ctx=shadow.getContext('2d');
 ctx.fillStyle='#fff';ctx.fillRect(0,0,2048,2048);
 const sheets=new T.PlaneGeometry(9,9,2,6);
 sheets.translate(0,9*.38,0);
 function prototype(i){
  if(models.has(i))return models.get(i);
  const near=new T.Group(),data=bankTree(near,ramp,4.9,78153+i*293);
  const far=new T.Group();
  for(const view of ['front','side']){
   const map=new T.CanvasTexture(treePrint(data,view));map.colorSpace=T.SRGBColorSpace;
   const ink=new T.MeshBasicMaterial({map,alphaTest:.27,side:T.DoubleSide});
   ink.onBeforeCompile=shader=>{
    shader.uniforms.windTime=windTime;
    shader.vertexShader='uniform float windTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\n transformed.x+=max(position.y-1.,0.)*.012*sin(modelMatrix[3].x+windTime*1.4+position.y*.5);');
   };
   const m=new T.Mesh(sheets,ink);m.rotation.y=view==='side'?Math.PI/2:0;far.add(m);
  }
  const result={near,far,shadow:treePrint(data,'sun')};models.set(i,result);return result;
 }
 const planted=[],chunks=[];let built=false;
 let index=0;
 function plant(x,z,h,width=1){
  const variant=index++%4,proto=prototype(variant),scale=h/4.9;
  if(!footprints){
   const pose=new T.Object3D();pose.position.set(x,0,z);pose.scale.set(scale*width,scale,scale*width);pose.updateMatrix();
   planted.push({x,z,variant,matrix:pose.matrix.clone(),near:null,close:false});
   return;
  }
  const lod=new T.LOD();lod.position.set(x,0,z);lod.scale.set(scale*width,scale,scale*width);
  lod.addLevel(proto.near.clone(),0);
  lod.addLevel(proto.far.clone(),nearDistance??10.5*scale,.16);
  scene.add(lod);
  const size=12*scale*32;
  if(footprints)ctx.drawImage(proto.shadow,(x+32)*32-.42*size,(z+32)*32-.58*size,size,size);
 }
 function updateDetail(camera,quality=1){
  if(footprints)return;
  if(!built){
   const cells=new Map();
   for(const row of planted){
    const key=[Math.floor(row.x/24),Math.floor(row.z/24),row.variant].join('/');
    if(!cells.has(key))cells.set(key,[]);cells.get(key).push(row);
   }
   for(const rows of cells.values()){
    const template=prototype(rows[0].variant),meshes=[];
    for(const sheet of template.far.children){
     const mesh=new T.InstancedMesh(sheet.geometry,sheet.material,rows.length);
     rows.forEach((row,i)=>{
      sheet.updateMatrix();const matrix=new T.Matrix4().multiplyMatrices(row.matrix,sheet.matrix);
      mesh.setMatrixAt(i,matrix);
     });
     mesh.computeBoundingSphere();scene.add(mesh);meshes.push(mesh);
    }
    const chunk={rows,meshes};chunks.push(chunk);
   }
   built=true;
  }
  const zero=new T.Matrix4().makeScale(0,0,0);
  for(const chunk of chunks){
   let dirty=false;
   chunk.rows.forEach((row,i)=>{
    const distance=Math.hypot(camera.x-row.x,camera.z-row.z);
    const close=distance<(nearDistance??13)*Math.max(.65,quality)+(row.close?2:0);
    if(close===row.close)return;
    row.close=close;dirty=true;
    const template=prototype(row.variant);
    if(close&&!row.near){
     row.near=template.near.clone();row.near.matrix.copy(row.matrix);
     row.near.matrixAutoUpdate=false;row.near.updateMatrixWorld(true);scene.add(row.near);
    }
    if(row.near){
     if(close&&!row.near.parent)scene.add(row.near);
     else if(!close)row.near.removeFromParent();
    }
    chunk.meshes.forEach((mesh,j)=>{
     const matrix=close?zero:new T.Matrix4().multiplyMatrices(row.matrix,template.far.children[j].matrix);
     mesh.setMatrixAt(i,matrix);
    });
   });
   if(dirty)for(const mesh of chunk.meshes)mesh.instanceMatrix.needsUpdate=true;
  }
 }
 return {plant,updateDetail,texture(){
  const map=new T.CanvasTexture(shadow);map.flipY=false;map.anisotropy=4;return map;
 }};
}

export function fieldMeadow(scene,ramp,rng,keepClear,layout){
 const ink=plantInk(ramp),pose=new T.Object3D(),cells=new Map();
 const shapes=['grass','flowers','fern','reed'].map(kind=>tuft(rng,kind));
 const areas=layout||[[0,0,95,95,5500,false]];
 for(const [cx,cz,w,d,count,wet] of areas)for(let i=0;i<count;i++){
  const x=cx+(rng()-.5)*w,z=cz+(rng()-.5)*d;
  const patch=.5+.26*Math.sin(x*1.7+Math.sin(z*.81))+.24*Math.cos(z*1.2-x*.47);
  if(patch<.24||rng()>patch||keepClear(x,z))continue;
  const kind=wet&&rng()<.19?3:rng()<.065?1:rng()<.045?2:0;
  const key=[Math.floor(x/8),Math.floor(z/8),kind].join('/');
  if(!cells.has(key))cells.set(key,{kind,poses:[]});
  pose.position.set(x,.025,z);pose.rotation.set(0,rng()*6.28,0);
  const size=.65+rng()*.85;pose.scale.set(size,size*(.55+patch),size);pose.updateMatrix();
  cells.get(key).poses.push(pose.matrix.clone());
 }
 const chunks=[];
 for(const {kind,poses} of cells.values()){
  const mesh=new T.InstancedMesh(shapes[kind],ink,poses.length);
  poses.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));
  mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh);chunks.push(mesh);
 }
 return (camera,quality)=>{
  for(const mesh of chunks){
   const d=mesh.boundingSphere.center.distanceTo(camera);
   mesh.count=Math.ceil(mesh.instanceMatrix.count*Math.min(1,quality)*(d>32?.12:d>18?.42:1));
  }
 };
}
