import * as T from '../node_modules/three/build/three.module.js';
import {box,groundStones,paintedMaterial,round,tube} from './art.mjs';
import {streetSign} from './ward-art.mjs';

export const bookGate={x:43,z:0};
export const bookLandmarks=Object.freeze({
 inn:{name:'Willow Inn',x:33,z:10},
 smith:{name:'Edric’s Forge',x:14.7,z:-12},
 mill:{name:'Alderwick Mill',x:23.8,z:5.1},
 temple:{name:'Shrine of the Last Light',x:30.4,z:-16.5}
});
export const bookResidents={
 sage:{name:'Maeron Vale',role:'Retired scholar',x:35.8,z:-.9,story:'A word can change the force of a working without changing what it does. Come see how far the same puck travels.'},
 innkeeper:{name:'Elara Wren',inside:true,zOffset:2.4,story:'Halden sends everyone to the Willow. It is kind of him, and terrible for my linen.'},
 odo:{name:'Edric Voss',story:'The forge is cold. Look under the ash and you will see the bed of old coals.'},
 bram:{name:'Bram',role:'Gardener',x:23,z:11.8,story:'Frost took the first row. Let me show you something the beans still remember.'},
 miller:{name:'Anwen',building:'mill',x:undefined,z:undefined,story:'The stream still runs. The wheel has stood since morning.'},
 chaplain:{name:'Sister Ilyen',role:'Shrine keeper',story:'The bell keeps our hours. Listen when you cross the square.'}
};

export function bookWorkPoints(smith,mill){
 const forgeFront=smith.z+smith.d/2+1.35,millSide=mill.x+mill.w/2;
 return {coals:{x:smith.x-2.65,z:forgeFront},kindling:{x:smith.x+2.65,z:forgeFront},boiler:{x:smith.x+.35,z:forgeFront+1.45},
  axle:{x:millSide+.36,z:mill.z},headgate:{x:millSide+1.22,z:mill.z+2.75},
  beans:{x:23.9,z:12.75},tablet:{x:29.2,z:-11},lens:{x:28.1,z:-10.45},
  frost_trough:{x:mill.x-1.8,z:mill.z+mill.d/2+2.4},stone_mould:{x:smith.x+3.7,z:forgeFront+1.8},
  mill_leak:{x:millSide+1.75,z:mill.z-1.5},shrine_socket:{x:36.3,z:-9.8}};
}

export function dressBookApproaches(scene,{inn,smith,mill,temple}){
 const clear=[],pavers=[];
 function footway(points,color){
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[endX,endZ]=points[i],dx=endX-x,dz=endZ-z;
   const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.64));
   for(let step=0;step<steps;step++){
    const t=step/steps,offset=.10*Math.sin(step*2.3+i);
    const cx=x+dx*t+offset,cz=z+dz*t-offset;
    pavers.push({x:cx,y:.033,z:cz,w:.34+Math.abs(offset),h:.069,d:.29+Math.abs(offset),color});
    clear.push({x:cx,z:cz,w:.93,d:.86});
   }
  }
 }
 const innFront=inn.z+inn.d/2;
 footway([[inn.x+6.9,2],[inn.x+6.4,innFront-.43],[inn.x+4.8,innFront+1.8],[inn.x,innFront+2]],0x9b947b);
 const forgeFront=smith.z+smith.d/2;
 const yard=box(scene,0x79705e,smith.x+.04,.052,forgeFront+1.68,6.9,.095,3.5);
 yard.material=paintedMaterial(0x79705e,'stone');
 clear.push({x:yard.position.x,z:yard.position.z,w:7.0,d:3.65});
 footway([[smith.x-1,forgeFront+3.35],[smith.x-1.6,forgeFront+5.6],[smith.x+.6,0]],0x8c897c);
 const millFront=mill.z+mill.d/2;
 footway([[mill.x,millFront+1.5],[mill.x+1.5,millFront+2.7],[mill.x+4.5,millFront+3.9]],0xa8a18c);
 const shrineFront=temple.z+temple.d/2;
 footway([[39.1,shrineFront+2.0],[temple.x+3.5,shrineFront+2.2],[temple.x,shrineFront+1.75]],0x9e9c96);
 groundStones(scene,pavers,0x8d01);
 return clear;
}

function wood(g,color,...dimensions){
 const m=box(g,color,...dimensions);m.material=paintedMaterial(color,'wood');return m;
}
function stone(g,color,...dimensions){
 const m=box(g,color,...dimensions);m.material=paintedMaterial(color,'stone');return m;
}
function graphic(parent,y,z,draw,color=0xead5a2){
 if(typeof document==='undefined')return;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=48;
 const context=canvas.getContext('2d');context.strokeStyle='#f5e4ba';context.lineWidth=2.8;context.lineCap='round';context.lineJoin='round';
 const path=new Path2D(draw);context.stroke(path);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const plate=new T.Mesh(new T.PlaneGeometry(.74,.74),new T.MeshBasicMaterial({map,color,transparent:true,depthWrite:false}));
 plate.position.set(0,y,z);parent.add(plate);
}

