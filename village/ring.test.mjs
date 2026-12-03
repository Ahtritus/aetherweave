import test from 'node:test';
import assert from 'node:assert/strict';
import '../compiler.js';
import '../engine.js';
import '../field.js';
import * as T from 'three';
import {know,newProgress,prepareCast,restoreProgress,saveRecipe} from './adventure.mjs';
import {createSpellEffects} from './effects.mjs';
import {bindMotionSettings} from './motion-settings.mjs';
import {inspectWorking} from './working-set.mjs';

function fixture(){
 const progress=newProgress(7,'book-one'),field=Field.create(),self=field.objects.self;
 Object.assign(self,{x:0,y:0,z:0});
 field.objects={self};field.regen=0;
 know(progress,'VAEL','CYR','THREN','KAER','SAE','AEV','GHAR','LUMA','ORBIS');
 function cast(source){
  const [node]=prepareCast(progress,field.objects,undefined,{source}).body;
  Field.cast(field,node);
  return node;
 }
 const target=(id,x,y=0)=>field.objects[id]={id,x,y,z:0,combat:true,props:{HEALTH:100}};
 return {progress,field,self,cast,target};
}

test('the authored fire ring keeps magnitude attached to the correct scope and shows costs before casting',()=>{
 const {progress,field}=fixture(),stationary='Vael Cyr Thren',phrase='Vael Ghar (Ghar Cyr) Kaer Sae Thren Aev';
 const compile=source=>prepareCast(progress,field.objects,undefined,{source});
 const [base]=compile(stationary).body,pinned=compile(phrase),[bound]=pinned.body;
 assert.equal(base.definition.anchor,'cast-point');assert.equal(bound.definition.anchor,'self');
 assert.equal(bound.radius,base.radius*2);assert.equal(bound.strength,base.strength*2);
 assert.equal(bound.innerRadius<bound.outerRadius,true);
 const preview=inspectWorking(pinned,field.objects,node=>Field.quote(field,node,undefined,{checkAether:false}));
 assert.match(preview.translation,/follows you.*clear centre.*ae\/s/s);
 assert.equal(preview.cost,`Initial cost · ${bound.initialCost} ae`);
 const saved=saveRecipe(progress,'Fire Crown',phrase,field.objects);
 assert.equal(restoreProgress(progress).custom.find(recipe=>recipe.id===saved).formula,phrase);
 assert.deepEqual(compile('Vael Thren').body[0].definition.inferredWordIds,['cyr']);
 assert.throws(()=>compile('Vael Cyr Thren Aev'),/Kaer Sae/);
 assert.throws(()=>compile('Vael Cyr Thren Draev Tov'),/after its motion/);
});

test('a fixed ring leaves the centre clear and applies only the swept perimeter contact before expiring',()=>{
 const {field,self,cast,target}=fixture(),centre=target('centre',0),crossing=target('crossing',-4),above=target('above',2.6,2.5);
 const rim=target('rim',2.6);
 const open=cast('Vael Thren');
 crossing.x=4;self.x=10;Field.tick(field,.1);
 const active=field.effects[0];
 assert.equal(active.x,0);assert.equal(centre.props.HEALTH,100);assert.equal(above.props.HEALTH,100);
 assert.ok(Math.abs(rim.props.HEALTH-99.4)<1e-8);
 assert.ok(crossing.props.HEALTH<100&&crossing.props.HEALTH>99.8);
 const heat={id:'kindling',x:2.6,y:0,z:0,materialState:{capacity:8,ignition:240,working:355},props:{TEMPERATURE:18,MOISTURE:0}};
 field.objects.kindling=heat;
 for(let i=0;i<open.duration*10;i++)Field.tick(field,.1);
 assert.equal(field.effects.length,0);assert.equal(heat.props.BURNING,true);
});

