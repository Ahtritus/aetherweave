import {contactSplash} from './contact-splash.mjs';
import {geometricSeal} from './geometric-seal.mjs';
import * as T from '../node_modules/three/build/three.module.js';

import {pressureWeave} from './pressure-weave.mjs';
import {impactBrush} from './impact-brush.mjs';
import {reducedMotion} from './motion-settings.mjs';
import {spellTrail} from './spell-trail.mjs';

const white=0xf1f7ff;
const sphere=new T.SphereGeometry(1,10,8),crystal=new T.ConeGeometry(.13,.65,5),ring=new T.RingGeometry(.92,1,48),flame=new T.IcosahedronGeometry(1,1),plane=new T.PlaneGeometry(1,1);
const spellColors={AETHER:0xb6a0ff,FORCE:0x32d4ae,WATER:0x7ce8fd,HEAT:0xffaf63,STEAM:0xd4e5da,VAPOUR:0xd2e3da,EMIT:0xffdf94,DODGE:0x8bddd4,AIR:0xd4ede1,EARTH:0xc49a72,ICE:0x9edcf3,MAGMA:0xff823c,GROW:0x9ec968,ROTATE:0xecc98e,SPORE:0x9bb97a};
const mineralSpells={EARTH:[0x765748,0xc49a72],ICE:[0x88b4cf,0xd8fbf4],MAGMA:[0x683e35,0xffad55]};
const projectileTrails={AETHER:[.15,.19,.82],FORCE:[.28,.12,.51],WATER:[.23,.15,.64],HEAT:[.20,.19,.78],AIR:[.34,.17,.39],EARTH:[.10,.13,.56],ICE:[.125,.20,.74],STEAM:[.30,.26,.36],MAGMA:[.17,.23,.74],SPORE:[.19,.17,.49]};
const waveVertex=`
 varying vec2 surface;
 void main(){
  surface=position.xy*2.0;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
 }
`;
const waveFragment=`
 uniform vec3 tint;
 uniform float age;
 varying vec2 surface;

 float band(float distanceToCrest,float width){
  return 1.0-smoothstep(width*0.22,width,abs(distanceToCrest));
 }

 void main(){
  float angle=atan(surface.y,surface.x);
  float radius=length(surface)+sin(angle*11.0+age*5.0)*0.011+sin(angle*23.0)*0.008;
  float crest=mix(0.13,0.95,1.0-pow(1.0-age,1.45));
  float front=radius-crest;
  float stroke=band(front,0.020);
  float glow=band(front,0.078);
  float marks=smoothstep(0.27,0.70,cos(angle*43.0+sin(angle*7.0)));
  float echo=band(front+0.105,0.012)*marks+band(front+0.166,0.028)*(1.0-marks)*0.40;
  float strength=(1.0-age)*(0.62+0.38*smoothstep(0.0,0.08,age));
  float alpha=(0.65*stroke+0.20*glow+0.47*echo)*strength;
  if(alpha<0.005)discard;
  gl_FragColor=vec4(tint*(0.8+0.9*stroke)+vec3(0.40)*stroke,alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`;
const streakFragment=`
 uniform float strength;
 varying vec2 surface;
 void main(){
  float along=surface.x*0.5+0.5;
  float across=abs(surface.y);
  float rails=1.0-smoothstep(0.014,0.105,abs(across-0.49-0.14*sin(along*11.0)));
  float center=1.0-smoothstep(0.012,0.15,across);
  float breaks=smoothstep(-0.25,0.65,sin(along*65.0+surface.y*13.0));
  float taper=smoothstep(0.0,0.22,along)*(1.0-smoothstep(0.80,1.0,along));
  float slivers=smoothstep(.65,.97,sin(along*103.+surface.y*17.))*(1.-smoothstep(.025,.12,abs(across-.72)));
  float halo=exp(-across*5.0);
  float alpha=(center*.82+rails*(.3+.45*breaks)+slivers*.34+halo*.17)*taper*strength;
  if(alpha<0.005)discard;
  gl_FragColor=vec4(mix(vec3(1.6,.13,.22),vec3(2.5,1.65,1.29),center),alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`;
