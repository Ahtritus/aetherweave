import { clothBreeze } from './stillwater-plants.mjs';
import * as T from '../node_modules/three/build/three.module.js';
import { walkingInput } from './camera.mjs';
import { createFollowCamera } from './road-camera.mjs';
import { createCharacterRig } from './character-rig.mjs';
import { createSpellEffects, waterCurrent } from './effects.mjs';
import { compileLive } from './live-magic.mjs';
import { createInkWorld, inkCharacter } from './manga-world.mjs';
import { glyphImage } from './glyphs.mjs';
import { frameDetail, frameReadings } from './presentation.mjs';

const get = id => document.getElementById(id);
const message = get('message');
const weaveTime = .34;

function weaveSeal(essence) {
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=256;
 const pen=canvas.getContext('2d');
 pen.translate(128,128);
 pen.strokeStyle='#fff';
 pen.lineWidth=2;
 pen.shadowColor='#fff';
 pen.shadowBlur=6;
 for(const radius of [61,92,108]){
  pen.beginPath();
  pen.arc(0,0,radius,0,Math.PI*2);
  pen.stroke();
 }
 const ids=[essence,'draev','tov'];
 for(let i=0;i<15;i++){
  const a=i/15*Math.PI*2;
  pen.save();
  pen.rotate(a);
  pen.translate(-8,-100);
  pen.scale(.68,.68);
  const drawing=glyphImage(ids[i%ids.length]).firstElementChild.getAttribute('d');
  pen.stroke(new Path2D(drawing));
  pen.restore();
 }
 return new T.CanvasTexture(canvas);
}

function actorShadow() {
 const pen=document.createElement('canvas').getContext('2d');
 pen.canvas.width=pen.canvas.height=128;
 const gradient=pen.createRadialGradient(64,64,5,64,64,62);
 gradient.addColorStop(0,'rgba(8,8,8,.78)');
 gradient.addColorStop(.54,'rgba(20,20,20,.43)');
 gradient.addColorStop(1,'rgba(40,40,40,0)');
 pen.fillStyle=gradient;
 pen.fillRect(0,0,128,128);
 return new T.Mesh(new T.PlaneGeometry(.94,1.58),new T.MeshBasicMaterial({
  map:new T.CanvasTexture(pen.canvas),transparent:true,depthWrite:false
 }));
}

