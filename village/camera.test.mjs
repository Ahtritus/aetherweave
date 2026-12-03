import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {eyeHeight,groundAim,lookVector,walkingInput} from './camera.mjs';
import {createFollowCamera} from './road-camera.mjs';
import {bridgeSite} from './bridge.mjs';
import {house,instanceScenery} from './art.mjs';
import {cameraMeshBounds,createCameraSightlines,streetCorridor} from './camera-geometry.mjs';
import {createWalkKeys,createWalkMotor} from './walking.mjs';
import {createDodge} from './dodge.mjs';
import {createCharacterRig,walkFoot} from './character-rig.mjs';
import {buildTown,townLayout} from './town.mjs';

test('camera-relative forward movement follows flat aim and strafing stays perpendicular',()=>{
 for(const heading of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  const aim=lookVector(heading,0),walk=walkingInput(heading,{forward:1}),right=walkingInput(heading,{strafe:1});
  assert.deepEqual([walk.x,walk.z],[aim.dx,aim.dz]);
  assert.ok(Math.abs(aim.dx*right.x+aim.dz*right.z)<1e-9);
  const diagonal=walkingInput(heading,{forward:1,strafe:1});
  assert.ok(Math.abs(Math.hypot(diagonal.x,diagonal.z)-1)<1e-9);
 }
});

test('the view ray places a ward where it crosses the ground',()=>{
 const aim=lookVector(Math.PI/2,-Math.PI/4);
 assert.ok(Math.abs(Math.hypot(aim.dx,aim.dy,aim.dz)-1)<1e-9);
 const ground=groundAim(Math.PI/2,-Math.PI/4,eyeHeight);
 assert.ok(Math.abs(ground.dx-eyeHeight)<1e-9&&Math.abs(ground.dz)<1e-9);
 assert.ok(Math.abs(groundAim(0,.1,eyeHeight).dz-64*Math.cos(.1))<1e-9);
});

test('soft chase responds to a single mouse count and settles consistently across frame rates',()=>{
 const player={x:0,y:0,z:0};
 for(const hz of [30,60,144]){
  const view=createFollowCamera([],{aimed:true});
  view.orbit(1,0);view.update(player,1/hz,false);
  assert.ok(view.heading<Math.PI);
  view.orbit(199,0);
  const target=Math.PI-.31;
  view.update(player,1/hz,false);
  assert.ok(view.heading<Math.PI&&view.heading>target);
  for(let frame=1;frame<hz;frame++)view.update(player,1/hz,false);
  assert.ok(Math.abs(view.heading-target)<.000001);
  view.recenter();view.update(player,1/hz,false);
  assert.equal(view.heading,Math.PI);
 }
});

test('the aimed follow camera puts the full traveller below and beside the reticle',()=>{
 const view=createFollowCamera([],{aimed:true}),{camera}=view;
 const [x,z]=bridgeSite.start,player={x,y:0,z};
 view.resize(1280,720);
 for(const [dx,dy] of [[0,0],[380,-10000],[-70,10000]]){
  view.orbit(dx,dy);view.update(player,.016,true);
  const walk=walkingInput(view.heading,{forward:1});
  assert.ok((camera.position.x-x)*walk.x+(camera.position.z-z)*walk.z<-1.8);
  assert.ok(camera.position.y>1.5);
  for(const height of [0,1,1.9]){
   const screen=new T.Vector3(x,height,z).project(camera);
   assert.ok(screen.x<-.025&&screen.x>-.95&&screen.y>-.97&&screen.y<.35,screen.toArray().join(','));
  }
  assert.ok(Math.abs(camera.matrixWorld.elements[1])<1e-9);
  assert.equal(camera.fov,57);
 }
 const ray=new T.Raycaster();
 ray.setFromCamera(new T.Vector2(),camera);
 const ground=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());
 assert.ok(Math.hypot(ground.x-x,ground.z-z)<2,ground.toArray().join(','));
});

