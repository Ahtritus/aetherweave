/* Real-time adapter for the workbench's compiled primitive instructions. Coordinates are metres. */
(() => {
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y);
  const lightAt=(strength,source,target)=>strength/(4*Math.PI*Math.max(0.25,distance(source,target)**2));
  const town={x:4,z:3,y:0};
  const placements={self:[7,7],crate:[7,5],barrel:[9,6],well:[4,6],stone:[5,8],lamp:[8,3]};
  function create(){
    const state=SpellEngine.world();
    delete state.objects.tower;
    for(const [id,o] of Object.entries(state.objects)){
      [o.x,o.z]=placements[id];o.vz=0;o.id=id;
    }
    state.objects.crate.props.MASS=1.5;
    state.objects.stone.props.MASS=1;
    state.objects.self.props.AETHER=40;
    state.objects.lamp.props.TEMPERATURE=60;
    Object.assign(state,{coins:8,stock:30,till:22,effects:[],shots:[],impacts:[],time:0,walk:0});
    return state;
  }
  function thermal(o){return (o.dryMass || o.props.MASS || 20)*850+(o.props.VOLUME || 0)*4184;}
  function stepBoiler(s,o,dt){
    const b=o.boiler,boiled=Math.min(b.water,Math.max(0,(b.temperature-100)*.01*dt));
    b.water-=boiled;
    b.temperature=Math.max(18,b.temperature-1.4*dt-23*boiled);
    b.pressure=clamp(b.pressure+boiled*2-dt*.16,0,.7);
    b.latched||=b.pressure>=.34;
    const height=b.latched?1:Math.min(1,b.pressure/.34);
    b.vane+=(height-b.vane)*Math.min(1,dt*5);
    if(boiled>0&&b.pressure>.09&&s.time>=b.nextPlume){
      b.nextPlume=s.time+.75;
      addImpact(s,{x:o.x,y:o.y+1.1,z:o.z,dy:0,dx:0,dz:1,resource:'VAPOUR',color:0xd2e3da},true);
    }
  }
  function stepResearch(trial,dt){
    if(trial.latched)return;
    trial.elapsed=trial.charge.every(value=>value>=1)?trial.elapsed+dt:0;
    trial.latched=trial.elapsed>=trial.hold;
    for(let i=0;i<trial.charge.length;i++)trial.charge[i]=Math.max(0,trial.charge[i]-dt*.035);
  }
  function thermalContact(s,o,resource,energy){
    const material=o.materialState;
    if(!material)return false;
    const props=o.props;
    if(resource==='HEAT'){
      props.TEMPERATURE+=energy/material.capacity;
      props.MOISTURE=Math.max(0,props.MOISTURE-energy/5000);
      if(props.MOISTURE<.25&&props.TEMPERATURE>=material.ignition){props.BURNING=true;props.EMBERS=true;}
    }else if(resource==='WATER'){
      const steaming=props.TEMPERATURE>95;
      props.TEMPERATURE=Math.max(18,props.TEMPERATURE-energy/material.capacity);
      props.MOISTURE=Math.min(1,props.MOISTURE+.7);
      props.BURNING=false;
      if(steaming)addImpact(s,{x:o.x,y:o.y+.4,z:o.z,dy:0,dx:0,dz:0,resource:'VAPOUR',color:0xd2e3da},true);
    }
    return true;
  }
  function inReach(s,id,reach){
    const o=s.objects[id];
    if(!o||distance(o,s.objects.self)>reach)throw Error("Walk closer. Casting reach is "+reach+" m.");
    return o;
  }
  function read(s,expr){
    const o=inReach(s,expr.id,expr.reach),value=o.props[expr.prop];
    if(!Number.isFinite(value))throw Error(o.name+" has no "+expr.prop.toLowerCase()+" reading.");
    return value;
  }
  function wardPlacement(s,n,aim){
    const self=s.objects.self,target=s.objects[n.id];
    const dx=target?target.x-self.x:aim?.dx,dz=target?target.z-self.z:aim?.dz;
    const distance=Math.hypot(dx,dz);
    if(!Number.isFinite(distance)||distance<.25)throw Error('Aim at open ground ahead of you.');
    if(target&&distance>n.reach)throw Error('Walk closer. Casting reach is '+n.reach+' m.');
    const reach=target?distance:Math.min(n.reach,Math.max(1,distance));
    const ward={...SpellEngine.wardSpec(n),x:self.x+dx/distance*reach,z:self.z+dz/distance*reach,dx:dx/distance,dz:dz/distance};
    const ends=[-1,1].map(side=>({x:ward.x+side*ward.dz*ward.width/2,z:ward.z-side*ward.dx*ward.width/2}));
    if(s.lineBlocked?.(self,ward)||s.lineBlocked?.(...ends)||[ward,...ends].some(p=>s.shotBlocked?.(p.x,p.z)))throw Error('The water wall needs open ground.');
    return ward;
  }
  function aimedObject(o){
    if(!o || o.id==='self' || o.props?.HEALTH===0 || o.talkable || o.combat&&(o.type!=='wolf'||o.faction!=='hostile'))return null;
    const properties=[];
    if(o.movable===true)properties.push('movable');
    if(Number.isFinite(o.props?.MASS) && o.props.MASS>0)properties.push('mass');
    if([o.x,o.y,o.z].every(Number.isFinite))properties.push('transform');
    return {kind:'object',properties};
  }
  function resolveImpulse(s,n,spec){
    const self=s.objects.self,a=s.objects[n.id],aim=aimedObject(a),slot=n.definition.recipient;
    if(aim?.kind!==slot.kind)throw Error('Aim at a movable object.');
    if(!aim.properties.includes('movable'))throw Error(a.name+' is fixed in place.');
    if(!slot.requiredProperties.every(property=>aim.properties.includes(property)))throw Error(a.name+' cannot be pushed.');
    const targetDistance=distance(self,a);
    if(targetDistance>spec.reach)throw Error('Walk closer. Push reaches '+spec.reach+' m.');
    if(s.lineBlocked?.(self,a))throw Error('Push is blocked. Find a clear line of sight.');
    const dx=a.x-self.x,dz=a.z-self.z,length=Math.hypot(dx,dz);
    if(length<.001)throw Error('Step away from the selected object to push it.');
    return {a,targetDistance,vector:{dx:dx/length,dz:dz/length}};
  }
  function insufficientAether(s,required,fallback){
    return Object.assign(Error(s.emptyAetherMessage||fallback),{code:'insufficient-aether',required,available:s.objects.self.props.AETHER});
  }
  function quote(s,n,aim,{checkAether=true}={}){
    const self=s.objects.self,obj=id=>inReach(s,id,n.reach??n.expr?.reach);
    if(n.op==='RING'){
      const cost=n.initialCost;
      const warning=s.effects.filter(e=>e.op==='RING').length>=3?'Let an active ring end before casting another.':null;
      if(checkAether&&warning)throw Error(warning);
      if(checkAether&&self.props.AETHER<cost)throw insufficientAether(s,cost,'Not enough aether.');
      return {cost,warning};
    }
    if(n.op==='IMPULSE'){
      const spec=SpellEngine.impulseSpec(n.definition),cost=spec.cost;
      if(checkAether && self.props.AETHER<cost)throw insufficientAether(s,cost,'Not enough aether.');
      let target;
      try{target=resolveImpulse(s,n,spec);}
      catch(error){
        if(checkAether)throw error;
        return {cost,warning:error.message};
      }
      return {...target,cost,impulse:spec.impulse};
    }
    if(['REVIVE','ROTATE','GROW'].includes(n.op)){
      const a=s.objects[n.id],revive=n.op==='REVIVE';
      const cost=revive?3+n.strength/1400:2+n.strength*2.5;
      const eligible=revive?a?.materialState&&a.props.EMBERS:n.op==='ROTATE'?a?.shaft:a?.plant;
      const warning=!eligible?({REVIVE:'Select a bed that still holds embers.',ROTATE:'Select a shaft that can turn.',GROW:'Select a living plant.'})[n.op]:
        distance(self,a)>n.reach?'Walk within '+n.reach+' m of the target.':s.lineBlocked?.(self,a)?'Find a clear line to the target.':null;
      if(checkAether&&warning)throw Error(warning);
      if(checkAether&&self.props.AETHER<cost)throw insufficientAether(s,cost,'Not enough aether.');
      return {cost,a,warning};
    }
    if(n.op==='WARD'){
      const cost=SpellEngine.wardSpec(n).cost;
      if(checkAether){
        const ward=wardPlacement(s,n,aim);
        if(!(s.water>=n.amount))throw Error('Your waterskin needs '+n.amount+' L. Refill with Anwen or at the catch basin.');
        if(self.props.AETHER+1e-9<cost)throw insufficientAether(s,cost,'Insufficient charge.');
        return {cost,ward};
      }
      return {cost};
    }
    if(n.op==="PROJECT"&&(aim||n.radial)){
      const spec=SpellEngine.projectileSpec(n,0);
      if(checkAether&&self.props.AETHER<spec.cost)throw insufficientAether(s,spec.cost,'Insufficient charge.');
      if(n.radial)return {cost:spec.cost,spec};
      const target=s.objects[aim.target];
      const seekTarget=n.seek&&target&&target.props.HEALTH!==0&&distance(target,self)<=n.reach&&!s.lineBlocked?.(self,target)?target.id:null;
      if(n.seek&&!seekTarget){
        const warning='Point at a clear target within '+n.reach+' m to use Seek.';
        if(checkAether)throw Error(warning);
        return {cost:spec.cost,warning};
      }
      const {dx,dy,dz}=aim, length=Math.hypot(dx,dy,dz);
      if(!Number.isFinite(length)||length<.001)throw Error("Point your spell where you want it to go.");
      return {cost:spec.cost,spec,seekTarget,vector:{dx:dx/length,dy:dy/length,dz:dz/length}};
    }
    const a=n.op==="TRANSFER"?obj(n.from):obj(n.id || n.expr?.id);
    const b=n.op==="TRANSFER"?obj(n.into):null;
    const range=distance(a,self)+(b?distance(a,b):0);
    const loss=1+range*0.08;
    const ae=checkAether?self.props.AETHER:Infinity;
    let amount=0,cost=0;
    if(n.op==="PROJECT"){
      if(a.props.HEALTH<=0)throw Error("That target is already defeated.");
      if(s.lineBlocked?.(self,a))throw Error("The shot is blocked. Find a clear line of sight.");
      cost=SpellEngine.projectileSpec(n,range).cost;
    }else if(n.op==="TRANSFER"){
      const water=n.resource==="WATER";
      const price=loss*(water?0.34+0.09*Math.max(0,b.y-a.y):0.005*(1+Math.max(0,b.props.TEMPERATURE-a.props.TEMPERATURE)/50));
      const supply=water?a.props.VOLUME:Math.max(0,(a.props.TEMPERATURE+273.15)*thermal(a));
      const room=water?b.props.CAPACITY-b.props.VOLUME:Infinity;
      amount=Math.min(n.amount,supply,room,ae/price);
      if(amount<=0.00001){
        if(supply<=0||room<=0)throw Error(supply<=0?'Source is empty.':'Destination is full.');
        if(checkAether&&ae/price<=0.00001)throw insufficientAether(s,Math.min(n.amount,supply,room)*price,'Your aether reserve is empty.');
        throw Error('Too little material can be transferred.');
      }
      if(!n.partial && amount<n.amount){
        if(supply>=n.amount&&room>=n.amount)throw insufficientAether(s,n.amount*price,'Insufficient supply, space or charge for an exact transfer.');
        throw Error('Insufficient supply, space or charge for an exact transfer.');
      }
      cost=amount*price;
    }else if(n.op==="SENSE")cost=0.1*loss;
    else {
      cost=n.op==='EMIT'?(n.initialCost??(n.strength*n.duration*.009+(n.radius||0)*.5))*loss:SpellEngine.forceCost(n.strength,n.duration,loss);
      if(n.anchor && distance(a,obj(n.anchor))<0.001)throw Error("Choose a target away from the caster.");
    }
    if(checkAether&&ae+1e-9<cost)throw insufficientAether(s,cost,'Insufficient charge. Visit the exchange or gather ambient aether.');
    return {a,b,cost,amount};
  }
  function cast(s,n,aim){
    if(n.upkeep){
      const index=s.effects.findIndex(e=>e.upkeep&&e.id===n.id&&e.op===n.op&&(n.op!=='RING'||e.radius===n.radius&&e.strength===n.strength));
      if(index!==-1){s.effects.splice(index,1);return n.op==='RING'?'Released the bound ring.':'Released the bound light.';}
    }
    const {a,b,cost,amount,spec:aimedSpec,vector,ward,impulse,seekTarget}=quote(s,n,aim);
    if(n.op==='RING'){
      const {x,y,z,props}=s.objects.self,ring={...n,x,y,z,start:s.time,end:n.upkeep?Infinity:s.time+n.duration,contacts:new Map()};
      for(const o of Object.values(s.objects))if(ringTarget(o))ring.contacts.set(o,{x:o.x,z:o.z});
      s.effects.push(ring);props.AETHER-=cost;
      return 'Fire ring formed · −'+cost.toFixed(1)+' ae';
    }
    if(n.op==='IMPULSE'){
      const change=impulse/a.props.MASS;
      a.vx+=vector.dx*change;
      a.vz+=vector.dz*change;
      if(a.type==='wolf'&&a.ai==='windup'){
        a.ai='recover';a.timer=.4;a.stun=.4;
      }
      s.objects.self.props.AETHER-=cost;
      addImpact(s,{x:a.x,y:a.y,z:a.z,dy:0,...vector,origin:{x:s.objects.self.x,y:s.objects.self.y||0,z:s.objects.self.z},brushScale:Math.sqrt(n.definition.operations[0].magnitude.multiplier),resource:'FORCE',color:0xb8e0cc},true);
      return 'Pushed '+a.name+' · −'+cost.toFixed(1)+' ae';
    }
    if(n.op==='REVIVE'){
      thermalContact(s,a,'HEAT',n.strength);
      s.objects.self.props.AETHER-=cost;
      addImpact(s,{x:a.x,y:a.y+.35,z:a.z,dy:0,dx:0,dz:0,resource:'HEAT',color:0xff914d},true);
      return 'Warmed '+a.name+' · −'+cost.toFixed(1)+' ae';
    }
    if(n.op==='ROTATE'||n.op==='GROW'){
      if(n.op==='ROTATE')a.shaft.driveUntil=s.time+8;
      else a.props.GROWTH=Math.min(1,a.props.GROWTH+.55*n.strength);
      if(n.op==='ROTATE')a.shaft.drivePower=n.strength;
      s.objects.self.props.AETHER-=cost;
      return (n.op==='ROTATE'?'Set turning ':'Tended ')+a.name+' · −'+cost.toFixed(1)+' ae';
    }
    if(n.op==='WARD'){
      s.water-=n.amount;
      s.objects.self.props.AETHER=Math.max(0,s.objects.self.props.AETHER-cost);
      s.wards.push({...ward,start:s.time,end:s.time+n.duration});
      return 'Water Wall raised · '+n.amount+' L and '+cost.toFixed(1)+' ae spent.';
    }
    if(n.op==="PROJECT") {
      const self=s.objects.self;
      if(n.radial){
        const burst={...aimedSpec,x:self.x,y:self.y+.14,z:self.z,dx:0,dz:0,owner:self.id,radial:true,radius:Math.min(n.reach,aimedSpec.radius)};
        addImpact(s,burst,true);
        for(const o of Object.values(s.objects)){
          const dx=o.x-self.x,dz=o.z-self.z,length=Math.hypot(dx,dz);
          if(o===self||!(o.projectileTarget||o.faction==='hostile'&&o.props.HEALTH>0)||length>burst.radius||
            Math.abs(o.y-self.y)>burst.radius||s.lineBlocked?.(self,o))continue;
          applyImpact(s,o,burst,dx/(length||1),dz/(length||1));
        }
      }else if(vector){
        const speed=clamp(n.reach/(n.duration+.3),14,52);
        s.shots.push({...aimedSpec,...vector,x:self.x,z:self.z,y:(self.y||0)+(s.castHeight??1.25),speed,travel:0,range:n.reach,owner:'self',seekTarget});
      }else{
        const d=distance(self,a),spec=SpellEngine.projectileSpec(n,d);
        const length=Math.hypot(a.x-self.x,a.z-self.z)||1;
        s.shots.push({...spec,x:self.x,z:self.z,y:1,dx:(a.x-self.x)/length,dz:(a.z-self.z)/length,speed:Math.max(8,d/n.duration),travel:0,range:n.reach+1,owner:'self',target:a.id,seekTarget:n.seek?a.id:null});
      }
      self.props.AETHER=Math.max(0,self.props.AETHER-cost);
      return 'Cast '+n.resource.toLowerCase()+' · −'+cost.toFixed(1)+' ae';
    }
    const effect={op:n.op,id:a.id,into:b?.id,resource:n.resource,dir:n.dir,strength:n.strength,radius:n.radius,upkeep:n.upkeep,
      end:n.upkeep?Infinity:s.time+(n.duration || 1.2),start:s.time};
    let message="";
    if(n.op==="TRANSFER"){
      if(n.resource==="WATER"){
        const before=thermal(b);
        b.props.TEMPERATURE=(before*b.props.TEMPERATURE+amount*4184*a.props.TEMPERATURE)/(before+amount*4184);
        a.props.VOLUME-=amount;b.props.VOLUME+=amount;
        for(const o of [a,b])if(o.dryMass)o.props.MASS=o.dryMass+o.props.VOLUME;
      }else{a.props.TEMPERATURE-=amount/thermal(a);b.props.TEMPERATURE+=amount/thermal(b);}
      message=amount.toFixed(2)+(n.resource==="WATER"?" L":" J")+" transferred to "+b.name+".";
    }else if(n.op==="SENSE"){
      message=a.name+" · "+n.expr.prop.toLowerCase()+" "+Number(read(s,n.expr).toFixed(3))+" "+n.expr.unit;
    }else {
      if(n.op==="MOVE" && n.anchor){
        const sign=n.dir==="AWAY"?-1:1, ref=s.objects[n.anchor], d=distance(a,ref);
        effect.vector=[(ref.x-a.x)*sign/d,(ref.z-a.z)*sign/d,(ref.y-a.y)*sign/d];
      }
      effect.origin=[a.x,a.z,a.y];
      message=({EMIT:"Light anchored to ",MOVE:"Applied force to ",HOLD:"Holding "})[n.op]+a.name+(n.upkeep?'. Backspace releases it.':" for "+n.duration+" s.");
    }
    s.objects.self.props.AETHER=Math.max(0,s.objects.self.props.AETHER-cost);
    s.effects.push(effect);return message+"  −"+cost.toFixed(2)+" ae";
  }
  function release(s,anchor){
    const count=s.effects.length;
    s.effects=s.effects.filter(e=>!e.upkeep||anchor!==undefined&&e.id!==anchor);
    return count!==s.effects.length;
  }
  function ringTarget(o){return o.id!=='self'&&(o.materialState||o.combat&&o.props.HEALTH>0);}
  function tickRing(s,ring,dt){
    const previousCenter={x:ring.x,z:ring.z};
    if(ring.bound){const source=s.objects[ring.id];ring.x=source.x;ring.y=source.y;ring.z=source.z;}
    for(const o of Object.values(s.objects)){
      if(!ringTarget(o))continue;
      const last=ring.contacts.get(o)??o;
      ring.contacts.set(o,{x:o.x,z:o.z});
      if(Math.abs((o.y||0)-ring.y)>ring.height)continue;
      const contact=SpellEngine.ringContactFraction(ring,last,o,previousCenter)*dt;
      if(!contact||s.lineBlocked?.(ring,o))continue;
      if(thermalContact(s,o,ring.resource,ring.strength*contact))continue;
      const damage=ring.damage*contact*(o.wet?.65:1)*(o.armour||1);
      o.props.HEALTH=Math.max(0,o.props.HEALTH-damage);
      if(!o.wet)o.burning=Math.max(o.burning||0,1.2);
    }
  }
  function tick(s,dt,dx=0,dz=0){
    if(dt<=0)return;
    const self=s.objects.self;
    const norm=Math.hypot(dx,dz);
    if(norm){
      const x=clamp(self.x+dx/norm*dt*2.7,0.5,13.5),z=clamp(self.z+dz/norm*dt*2.7,0.5,11.5);
      const blocked=(x,z)=>(x>1.2&&x<5.1&&z>0.8&&z<3.0)||distance({x,z,y:0},s.objects.well)<0.6;
      if(!blocked(x,self.z))self.x=x;
      if(!blocked(self.x,z))self.z=z;
      s.walk+=dt;
    }
    for(const o of Object.values(s.objects)){
      if(!o.movable)continue;
      const m=o.props.MASS;
      let fx=0,fz=0,fy=-9.81*m;
      for(const e of s.effects){
        if(e.id!==o.id || !["MOVE","HOLD"].includes(e.op))continue;
        const fraction=clamp((e.end-s.time)/dt,0,1);
        const v=e.vector || [0,0,e.dir==="DOWN"?-1:1];
        if(e.op==="MOVE"){fx+=v[0]*e.strength*fraction;fz+=v[1]*e.strength*fraction;fy+=v[2]*e.strength*fraction;}
        else{
          const force=[(e.origin[0]-o.x)*18-o.vx*6,(e.origin[1]-o.z)*18-o.vz*6,(e.origin[2]-o.y)*18-o.vy*6+9.81].map(x=>x*m);
          const k=fraction*Math.min(1,e.strength/(Math.hypot(...force)||1));
          fx+=force[0]*k;fz+=force[1]*k;fy+=force[2]*k;
        }
      }
      const drag=Math.exp(-dt*(o.y<0.01?3.5:0.3));
      o.vx=(o.vx+fx/m*dt)*drag;o.vz=(o.vz+fz/m*dt)*drag;o.vy+=fy/m*dt;
      const bounds=s.bounds || [.4,13.6,.4,11.6];
      const nx=clamp(o.x+o.vx*dt,bounds[0],bounds[1]),nz=clamp(o.z+o.vz*dt,bounds[2],bounds[3]);
      if(!s.obstructed?.(nx,o.z,o))o.x=nx;else o.vx=0;
      if(!s.obstructed?.(o.x,nz,o))o.z=nz;else o.vz=0;
      o.y=Math.max(0,o.y+o.vy*dt);if(!o.y)o.vy=Math.max(0,o.vy);
      o.props.SPEED=Math.hypot(o.vx,o.vz,o.vy);
    }
    const frameStart=s.time;
    s.time+=dt;s.effects=s.effects.filter(e=>{
      if(e.upkeep){
        const lost=!s.objects[e.id]||s.objects[e.id].props.HEALTH===0;
        const due=e.upkeep*dt,exhausted=self.props.AETHER<=due;
        if(!lost)self.props.AETHER=Math.max(0,self.props.AETHER-due);
        if(lost||exhausted){
          s.onRelease?.(lost?'The anchor was lost.':`The bound ${e.op==='RING'?'ring':'light'} faded as your aether ran out.`);
          return false;
        }
      }
      if(e.op==='RING'&&e.end>frameStart)tickRing(s,e,Math.min(dt,e.end-frameStart));
      return e.end>s.time;
    });
    tickShots(s,dt);
    s.wards=s.wards.filter(ward=>ward.end>s.time);
    for(const o of Object.values(s.objects)){
      o.props.BRIGHTNESS=12;
      if(o.boiler)stepBoiler(s,o,dt);
      if(o.researchTrial)stepResearch(o.researchTrial,dt);
      if(o.shaft){
        const shaft=o.shaft,drive=Math.max(shaft.flow??0,shaft.driveUntil>s.time?shaft.drivePower:0);
        shaft.speed+=(drive-shaft.speed)*Math.min(1,dt*1.8);
        shaft.angle=(shaft.angle+shaft.speed*dt)%(2*Math.PI);
      }
      if(o.materialState){
        const p=o.props,material=o.materialState;
        p.TEMPERATURE=Math.max(18,p.TEMPERATURE+(p.BURNING?Math.min(16,(material.working-p.TEMPERATURE)*.16):-(p.TEMPERATURE-18)*.025)*dt);
        p.MOISTURE=Math.max(0,p.MOISTURE-dt*(p.TEMPERATURE>90?.06:.007));
      }
      for(const e of s.effects){
        if(e.op!=='EMIT')continue;
        const source=s.objects[e.id];
        if(source&&(!e.radius||distance(source,o)<=e.radius))o.props.BRIGHTNESS+=lightAt(e.strength,source,o);
      }
    }
    self.props.AETHER=Math.min(50,self.props.AETHER+dt*(s.regen??0.09));
    s.stock=Math.min(50,s.stock+dt*0.12);
  }
  function tradePrice(s){return Math.ceil(2+3*(1-s.stock/50));}
  function trade(s,buy){
    if(distance(s.objects.self,town)>3)throw Error("Walk to the exchange counter.");
    if(buy){
      const price=tradePrice(s);
      if(s.coins<price || s.stock<10 || s.objects.self.props.AETHER>40.00001)throw Error("A refill needs 10 ae of space, 10 ae of stock and "+price+" coins.");
      s.stock-=10;s.coins-=price;s.till+=price;s.objects.self.props.AETHER+=10;
      return "Bought 10 ae for "+price+" coins.";
    }
    const b=s.objects.barrel;
    if(distance(b,town)>7)throw Error("Bring the barrel within 7 m of the counter.");
    if(b.props.VOLUME<5 || s.till<2)throw Error("Delivery needs 5 L in the barrel and 2 coins in the till.");
    b.props.VOLUME-=5;b.props.MASS=b.dryMass+b.props.VOLUME;s.till-=2;s.coins+=2;
    return "Delivered 5 L. Earned 2 coins.";
  }
  function tickShots(s,dt){
    s.impacts=s.impacts.filter(e=>e.until>s.time);
    for(const shot of s.shots){
      if(shot.done)continue;
      const target=s.objects[shot.seekTarget];
      if(target&&target.props.HEALTH!==0){
        const dx=target.x-shot.x,dy=target.y+(target.hitHeight||1.3)*.55-shot.y,dz=target.z-shot.z;
        const d=Math.hypot(dx,dy,dz)||1,t=Math.min(1,dt*9);
        const x=shot.dx+(dx/d-shot.dx)*t,y=(shot.dy??0)+(dy/d-(shot.dy??0))*t,z=shot.dz+(dz/d-shot.dz)*t;
        const n=Math.hypot(x,y,z)||1;shot.dx=x/n;shot.dy=y/n;shot.dz=z/n;
      }
      const steps=Math.max(1,Math.ceil(shot.speed*dt/.22)),step=shot.speed*dt/steps;
      for(let i=0;i<steps&&!shot.done;i++){
        const start={x:shot.x,y:shot.y,z:shot.z};
        shot.x+=shot.dx*step;shot.z+=shot.dz*step;shot.travel+=step;
        if(shot.dy!==undefined)shot.y+=shot.dy*step;
        if(shot.travel>shot.range){shot.done=true;s.onShotEnd?.(shot,'range');break;}
        let crossing=null;
        for(const ward of s.wards||[]){
          const fraction=SpellEngine.wardCrossing(ward,start,shot);
          if(fraction===null||s.time-dt+(i+fraction)*dt/steps>=ward.end)continue;
          if(crossing===null||fraction<crossing)crossing=fraction;
        }
        if(crossing!==null){
          shot.done=true;
          const splash={...shot,resource:'WATER',x:start.x+(shot.x-start.x)*crossing,z:start.z+(shot.z-start.z)*crossing,y:start.y+(shot.y-start.y)*crossing,dy:0};
          addImpact(s,splash,false);s.onShotEnd?.(shot,'ward');break;
        }
        const blocked=s.shotBlocked?.(shot.x,shot.z);
        if(shot.y<=0||blocked){
          shot.done=true;
          if(shot.dy!==undefined)addImpact(s,shot,false);
          s.onShotEnd?.(shot,shot.y<=0?'ground':'cover');
          break;
        }
        const target=Object.values(s.objects).find(o=>o.id!==shot.owner&&
          (shot.owner==='self'?(o.faction==='hostile'&&o.props.HEALTH>0)||o.projectileTarget:(o.id==='self'&&o.combat&&o.props.HEALTH>0)||o.id===shot.target)&&
          Math.hypot(o.x-shot.x,o.z-shot.z)<(o.radius||.55)+.28&&
          (shot.dy===undefined||shot.y>=(o.y||0)-.18&&shot.y<=(o.y||0)+(o.hitHeight||1.65)));
        const anchor=s.objects[shot.target];
        const hit=target || (shot.owner==='self'&&anchor&&!anchor.combat&&Math.hypot(anchor.x-shot.x,anchor.z-shot.z)<.7?anchor:null);
        if(!hit)continue;
        shot.done=true;addImpact(s,shot,true);
        const victims=shot.owner==='self'?Object.values(s.objects).filter(o=>o===hit||o.faction==='hostile'&&o.props.HEALTH>0&&Math.hypot(o.x-shot.x,o.z-shot.z)<=shot.radius&&
          (shot.dy===undefined||Math.abs((o.y||0)+.75-shot.y)<=shot.radius&&!s.lineBlocked?.(shot,o))):[hit];
        for(const victim of victims){
          if(victim.id==='self'&&victim.invulnerable>0){s.onShotEnd?.(shot,'evaded');continue;}
          applyImpact(s,victim,shot,shot.dx,shot.dz);
        }
      }
    }
    s.shots=s.shots.filter(e=>!e.done);
  }
  function applyImpact(s,victim,shot,dx,dz){
    const winding=victim.ai==='windup';
    if(victim.researchTrial){
      const trial=victim.researchTrial,index=trial.parents.indexOf(shot.resource);
      if(index!==-1&&!trial.latched)trial.charge[index]=Math.min(3,trial.charge[index]+shot.power/16);
      s.onImpact?.(victim,0,shot,false);return;
    }
    if(victim.researchUse){
      if(shot.resource===victim.researchUse.resource)victim.researchUse.done=true;
      s.onImpact?.(victim,0,shot,false);return;
    }
    if(victim.boiler&&(shot.resource==='HEAT'||shot.resource==='WATER')){
      const b=victim.boiler;
      if(shot.resource==='HEAT')b.temperature=Math.min(180,b.temperature+shot.power*5);
      else{
        const added=Math.min(2-b.water,shot.power/24);
        b.water+=added;b.temperature=Math.max(18,b.temperature-added*8);
      }
      s.onImpact?.(victim,0,shot,false);return;
    }
    if(shot.resource==='STEAM'&&Number.isFinite(victim.props.SOOT)){
      victim.props.SOOT=Math.max(0,victim.props.SOOT-shot.power/24);
      s.onImpact?.(victim,0,shot,false);return;
    }
    if((shot.resource==='HEAT'||shot.resource==='WATER')&&thermalContact(s,victim,shot.resource,(shot.power??0)*(shot.resource==='HEAT'?90:130))){
      s.onImpact?.(victim,0,shot,false);return;
    }
    const damage=SpellEngine.impact(victim,shot,{dx,dz});
    s.onImpact?.(victim,damage,shot,winding&&victim.ai==='recover');
  }
  function addImpact(s,shot,hit){
    s.impacts.push({origin:shot.origin,brushScale:shot.brushScale||1,x:shot.x,y:shot.dy===undefined?0:Math.max(0,shot.y),z:shot.z,color:shot.color,resource:shot.resource,dx:shot.dx,dz:shot.dz,
      radius:hit?(shot.radius||.7):.55,start:s.time,until:s.time+(shot.origin ? .78 : ({HEAT:.7,WATER:.55,VAPOUR:1.4,STEAM:.9,FORCE:.5}[shot.resource]||.35))});
  }
  globalThis.Field={create,quote,cast,read,tick,release,tickShots,trade,tradePrice,distance,lightAt,town,wardPlacement,aimedObject};
})();