test('the bound ring moves the perimeter, charges alongside light, toggles independently and releases on exhaustion',()=>{
 const {field,self,cast,target}=fixture(),centre=target('centre',0),rim=target('rim',6.6);
 const ordinary=cast('Vael Thren Kaer Sae');
 self.x=4;centre.x=4;Field.tick(field,.1);
 assert.equal(field.effects[0].x,4);assert.equal(centre.props.HEALTH,100);
 assert.ok(rim.props.HEALTH<100);
 for(let i=0;i<ordinary.duration*5;i++)Field.tick(field,.2);
 assert.equal(field.effects.length,0);
 const light=cast('Luma Orbis Kaer Sae Aev'),working=cast('Vael Thren Kaer Sae Aev');
 const reserve=self.props.AETHER;
 Field.tick(field,.2);
 assert.ok(Math.abs(self.props.AETHER-reserve+(light.upkeep+working.upkeep)*.2)<1e-8);
 assert.match(Field.cast(field,working),/Released the bound ring/);
 assert.deepEqual(field.effects.map(effect=>effect.op),['EMIT']);
 cast('Vael Thren Kaer Sae Aev');
 const notices=[];field.onRelease=msg=>notices.push(msg);
 self.props.AETHER=.01;Field.tick(field,.3);
 assert.equal(field.effects.length,0);assert.ok(notices.some(msg=>msg.includes('ring faded')));
});

test('authored rings draw their own boundary, stay in the correct scene and settle after release',t=>{
 const {field,self,cast}=fixture(),outdoors=new T.Scene(),room=new T.Scene();
 const effects=createSpellEffects(outdoors);
 t.after(()=>effects.dispose());
 const stationary=cast('Vael Thren');
 effects.update(field,outdoors);
 const fixed=outdoors.getObjectByName('Fire ring boundary');
 assert.equal(fixed.geometry.parameters.innerRadius,stationary.innerRadius);
 assert.equal(fixed.geometry.parameters.outerRadius,stationary.outerRadius);
 assert.equal(fixed.material.uniforms.bound.value,false);
 self.x=2;
 const expression='Vael Thren Kaer Sae Aev';
 cast(expression);Field.tick(field,.2);effects.update(field,room);
 const bound=room.getObjectByName('Fire ring boundary');
 assert.equal(bound.material.uniforms.bound.value,true);
 assert.equal(bound.parent.position.x,2);
 assert.equal(fixed.parent.position.x,0);
 self.x=3;Field.tick(field,.1);effects.update(field,room);
 assert.equal(bound.parent.position.x,3);

 cast(expression);effects.update(field,room);
 assert.equal(field.effects.some(e=>e.op==='RING'&&e.bound),false);
 assert.ok(room.getObjectByName('Fire ring boundary'));
 const initial=bound.material.uniforms.strength.value;
 Field.tick(field,.1);effects.update(field,room);
 assert.ok(bound.material.uniforms.strength.value<initial);
 Field.tick(field,.2);effects.update(field,room);
 assert.equal(room.getObjectByName('Fire ring boundary'),undefined);
 for(let i=0;i<stationary.duration*10;i++)Field.tick(field,.1);
 effects.update(field,outdoors);
 assert.equal(outdoors.getObjectByName('Fire ring boundary'),undefined);

 const preference={value:''};
 globalThis.window={matchMedia:()=>new EventTarget()};
 globalThis.document={getElementById:()=>preference,documentElement:{dataset:{}}};
 t.after(()=>{delete globalThis.window;delete globalThis.document;});
 bindMotionSettings();preference.value='reduced';preference.onchange();
 cast(expression);Field.tick(field,.25);effects.update(field,outdoors);
 const still=outdoors.getObjectByName('Fire ring boundary');
 assert.equal(still.material.uniforms.phase.value,0);
 assert.equal(still.material.uniforms.strength.value,1);
 const flames=still.parent.children.find(mesh=>mesh.isInstancedMesh),buffers=flames.instanceMatrix.version;
 Field.tick(field,.1);effects.update(field,outdoors);
 assert.equal(flames.instanceMatrix.version,buffers);
 cast(expression);effects.update(field,outdoors);
 assert.equal(outdoors.getObjectByName('Fire ring boundary'),undefined);
});
