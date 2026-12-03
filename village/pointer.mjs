import {isWalkKey} from './walking.mjs';

export function tabThroughPause(event,resume){
 if(event.key!=='Tab'||resume.hidden)return false;
 const controls=[...document.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),summary')]
  .filter(element=>element.tabIndex>=0&&element.getClientRects().length>0);
 if(!controls.length)return false;
 const focused=controls.indexOf(document.activeElement);
 const step=event.shiftKey?-1:1;
 const next=focused<0?(event.shiftKey?controls.length-1:0):(focused+step+controls.length)%controls.length;
 event.preventDefault();
 controls[next].focus({preventScroll:true});
 return true;
}

export const pointerModes=['select','cast','explore'];
const dragThreshold=5;
export function pointerAction(mode,button,travel){
 if(button!==0||travel>dragThreshold)return null;
 return mode==='select'?'select':mode==='cast'?'cast':null;
}

export function setupPointer({canvas,enabled,point,pick,cast,pan,recenter,redraw,focus,look,readCamera,followView=false,
 onUnlock=()=>{},wheelMove=()=>{},signal}){
 const controls=document.getElementById('pointerModes'),toggle=document.getElementById('pointerModeToggle'),hover=document.getElementById('pointerReading'),target=document.getElementById('selectedReading');
 const buttons=[...controls.querySelectorAll('button')];
 const captureHint=document.getElementById('mouseCaptureHint');
 let mode='select',selected=null,gesture=null,location=null;
 let retainingLock=false,hadLock=false,hasCaptured=false,restoreAfterRelease=false,requesting=null;
 const nextMode=()=>mode==='cast'?'select':'cast';
 const locked=()=>document.pointerLockElement===canvas;
 const captureError=document.getElementById('captureError');
 function syncCapture(){
  document.body.dataset.look=followView&&locked()?'locked':'idle';
  if(captureHint)captureHint.hidden=!followView||locked();
 }
 function aim(x,y){point({clientX:x,clientY:y});redraw();}
 function center(){location=null;aim(innerWidth/2,innerHeight/2);}
 function releasePointer(){
  retainingLock=false;hadLock=false;
  if(locked())document.exitPointerLock();
 }
 function failedLock(){
  if(!requesting)return;
  const {quiet}=requesting;
  requesting=null;
  if(quiet)return;
  onUnlock();
  if(captureError)captureError.hidden=false;
  syncCapture();redraw();
 }
 function capture(quiet=false){
  if(!followView||!enabled()||locked()||requesting)return;
  if(captureError)captureError.hidden=true;
  const attempt={quiet};
  requesting=attempt;
  try{
   if(canvas.requestPointerLock)canvas.requestPointerLock()?.catch(()=>{if(requesting===attempt)failedLock();});
   else failedLock();
  }catch{failedLock();}
 }
 function restore(){
  if(!hasCaptured||document.hidden||!document.hasFocus?.())return;
  // Browser unlock is asynchronous. A quick return can arrive before it completes.
  if(locked()&&!hadLock)restoreAfterRelease=true;
  else capture(true);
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
  cancel();requesting=null;restoreAfterRelease=false;retainingLock=keepLook&&locked();
  if(!retainingLock)releasePointer();
  location=null;hover.hidden=true;syncCapture();
 }
 canvas.addEventListener('pointerdown',event=>{
  if(!enabled()||event.button!==0||event.ctrlKey||gesture)return;
  focus();
  if(followView){if(locked())cast();else capture();return;}
  track(event);
  gesture={id:event.pointerId,button:event.button,mode,x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY,travel:0,dragging:false};
  canvas.setPointerCapture(event.pointerId);
 });
 canvas.addEventListener('pointermove',event=>{
  if(!enabled())return;
  if(followView)return;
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
  if(followView)return;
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
  location=null;
  hover.hidden=true;redraw();
 });
 let rawSinceMove=false;
 const lookEvent=typeof PointerEvent==='function'?'pointermove':'mousemove';
 let applied=0;
 if(new URLSearchParams(globalThis.location?.search).get('input')==='1'){
  const panel=document.createElement('output');
  panel.id='cameraInputReadout';document.body.append(panel);
  const counts={pointermove:0,mousemove:0,pointerrawupdate:0};
  for(const type of Object.keys(counts))document.addEventListener(type,event=>{
   if(event.movementX||event.movementY)counts[type]++;
  },{capture:true,signal});
  const keys=new Set();
  for(const type of ['keydown','keyup'])document.addEventListener(type,event=>{
   const key=event.key.toLowerCase();
   if(isWalkKey(key))type==='keydown'?keys.add(key):keys.delete(key);
  },{capture:true,signal});
  window.addEventListener('blur',()=>keys.clear(),{signal});
  const timer=setInterval(()=>{
   panel.textContent=[
    'Camera input · '+(locked()?'locked':'unlocked')+' · '+(retainingLock?'wheel':enabled()?'playing':'paused')+' · '+([...keys].join('+')||'idle'),
    'Pointer '+counts.pointermove+' · Mouse '+counts.mousemove+' · Raw '+counts.pointerrawupdate,
    'Turns '+applied+' · View '+readCamera()
   ].join('\n');
  },200);
  signal?.addEventListener('abort',()=>{clearInterval(timer);panel.remove();},{once:true});
 }
 function applyMovement(event){
  if(!followView||!locked()||event.pointerType&&event.pointerType!=='mouse')return false;
  let dx=event.movementX,dy=event.movementY;
  if(!dx&&!dy){
   dx=dy=0;
   for(const sample of event.getCoalescedEvents?.()??[]){
    dx+=sample.movementX;dy+=sample.movementY;
   }
  }
  if(!dx&&!dy)return false;
  if(retainingLock)wheelMove(dx,dy);
  else if(enabled()){applied++;look(dx,dy);}
  return true;
 }
 if(lookEvent==='pointermove')document.addEventListener('pointerrawupdate',event=>{
  if(applyMovement(event))rawSinceMove=true;
 },{capture:true,signal});
 document.addEventListener?.(lookEvent,event=>{
  if(event.pointerType&&event.pointerType!=='mouse')return;
  // The next pointermove groups the raw updates already delivered for this mouse.
  if(!rawSinceMove)applyMovement(event);
  rawSinceMove=false;
 },{capture:true,signal});
 document.addEventListener?.('pointerlockchange',()=>{
  rawSinceMove=false;
  if(locked()){
   const expected=requesting||hadLock;
   requesting=null;
   if(!expected||!followView||!enabled()&&!retainingLock)releasePointer();
   else hasCaptured=hadLock=true;
  }else if(hadLock){
   hadLock=false;retainingLock=false;onUnlock();
  }else if(restoreAfterRelease){
   restoreAfterRelease=false;restore();
  }
  syncCapture();redraw();
 },{signal});
 document.addEventListener?.('pointerlockerror',failedLock,{signal});
 syncMode();
 if(followView)point({clientX:innerWidth/2,clientY:innerHeight/2});
 return {
  get mode(){return followView?'cast':mode;},get selected(){return selected;},get over(){return followView?locked():!!location;},
  get locked(){return locked();},
  capture,restore,
  setFollowView(active){
   if(followView===active)return;
   suspend();if(captureError)captureError.hidden=true;followView=active;syncMode();
   if(active)center();
  },
  setCastMode(){if(!followView)change('cast');},
  leaveExplore(){if(!followView&&mode==='explore')change('select');},
  clearTarget(){selected=null;updateReading(target,null);},
  key(event){
   if(event.repeat||!enabled())return false;
   if(followView){
    if(locked()||event.target!==canvas.parentElement||event.altKey||event.ctrlKey||event.metaKey)return false;
    if(event.key==='Enter'){
     event.preventDefault();capture();return true;
    }
    if(isWalkKey(event.key.toLowerCase()))capture(true);
    return false;
   }
   if(!event.shiftKey&&!event.altKey&&event.key?.toLowerCase()==='q'){event.preventDefault();switchClick();return true;}
   if(event.code!=='Backquote')return false;
   event.preventDefault();
   change(pointerModes[(pointerModes.indexOf(mode)+1)%pointerModes.length]);
   return true;
  },
  resize(){if(followView){center();}},
  resume(){retainingLock=false;},
  suspend,
  update(valid){
   if(selected&&!valid(selected))selected=null;
   updateReading(target,enabled()&&!followView?selected:null);
   const subject=enabled()&&(followView?locked():location&&mode!=='explore')&&!gesture?pick()?.entity:null;
   updateReading(hover,subject===selected?null:subject);
   if(!hover.hidden&&!followView){
    const x=location?.x??innerWidth/2,y=location?.y??innerHeight/2;
    hover.style.left=Math.max(4,Math.min(x+16,innerWidth-hover.offsetWidth-8))+'px';
    hover.style.top=Math.max(4,Math.min(y+19,innerHeight-hover.offsetHeight-8))+'px';
   }
  }
 };
}
