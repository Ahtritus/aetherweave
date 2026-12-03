import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {groundStones,house,leafMarksPerTree,meadowGrass,woods} from './art.mjs';
import {daylightAt,exteriorLight,frameDetail,frameReadings,shadowCadence} from './presentation.mjs';
import {bindMotionSettings,reducedMotion,usesReducedMotion} from './motion-settings.mjs';
import {villageClock,waitAtInnUntilNight} from './adventure.mjs';
import {createSpellEffects} from './effects.mjs';
import {spellTrail} from './spell-trail.mjs';
import {foliageBand,updateWind,windFor} from './vegetation.mjs';
import {random} from './world.mjs';
import {createRegion} from './region.mjs';

test('foliage shares a reduced-motion clock and culls distant detail without rebuilding geometry',()=>{
 const scene=new T.Scene(),camera=new T.Vector3(0,2,0);
 const {updateDetail,canopyBounds}=woods(scene,[{x:0,z:0,h:5,tint:.24},{x:5,z:0,h:6,tint:.7}]);
 assert.equal(canopyBounds.length,2);
 const leafCount=leafMarksPerTree*2;
 const leafTips=scene.children.find(mesh=>mesh.count===leafCount);
 const crowns=scene.children.filter(mesh=>mesh.count===3);
 const nearbyIndices=crowns.map(mesh=>mesh.geometry.index.count);
 assert.ok(leafTips);
 const shader={uniforms:{},vertexShader:'#include <begin_vertex>'};
 leafTips.material.onBeforeCompile(shader);
 assert.equal(shader.uniforms.foliageTime,windFor(scene));
 updateWind(scene,4,false);assert.equal(shader.uniforms.foliageTime.value,4);
 updateWind(scene,4,true);assert.equal(shader.uniforms.foliageTime.value,0);
 updateDetail(camera,1);assert.equal(leafTips.visible,true);
 camera.x=34;updateDetail(camera,1);assert.ok(leafTips.visible&&leafTips.count<leafCount&&leafTips.count%2===0);
 const first=new T.Matrix4(),second=new T.Matrix4();
 leafTips.getMatrixAt(0,first);leafTips.getMatrixAt(1,second);
 assert.ok(second.elements[12]-first.elements[12]>2,'the first two rendered marks represent different trees');
 camera.x=80;updateDetail(camera,.58);assert.equal(leafTips.visible,false);
 assert.equal(crowns.length,2);
 for(const [i,mesh] of crowns.entries())assert.ok(mesh.geometry.index.count<nearbyIndices[i]);
 camera.x=0;updateDetail(camera,1);
 assert.deepEqual(crowns.map(mesh=>mesh.geometry.index.count),nearbyIndices);
 assert.equal(foliageBand(22,2,1),2);assert.equal(foliageBand(22,1,1),1);

 const grassScene=new T.Scene(),waves=[new T.Vector4(0,0,3,1)];
 const grassDetail=meadowGrass(grassScene,random(7),waves,()=>false,[[0,0,3,3,90,true]]);
 const grass=grassScene.children[0],originalCount=grass.count;
 const grassShader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <normal_fragment_maps>'};
 grass.material.onBeforeCompile(grassShader);
 assert.equal(grassShader.uniforms.groundWaves.value,waves);
 assert.equal(grassShader.uniforms.foliageTime,windFor(grassScene));
 camera.x=28;grassDetail(camera,1);
 assert.ok(grass.visible&&grass.count>0&&grass.count<originalCount);
 camera.x=2;grassDetail(camera,1);assert.equal(grass.count,originalCount);
});

test('ground stones share a bounded number of batches and retain seed-stable shapes and colours',()=>{
 const rows=Array.from({length:70},(_,x)=>({x,z:7,y:.2,w:.4,h:.3,d:.6}));
 const scene=new T.Scene(),copy=new T.Scene();
 groundStones(scene,rows,7);groundStones(copy,rows,7);
 assert.equal(scene.children.reduce((count,mesh)=>count+mesh.count,0),rows.length);
 assert.equal(scene.children.length,3);
 for(const [i,mesh] of scene.children.entries()){
  assert.deepEqual(mesh.instanceMatrix.array,copy.children[i].instanceMatrix.array);
  assert.deepEqual(mesh.instanceColor.array,copy.children[i].instanceColor.array);
 }
 assert.notDeepEqual(scene.children[0].geometry.boundingBox,scene.children[1].geometry.boundingBox);
});