export function dressBookLandmark(g,building){
 const {id,w,d}=building,front=d/2;
 if(id==='inn'){
  const side=w*.29,sign=new T.Group();sign.position.x=side;g.add(sign);
  wood(sign,0x694936,0,3.05,front+.49,.15,.13,1.27);
  for(const x of [-.38,.38])tube(sign,0x483b31,x,2.81,front+.96,.025,.45);
  wood(sign,0xb9a173,0,2.25,front+.96,1.22,.93,.11);
  wood(sign,0x355451,0,2.25,front+1.01,1.05,.77,.08);
  graphic(sign,2.25,front+1.07,'M25 38c-3-8-1-17 6-25 M18 37h14 M10 27c4-9 12-15 22-16 M10 21c5-9 14-11 21-10 M15 30c3-6 8-9 14-10 M23 31c5-5 10-8 15-10 M31 13c6 3 9 7 11 13');
  for(const x of [-2.9,2.65]){
   wood(g,0x696d4d,x,.28,front+.37,1.29,.46,.53);
   for(let i=0;i<5;i++)round(g,i%2?0xd2ba85:0x7d9a5b,x+(i-2)*.21,.58,front+.35,.19,.28,.23);
  }
 }else if(id==='smith'){
  const x=-w*.32,z=-d*.24;
  stone(g,0x525b56,x,5.05,z,1.8,5.0,1.85);
  stone(g,0x888170,x,7.59,z,2.02,.26,2.07);
  stone(g,0x292f2e,x,7.73,z,1.24,.062,1.33);
  for(let i=0;i<4;i++)stone(g,0x64675a,x,4.84+i*.5,z,1.85,.045,1.9);
  for(let i=0;i<7;i++)wood(g,0x554333,-w*.32+(i%3)*.26,.12+Math.floor(i/3)*.14,front+.47,.29,.24,.74);
 }else if(id==='mill'){
  const side=w/2+.3,wheel=new T.Group();wheel.name='book-waterwheel';wheel.position.set(side,1.9,0);wheel.rotation.y=Math.PI/2;g.add(wheel);
  for(const z of [-.34,.34]){
   const rim=new T.Mesh(new T.TorusGeometry(1.54,.115,8,30),paintedMaterial(0x72523a,'wood'));
   rim.position.z=z;wheel.add(rim);
   for(let i=0;i<8;i++){const spoke=wood(wheel,0xa58255,0,0,z,.105,3.05,.11);spoke.rotation.z=Math.PI*i/8;}
  }
  for(let i=0;i<14;i++){
   const angle=i*2*Math.PI/14,blade=wood(wheel,0x95744b,Math.sin(angle)*1.56,Math.cos(angle)*1.56,0,.43,.12,.91);
   blade.rotation.z=-angle;
  }
  tube(wheel,0x46483e,0,0,0,.29,1.62).rotation.x=Math.PI/2;
  for(const z of [-1.4,1.4])stone(g,0x8b9180,side,.13,z,.95,.29,.47);
  wood(g,0x614a33,side,.18,0,.63,.16,3.24);
  for(let i=0;i<3;i++)round(g,0xb09862,-w*.3,.21+i*.13,front+.4-i*.13,.27,.22,.4);
 }else if(id==='temple'){
  for(const side of [-1,1])stone(g,0xaa9d7a,side*1.46,2.33,front+.28,.52,4.66,.77);
  stone(g,0x9a8e6d,0,4.51,front+.22,3.54,.31,.68);
  wood(g,0x694e3a,0,3.98,front+.35,2.73,.19,.23);
  const bell=new T.Mesh(new T.LatheGeometry([new T.Vector2(.47,0),new T.Vector2(.49,.08),new T.Vector2(.34,.21),new T.Vector2(.24,.59),new T.Vector2(.16,.7),new T.Vector2(.04,.73)],22),paintedMaterial(0xc5a262,'brush'));
  bell.position.set(0,3.14,front+.35);g.add(bell);
  round(g,0x7f704c,0,3.105,front+.35,.054,.13,.054);
  for(const x of [-1.7,1.7]){
   tube(g,0x776f5a,x,.26,front+.46,.23,.51);tube(g,0x9c7751,x,.55,front+.46,.025,.21);
  }
 }
}

export function bookWaystone(scene,barrier){
 const sign=new T.Group();sign.position.set(39,0,2.5);sign.rotation.y=.64;scene.add(sign);
 wood(sign,0x674b32,0,1.36,0,.17,2.72,.19);
 for(const [i,label] of ['Willow Inn','Alderwick Mill','Edric’s Forge','Last Light Shrine'].entries()){
  const y=2.35-i*.51;
  streetSign(sign,label,0,y,.08);
 }
 barrier(39,2.5,.4,.4,'book_waystone');
 return {x:39,z:2.5};
}