function material(color,opacity=1){return new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide});}
function mesh(g,geometry,color,scale=[1,1,1],position=[0,0,0],opacity=1){
 const m=new T.Mesh(geometry,material(color,opacity));m.scale.set(...scale);m.position.set(...position);g.add(m);return m;
}
function arc(g,color,r,y,opacity=1){
 const points=[];for(let i=0;i<=24;i++){const a=-1.15+i/24*2.3;points.push(new T.Vector3(Math.sin(a)*r,y,Math.cos(a)*r*.45));}
 const curve=new T.CatmullRomCurve3(points);return mesh(g,new T.TubeGeometry(curve,24,.027,4,false),color,[1,1,1],[0,0,0],opacity);
}
function groundRing(g,color,r,opacity=.7){const m=mesh(g,ring,color,[r,r,r],[0,.05,0],opacity);m.rotation.x=-Math.PI/2;return m;}
const ringFragment=`
 uniform float innerRadius;
 uniform float outerRadius;
 uniform float phase;
 uniform float strength;
 uniform bool bound;
 varying vec2 surface;
 void main(){
  float angle=atan(surface.y,surface.x);
  float across=(length(surface)*.5-innerRadius)/(outerRadius-innerRadius);
  float crest=.53+.12*sin(angle*7.+phase);
  float stroke=1.-smoothstep(.03,.24,abs(across-crest));
  float brush=.48+.52*smoothstep(-.25,.75,sin(angle*13.-phase*2.));
  float edge=smoothstep(0.,.14,across)*(1.-smoothstep(.82,1.,across));
  float knot=bound?(1.-smoothstep(.43,.65,abs(across-.5)))*pow(.5+.5*cos(angle*4.),22.):0.;
  vec3 ink=mix(vec3(.92,.19,.055),vec3(1.,.81,.32),max(stroke*.7,knot));
  gl_FragColor=vec4(ink,(edge*.13+stroke*brush*.62+knot*.5)*strength);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`;