test('window trim is instanced per house and shallow lane sills keep their narrower footprint',()=>{
 const parent=new T.Group();
 const {shell}=house(parent,{id:'inn',x:0,z:0,w:8,d:6,roof:.6},{book:true,shallow:{west:true}});
 const windows=shell.children.filter(mesh=>mesh.name==='Façade window');
 assert.ok(windows.every(mesh=>mesh.isInstancedMesh));
 assert.equal(windows.length,18);
 assert.equal(windows.reduce((n,mesh)=>n+mesh.count,0),62);
 parent.updateMatrixWorld(true);
 const ray=new T.Raycaster(new T.Vector3(-6,1.23,0),new T.Vector3(1,0,0),0,3);
 const shallow=ray.intersectObjects(windows,false)[0];
 ray.set(new T.Vector3(6,1.23,0),new T.Vector3(-1,0,0));
 const full=ray.intersectObjects(windows,false)[0];
 assert.ok(shallow&&full);
 assert.ok(shallow.distance-full.distance>.2);
 ray.set(new T.Vector3(0,1.23,6),new T.Vector3(0,0,-1));
 assert.equal(ray.intersectObjects(windows,false).length,0,'trim does not fill the doorway');
});

test('regional scenery can cull off-screen lots without changing building positions or collision',()=>{
 const scene=new T.Scene(),region=createRegion(scene,7);
 const camera=new T.PerspectiveCamera(55,16/9,.1,120);
 camera.position.set(46,2.5,0);camera.lookAt(0,2.5,0);camera.updateMatrixWorld();
 const view=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 const frustum=new T.Frustum().setFromProjectionMatrix(view);
 const meshBatches=scene.children.filter(mesh=>mesh.isInstancedMesh);
 region.update(46,0,16);
 const drawn=meshBatches.filter(mesh=>mesh.visible&&frustum.intersectsObject(mesh));
 assert.ok(drawn.length<meshBatches.filter(mesh=>mesh.visible).length);
 const count=meshBatches.reduce((n,mesh)=>n+mesh.count,0);
 const allTriangleCount=meshBatches.reduce((n,mesh)=>n+mesh.count*(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3,0);
 const visibleTriangles=drawn.reduce((n,mesh)=>n+mesh.count*(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3,0);
 assert.ok(visibleTriangles<allTriangleCount*.55);
 assert.ok(meshBatches.every(mesh=>mesh.count<=mesh.instanceMatrix.count));
 const building=region.cameraBounds.find(bounds=>bounds.min.x>170&&bounds.min.x<220&&Math.abs(bounds.min.z)<50);
 assert.ok(building);
 const center=building.getCenter(new T.Vector3());
 assert.equal(region.blocked(center.x,center.z),true);
 region.update(46,0,200);
 assert.equal(meshBatches.some(mesh=>mesh.visible),false);
 assert.equal(region.blocked(center.x,center.z),true);
 region.update(46,0,16);
 assert.ok(region.cameraBounds.some(bounds=>bounds.equals(building)));
 assert.equal(meshBatches.reduce((n,mesh)=>n+mesh.count,0),count);
});

test('the frame budget ignores a pause, degrades gradually and recovers after sustained headroom',()=>{
 const budget=frameDetail();let now=0;
 budget.sample(now);budget.sample(now+=700);
 assert.equal(budget.detail,1);
 for(let i=0;i<55;i++)budget.sample(now+=29);
 assert.equal(budget.detail,.9);
 assert.equal(budget.sample(undefined),false);
 for(let i=0;i<230;i++)budget.sample(now+=9);
 assert.equal(budget.detail,.9);
 for(let i=0;i<50;i++)budget.sample(now+=9);
 assert.equal(budget.detail,1);
});

test('frame profiling excludes paused gaps and retains foreground stalls in the readings',()=>{
 const readings=frameReadings();
 assert.equal(readings.read(),null);
 readings.sample(0);readings.sample(10);readings.sample(20);readings.sample(100);
 readings.sample(undefined);readings.sample(10000);readings.sample(10010);
 assert.deepEqual(readings.read(),{fps:1000/27.5,p95:80,seconds:.11,frames:4,onBudget:.75});
 readings.reset();readings.sample(10020);
 assert.equal(readings.read(),null);
});

test('frame profiling starts over for a new area, viewport or camera',()=>{
 const readings=frameReadings();
 readings.sample(0,'town');readings.sample(17,'town');readings.sample(47,'town');
 assert.equal(readings.read().frames,2);
 assert.equal(readings.read().onBudget,1);
 readings.sample(3000,'room');
 assert.equal(readings.read(),null);
 readings.sample(3040,'room');assert.equal(readings.read().onBudget,0);
 readings.sample(undefined,'room');readings.sample(8000,'room');readings.sample(8010,'room');
 assert.equal(readings.read().onBudget,.5);
 readings.sample(8070,'room:resized');assert.equal(readings.read(),null);
 readings.sample(8090,'room:angled');assert.equal(readings.read(),null);
});

test('shadow updates spread across slow frames and still refresh when the scene switches',()=>{
 const refresh=shadowCadence(),road={},inn={};
 assert.equal(refresh(road,0,.58),true);
 assert.equal(refresh(road,33,.58),false);
 assert.equal(refresh(road,66,.58),false);
 assert.equal(refresh(road,99,.58),true);
 assert.equal(refresh(inn,104,.58),true);
 assert.equal(refresh(inn,204,.58),false);
 assert.equal(refresh(inn,304,.58),false);
 assert.equal(refresh(inn,404,.58),true);
 assert.equal(refresh(inn,undefined,.58),true);
 assert.equal(refresh(inn,600,.58),true);
 assert.equal(refresh(inn,616,1),true);
});

test('nightfall is reachable from the inn and does not mark the bell as heard',()=>{
 const progress={playTime:0,flags:{}};
 assert.match(waitAtInnUntilNight(progress),/20:30/);
 assert.deepEqual(villageClock(progress),{day:1,hour:20,minute:30});
 assert.deepEqual(progress.flags,{});
 assert.deepEqual(daylightAt(20.5),{daylight:0,skyLight:0});
 assert.deepEqual(daylightAt(12),{daylight:1,skyLight:1});
 assert.match(waitAtInnUntilNight(progress),/already dark/);
 assert.equal(progress.playTime,375);
});

test('night lighting retains a cool ground-reading fill and daytime intensity',()=>{
 const midnight=exteriorLight(0,0),midday=exteriorLight(1,1),twilight=exteriorLight(0,.5);
 assert.ok(midnight.fill>.5&&midnight.direct>.1);
 assert.ok(twilight.fill>midnight.fill&&twilight.fill<midday.fill);
 assert.ok(midnight.hue>twilight.hue&&twilight.hue>midday.hue);
 assert.ok(Math.abs(midday.fill-1.41)<.001&&Math.abs(midday.direct-2.715)<.001);
});

test('motion can follow the system or be set explicitly for comparison',()=>{
 assert.equal(usesReducedMotion('system',false),false);
 assert.equal(usesReducedMotion('system',true),true);
 assert.equal(usesReducedMotion('reduced',false),true);
 assert.equal(usesReducedMotion('normal',true),false);
});

test('the motion control survives the replacement of the road UI with the town UI',t=>{
 const media=new EventTarget(),dataset={},saved=new Map();let select={value:''};
 const previous=Object.fromEntries(['window','document','localStorage'].map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)]));
 const install=(key,value)=>Object.defineProperty(globalThis,key,{value,configurable:true});
 install('window',{matchMedia:()=>media});
 install('document',{documentElement:{dataset},getElementById:()=>select});
 install('localStorage',{getItem:key=>saved.get(key),setItem:(key,value)=>saved.set(key,value)});
 t.after(()=>{for(const [key,descriptor] of Object.entries(previous))if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];});
 media.matches=true;bindMotionSettings();
 assert.equal(select.value,'system');assert.equal(dataset.motion,'reduced');
 select.value='normal';select.onchange();assert.equal(reducedMotion(),false);
 select={value:''};bindMotionSettings();assert.equal(select.value,'normal');
 select.value='system';select.onchange();media.matches=false;media.dispatchEvent(new Event('change'));
 assert.equal(dataset.motion,'normal');
});

