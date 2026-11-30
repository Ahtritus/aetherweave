const test = require("node:test");
const assert = require("node:assert/strict");
require("./compiler.js");
require("./engine.js");
const {compile,quick}=SpellCompiler, {world,execute,explain}=SpellEngine;
function spell(source,state=world(),id="crate"){return compile(source,state.objects,id);}
test("six quick actions expose their next words and execute through the grimoire engine",()=>{
  assert.deepEqual(quick("").next,["E","M","H","Q","R","P"]);
  assert.deepEqual(quick("R").choices,{W:"Water",H:"Heat"});
  assert.equal(quick("QT").choices.S,"Self");
  for(const [keys,program] of [
    ["h","hold target with 12 N for 1 s"],
    ["q t s","sense temperature of self"],["QMT","sense mass of target"],
    ["MI","move target toward self with 20 N for 1 s"],
    ["MO","move target away from self with 20 N for 1 s"],
    ["RW","transfer up to 5 L water from @well into @barrel"],
    ["RH","transfer up to 100 J heat from @lamp into @stone"]
  ]) assert.deepEqual(spell(quick(keys).source),spell(program));
  const s=world();
  execute(spell(quick("RW").source),s);
  execute(spell(quick("RW",{W:{from:"barrel",into:"well"}}).source),s);
  assert.equal(s.objects.well.props.VOLUME,80);
  assert.throws(()=>spell(quick("QV").source,s,"crate"),/no volume/);
  assert.throws(()=>quick("RZ"),/Water/);
});
test("quick casts and grimoire share instructions and resolve the target",()=>{
  assert.deepEqual(spell(quick("e l f t").source),spell("emit light at @crate with 80lm for 5s"));
  assert.deepEqual(spell(quick("EL").source),spell(quick("ELFS").source));
  for(const k of ["MU","MD"]) assert.equal(spell(quick(k).source).body[0].id,"crate");
  assert.deepEqual(quick("elf").next,["S","T"]);assert.throws(()=>quick("ELTU"));
  assert.throws(()=>spell(quick("MU").source,world(),""),/Select a target/);
});
test("scheduled program checks readings again after each transfer",()=>{
  const s=world(),p=spell("every 10s for 1 min { let level = sense volume of @barrel\n if level < 20L { transfer up to 5L water from @well into @barrel } else {sense volume of @barrel} }",s);
  assert.equal(p.runs,6);assert.match(explain(p,s.objects),/6 runs/);
  assert.equal(execute(p,s).failures,0);assert.equal(s.objects.barrel.props.VOLUME,20);
  assert.equal(s.objects.well.props.VOLUME,60);assert.equal(s.time,60);assert.equal(s.objects.self.props.AETHER,90);
});
test("failed steps preserve earlier effects and exact transfers are atomic",()=>{
  const s=world();assert.equal(execute(spell("transfer 2L water from @well into @barrel then transfer 32L water from @well into @barrel"),s).failures,1);
  assert.equal(s.objects.barrel.props.VOLUME,2);assert.equal(s.objects.self.props.AETHER,99);
  execute(spell("transfer upto 80L water from @well into @barrel"),s);assert.equal(s.objects.barrel.props.VOLUME,30);
});
test("comparisons, units, scopes and schedules are validated",()=>{
  for(const src of ["if sense mass of @crate above 5L {sense mass of @crate}",
    "if true {let v = 1L} then if v below 3L {sense mass of @crate}",
    "every 1s for 2s {emit light at self with 2lm for 3s}","move @well up with 2N for 1s",
    "repeat 32 times {repeat 32 times { repeat 32 times {sense mass of @crate}}}",
    "sense volume of @stone","sense mass of @missing","sense mass of @crate then"])assert.throws(()=>spell(src));
});
test("range, energy and heat conservation",()=>{
  const s=world();
  assert.equal(execute(spell("emit light at @tower with 80lm for 5s"),s).failures,1);
  assert.equal(execute(spell("hold @crate with 200000N for 5s"),s).failures,1);
  assert.equal(s.time,0);assert.equal(s.objects.self.props.AETHER,100);
  execute(spell("repeat 3 times {transfer 100J heat from @lamp into @stone}"),s);
  assert.equal(s.objects.stone.props.TEMPERATURE,17.5);assert.equal(s.objects.lamp.props.TEMPERATURE,16.5);
});
test("logic precedence and movement work across sequential steps",()=>{
  const s=world();
  execute(spell("if not false or false and false {move target up with 20N for 1s} then sense speed of target"),s);
  assert.equal(s.objects.crate.y,2);assert.equal(s.objects.crate.props.SPEED,4);
});