function fireRing(effect){
 const g=new T.Group();
 const uniforms={innerRadius:{value:effect.innerRadius},outerRadius:{value:effect.outerRadius},
  phase:{value:0},strength:{value:0},bound:{value:!!effect.bound}};
 const ink=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms,
  vertexShader:waveVertex,fragmentShader:ringFragment});
 const band=new T.Mesh(new T.RingGeometry(effect.innerRadius,effect.outerRadius,64),ink);
 band.name='Fire ring boundary';band.position.y=.056;band.rotation.x=-Math.PI/2;g.add(band);
 const count=28,hot=new T.InstancedMesh(flame,material(0xffb669,.83),count),ember=new T.InstancedMesh(crystal,material(0xffe3a3,.76),count);
 hot.frustumCulled=ember.frustumCulled=false;g.add(hot,ember);
 const pose=new T.Object3D();
 let paintedPhase;
 g.userData.animate=(time,reduce,release=1)=>{
  const age=time-effect.start,phase=reduce?0:age*1.78;
  const fade=T.MathUtils.clamp(Math.min(1,age*7,(effect.end-time)*4),0,1)*release;
  uniforms.phase.value=phase;uniforms.strength.value=fade;
  hot.material.opacity=.88*fade;ember.material.opacity=.74*fade;
  if(phase===paintedPhase)return;
  paintedPhase=phase;
  for(let i=0;i<count;i++){
   const angle=i/count*Math.PI*2+phase,roll=Math.sin(angle*9+phase*2+i),radius=effect.radius+.17*roll;
   const x=Math.sin(angle)*radius,z=Math.cos(angle)*radius,length=.25+.30*(.5+.5*roll);
   pose.rotation.set(.21*roll,angle,-.29+roll*.27);pose.position.set(x,.14+length*.31,z);pose.scale.set(.10+length*.14,length,.14);pose.updateMatrix();hot.setMatrixAt(i,pose.matrix);
   pose.position.y=.32+length+roll*.13;pose.scale.set(.126,.31,.13);pose.updateMatrix();ember.setMatrixAt(i,pose.matrix);
  }
  hot.instanceMatrix.needsUpdate=ember.instanceMatrix.needsUpdate=true;
 };
 return g;
}
function release(g){if(g.userData.ink){g.remove(g.userData.ink.group);g.userData.ink.dispose();}g.traverse(o=>{if(o.isMesh){if(o.isInstancedMesh)o.dispose();if(![sphere,crystal,ring,flame,plane].includes(o.geometry))o.geometry.dispose();o.material.dispose();}});}
function inkFlame(g,power){
 const core=mesh(g,flame,0xfff2b9,[.23*power,.23*power,.46*power],[0,0,.09]);
 core.material.toneMapped=false;
 for(let i=0;i<8;i++){
  const positions=[],indices=[];
  for(let j=0;j<=12;j++){
   const t=j/12, spread=Math.sin(Math.PI*t)**.77;
   const y=Math.sin(t*6+i*.32)*(.025+t*.28)+(t+.1)*(i%3-.95)*.16;
   const z=.40-t*(1.17+(i%4)*.15);
   const width=(i%2===0?.130:.067)*spread;
   positions.push(0,y-width,z,0,y+width,z);
   if(j){const p=j*2;indices.push(p-2,p-1,p,p-1,p+1,p);}
  }
  const strip=new T.BufferGeometry();
  strip.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  strip.setIndex(indices);
  const stroke=mesh(g,strip,[0xff5b1d,0xffc355,0xff712a,0xffa23d][i%4],[power,power,power],[0,0,0],.91);
  stroke.rotation.z=i*Math.PI/4;
  stroke.material.toneMapped=false;
 }
}
// Liquid sheets coil around an open channel. The pale lip and trailing drops
// inherit the same transform in the hand and in the compiled projectile.
export function waterCurrent(){
 const group=new T.Group();
 for(let k=0;k<3;k++){
  const pos=[],faces=[];
  for(let j=0;j<=32;j++){
   const t=j/32,angle=t*7.7+k*2.094,r=(.09+.17*Math.sin(t*Math.PI))*(1-.20*t);
   for(const offset of [0,.20+.7*Math.sin(t*Math.PI)]){
    pos.push(Math.cos(angle+offset)*r,Math.sin(angle+offset)*r,.25-t*(.96+k*.19));
   }
   if(j){const n=j*2;faces.push(n-2,n-1,n,n-1,n+1,n);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(faces);
  mesh(group,geo,[0x86edff,0x207ad4,0xcdfaff][k],[1,1,1],[0,0,0],k===1?.52:.87);
 }
 for(let i=0;i<9;i++){
  const a=i*2.4,r=.14+.12*Math.sin(i);
  mesh(group,sphere,i%3?0x81dfff:0xecffff,[.024+i%3*.012,.033,.077],[r*Math.cos(a),r*Math.sin(a),-.22-i*.15],.82);
 }
 return group;
}
function shotVisual(s,inkFire){
 const root=new T.Group(),g=new T.Group(),kind=s.owner!=='self'?'SPORE':s.resource;
 root.userData.kind=kind;root.add(g);
 const [width,duration,opacity]=projectileTrails[kind]||projectileTrails.AETHER;
 const trail=spellTrail({color:spellColors[kind]||white,width,duration,opacity});root.add(trail.mesh);
 root.userData.head=g;root.userData.trail=trail;
 if(inkFire&&s.owner==='self'){
  const seal=geometricSeal(kind,spellColors[kind]||white);
  seal.position.set(s.x,s.y??1.1,s.z);
  seal.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(s.dx,s.dy||0,s.dz).normalize());
  root.add(seal);root.userData.seal=seal;
 }

 if(kind==='AETHER'){
  const tip=mesh(g,crystal,white,[1.1,1.7,1.1],[0,0,.13]);tip.rotation.x=Math.PI/2;
  for(let i=0;i<3;i++)mesh(g,sphere,i%2?0xb599ff:0x87c9ff,[.085-i*.007,.07-i*.005,.17],[Math.sin(i*1.4)*.07,Math.cos(i*1.4)*.07,-.18-i*.19],.95-i*.085);
 }else if(kind==='FORCE'){
  for(let i=0;i<3;i++){arc(g,0xc4f6dd,.7+i*.28,0,.85-i*.2);arc(g,0x88d8bb,.7+i*.28,-.55,.4-i*.08);}
  for(let i=0;i<5;i++)mesh(g,sphere,0xe0ffed,[.025,.025,.6],[(i-2)*.28,(i%2-.5)*.35,-.35],.65);
 }else if(kind==='WATER'){
  g.add(waterCurrent());
 }else if(kind==='STEAM'){
  for(let i=0;i<5;i++)mesh(g,sphere,i%2?0xbed2c6:0xf0ead5,[.11+i*.014,.11+i*.014,.22],[(Math.sin(i*2.4))*.15,Math.cos(i*2.4)*.13,-i*.15],.65-i*.046);
 }else if(kind==='AIR'){
  for(let i=0;i<3;i++)arc(g,spellColors.AIR,.33+i*.18,(i-1)*.13,.72-i*.14);
 }else if(Object.hasOwn(mineralSpells,kind)){
  for(let i=0;i<8;i++){
   const size=.18/(1+i*.2),detail=mesh(g,crystal,mineralSpells[kind][i%2],[size,size,size*(kind==='ICE'?2.5:1.6)],[Math.sin(i*2.4)*.16,Math.cos(i*2.4)*.14,-i*.14],1-i*.06);
   detail.rotation.set(i*.52,i*.39,i*.76);
  }
 }else if(kind==='HEAT'){
  const power=Math.min(1.3,Math.max(.65,s.damage/35));g.userData.power=power;
  if(inkFire)inkFlame(g,power);
  else{
   mesh(g,flame,0xffe09a,[.29*power,.3*power,.4*power]);
   for(let i=0;i<7;i++)mesh(g,flame,i%2?0xffa34a:0xe97036,[.2,.22,.3],[(Math.sin(i*2))*.13,Math.cos(i*2)*.12,-.2-i*.13],.95-i*.09);
  }
  for(let i=0;i<7;i++)mesh(g,sphere,0xffc85b,[.025,.025,.05],[Math.sin(i*2.7)*.4,Math.cos(i*2.7)*.3,-.5-i*.19],.8);
 }else{
  for(let i=0;i<6;i++)mesh(g,sphere,i%2?0xd2ee9b:0x87b86d,[.13,.13,.15],[Math.sin(i*2)*.13,Math.cos(i*2)*.13,-i*.15],.8-i*.07);
 }
 return root;
}
function impactVisual(e){
 const g=new T.Group(),kind=e.resource||'AETHER';g.userData.kind=kind;
 if(kind==='FORCE')for(let i=0;i<3;i++)groundRing(g,0xb7f1cf,1,.7-i*.15);
 else if(kind==='WATER'){
  groundRing(g,0xb3eff8,1,.75);
  for(let i=0;i<12;i++)mesh(g,sphere,i%3?0x6ccee8:0xf1ffff,[.075,.12,.075],[0,0,0],.9);
 }else if(kind==='VAPOUR'||kind==='STEAM'){
  for(let i=0;i<7;i++)mesh(g,sphere,i%2?0xd0ded5:0xe4e4d7,[.17,.12,.17],[0,.1,0],.32);
 }else if(kind==='AIR'){
  for(let i=0;i<3;i++)arc(g,spellColors.AIR,.54+i*.16,i*.12,.54);
 }else if(Object.hasOwn(mineralSpells,kind)){
  for(let i=0;i<8;i++)mesh(g,crystal,mineralSpells[kind][i%2],[.09,.12,.07],[0,0,0],.95).rotation.set(i*.8,i*.42,i*.95);
 }else if(kind==='HEAT'){
  mesh(g,flame,0xffd281,[.2,.2,.2],[0,.7,0],.9);
  for(let i=0;i<8;i++)mesh(g,flame,i%2?0xf18a3a:0x977361,[.2,.2,.2],[0,.6,0],.8);
 }else{
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7,m=mesh(g,sphere,i%2?0xc1a6ff:white,[.025,.025,.45],[Math.sin(a)*.25,.8+Math.cos(a)*.25,0],.9);m.rotation.z=-a;}
 }
 return g;
}
function pulseVisual(pulse){
 const g=new T.Group();
 const wave=new T.Mesh(plane,new T.ShaderMaterial({
  uniforms:{tint:{value:new T.Color(pulse.color)},age:{value:0}},
  vertexShader:waveVertex,fragmentShader:waveFragment,
  transparent:true,depthWrite:false,blending:T.AdditiveBlending
 }));
 wave.rotation.x=-Math.PI/2;
 wave.scale.setScalar(pulse.radius*2);
 wave.position.y=.075;
 g.add(wave);
 for(let i=0;i<(pulse.kind==='DODGE'?18:12);i++){
  const spark=mesh(g,crystal,i%3===0?white:pulse.color);
  spark.material.blending=T.AdditiveBlending;
 }
 return g;
}
export function createSpellEffects(scene,{inkFire=false,motionReduced=reducedMotion}={}){
 const entries=new Map();
 const pulses=new Set();
 const groundWaves=Array.from({length:3},()=>new T.Vector4());
 const forward=new T.Vector3(0,0,1),direction=new T.Vector3();
 const streak=new T.Mesh(plane,new T.ShaderMaterial({
  uniforms:{strength:{value:0}},vertexShader:waveVertex,fragmentShader:streakFragment,
  transparent:true,depthWrite:false,blending:T.AdditiveBlending
 }));
 streak.visible=false;streak.userData.aether=true;scene.add(streak);
 function dodgeStreak(from,to,strength){
  const dx=to.x-from.x,dz=to.z-from.z,length=Math.hypot(dx,dz);
  streak.visible=strength>0&&length>.15;
  if(!streak.visible)return;
  streak.position.set((from.x+to.x)*.5,from.y+.27,(from.z+to.z)*.5);
  streak.rotation.set(-Math.PI/2,Math.atan2(-dz,dx),0,'YXZ');
  streak.scale.set(length,1.06,1);
  streak.material.uniforms.strength.value=strength;
 }
 const guide=new T.Group();guide.userData.aether=true;scene.add(guide);guide.visible=false;
 const footprint=mesh(guide,plane,0xb1f4ff,[1,.17,1],[0,.10,0],.84);footprint.rotation.x=-Math.PI/2;
 const preview=mesh(guide,plane,0x72e3fc,[1,1,1],[0,1.1,0],.18);
 function wardPose(g,ward){g.position.set(ward.x,0,ward.z);g.rotation.y=Math.atan2(ward.dx,ward.dz);}
 function guideWard(ward){
  guide.visible=!!ward;
  if(!ward)return;
  wardPose(guide,ward);footprint.scale.x=preview.scale.x=ward.width;preview.scale.y=ward.height;
 }
 function get(key,create){if(entries.has(key))return entries.get(key);const g=create();g.userData.aether=true;scene.add(g);entries.set(key,g);return g;}
 function burst(point,kind,start,duration,radius=1.5){
  pulses.add({x:point.x,y:point.y||0,z:point.z,kind,color:spellColors[kind]||white,start,duration,radius});
 }
 function drawPulse(p,field,active){
  const age=(field.time-p.start)/p.duration;
  if(age>=1){pulses.delete(p);return;}
  active.add(p);
  const g=get(p,()=>pulseVisual(p)),reach=(.17+.78*age)*p.radius;
  g.position.set(p.x,p.y,p.z);
  g.children[0].material.uniforms.age.value=age;
  for(let i=1;i<g.children.length;i++){
   const spark=g.children[i],angle=i*2.399963,spread=reach*(.64+i%4*.10);
   spark.material.opacity=(1-age)*.75;
   spark.position.set(Math.cos(angle)*spread,.13+Math.sin(age*Math.PI)*(.18+i%4*.13),Math.sin(angle)*spread);
   spark.scale.set(.23+i%3*.06,.42-age*.28,.30);
   spark.rotation.set(age*4,angle,angle);
  }
 }
 function update(field,currentScene=scene){
  const active=new Set(),reduced=motionReduced();
  for(const ward of field.wards){
   active.add(ward);
   const g=get(ward,()=>{
    const wall=new T.Group();
    mesh(wall,plane,0x51c8e8,[ward.width,ward.height,1],[0,ward.height/2,0],.5);
    for(let i=0;i<12;i++)mesh(wall,plane,i%3===0?white:0x9beef5,[i%3===0?.055:.025,.34,1],[ward.width*((i+.5)/12-.5),0,.012],.76);
    return wall;
   });
   wardPose(g,ward);
   const remaining=Math.min(1,(ward.end-field.time)/.55);
   g.children.forEach((layer,i)=>{
    layer.material.opacity=remaining*(i===0?.51:.72);
    if(i)layer.position.y=.17+(((reduced?0:field.time)*(1.3+i%3*.2)+i*.29)%(ward.height-.34));
   });
  }
  for(const s of field.shots){
   active.add(s);const visual=get(s,()=>shotVisual(s,inkFire)),{head:g,trail}=visual.userData;g.position.set(s.x,s.y??1.1,s.z);
   trail.update(s,field.time,reduced);
   g.quaternion.setFromUnitVectors(forward,direction.set(s.dx,s.dy||0,s.dz).normalize());
   const age=s.travel/s.speed;
   const seal=visual.userData.seal;
   if(seal){
    seal.visible=age<.64;
    seal.scale.setScalar(.36+Math.min(.34,age)*1.7);
    seal.children.forEach((m,i)=>{m.material.opacity=Math.max(0,1-age/.64)*.88;m.rotation.z=reduced?0:age*(i?-1.4:.9);});
   }

   if(s.resource==='FORCE')g.scale.setScalar(.75+Math.min(1,age*3)*.5);
   if(s.resource==='WATER'&&!reduced)g.rotateZ(age*11);
   if(s.resource==='HEAT'&&!reduced){
    if(inkFire)g.rotateZ(age*7);
    else g.children.forEach((m,i)=>{m.rotation.z=field.time*(i%2?4:-3);m.position.y=Math.sin(field.time*18+i)*.08;});
   }
  }
  for(const e of field.impacts){
   active.add(e);
   if(e.origin){
    const g=get(e,()=>{
     const weave=pressureWeave(e,motionReduced());
     if(inkFire){
      const seal=geometricSeal(e.resource||'FORCE',spellColors[e.resource]||spellColors.FORCE);
      seal.position.set(-.42,1.48,.62);weave.group.add(seal);
      weave.group.userData.animate=f=>{weave.update(f);seal.scale.setScalar(.4+f*1.4);seal.children.forEach((m,i)=>{m.material.opacity=(1-f)*.8;m.rotation.z=motionReduced()?0:f*(i?-2:1.2);});};
     }else weave.group.userData.animate=weave.update;
     return weave.group;
    });
    g.userData.animate(T.MathUtils.clamp((field.time-e.start)/(e.until-e.start),0,1));
    continue;
   }
   const contact=get(e,()=>{
    burst(e,e.resource,field.time,.56,Math.max(1.65,(e.radius||0)*1.3));
    const contact=new T.Group();
    const particles=impactVisual(e);
    const ink=impactBrush(spellColors[e.resource]||white,e.brushScale||1);
    const splash=contactSplash(e);
    contact.add(particles,ink.group,splash.group);contact.userData.ink=ink;contact.userData.splash=splash;
    return contact;
   }),span=(e.until-(e.start??e.until-.35)),f=T.MathUtils.clamp(1-(e.until-field.time)/span,0,1),r=e.radius||1;
   const g=contact.children[0];contact.userData.ink.update(f);contact.userData.splash.update(f,reduced);
   contact.position.set(e.x,Math.max(.08,e.y||0),e.z);contact.rotation.y=Math.atan2(e.dx||0,e.dz??1);
   if(e.resource==='FORCE'){g.children.forEach((m,i)=>{m.scale.setScalar(Math.max(.01,(f*1.8-i*.18))*r);m.material.opacity=(1-f)*(.8-i*.15);});}
   else if(e.resource==='WATER')g.children.forEach((m,i)=>{
    if(i===0)m.scale.setScalar(.2+f*r*1.3);
    else{const a=i*2.399;m.position.set(Math.sin(a)*f*r,Math.max(.03,Math.sin(f*Math.PI)*(1+i%3*.15)),Math.cos(a)*f*r);}
    m.material.opacity=1-f;
   });
   else if(e.resource==='VAPOUR'||e.resource==='STEAM')g.children.forEach((m,i)=>{const a=i*2.4;m.scale.setScalar(.1+f*.58);m.position.set(Math.sin(a)*f*r,.1+f*(.5+i*.17),Math.cos(a)*f*r);m.material.opacity=(1-f)*.27;});
   else if(Object.hasOwn(mineralSpells,e.resource))g.children.forEach((m,i)=>{
    const a=i*2.4;m.position.set(Math.sin(a)*f*r,Math.sin(f*Math.PI)*(.24+i*.07),Math.cos(a)*f*r);m.material.opacity=1-f;
   });
   else if(e.resource==='HEAT')g.children.forEach((m,i)=>{const a=i*2.4;m.scale.setScalar((.15+Math.sin(f*Math.PI)*.6)*r*(i===0?.6:.32));m.position.set(Math.sin(a)*f*r*.7,.5+f*(i%3)*.6,Math.cos(a)*f*r*.7);m.material.opacity=(1-f)*.85;});
   else{g.scale.setScalar(.5+f*1.7);g.children.forEach(m=>m.material.opacity=1-f);}
  }
  for(const e of field.effects){
   const o=field.objects[e.id];if(!o)continue;active.add(e);
   if(e.op==='RING'){
    const g=get(e,()=>{const visual=fireRing(e);visual.userData.castScene=currentScene;return visual;});
    const ringScene=e.bound?currentScene:g.userData.castScene;
    if(g.parent!==ringScene)ringScene.add(g);
    g.position.set(e.x,e.y||0,e.z);g.userData.animate(field.time,reduced);
    continue;
   }
   const g=get(e,()=>{
    const g=new T.Group();
    if(e.op==='EMIT'){
     const scale=Math.min(3,Math.sqrt(e.strength/80));
     const globe=e.radius ? .05*e.radius : .13*scale;
     mesh(g,sphere,0xffdf94,[globe,globe,globe],[0,1,0],.8);
     const light=new T.PointLight(0xffdba0,7*scale,e.radius||8*scale);
     light.position.y=1;g.add(light);
     burst(o,'EMIT',field.time,.55,e.radius||1.5*scale);
    }else if(e.op==='MOVE'||e.op==='HOLD'){
     groundRing(g,0xc4edd7,.65,.6);
     burst(o,'FORCE',field.time,.48);
    }else if(e.op==='TRANSFER')groundRing(g,spellColors[e.resource]||white,.65,.6);
    return g;
   });
   g.position.set(o.x,o.y||0,o.z);if(e.into){const b=field.objects[e.into],f=(field.time-e.start)/(e.end-e.start);g.position.lerp(new T.Vector3(b.x,b.y||0,b.z),f);g.position.y+=Math.sin(f*Math.PI);}
  }
  let waveIndex=0;
  for(const pulse of pulses){
   drawPulse(pulse,field,active);
   if(!pulses.has(pulse)||pulse.y>.7)continue;
   const age=(field.time-pulse.start)/pulse.duration;
   const crest=pulse.radius*(.13+.82*(1-(1-age)**1.45));
   groundWaves[waveIndex++%groundWaves.length].set(pulse.x,pulse.z,crest,1-age);
  }
  for(let i=waveIndex;i<groundWaves.length;i++)groundWaves[i].w=0;
  for(const [key,g] of entries)if(!active.has(key)){
   const {trail,head}=g.userData;
   if(trail&&trail.update(null,field.time,reduced)){head.visible=false;continue;}
   if(key.op==='RING'&&!reduced&&field.time<key.end){
    g.userData.releasedAt??=field.time;
    const remaining=1-(field.time-g.userData.releasedAt)/.24;
    if(remaining>0){g.userData.animate(g.userData.releasedAt,false,remaining);continue;}
   }
   g.removeFromParent();release(g);entries.delete(key);
  }
 }
 return {burst,dodgeStreak,groundWaves,guideWard,update,dispose(){scene.remove(guide,streak);release(guide);release(streak);for(const g of entries.values()){g.removeFromParent();release(g);}entries.clear();pulses.clear();}};
}
