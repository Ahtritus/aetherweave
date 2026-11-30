import test from 'node:test';import assert from 'node:assert/strict';
import {followInput,followPose,smoothAngle} from './camera.mjs';
test('turning the character changes both forward travel and the camera side',()=>{
 const north=followInput(Math.PI,{forward:1},1);
 assert.ok(Math.abs(north.x)<1e-6&&north.z<0);
 const east=followInput(Math.PI,{turn:1},Math.PI/2/1.95),walk=followInput(east.heading,{forward:1},1);
 assert.ok(walk.x>.99&&Math.abs(walk.z)<1e-6);
 const pose=followPose({x:0,z:0},east.heading);
 assert.ok(pose.eye.x<0&&pose.look.x>0,'camera stays behind the new facing');
});
test('backing up and strafing preserve the facing of a shoulder camera',()=>{
 const h=Math.PI,back=followInput(h,{forward:-1},.1),right=followInput(h,{strafe:1},.1);
 assert.equal(back.heading,h);assert.ok(back.z>0);assert.equal(right.heading,h);assert.ok(right.x>.99);
 assert.ok(Math.hypot(...Object.values(followInput(h,{forward:1,strafe:1},.1)).slice(1,3))<=1.00001);
});
test('camera rotation crosses the angle boundary by the short path',()=>{
 const current=Math.PI-.01,target=-Math.PI+.01,next=smoothAngle(current,target,1/60);
 assert.ok(next>current&&next-current<.02);
 assert.equal(smoothAngle(current,target,0),current);
});
