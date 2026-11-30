const test=require("node:test"),assert=require("node:assert/strict");
require("./compiler.js");require("./engine.js");require("./field.js");
function spell(s,keys,id="crate"){return SpellCompiler.compile(SpellCompiler.quick(keys).source,s.objects,id).body[0];}
test("live force, gravity, holding and light react to simulated time",()=>{
 const s=Field.create(),o=s.objects.crate;
 Field.cast(s,spell(s,"MU"));for(let i=0;i<50;i++)Field.tick(s,.02);
 assert.ok(o.y>1);Field.cast(s,spell(s,"H"));
 Field.cast(s,spell(s,"ELFT"));Field.tick(s,.02);assert.ok(o.props.BRIGHTNESS>12);
 for(let i=0;i<400;i++)Field.tick(s,.02);assert.equal(o.y,0);assert.equal(o.props.BRIGHTNESS,12);
});
test("remote sensing and spending use the same reach and quote as the preview",()=>{
 const s=Field.create(),a=s.objects.self.props,n=spell(s,"QM");
 const cost=Field.quote(s,n).cost;assert.match(Field.cast(s,n),/1.5 kg/);assert.equal(a.AETHER,40-cost);
 s.objects.crate.x=20;const balance=a.AETHER;assert.throws(()=>Field.cast(s,n),/closer/);assert.equal(a.AETHER,balance);
 s.objects.crate.x=7;a.AETHER=0;assert.throws(()=>Field.cast(s,n),/charge/);assert.equal(a.AETHER,0);
});
test("water moves exactly once, adds weight, and can settle a funded delivery",()=>{
 const s=Field.create(),b=s.objects.barrel,w=s.objects.well;
 Field.cast(s,spell(s,"RW"));assert.equal(b.props.VOLUME,5);assert.equal(b.props.MASS,13);assert.equal(w.props.VOLUME,75);
 assert.throws(()=>Field.trade(s,false),/closer|Walk/);Object.assign(s.objects.self,Field.town);
 const money=s.coins+s.till;Field.trade(s,false);assert.equal(b.props.VOLUME,0);assert.equal(b.props.MASS,8);
 assert.throws(()=>Field.trade(s,false),/needs/);assert.equal(s.coins+s.till,money);
 const stock=s.stock,ae=s.objects.self.props.AETHER;Field.trade(s,true);assert.equal(s.stock,stock-10);assert.equal(s.objects.self.props.AETHER,ae+10);assert.equal(s.coins+s.till,money);
});
test("heat goes from the source to the destination, and depleted charge limits partial transfers",()=>{
 const s=Field.create(),a=s.objects.lamp.props,b=s.objects.stone.props;
 Field.cast(s,spell(s,"RH"));assert.ok(a.TEMPERATURE<60 && b.TEMPERATURE>16);
 s.objects.self.props.AETHER=.01;Field.cast(s,spell(s,"RW"));assert.ok(s.objects.barrel.props.VOLUME>0 && s.objects.barrel.props.VOLUME<1);
});
test("walking, regeneration, capacity and scarcity",()=>{
 const s=Field.create(),start=s.objects.self.x;
 for(let i=0;i<60;i++)Field.tick(s,1/60,1,0);
 assert.ok(s.objects.self.x>start+2.6);assert.ok(s.objects.self.props.AETHER>40);
 s.objects.self.props.AETHER=50;s.stock=50;const fullPrice=Field.tradePrice(s);Field.tick(s,.1);
 assert.equal(s.stock,50);assert.equal(s.objects.self.props.AETHER,50);s.stock=10;assert.ok(Field.tradePrice(s)>fullPrice);
});

test("free aim travels through empty space and only hits what crosses the shot",()=>{
 const s=Field.create(),self=s.objects.self;
 const spell=SpellCompiler.compile("PROJECT AETHER AT TARGET WITH 20 J FOR 0.3 s WITHIN 26 m",s.objects,undefined,{aimProjectiles:true}).body[0];
 const foe={id:"foe",x:self.x+6,y:0,z:self.z+3,faction:"hostile",combat:true,props:{HEALTH:40}};
 s.objects.foe=foe;
 const aim={dx:1,dy:0,dz:0},cost=Field.quote(s,spell,aim).cost;
 Field.cast(s,spell,aim);
 assert.equal(self.props.AETHER,40-cost);
 Field.tickShots(s,.24);
 assert.equal(foe.props.HEALTH,40);
 foe.z=self.z;
 Field.cast(s,spell,{...aim,dy:1});
 Field.tickShots(s,.34);
 assert.equal(foe.props.HEALTH,40);
 s.shotBlocked=x=>x>=self.x+2;
 Field.cast(s,spell,aim);
 Field.tickShots(s,.24);
 assert.equal(foe.props.HEALTH,40);
 assert.ok(s.impacts.length>0);
 delete s.shotBlocked;
 Field.cast(s,spell,aim);
 Field.tickShots(s,.24);
 assert.equal(foe.props.HEALTH,20);
});