test('vertical look crosses the horizon and reverses immediately at either limit',()=>{
 const view=createFollowCamera([],{aimed:true}),player={x:0,y:0,z:0};
 const direction=new T.Vector3();
 const lookY=(dy)=>{
  view.orbit(0,dy);view.update(player,.016,true);
  return view.camera.getWorldDirection(direction).y;
 };
 const high=lookY(-10000);
 assert.ok(high>.18);
 assert.equal(lookY(-10000),high);
 assert.ok(lookY(1)<high);
 const low=lookY(10000);
 assert.ok(low<-.85);
 assert.equal(lookY(10000),low);
 assert.ok(lookY(-1)>low);
});

test('the aimed follow camera keeps the traveller visible beside a wall',()=>{
 const wall=new T.Box3(new T.Vector3(-5,0,.55),new T.Vector3(5,5,6));
 const view=createFollowCamera([wall],{aimed:true}),{camera}=view;
 view.resize(1280,720);
 view.update({x:0,y:0,z:0},.016,true);
 assert.ok(!wall.containsPoint(camera.position));
 for(const height of [0,1,1.9]){
  const screen=new T.Vector3(0,height,0).project(camera);
  assert.ok(Math.abs(screen.x)<1&&Math.abs(screen.y)<1,screen.toArray().join(','));
 }
});

test('the river follow view frames the traveller and first cast, and its aim follows the perspective projection',()=>{
 const follow=createFollowCamera([]),[x,z]=bridgeSite.start;
 const [stoneX,stoneZ]=bridgeSite.pillar;
 follow.resize(1105,840);
 follow.update({x,y:0,z},.016,false);
 const camera=follow.camera,ray=new T.Raycaster();
 for(const point of [new T.Vector3(x,0,z),new T.Vector3(stoneX,1,stoneZ),new T.Vector3(0,0,bridgeSite.bankNear)]){
  const screen=point.clone().project(camera);
  assert.ok(Math.abs(screen.x)<1&&Math.abs(screen.y)<1&&Math.abs(screen.z)<1);
  ray.setFromCamera(screen,camera);
  assert.ok(ray.ray.distanceToPoint(point)<1e-8);
 }
 follow.orbit(200,40);
 assert.ok(walkingInput(follow.heading,{forward:1}).x>.9);
 follow.recenter();assert.equal(follow.heading,Math.PI);
});

test('the follow camera retracts before solid scenery and eases back out',()=>{
 const wall=new T.Box3(new T.Vector3(-1,0,5),new T.Vector3(1,10,6));
 const follow=createFollowCamera([wall]),player={x:0,y:0,z:0};
 follow.update(player,.016,false);
 assert.ok(follow.camera.position.z>0&&follow.camera.position.z<5);
 const pivot=new T.Vector3(0,1.25,0),near=follow.camera.position.distanceTo(pivot);
 follow.orbit(290,0);follow.update(player,.016,false);
 assert.ok(follow.camera.position.distanceTo(pivot)>near&&follow.camera.position.distanceTo(pivot)<8);
 follow.update(player,.016,true);
 assert.ok(follow.camera.position.distanceTo(pivot)>11);
});

test('the follow camera rises over a nearby standing stone to keep the traveller in frame',()=>{
 const stone=new T.Box3(new T.Vector3(-.7,0,.62),new T.Vector3(.7,2.5,1.85));
 const follow=createFollowCamera([stone]);
 follow.resize(1105,840);
 follow.update({x:0,y:0,z:0},.016,false);
 assert.ok(follow.camera.position.y>8);
 for(const height of [0,2]){
  const screen=new T.Vector3(0,height,0).project(follow.camera);
  assert.ok(Math.abs(screen.x)<1&&Math.abs(screen.y)<1);
 }
});