function start() {
 const renderer = new T.WebGLRenderer({ antialias: true });
 renderer.shadowMap.enabled = true;
 renderer.shadowMap.type = T.PCFShadowMap;
 renderer.toneMapping = T.NoToneMapping;
 renderer.toneMappingExposure = 1.31;
 get('view').append(renderer.domElement);
 const canvas = renderer.domElement;
 canvas.tabIndex = 0;
 canvas.setAttribute('aria-label', 'Stillwater clearing');
 const scene = new T.Scene(), world = createInkWorld(scene);
 world.bakeReflection(renderer);
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const follow = createFollowCamera(world.obstacles,{ initialHeading: Math.PI+.14, aimed: true, boomDistance: 3.85, boomPitch: .19 });

 const avatar = new T.Group();
 avatar.position.set(.35,0,5.1);
 scene.add(avatar);
 const rig = createCharacterRig(avatar,{color:0xa9a9a9,skin:0xe8e8e8,hair:0x242424,mantle:true,portrait:true});
 inkCharacter(avatar);
 const keeper = new T.Group();
 keeper.position.set(2.55,0,2.1);
 scene.add(keeper);
 const keeperRig = createCharacterRig(keeper,{ color:0x757575,skin:0xdfdfdf,staff:true,height:1.03,portrait:true });
 inkCharacter(keeper);
 scene.updateMatrixWorld(true);
 for(const actor of [avatar,keeper]){
  // The sun shadow map is static. Animated figures add a small ground contact wash.
  actor.traverse(part=>{if(part.isMesh)part.castShadow=false;});
  const shadow=actorShadow();
  shadow.rotation.set(-Math.PI/2,0,.61);
  shadow.position.set(.10,.079,-.12);
  actor.add(shadow);
 }

 const field = Field.create();
 const self = field.objects.self;
 self.movable = false;
 field.objects = { self };
 field.shotBlocked = (x,z) => world.obstacles.some(({min,max})=>x>=min.x&&x<=max.x&&z>=min.z&&z<=max.z);
 const expressions = [...document.querySelectorAll('[data-spell]')];
 const castNodes = expressions.map(button=>compileLive(button.querySelector('small').textContent,field.objects).body[0]);
 const effects = createSpellEffects(scene,{inkFire:true,motionReduced:()=>reduced.matches});
 const light = new T.PointLight(0xff510d,0,4,2);
 scene.add(light);
 const formation = new T.Mesh(new T.IcosahedronGeometry(.20,1),new T.MeshBasicMaterial({ color:0xff9c4d }));
 formation.visible = false;
 const gatheringWater=waterCurrent();gatheringWater.visible=false;
 scene.add(formation,gatheringWater);
 const seals={HEAT:weaveSeal('vael'),WATER:weaveSeal('nyr')};
 const seal = new T.Mesh(new T.PlaneGeometry(1.55,1.55),new T.MeshBasicMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false
 }));
 seal.visible=false;
 scene.add(seal);
 const fireTint = new T.Color(0xff580d), waterTint = new T.Color(0x178fff), white = new T.Color(0xffffff);
 const ray = new T.Raycaster(), ground = new T.Plane(new T.Vector3(0,1,0),0);
 const target = new T.Vector3(), origin = new T.Vector3(), direction = new T.Vector3();
 const pressed = new Set(), touchKeys = new Set();
 const movementKeys = ['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
 const dialogue = get('dialogue'), talk = get('talk'), close = get('close');
 const latent=get('latent');
 const resolution=get('resolution'), rates=get('frame-rate'), display=get('display');
 const vegetation=get('vegetation');
 const detail=frameDetail(), readings=frameReadings();
 let lastReport=0;
 world.setLatent(false);
 latent.addEventListener('click',()=>{
  const active=latent.getAttribute('aria-pressed')!=='true';
  world.setLatent(active);
  latent.setAttribute('aria-pressed',String(active));
  latent.textContent=active?'Hide latent Aether':'Show latent Aether';
  canvas.focus({preventScroll:true});
 });
 let spell = 0, pending, lastCast=-2, touchLook, messageUntil=0;

 function fit() {
  const { clientWidth: width, clientHeight: height } = get('view');
  const ratio=resolution.value==='auto'
   ? Math.min(window.devicePixelRatio,2560/width,1440/height)*detail.detail
   : Math.min(Number(resolution.value)/height,renderer.capabilities.maxTextureSize/Math.max(width,height));
  renderer.setDrawingBufferSize(width,height,ratio);
  follow.resize(width,height);
  readings.reset();
  lastReport=performance.now();
  const bounds=renderer.domElement;
  rates.value=`${bounds.width} × ${bounds.height} · measuring`;
 }
 addEventListener('resize',fit);
 resolution.addEventListener('change',fit);
 display.addEventListener('toggle',()=>{
  readings.reset();
  lastReport=performance.now();
 });
 fit();

 function ready(index) {
  spell = index;
  expressions.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===spell)));
 }
 expressions.forEach((button,i)=>button.addEventListener('click',()=>{
  ready(i);
  canvas.focus({preventScroll:true});
 }));
 function nearKeeper() { return avatar.position.distanceToSquared(keeper.position)<2.5**2; }
 function captureLook(){
  message.hidden=true;
  canvas.focus({preventScroll:true});
  try{canvas.requestPointerLock?.()?.catch(()=>{message.textContent='Click the scene to start mouse look.';message.hidden=false;});}
  catch{message.textContent='Click the scene to start mouse look.';message.hidden=false;}
 }
 function releaseLook(){if(document.pointerLockElement===canvas)document.exitPointerLock();}
 function converse() {
  if(!nearKeeper()||!dialogue.hidden)return;
  releaseLook();pressed.clear();
  touchKeys.clear();
  talk.hidden = true;
  dialogue.hidden = false;
  close.focus();
 }
 function dismiss(){
  dialogue.hidden = true;
  captureLook();
 }
 talk.addEventListener('click',converse);
 close.addEventListener('click',dismiss);

 function prepare() {
  if(!dialogue.hidden||pending||field.time-lastCast<.24)return;
  pending={node:castNodes[spell],start:field.time};
  seal.material.map=seals[pending.node.resource];
  seal.material.needsUpdate=true;
 }
 function aimFromHand() {
  ray.setFromCamera({x:0,y:0},follow.camera);
  if(!ray.ray.intersectPlane(ground,target)||target.distanceToSquared(avatar.position)>30**2)ray.ray.at(18,target);
  rig.castingHand(origin);
  direction.subVectors(target,origin).normalize();
  origin.addScaledVector(direction,.13);
 }
 function release(node) {
  aimFromHand();
  // Reserve replenishes on each cast in this art study.
  self.props.AETHER=50;
  Field.cast(field,node,{ dx:direction.x,dy:direction.y,dz:direction.z });
  const shot = field.shots.at(-1);
  shot.x=origin.x;shot.y=origin.y;shot.z=origin.z;
  lastCast = field.time;
 }
 function castError(error) {
  message.textContent=error.message;
  message.hidden=false;
  messageUntil=field.time+3;
 }
 get('cast').addEventListener('click',prepare);
 canvas.addEventListener('contextmenu',event=>event.preventDefault());
 canvas.addEventListener('pointerdown',event=>{
  if(event.pointerType!=='touch')return;
  touchLook=event.pointerId;canvas.setPointerCapture(touchLook);
 });
 canvas.addEventListener('pointermove',event=>{
  if(event.pointerType==='touch'&&event.pointerId===touchLook)follow.orbit(event.movementX,event.movementY);
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,event=>{
  if(touchLook===event.pointerId)touchLook=undefined;
 });
 document.addEventListener('pointermove',event=>{
  if(document.pointerLockElement!==canvas||!dialogue.hidden)return;
  follow.orbit(event.movementX,event.movementY);
 });
 document.addEventListener('pointerlockchange',()=>{
  if(document.pointerLockElement!==canvas)pressed.clear();
 });
 canvas.addEventListener('click',event=>{
  if(event.pointerType==='touch')return;
  if(document.pointerLockElement!==canvas){captureLook();return;}
  prepare();
 });
 addEventListener('keydown',event=>{
  if(!dialogue.hidden){
   if(event.code==='Escape')dismiss();
   return;
  }
  if(event.code==='Escape'){releaseLook();pressed.clear();return;}
  if(event.target instanceof HTMLSelectElement||event.ctrlKey||event.altKey||event.metaKey)return;
  if(event.code==='ShiftLeft'||event.code==='ShiftRight'||movementKeys.includes(event.code)||['KeyQ','KeyE'].includes(event.code)){
   event.preventDefault();
   pressed.add(event.code);
   if(document.pointerLockElement!==canvas&&event.isTrusted)captureLook();
   return;
  }
  if(event.repeat)return;
  if(event.code==='Home'){event.preventDefault();follow.recenter();}
  if(event.code==='Digit1')ready(0);
  if(event.code==='Digit2')ready(1);
  if(event.code==='KeyF')converse();
  if(event.code==='Enter'&&!(event.target instanceof HTMLElement&&event.target.closest('button,a,summary,select'))){
   event.preventDefault();
   if(document.pointerLockElement===canvas)prepare();else captureLook();
  }
 });
 addEventListener('keyup',event=>pressed.delete(event.code));
 addEventListener('blur',()=>{
  pressed.clear();
  touchKeys.clear();
  touchLook=undefined;releaseLook();
 });
 for(const button of document.querySelectorAll('[data-move]')){
  button.addEventListener('pointerdown',event=>{
   button.setPointerCapture(event.pointerId);
   touchKeys.add(button.dataset.move);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,()=>touchKeys.delete(button.dataset.move));
 }
 const held = (key,arrow) => +(pressed.has(key)||touchKeys.has(key)||pressed.has(arrow));

 let keeperTime=0;
 let last = performance.now();
 renderer.setAnimationLoop(now=>{
  const elapsed = Math.min(.085,(now-last)/1000);
  last=now;
  if(resolution.value==='auto'&&detail.sample(now))fit();
  if(display.open){
   readings.sample(now,resolution.value);
   if(now-lastReport>=1400){
    const result=readings.read();
    if(result)rates.value=`${canvas.width} × ${canvas.height} · ${Math.round(result.fps)} FPS · ${Math.round(result.p95)} ms p95`;
    readings.reset();
    lastReport=now;
   }
  }
  if(dialogue.hidden){
   const turn = Number(pressed.has('KeyE')) - Number(pressed.has('KeyQ'));
   if(turn)follow.orbit(turn*elapsed*1040,0);
   const step = walkingInput(follow.heading,{
    forward: held('KeyW','ArrowUp')-held('KeyS','ArrowDown'),
    strafe: held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')
   });
   const speed=pressed.has('ShiftLeft')||pressed.has('ShiftRight')?5.65:3.75;
   const {x,z}=avatar.position, nx=x+step.x*speed*elapsed,nz=z+step.z*speed*elapsed;
   if(!world.blocked(nx,z)&&Math.hypot(nx-keeper.position.x,z-keeper.position.z)>.57)avatar.position.x=nx;
   if(!world.blocked(avatar.position.x,nz)&&Math.hypot(avatar.position.x-keeper.position.x,nz-keeper.position.z)>.57)avatar.position.z=nz;
   self.x=avatar.position.x;self.y=avatar.position.y;self.z=avatar.position.z;
   const releasePose=Math.max(0,1-(field.time-lastCast)*4.2);
   const reach=pending ? T.MathUtils.smoothstep((field.time-pending.start)/weaveTime,0,.78) : releasePose;
   rig.pose(releasePose,1);
   rig.update(follow.heading,step.moving,field.time,reach,clothBreeze(reduced.matches?0:field.time,self.x,self.z));
   // The keeper tends a short stretch of verge and stops to greet the traveller.
   const tending=!nearKeeper()&&!reduced.matches;
   const previousZ=keeper.position.z;
   if(tending){
    keeperTime+=elapsed;
    keeper.position.z=2.1-.90*(1-Math.cos(keeperTime*.32));
   }
   const walking=Math.abs(keeper.position.z-previousZ)>.0002;
   const facing=walking?(keeper.position.z<previousZ?Math.PI:0):Math.atan2(self.x-keeper.position.x,self.z-keeper.position.z);
   keeperRig.update(facing,walking,field.time);
   talk.hidden=!nearKeeper();
  }
  follow.update(avatar.position,elapsed,reduced.matches);
  Field.tick(field,elapsed);
  if(pending&&field.time-pending.start>=weaveTime){
   try{ release(pending.node); }catch(error){ castError(error); }
   pending=undefined;
  }
  if(messageUntil&&field.time>messageUntil){message.hidden=true;messageUntil=0;}

  seal.visible=Boolean(pending);
  gatheringWater.visible=pending?.node.resource==='WATER';
  formation.visible=pending?.node.resource==='HEAT';
  if(pending){
   const f=(field.time-pending.start)/weaveTime;
   aimFromHand();
   formation.position.copy(origin);
   formation.scale.setScalar(.2+f*1.35);
   formation.rotation.y=reduced.matches?0:field.time*8;
   const tint=pending.node.resource==='HEAT'?fireTint:waterTint;
   formation.material.color.copy(tint);
   if(gatheringWater.visible){
    gatheringWater.position.copy(origin);gatheringWater.lookAt(target);
    gatheringWater.rotateZ(reduced.matches?0:field.time*9);
    gatheringWater.scale.setScalar(.20+f*.58);
   }
   seal.position.copy(origin).addScaledVector(direction,.10);
   seal.lookAt(target);
   if(!reduced.matches)seal.rotateZ(f*.72);
   seal.scale.setScalar(.4+f*.82);
   seal.material.color.copy(tint).lerp(white,.46);
   seal.material.opacity=Math.min(1,f*4);
  }
  const shot = field.shots.at(-1), impact = field.impacts.at(-1);
  const source = pending ? formation.position : shot || impact;
  if(source){
   light.position.set(source.x,Math.max(.28,source.y)+.17,source.z);
   light.color.copy((pending?.node.resource??shot?.resource??impact?.resource)==='HEAT'?fireTint:waterTint);
   light.intensity=pending?10:shot?19:23*Math.max(0,(impact.until-field.time)/(impact.until-impact.start))**2;
  }else light.intensity=0;
  world.update(reduced.matches?0:field.time,follow.camera.position,Number(vegetation.value));
  effects.update(field);
  renderer.render(scene,follow.camera);
 });
}

try {
 start();
} catch(error) {
 console.error(error);
 message.textContent='Stillwater could not start. Check that WebGL 2 is enabled and reload.';
 message.hidden=false;
}
