import test from 'node:test';
import assert from 'node:assert/strict';
import '../compiler.js';import '../engine.js';import '../field.js';
import {know,newProgress,prepareCast,restoreProgress,saveRecipe} from './adventure.mjs';
import {advanceProgram,startProgram,validateLiveProgram} from './live-magic.mjs';
import {defaultCastingKeys,eventCastingKey,restoreCastingKeys} from './casting-keys.mjs';
import {cisternKeeper,rehearse,vesselProps,workshopWords} from './spell-workshop.mjs';

function rig(amount=4){
 const field=Field.create();field.regen=0;
 const [x,z]=[field.objects.self.x,field.objects.self.z];
 field.objects.voss_header={id:'voss_header',name:'Header',x:x+2,y:0,z,props:vesselProps(24,30)};
 field.objects.voss_cistern={id:'voss_cistern',name:'Cistern',x:x+3,y:0,z,props:vesselProps(amount,20)};
 return field;
}

test('an untrained author cannot write Cistern Keeper, and scheduled trials re-read the cistern',()=>{
 const field=rig(),p=newProgress();
 assert.throws(()=>prepareCast(p,field.objects,null,{source:cisternKeeper,aimProjectiles:true}),/Learn these words/);
 know(p,...workshopWords);
 const id=saveRecipe(p,'My keeper',cisternKeeper,field.objects);
 const plan=prepareCast(p,field.objects,null,{id,aimProjectiles:true});
 const timeline=rehearse(plan,field);
 assert.match(timeline.join('\n'),/2\.00 s  level = 4[\s\S]*4\.00 s  level = 9[\s\S]*6\.00 s  level = 14/);
 assert.equal(timeline.filter(s=>s.includes('Condition true')).length,2);
 assert.equal(timeline.filter(s=>s.includes('Condition false')).length,1);
 assert.equal(field.objects.voss_cistern.props.VOLUME,14);
 assert.equal(field.objects.voss_header.props.VOLUME,14);
 assert.ok(field.objects.self.props.AETHER<40);
 const full=rig(16),fullLog=rehearse(plan,full);
 assert.equal(full.objects.voss_cistern.props.VOLUME,16);
 assert.equal(full.objects.voss_header.props.VOLUME,24);
 assert.equal(fullLog.filter(s=>s.includes('Condition false')).length,3);
});

test('a chain waits for effects before reading a branch and stops at out-of-range sensing',()=>{
 const field=rig(),p=newProgress();
 know(p,...workshopWords);
 const source=`EMIT LIGHT AT SELF WITH 100 lm FOR 0.3 s
IF SENSE BRIGHTNESS OF SELF ABOVE 13 lux {
  SENSE VOLUME OF @voss_cistern
} ELSE {
  TRANSFER UPTO 1 L WATER FROM @voss_header INTO @voss_cistern
}`;
 const plan=prepareCast(p,field.objects,null,{source,aimProjectiles:true});
 const program=startProgram(plan,field.time),log=[];
 const step=()=>advanceProgram(program,field,node=>Field.cast(field,node),message=>log.push(message));
 assert.equal(step(),true);
 assert.equal(log.length,1);
 assert.equal(program.readyAt,.3);
 Field.tick(field,.15);
 assert.equal(step(),true);
 assert.equal(log.length,1);
 Field.tick(field,.16);
 field.objects.voss_cistern.x+=60;
 assert.throws(step,/Walk closer/);
 assert.equal(log.at(-1),'Condition false');
 assert.equal(field.objects.voss_header.props.VOLUME,24);
});

test('nested repeats keep lexical scope and enforce the live step and timing limits',()=>{
 const field=rig(),p=newProgress();know(p,...workshopWords);
 const source=`REPEAT 2 TIMES {
 LET level = SENSE VOLUME OF @voss_cistern
 IF level BELOW 6 L {
  TRANSFER UPTO 1 L WATER FROM @voss_header INTO @voss_cistern
 }
}`;
 const plan=prepareCast(p,field.objects,null,{source,aimProjectiles:true});
 assert.equal(rehearse(plan,field).filter(l=>l.includes('Condition true')).length,2);
 assert.equal(field.objects.voss_cistern.props.VOLUME,6);
 assert.throws(()=>validateLiveProgram(SpellCompiler.compile(source.replace('REPEAT 2','REPEAT 12'),field.objects)),/24 executed steps/);
 assert.throws(()=>validateLiveProgram(SpellCompiler.compile('EVERY 0.3 s FOR 0.9 s { SENSE VOLUME OF @voss_cistern }',field.objects)),/0.5 s/);
});

test('casting chord and rune remaps survive reload and old saves get defaults',()=>{
 const p=newProgress(),field=rig();
 const id=saveRecipe(p,'My light','EMIT LIGHT AT SELF',field.objects);
 p.castingKeys[0]='Z';p.castingKeys[8]='Shift+Z';p.runes[id]='P4';p.vessels.voss_cistern=14;
 const restored=restoreProgress(JSON.stringify(p));
 assert.equal(restored.castingKeys[0],'Z');
 assert.equal(restored.castingKeys[8],'Shift+Z');
 assert.equal(restored.runes[id],'P4');
 assert.equal(restored.vessels.voss_cistern,14);
 assert.equal(eventCastingKey({code:'Digit1',key:'!',shiftKey:true}),'Shift+1');
 assert.equal(eventCastingKey({code:'KeyF',key:'f'}),null);
 assert.deepEqual(restoreCastingKeys(['Z','Z',...defaultCastingKeys.slice(2)]),defaultCastingKeys);
 const legacy=restoreProgress({version:2,seed:7});
 assert.deepEqual(legacy.castingKeys,defaultCastingKeys);
 assert.equal(legacy.runes.missile,'RR');
});
