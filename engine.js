(() => {
  "use strict";
  const impulseProfile = Object.freeze({version:1, cost:5, reach:6, impulse:12});
  const impulseCosts=new Map([[.25,2],[.5,3],[1,5],[2,9],[4,17]]);
  function impulseSpec(definition) {
    const operation = definition.operations[0];
    const scale=operation?.magnitude?.multiplier;
    if (definition.schemaVersion !== 1 || operation?.id !== 'impulse' || operation.essenceId !== 'keth' ||
        operation.origin !== 'caster' || operation.direction !== 'away' || operation.magnitude.scope!=='essence' || !impulseCosts.has(scale) ||
        definition.recipient.selection !== 'aim') throw Error('Unsupported impulse working.');
    return {...impulseProfile,cost:impulseCosts.get(scale),impulse:impulseProfile.impulse*scale};
  }
  function lightSpec(definition){
    const scale=definition.operations[0].magnitude.multiplier,form=definition.form.magnitude.multiplier;
    return {strength:90*scale,radius:2.4*form,duration:8};
  }
  function ringSpec(definition){
    const wording=definition.operations[0],scale=wording.magnitude.multiplier,form=definition.form.magnitude.multiplier;
    const radius=2.6*form,bound=definition.anchor==='self',upkeep=wording.sustained?.55+scale*.35+form*.15:0;
    return {radius,innerRadius:radius-.29,outerRadius:radius+.29,height:1.6,bound,upkeep,duration:6,
      initialCost:4+scale*2+form+(bound?1:0),strength:1400*scale,damage:6*scale};
  }
  function ringContactFraction(ring,from,to,previousCenter){
    const x=from.x-previousCenter.x,z=from.z-previousCenter.z,dx=to.x-ring.x-x,dz=to.z-ring.z-z;
    const inner=ring.innerRadius**2,outer=ring.outerRadius**2,motion=dx*dx+dz*dz,radial=x*x+z*z;
    if(motion<1e-10)return Number(radial>=inner&&radial<=outer);
    const cross=x*dx+z*dz;
    const portion=radius=>{
      const discriminant=cross*cross-motion*(radial-radius);
      if(discriminant<=0)return 0;
      const offset=Math.sqrt(discriminant),enter=(-cross-offset)/motion,exit=(-cross+offset)/motion;
      return Math.max(0,Math.min(1,exit)-Math.max(0,enter));
    };
    return Math.max(0,portion(outer)-portion(inner));
  }
  const round = n => Number(n.toFixed(3));
  function world() {
    const objects={};
    function add(id,name,x,props,extra={}) {
      objects[id]={name,x,y:0,vx:0,vy:0,props:{BRIGHTNESS:12,...props},...extra};
    }
    add("self","Caster",0,{AETHER:100,MASS:65,TEMPERATURE:37},{movable:true});
    add("crate","Wooden crate",3,{MASS:4,SPEED:0,TEMPERATURE:18},{movable:true});
    add("barrel","Oak barrel",4,{MASS:8,SPEED:0,VOLUME:0,CAPACITY:30,TEMPERATURE:18},{movable:true,dryMass:8});
    add("well","Village well",6,{VOLUME:80,CAPACITY:100,TEMPERATURE:12});
    add("stone","River stone",2,{MASS:2,TEMPERATURE:16,SPEED:0},{movable:true});
    add("lamp","Iron lamp",5,{MASS:2,TEMPERATURE:18});
    add("tower","Distant tower",18,{TEMPERATURE:15});
    return {objects,time:0,water:wardWaterCapacity,wards:[]};
  }
  function explain(plan,objects) {
    const name=id=>objects[id].name.toLowerCase();
    const measure=e=> e.kind==="sense" ? e.prop.toLowerCase()+" of the "+name(e.id)+" (reach "+e.reach+" m)" :
      e.kind==="variable" ? e.name.toLowerCase() : String(e.n)+(e.unit==="bool"?"":" "+e.unit);
    function condition(e) {
      if(e.kind==="not") return "not ("+condition(e.expr)+")";
      if(e.kind==="and" || e.kind==="or") return "("+condition(e.left)+" "+e.kind+" "+condition(e.right)+")";
      if(e.kind==="compare") return measure(e.left)+" "+e.op+" "+measure(e.right);
      return measure(e);
    }
    const lines=[];
    function print(nodes,depth) {
      const add=s=>lines.push("  ".repeat(depth)+s);
      for(const n of nodes) {
        if(n.op==="IF") { add("If "+condition(n.expr)); print(n.body,depth+1); if(n.other.length){add("Otherwise");print(n.other,depth+1);} }
        if(n.op==="REPEAT"){add("Repeat "+n.count+" times");print(n.body,depth+1);}
        if(n.op==="LET") add("Remember "+measure(n.expr)+" as "+n.name.toLowerCase()+".");
        if(n.op==="SENSE") add("Read "+measure(n.expr)+".");
        const range=n.reach!==10?" within "+n.reach+" m":"";
        if(['REVIVE','ROTATE','GROW'].includes(n.op)) add(n.definition.translation+' Reach '+n.reach+' m.');
        if(n.op==="PROJECT") add(n.radial
          ?"Release "+n.strength+" J of "+n.resource.toLowerCase()+" in a "+Math.min(n.reach,projectileSpec(n,0).radius)+" m radius around you."
          :"Project "+n.strength+" J of "+n.resource.toLowerCase()+(n.id?" at "+name(n.id):" along your aim")+" over "+n.duration+" s (reach "+n.reach+" m).");
        if(n.op==="WARD") add("Raise a "+round(wardSpec(n).width)+" m water wall "+(n.id?"at "+name(n.id):"where you aim")+" for "+n.duration+" s using "+n.amount+" L (reach "+n.reach+" m).");
        if(n.op==='RING'){
          add(n.definition.translation);
          if(n.definition.inferredWordIds.includes('cyr'))add('Cyr (Ring) inferred from Thren (Revolve).');
          add(`${round(n.radius)} m radius · clear centre. ${n.upkeep?`${round(n.upkeep)} ae/s until released`:`${n.duration} s duration`}.`);
        }
        if(n.op==="EMIT") add(n.radius?`${n.definition.translation} ${n.strength} lm within a ${round(n.radius)} m radius${n.upkeep?` · ${round(n.upkeep)} ae/s until released`:` for ${n.duration} s`}.`:"Emit "+n.strength+" lm of light from the "+name(n.id)+" for "+n.duration+" s"+range+".");
        if(n.op==="HOLD") add("Hold the "+name(n.id)+" with up to "+n.strength+" N for "+n.duration+" s"+range+".");
        if(n.op==="MOVE") add("Push the "+name(n.id)+" "+n.dir.toLowerCase()+(n.anchor?(n.dir==="AWAY"?" from the ":" the ")+name(n.anchor):"")+" with "+n.strength+" N for "+n.duration+" s"+range+".");
        if(n.op==="IMPULSE"){
          add(n.definition.translation);
          if(n.definition.inferredWordIds.includes('tov'))add('Tov (Selected object) inferred from aim.');
          const spec=impulseSpec(n.definition);add('Instantaneous · reach '+spec.reach+' m. Impulse '+spec.impulse+' N·s.');
        }
        if(n.op==="TRANSFER") add("Transfer "+(n.partial?"up to ":"exactly ")+n.amount+(n.resource==="WATER"?" L of water":" J of heat")+" from the "+name(n.from)+" into the "+name(n.into)+range+".");
      }
    }
    if(plan.interval) lines.push("Every "+plan.interval+" s for "+plan.span+" s ("+plan.runs+" runs)");
    print(plan.body,plan.interval?1:0); return lines.join("\n").replace(/\bthe you\b/g,'you');
  }
  function read(e,vars,sense) {
    if(e.kind==="literal")return e.n;
    if(e.kind==="variable")return vars.get(e.name);
    if(e.kind==="sense")return sense(e);
    if(e.kind==="and")return read(e.left,vars,sense)&&read(e.right,vars,sense);
    if(e.kind==="or")return read(e.left,vars,sense)||read(e.right,vars,sense);
    if(e.kind==="not")return !read(e.expr,vars,sense);
    const l=read(e.left,vars,sense),r=read(e.right,vars,sense);
    return {"=":l===r,"<":l<r,">":l>r,"<=":l<=r,">=":l>=r}[e.op];
  }
  function execute(plan,state) {
    const {objects}=state, caster=objects.self, log=[];
    const record=s=>log.push(round(state.time)+" s   "+s);
    const check=(id,r)=>{ const o=objects[id]; if(!o) throw Error("Target no longer exists.");
      if(Math.hypot(o.x-caster.x,o.y-caster.y)>r) throw Error(o.name+" is out of reach."); return o; };
    const measure=(e,vars)=>read(e,vars,node=>check(node.id,node.reach).props[node.prop]);
    function spend(cost) {
      if(cost>caster.props.AETHER+1e-10) throw Error("Insufficient aether.");
      caster.props.AETHER=Math.max(0,caster.props.AETHER-cost);
    }
    // A tabletop model: free horizontal motion, a floor, and weak gravity (1 m/s²).
    function advance(dt,active,ax=0,ay=0) {
      for(const o of Object.values(objects)) {
        if(!o.movable) continue;
        const a=o===active?ax:0,b=(o===active?ay:0)-1;
        o.x+=o.vx*dt+a*dt*dt/2; o.vx+=a*dt;
        o.y+=o.vy*dt+b*dt*dt/2; o.vy+=b*dt;
        if(o.y<=0){o.y=0;o.vy=Math.max(0,o.vy);}
        o.props.SPEED=Math.hypot(o.vx,o.vy);
      }
      state.time+=dt;
      if(state.wards)state.wards=state.wards.filter(ward=>ward.end>state.time);
    }
    function apply(n,vars) {
      if(n.op==="LET"){vars.set(n.name,measure(n.expr,vars));return;}
      if(n.op==="SENSE"){record(n.expr.prop+" = "+round(measure(n.expr,vars))+" "+n.expr.unit);return;}
      if(n.op==="IF"){run(measure(n.expr,vars)?n.body:n.other,new Map(vars));return;}
      if(n.op==="REPEAT"){for(let i=0;i<n.count;i++) run(n.body,new Map(vars));return;}
      if(n.op==="WARD") {
        const target=check(n.id,n.reach),dx=Math.sign(target.x-caster.x),spec=wardSpec(n);
        if(!dx)throw Error("Place a water wall in front of you.");
        if(!(state.water>=n.amount))throw Error("Your waterskin needs "+n.amount+" L.");
        spend(spec.cost);state.water-=n.amount;
        (state.wards??=[]).push({...spec,x:target.x,z:0,dx,dz:0,end:state.time+n.duration,duration:n.duration});
        record("Raised a water wall at "+target.name+" for "+n.duration+" s.");return;
      }
      if(n.op==="PROJECT") {
        const target=check(n.id,n.reach),spec=projectileSpec(n,Math.hypot(target.x-caster.x,target.y-caster.y));
        spend(spec.cost);
        const start={x:caster.x,y:caster.y+1,z:0},end={x:target.x,y:target.y+1,z:0};
        const blocked=state.wards?.some(ward=>{
          const fraction=wardCrossing(ward,start,end);
          return fraction!==null&&state.time+fraction*n.duration<ward.end;
        });
        if(!blocked)impact(target,spec,{});
        advance(n.duration);
        if(blocked){record("The water wall caught the shot.");return;}
        record("Projected "+n.resource.toLowerCase()+" at "+target.name+" for "+round(spec.damage)+" impact.");return;
      }
      if(n.op==="TRANSFER") {
        const src=check(n.from,n.reach), dst=check(n.into,n.reach), water=n.resource==="WATER";
        const thermalMass=o=>Math.max(1,o.props.MASS || o.props.VOLUME || 1)*100;
        const rate=water?0.5:0.005;
        const available=water?src.props.VOLUME:(src.props.TEMPERATURE+273.15)*thermalMass(src);
        const space=water?dst.props.CAPACITY-dst.props.VOLUME:Infinity;
        const moved=Math.max(0,Math.min(n.amount,available,space,caster.props.AETHER/rate));
        if(!n.partial && moved<n.amount) throw Error("Exact transfer exceeds supply, capacity, or available aether.");
        if(!moved){record("Nothing transferred. Supply, capacity, or aether is exhausted.");return;}
        spend(moved*rate);
        if(water){
          const total=dst.props.VOLUME+moved;
          dst.props.TEMPERATURE=(dst.props.TEMPERATURE*dst.props.VOLUME+src.props.TEMPERATURE*moved)/total;
          src.props.VOLUME-=moved; dst.props.VOLUME=total;
          for(const o of [src,dst]) if(o.dryMass) o.props.MASS=o.dryMass+o.props.VOLUME;
        } else {
          src.props.TEMPERATURE-=moved/thermalMass(src);dst.props.TEMPERATURE+=moved/thermalMass(dst);
        }
        record("Transferred "+round(moved)+(water?" L water":" J heat")+" from "+src.name+" to "+dst.name+".");return;
      }
      const o=check(n.id,n.reach),anchor=n.anchor && check(n.anchor,n.reach);
      let ax=0,ay=0;
      if(n.op==="MOVE"){
        let dx=0,dy=n.dir==="DOWN"?-1:1;
        if(anchor){dx=anchor.x-o.x;dy=anchor.y-o.y;if(n.dir==="AWAY"){dx=-dx;dy=-dy;}}
        const length=Math.hypot(dx,dy);
        if(!length) throw Error("Direction is undefined at the same position.");
        ax=n.strength*dx/length/o.props.MASS;ay=n.strength*dy/length/o.props.MASS;
      }
      spend(n.op==='EMIT'?n.strength*n.duration*.01:forceCost(n.strength,n.duration));
      if(n.op==="HOLD"){
        // Apply bounded force to oppose current velocity and gravity over this step.
        const fx=-o.vx*o.props.MASS/n.duration,fy=(1-o.vy/n.duration)*o.props.MASS;
        const scale=Math.min(1,n.strength/(Math.hypot(fx,fy)||1));
        ax=fx*scale/o.props.MASS;ay=fy*scale/o.props.MASS;
      }
      if(n.op==="EMIT") record(o.name+" emits "+n.strength+" lm for "+n.duration+" s.");
      advance(n.duration,o,ax,ay);
      if(n.op==="EMIT") record("Light emission ended.");
      else record(o.name+" at ("+round(o.x)+", "+round(o.y)+") m, speed "+round(o.props.SPEED)+" m/s.");
    }
    function run(nodes,vars){ for(const n of nodes) apply(n,vars); }
    const start=state.time; let failures=0;
    for(let i=1;i<=plan.runs;i++) {
      if(plan.interval) advance(Math.max(0,start+i*plan.interval-state.time));
      try{run(plan.body,new Map());}
      catch(error){record("Run stopped. "+error.message);failures++;}
    }
    if(plan.interval) advance(Math.max(0,start+plan.span-state.time));
    return {log,failures};
  }
  // Named recipes and authored formulas share these effect and cost rules.
  function projectileSpec(n,distance) {
    const profiles={AETHER:{damage:1,push:.4,radius:0,color:0xa1b9ff},FORCE:{damage:.3,push:6,radius:1.6,color:0xd0e8de},WATER:{damage:.65,push:3.5,radius:1.7,color:0x58cbe8},HEAT:{damage:1.15,push:.5,radius:2.8,color:0xff914d},STEAM:{damage:.8,push:1.2,radius:1.3,color:0xd4e5da},
      AIR:{damage:.35,push:2.2,radius:.9,color:0xd4ede1},EARTH:{damage:.82,push:1.8,radius:.6,color:0xc49a72},ICE:{damage:.92,push:.5,radius:.9,color:0x9edcf3},MAGMA:{damage:1.25,push:.4,radius:1,color:0xff823c}};
    const p=profiles[n.resource];
    return {...p,resource:n.resource,power:n.strength,damage:n.strength*p.damage,push:p.push*n.strength/18,cost:n.strength*.105*(1+distance*.018)+(n.seek?1.8:0),duration:n.duration};
  }
  function impact(target,spec,context={}) {
    if(target.props.HEALTH<=0)return 0;
    if(spec.resource==="WATER"){target.burning=0;target.wet=4;}
    if(spec.resource==="HEAT" && !target.wet)target.burning=3;
    const damage=spec.damage*(spec.resource==="HEAT"&&target.wet ? .65 : 1)*(target.armour||1);
    if(Number.isFinite(target.props.HEALTH))target.props.HEALTH=Math.max(0,target.props.HEALTH-damage);
    if(context.dx!==undefined){target.vx=(target.vx||0)+context.dx*spec.push;target.vz=(target.vz||0)+context.dz*spec.push;}
    if(spec.push>=2){target.stun=.65;target.windup=0;target.ai="recover";target.timer=.65;}
    return damage;
  }
  const wardWaterCapacity=10;
  function wardSpec(n){return {width:n.amount*.7,height:2.2,cost:n.amount*.42+n.duration*.55};}
  function wardCrossing(ward,start,end){
    const side=p=>(p.x-ward.x)*ward.dx+(p.z-ward.z)*ward.dz;
    const a=side(start),b=side(end);
    if(a===b||a*b>0)return null;
    const fraction=a/(a-b);
    const x=start.x+(end.x-start.x)*fraction-ward.x;
    const z=start.z+(end.z-start.z)*fraction-ward.z;
    const y=start.y+(end.y-start.y)*fraction;
    return Math.abs(x*ward.dz-z*ward.dx)<=ward.width/2&&y>=0&&y<=ward.height?fraction:null;
  }
  const forceCost=(strength,duration,loss=1)=>strength*duration*.003*loss;
  globalThis.SpellEngine={world,execute,explain,read,projectileSpec,impact,forceCost,wardSpec,wardCrossing,wardWaterCapacity,impulseSpec,lightSpec,ringSpec,ringContactFraction};
})();
