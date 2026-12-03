import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {groundStones,leafMarksPerTree,meadowGrass,woods} from './art.mjs';
import {daylightAt,frameDetail,frameReadings} from './presentation.mjs';
import {bindMotionSettings,reducedMotion,usesReducedMotion} from './motion-settings.mjs';
import {villageClock,waitAtInnUntilNight} from './adventure.mjs';
import {foliageBand,updateWind,windFor} from './vegetation.mjs';
import {random} from './world.mjs';

test('foliage shares a reduced-motion clock and culls distant detail without rebuilding geometry',()=>{
 const scene=new T.Scene(),camera=new T.Vector3(0,2,0);
 const {updateDetail,canopyBounds}=woods(scene,[{x:0,z:0,h:5,tint:.24},{x:5,z:0,h:6,tint:.7}]);
 assert.equal(canopyBounds.length,2);
 const leafCount=leafMarksPerTree*2;
 const leafTips=scene.children.find(mesh=>mesh.count===leafCount);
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
 assert.deepEqual(readings.read(),{fps:1000/27.5,p95:80,seconds:.11,frames:4});
 readings.reset();readings.sample(10020);
 assert.equal(readings.read(),null);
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