test('a sustained foreground stall reduces detail and remains visible in frame telemetry',()=>{
 const budget=frameDetail(),readings=frameReadings();
 budget.sample(0);readings.sample(0);
 for(let frame=1;frame<=8;frame++){
  budget.sample(frame*155);readings.sample(frame*155);
 }
 assert.equal(budget.detail,.9);
 readings.sample(2240);
 assert.equal(readings.read().p95,1000);
});

test('a projectile ribbon records bends in its path and fades behind the hit',()=>{
 const layer=new T.Group(),effects=createSpellEffects(layer);
 const shot={resource:'AETHER',owner:'self',x:0,y:1,z:0,dx:0,dy:0,dz:1,speed:10,travel:0};
 const field={time:0,shots:[shot],impacts:[],wards:[],effects:[]};
 effects.update(field);
 const working=layer.children.find(group=>group.userData.trail);
 assert.ok(working);
 shot.x=1;shot.z=2;field.time=.06;effects.update(field);
 shot.x=3;shot.z=2;field.time=.12;effects.update(field);
 const ribbon=working.userData.trail.mesh.geometry;
 assert.deepEqual(Array.from(ribbon.attributes.position.array.slice(0,18)),[0,1,0,0,1,0,1,1,2,1,1,2,3,1,2,3,1,2]);
 assert.equal(ribbon.drawRange.count,12);
 field.shots=[];field.time=.14;effects.update(field);
 assert.equal(working.userData.head.visible,false);assert.equal(working.parent,layer);
 field.time=.5;effects.update(field);assert.equal(working.parent,null);
 effects.dispose();
});

test('the ribbon stays bounded and discards old movement when reduced motion is enabled',()=>{
 const trail=spellTrail({color:0xfffaec,width:.2,duration:2,opacity:.8});
 for(let i=0;i<120;i++)trail.update({x:i*.1,y:1,z:i*.05},i/120,false);
 assert.equal(trail.mesh.geometry.drawRange.count,138);
 trail.update({x:14,y:1,z:6},1.1,true);
 assert.equal(trail.mesh.visible,false);assert.equal(trail.mesh.geometry.drawRange.count,0);
 trail.update({x:16,y:1,z:6},1.2,false);
 assert.equal(trail.mesh.geometry.drawRange.count,0);
});
