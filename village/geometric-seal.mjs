import * as T from '../node_modules/three/build/three.module.js';
import {glyphImage} from './glyphs.mjs';

const words={HEAT:['vael','draev','tov'],WATER:['nyr','draev','tov'],FORCE:['keth','torr','tov'],LIGHT:['luma','orbis','kaer'],AETHER:['kaer','orbis','tov']};
const stamps=new Map();
function stamp(resource){
 if(typeof document==='undefined')return null;
 if(stamps.has(resource))return stamps.get(resource);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const pen=canvas.getContext('2d');pen.strokeStyle='#fff';pen.lineWidth=1.5;
 const ids=words[resource]||words.AETHER;
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12;
  pen.save();pen.translate(256+207*Math.cos(a),256+207*Math.sin(a));pen.rotate(a+Math.PI/2);pen.translate(-12,-12);pen.scale(.8,.8);
  const path=glyphImage(ids[i%ids.length]).firstElementChild.getAttribute('d');pen.stroke(new Path2D(path));pen.restore();
 }
 const map=new T.CanvasTexture(canvas);stamps.set(resource,map);return map;
}

export function geometricSeal(resource,color){
 const group=new T.Group(),position=[];
 function ribbon(points,width){
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;
   const x=-dy/len*width,y=dx/len*width;
   position.push(a[0]-x,a[1]-y,0,b[0]-x,b[1]-y,0,a[0]+x,a[1]+y,0,
    a[0]+x,a[1]+y,0,b[0]-x,b[1]-y,0,b[0]+x,b[1]+y,0);
  }
 }
 for(const r of [.46,.61,.92,1]){
  const points=Array.from({length:97},(_,i)=>{const a=i*Math.PI/48;return [r*Math.cos(a),r*Math.sin(a)];});ribbon(points,.0025);
 }
 for(const phase of [0,Math.PI]){
  const points=Array.from({length:4},(_,i)=>{const a=i*Math.PI*2/3+phase;return [.70*Math.cos(a),.70*Math.sin(a)];});ribbon(points,.0035);
 }
 for(let i=0;i<48;i++){
  const a=i*Math.PI/24,r=i%4?.94:.89;
  ribbon([[r*Math.cos(a),r*Math.sin(a)],[Math.cos(a),Math.sin(a)]],.003);
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
 const ink=new T.MeshBasicMaterial({color,transparent:true,opacity:.85,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 group.add(new T.Mesh(geometry,ink));
 const map=stamp(resource);
 if(map){
  const glyphs=new T.Mesh(new T.PlaneGeometry(2,2),ink.clone());glyphs.material.map=map;glyphs.material.needsUpdate=true;glyphs.position.z=.006;group.add(glyphs);
 }
 return group;
}
