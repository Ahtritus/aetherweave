export const pointerModes=['select','cast','explore'];
const dragThreshold=5;
const steeringDeadZone=.32;

function edgeInput(position,size){
 const offset=position/size*2-1;
 const travel=Math.min(1,Math.max(0,(Math.abs(offset)-steeringDeadZone)/(1-steeringDeadZone)));
 return Math.sign(offset)*travel**2;
}

export function pointerAction(mode,button,travel){
 if(button!==0||travel>dragThreshold)return null;
 return mode==='select'?'select':mode==='cast'?'cast':null;
}

export function setupPointer({canvas,enabled,point,pick,cast,pan,recenter,redraw,focus,look,followView=false,
 onUnlock=()=>{},wheelMove=()=>{},signal}){
 const controls=document.getElementById('pointerModes'),toggle=document.getElementById('pointerModeToggle'),hover=document.getElementById('pointerReading'),target=document.getElementById('selectedReading');
 const buttons=[...controls.querySelectorAll('button')];
 const captureHint=document.getElementById('mouseCaptureHint');
 let mode='select',selected=null,gesture=null,location=null;
 let retainingLock=false,hadLock=false,requesting=false,steering=false,steeringPoint=null,steeringUsed=false;
 const nextMode=()=>mode==='cast'?'select':'cast';
 const locked=()=>document.pointerLockElement===canvas;
 const looking=()=>locked()||steering;
 function syncCapture(){
  document.body.dataset.look=followView?(locked()?'locked':steering?'steering':'idle'):'idle';
  if(!captureHint)return;
  captureHint.hidden=!followView||locked()||steering&&steeringUsed;
  captureHint.textContent=steering?'Move toward a screen edge to turn':'Click the scene to look and aim';
 }
 function aim(x,y){point({clientX:x,clientY:y});redraw();}
 function center(){location=null;aim(innerWidth/2,innerHeight/2);}
 function releasePointer(){
  retainingLock=false;hadLock=false;
  if(locked())document.exitPointerLock();
 }
 function failedLock(){
  if(!requesting)return;
  requesting=false;
  if(followView&&enabled())steering=true;
  syncCapture();redraw();
 }
 function capture(){
  if(requesting)return;
  requesting=true;
  try{
   if(canvas.requestPointerLock)canvas.requestPointerLock()?.catch(failedLock);
   else failedLock();
  }catch{failedLock();}
 }
 function syncMode(){
  controls.hidden=toggle.hidden=followView;
  document.body.dataset.view=followView?'follow':'angled';
  controls.dataset.mode=mode;document.body.dataset.pointerMode=followView?'cast':mode;
  for(const button of buttons){
   const choice=button.dataset.mode;
   button.setAttribute('aria-pressed',String(choice===mode));
  }
  const name=mode[0].toUpperCase()+mode.slice(1);
  const next=nextMode();
  toggle.textContent='Q · '+name;toggle.setAttribute('aria-label',name+' mode. Switch to '+next[0].toUpperCase()+next.slice(1)+' (Q)');
  syncCapture();
 }
 function change(next){
  if(mode===next)return;
  cancel();mode=next;location=null;
  if(mode!=='explore')recenter();
  syncMode();
  hover.hidden=true;focus();redraw();
 }
 const switchClick=()=>{if(enabled()&&!followView)change(nextMode());};
 toggle.onclick=switchClick;
 for(const button of buttons)button.onclick=()=>{if(enabled()&&!followView)change(button.dataset.mode);};
 function cancel(){
  const id=gesture?.id;gesture=null;
  if(id!==undefined&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
  document.body.classList.remove('panning');
 }
 function updateReading(node,subject){
  node.hidden=!subject;
  if(!subject)return;
  const kind=subject.kind||(subject.faction==='hostile'?'Hostile creature':subject.movable?'Movable object':'Object');
  const health=subject.faction==='hostile'&&Number.isFinite(subject.props?.HEALTH)?` · ${Math.ceil(subject.props.HEALTH)} vitality`:'';
  const label=node.querySelector('strong'),details=node.querySelector('small'),text=kind+health;
  if(label.textContent!==subject.name)label.textContent=subject.name;
  if(details.textContent!==text)details.textContent=text;
  const note=node.querySelector('p');
  if(note){const description=subject.description||'';if(note.textContent!==description)note.textContent=description;}
 }
 function track(event){location={x:event.clientX,y:event.clientY};aim(location.x,location.y);}
 function suspend(keepLook=false){
  cancel();requesting=false;steering=keepLook&&steering;steeringPoint=null;retainingLock=keepLook&&locked();
  if(!retainingLock)releasePointer();
  location=null;hover.hidden=true;syncCapture();
 }
 canvas.addEventListener('pointerdown',event=>{
  if(!enabled()||event.button!==0||event.ctrlKey||gesture)return;
  focus();
  if(followView){if(looking())cast();return;}
  track(event);
  gesture={id:event.pointerId,button:event.button,mode,x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY,travel:0,dragging:false};
  canvas.setPointerCapture(event.pointerId);
 });
 canvas.addEventListener('pointermove',event=>{
  if(!enabled())return;
  if(followView){
   if(steering)steeringPoint={x:event.clientX,y:event.clientY,remaining:.14};
   return;
  }
  track(event);
  if(gesture?.id!==event.pointerId)return;
  const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
  gesture.travel+=Math.hypot(dx,dy);gesture.x=event.clientX;gesture.y=event.clientY;
  if(gesture.dragging){pan(dx,dy);redraw();return;}
  if(gesture.travel>dragThreshold){
   gesture.dragging=true;document.body.classList.add('panning');
   pan(event.clientX-gesture.startX,event.clientY-gesture.startY);redraw();
  }
 });
 canvas.addEventListener('pointerup',event=>{
  if(followView){
   if(enabled()&&event.button===0&&!event.ctrlKey&&!looking())capture();
   return;
  }
  if(gesture?.id!==event.pointerId)return;
  const action=event.button===gesture.button&&pointerAction(gesture.mode,gesture.button,gesture.travel+Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y));
  cancel();if(!enabled())return;
  track(event);
  if(action==='cast')cast();
  if(action==='select'){selected=pick()?.entity??null;updateReading(target,selected);}
 });
 for(const event of ['pointercancel','lostpointercapture'])canvas.addEventListener(event,cancel);
 canvas.addEventListener('pointerleave',()=>{
  if(locked())return;
  steeringPoint=null;location=null;
  hover.hidden=true;redraw();
 });
 document.addEventListener?.('mousemove',event=>{
  if(!followView||!locked())return;
  const {movementX:dx,movementY:dy}=event;
  if(!dx&&!dy)return;
  if(retainingLock){wheelMove(dx,dy);return;}
  if(!enabled())return;
  look(dx,dy);redraw();
 },{signal});
 document.addEventListener?.('pointerlockchange',()=>{
  if(locked()){
   requesting=false;steering=false;steeringPoint=null;
   if(!followView||!enabled()&&!retainingLock)releasePointer();
   else hadLock=true;
  }else if(hadLock){
   hadLock=false;retainingLock=false;onUnlock();
  }
  syncCapture();redraw();
 },{signal});
 document.addEventListener?.('pointerlockerror',failedLock,{signal});
 syncMode();
 if(followView)point({clientX:innerWidth/2,clientY:innerHeight/2});
 return {
  get mode(){return followView?'cast':mode;},get selected(){return selected;},get over(){return followView?looking():!!location;},
  get locked(){return locked();},
  stepLook(dt){
   if(!steering||!steeringPoint||!dt||!enabled())return;
   const dx=edgeInput(steeringPoint.x,innerWidth),dy=edgeInput(steeringPoint.y,innerHeight);
   const activeTime=Math.min(dt,steeringPoint.remaining);
   steeringPoint.remaining-=activeTime;
   if(activeTime>0&&(dx||dy)){
    if(!steeringUsed){steeringUsed=true;syncCapture();}
    look(dx*870*activeTime,dy*620*activeTime);redraw();
   }
  },
  setFollowView(active){
   if(followView===active)return;
   suspend();followView=active;syncMode();
   if(active)center();
  },
  setCastMode(){if(!followView)change('cast');},
  leaveExplore(){if(!followView&&mode==='explore')change('select');},
  clearTarget(){selected=null;updateReading(target,null);},
  key(event){
   if(event.repeat||!enabled()||followView)return false;
   if(!event.shiftKey&&!event.altKey&&event.key?.toLowerCase()==='q'){event.preventDefault();switchClick();return true;}
   if(event.code!=='Backquote')return false;
   event.preventDefault();
   change(pointerModes[(pointerModes.indexOf(mode)+1)%pointerModes.length]);
   return true;
  },
  resize(){if(followView){steeringPoint=null;center();}},
  resume(){retainingLock=false;},
  suspend,
  update(valid){
   if(selected&&!valid(selected))selected=null;
   updateReading(target,enabled()&&!followView?selected:null);
   const subject=enabled()&&(followView?looking():location&&mode!=='explore')&&!gesture?pick()?.entity:null;
   updateReading(hover,subject===selected?null:subject);
   if(!hover.hidden&&!followView){
    const x=location?.x??innerWidth/2,y=location?.y??innerHeight/2;
    hover.style.left=Math.max(4,Math.min(x+16,innerWidth-hover.offsetWidth-8))+'px';
    hover.style.top=Math.max(4,Math.min(y+19,innerHeight-hover.offsetHeight-8))+'px';
   }
  }
 };
}
