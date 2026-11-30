import test from 'node:test';
import assert from 'node:assert/strict';
import {eyeHeight,groundAim,lookVector,walkingInput} from './camera.mjs';

test('first-person forward movement follows flat aim and strafing stays perpendicular',()=>{
 for(const heading of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  const aim=lookVector(heading,0),walk=walkingInput(heading,{forward:1}),right=walkingInput(heading,{strafe:1});
  assert.deepEqual([walk.x,walk.z],[aim.dx,aim.dz]);
  assert.ok(Math.abs(aim.dx*right.x+aim.dz*right.z)<1e-9);
  const diagonal=walkingInput(heading,{forward:1,strafe:1});
  assert.ok(Math.abs(Math.hypot(diagonal.x,diagonal.z)-1)<1e-9);
 }
});

test('the first-person view ray places a ward where it crosses the ground',()=>{
 const aim=lookVector(Math.PI/2,-Math.PI/4);
 assert.ok(Math.abs(Math.hypot(aim.dx,aim.dy,aim.dz)-1)<1e-9);
 const ground=groundAim(Math.PI/2,-Math.PI/4,eyeHeight);
 assert.ok(Math.abs(ground.dx-eyeHeight)<1e-9&&Math.abs(ground.dz)<1e-9);
 assert.ok(Math.abs(groundAim(0,.1,eyeHeight).dz-64*Math.cos(.1))<1e-9);
});