test('the follow camera can lift straight up when the traveller brushes the wagon',()=>{
 const wagon=new T.Box3(new T.Vector3(-1,0,.04),new T.Vector3(1,2.8,2));
 const follow=createFollowCamera([wagon]);
 follow.update({x:0,y:0,z:0},.016,false);
 assert.ok(follow.camera.position.y>11);
 assert.ok(follow.camera.position.z<.04);
});

test('a generated facade clears the head and feet without changing exterior materials',()=>{
 for(const [id,w,d,viewport] of [['inn',10,9,[1105,840]],['temple',12,7,[1280,720]],['house-new',14,11,[1105,840]]]){
  const building=new T.Group();house(building,{id,w,d,roof:.6},{book:true});instanceScenery(building);
  const meshes=cameraMeshBounds(building),sightlines=createCameraSightlines(meshes);
  const player={x:w/2+.47,y:0,z:-1.5};
  const follow=createFollowCamera([],{initialHeading:Math.PI/2,sightlines});
  follow.resize(...viewport);follow.update(player,.016,true);
  assert.ok(follow.camera.position.distanceTo(new T.Vector3(player.x,1.25,player.z))>5);
  for(const height of [.24,.93,1.76]){
   const sample=new T.Vector3(player.x,height,player.z);
   const arm=follow.camera.position.clone().sub(sample),distance=arm.length();
   assert.ok(sightlines.nearest(sample,arm.normalize(),distance)>=distance-.025);
   const screen=sample.project(follow.camera);
   assert.ok(Math.abs(screen.x)<1&&Math.abs(screen.y)<1);
  }
  assert.ok(meshes.every(({mesh})=>mesh.material.opacity===1&&!mesh.material.transparent));
 }
});

test('the follow camera stays level and finds room along a narrow street',()=>{
 const walls=[new T.Box3(new T.Vector3(-7,0,-6),new T.Vector3(-1.1,7,6)),new T.Box3(new T.Vector3(1.1,0,-6),new T.Vector3(7,7,6))];
 const follow=createFollowCamera(walls,{street:true,initialHeading:Math.PI/2});
 const player={x:-.52,y:0,z:0};follow.update(player,.016,true);
 const relative=follow.camera.position.clone().sub(new T.Vector3(player.x,1.25,player.z));
 assert.ok(relative.length()>2.6&&relative.y/relative.length()<=Math.sin(1.08));
 assert.deepEqual(follow.camera.up.toArray(),[0,1,0]);
 assert.equal(follow.heading,Math.PI/2);
});

test('walking starts and settles smoothly without drifting through a wall',()=>{
 const motor=createWalkMotor(),player={x:0,z:0};
 const input=walkingInput(Math.PI,{forward:-1});
 const move=(direction)=>motor.step(player,direction,4,.02,(_x,z)=>z<.20);
 const start=move(input),next=move(input);
 assert.ok(start>0&&next>start);
 for(let i=0;i<30;i++)move(input);
 assert.ok(player.z>0&&player.z<.20);
 motor.reset();assert.equal(move({x:0,z:0}),0);
});

test('the starter dodge has bounded travel, reuses the walk collision and releases its effects',()=>{
 const motor=createWalkMotor(),player={x:0,y:0,z:0},bursts=[],streaks=[];
 const dodge=createDodge(player,motor,{burst:(...args)=>bursts.push(args),dodgeStreak:(_a,_b,value)=>streaks.push(value)},
  {cue(){}},()=>false);
 assert.ok(dodge.start(0,{moving:true,x:1,z:0},0));
 assert.equal(player.invulnerable,.38);
 assert.equal(dodge.start(.14,{moving:false},0),false);
 for(let i=0;dodge.active;i++)dodge.step(i*.037,.037,(x)=>x<1.25);
 assert.ok(player.x>.6&&player.x<1.25);
 assert.equal(bursts.length,2);assert.ok(dodge.draw(.25,false)>0);assert.ok(streaks.at(-1)>0);
 assert.equal(dodge.draw(.6,false),0);assert.equal(streaks.at(-1),0);
 assert.ok(dodge.start(1,{moving:false},0));
 for(let i=0;dodge.active;i++)dodge.step(1+i*.037,.037,()=>true);
 assert.ok(Math.abs(player.z-4.32)<1e-8);
});

