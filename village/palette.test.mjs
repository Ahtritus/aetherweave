import test from 'node:test';
import assert from 'node:assert/strict';
import '../compiler.js';
import '../engine.js';
import {firstPushStep,spellSource} from './palette.mjs';

test('the first spell guides each prefix and accepts the same words when written',()=>{
 assert.deepEqual(['','Keth','Keth Torr','Keth Torr Tov'].map(firstPushStep),[0,1,2,3]);
 assert.equal(firstPushStep('keth\nTORR\tTov # travel notes'),3);
 assert.equal(firstPushStep('Keth Tov Torr'),-1);
 assert.equal(firstPushStep('Keth Torr Tov Torr'),-1);
});

test('custom keys resolve according to the current quick-cast word',()=>{
 const bindings={EMIT:'X',LIGHT:'Y',TARGET:'Z',TEMPERATURE:'T'};
 const source=spellSource('XYFZ',bindings,SpellCompiler);
 assert.equal(source,SpellCompiler.quick('ELFT').source);
 assert.match(spellSource('QTS',bindings,SpellCompiler), /TEMPERATURE OF SELF/);
});
test('named recipes can combine shorthand with explicit word bindings',()=>{
 const bindings={EMIT:'X',LIGHT:'LT',FOR:'4'};
 const source=spellSource('XLFS THEN .x .lt AT SELF WITH 80 lm .{4} .5 s',bindings,SpellCompiler);
 const body=SpellCompiler.compile(source,SpellEngine.world().objects).body;
 assert.equal(body.length,2);
 assert.equal(body[1].duration,.5);
 assert.equal(body[1].op,'EMIT');
});
test('an unbound shortcut or incomplete sequence produces a useful error',()=>{
 assert.throws(()=>spellSource('ELF',{},SpellCompiler),/S Self/);
 assert.throws(()=>spellSource('.x LIGHT AT SELF',{},SpellCompiler),/Assign a word to X/);
});
