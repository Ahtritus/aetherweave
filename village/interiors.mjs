import * as T from '../node_modules/three/build/three.module.js';

export function insideFootprint(building,point,margin=0){
 return Math.abs(point.x-building.x)<building.w/2+margin&&Math.abs(point.z-building.z)<building.d/2+margin;
}

export function enteredBuilding(shells,player,current){
 if(current&&insideFootprint(current.b,player,.20))return current;
 if(player.y>1.3)return null;
 return shells.find(({b})=>insideFootprint(b,player,-.10))??null;
}

export function doorwayMarker(building,player){
 const front=building.z+building.d/2,back=building.z-building.d/2;
 const side=player.x<building.x?-1:1,sideDistance=Math.abs(player.x-building.x);
 if(player.z>=front+.75||player.z>=front-.1&&sideDistance<building.w/2)return {name:building.name+' door',x:building.x,z:front+.55,y:-.95};
 const x=building.x+side*(building.w/2+1.35);
 const aroundBack=player.z<back-.55&&sideDistance<building.w/2+.85;
 return {name:building.name+' path',x,z:aroundBack?back-1.1:front+1.7,y:-1.75};
}

export function setupInteriors(street){
 const scene=new T.Scene();scene.background=new T.Color(0x29251e);
 const light=new T.DirectionalLight(0xffe5bb,1.55);light.castShadow=true;
 light.shadow.mapSize.set(1024,1024);light.shadow.normalBias=.023;light.shadow.radius=3.2;
 Object.assign(light.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:.5,far:32});
 light.shadow.camera.updateProjectionMatrix();
 const fill=new T.HemisphereLight(0xe4d9c5,0x635246,1.45);
 scene.add(light,light.target,fill);
 const rooms=new WeakMap(),actors=new Set();
 let current=null,room=null;
 function makeRoom(building){
  const model=new T.Group();model.position.copy(building.g.position);
  for(const child of building.g.children){
   if(child!==building.shell)model.add(child.clone());
  }
  model.add(building.roomFrame.clone());
  rooms.set(building,model);return model;
 }
 return {scene,get current(){return current;},sync(building,groups){
  if(current!==building){
   if(room)scene.remove(room);
   room=building?(rooms.get(building)||makeRoom(building)):null;
   if(room){
    scene.add(room);
    const cellar=building.b?.id==='book_cellar';
    light.intensity=cellar?.38:1.55;
    fill.intensity=cellar?.55:1.45;
    light.target.position.copy(room.position);
    light.position.copy(room.position).add(new T.Vector3(-7,12,5));
   }
   current=building;
  }
  const next=new Set(building?groups:[]);
  for(const actor of actors)if(!next.has(actor)){street.add(actor);actors.delete(actor);}
  for(const actor of next)if(!actors.has(actor)){scene.add(actor);actors.add(actor);}
 }};
}