test('a layered character has volume and plants a foot during the walk cycle',()=>{
 const actor=new T.Group(),rig=createCharacterRig(actor,{color:0x356d79,skin:0xc18d68,staff:true,hooded:true});
 rig.update(0,false,0);
 for(let i=1;i<32;i++){actor.position.z-=.069;rig.update(0,true,i*.02);}
 const size=new T.Box3().setFromObject(actor).getSize(new T.Vector3());
 assert.ok(size.z>.4&&size.y>1.8&&size.y<2.1);
 assert.equal(walkFoot(.38,1.2).lift,0);
 assert.ok(walkFoot(.8,1.2).lift>.1);
 assert.equal(walkFoot(0,1.2).offset,walkFoot(1,1.2).offset);
});
test('short movement taps survive the next rendered frames while blur clears pending input',()=>{
 const keys=createWalkKeys();
 keys.add('w');keys.delete('w');
 for(let i=0;i<5;i++)assert.equal(keys.sample(.016).forward,1);
 assert.equal(keys.sample(.016).forward,1);
 assert.equal(keys.sample(.016).forward,0);
 keys.add('arrowleft');assert.equal(keys.sample(.1).strafe,-1);
 assert.equal(keys.sample(.1).strafe,-1);
 keys.add('d');assert.equal(keys.sample(.016).strafe,0);
 keys.clear();assert.deepEqual(keys.sample(.016),{forward:0,strafe:0});
});
test('a shallow sign bracket still counts as a solid camera obstruction',()=>{
 const scene=new T.Scene();
 const sign=new T.Mesh(new T.BoxGeometry(.15,.13,1.27),new T.MeshStandardMaterial());
 sign.position.set(0,1.2,1.7);scene.add(sign);
 const sightlines=createCameraSightlines(cameraMeshBounds(scene));
 sightlines.prepare(0,0,12);
 const origin=new T.Vector3(0,1.2,0),forward=new T.Vector3(0,0,1);
 assert.ok(sightlines.nearest(origin,forward,5)<1.1);
 sign.visible=false;
 assert.equal(sightlines.nearest(origin,forward,5),5);
});

test('both town camera headings stay below the eaves along the generated shrine lane',()=>{
 const buildings=townLayout(7,{book:true}),scene=new T.Scene();
 buildTown(scene,buildings,()=>{},{book:true});
 const sightlines=createCameraSightlines(cameraMeshBounds(scene));
 assert.equal(streetCorridor(buildings,{x:43,z:0}),null);
 assert.equal(streetCorridor(buildings,{x:36,z:-10.85},'x'),null);
 for(const initialHeading of [-Math.PI/2,Math.atan2(-12,-19),Math.PI/2]){
  const rig=createFollowCamera([],{initialHeading,sightlines,street:true});
  rig.resize(1010,592);
  for(const x of [29.2,30.4,33.1])for(const z of [-10.39,-10.82,-11.15]){
   const player={x,y:0,z},corridor=streetCorridor(buildings,player);
   assert.equal(corridor,'x');
   rig.update(player,.016,true,corridor);
   assert.equal(rig.heading,initialHeading);
   assert.ok(rig.camera.position.y<3,'the eye stays below the roof');
   for(const height of [.24,.93,1.76]){
    const body=new T.Vector3(x,height,z),toEye=rig.camera.position.clone().sub(body),reach=toEye.length();
    assert.ok(sightlines.nearest(body,toEye.normalize(),reach)>=reach-.025,`clear body ray at ${x}, ${z} with heading ${initialHeading}`);
    const projected=body.project(rig.camera);
    assert.ok(Math.abs(projected.x)<1&&Math.abs(projected.y)<1,`visible body at ${x}, ${z} with heading ${initialHeading}`);
   }
  }
 }
});
