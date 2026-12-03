export const pointerModes=['select','cast','explore'];
const dragThreshold=5;

export function pointerAction(mode,button,travel){
 if(button!==0||travel>dragThreshold)return null;
 return mode==='select'?'select':mode==='cast'?'cast':null;
}

export function setupPointer({canvas,enabled,point,pick,cast,pan,recenter,redraw,focus,look,firstPerson=false,
 onUnlock=()=>{},wheelMove=()=>{},signal}){
 const controls=document.getElementById('pointerModes'),toggle=document.getElementById('pointerModeToggle'),hover=document.getElementById('pointerReading'),target=document.getElementById('selectedReading');
 const buttons=[...controls.querySelectorAll('button')];
 const captureHint=document.getElementById('mouseCaptureHint');
 let mode='select',selected=null,gesture=null,location=null;
 let precision=false,retainingLock=false,hadLock=false,lockFailed=false,requesting=false;
 const nextMode=()=>mode==='cast'?'select':'cast';
 const locked=()=>document.pointerLockElement===canvas;
 const dragLook=()=>lockFailed||!canvas.requestPointerLock;
 function syncCapture(){
  if(!captureHint)return;
  captureHint.hidden=!firstPerson||locked();
  captureHint.textContent=dragLook()?'Drag to look · Click to cast':'Click the scene to capture the mouse';
 }
 function aim(x,y){point({clientX:x,clientY:y});redraw();}
 function center(){location=null;aim(innerWidth/2,innerHeight/2);}
 function releasePointer(){
  retainingLock=false;hadLock=false;
  if(locked())document.exitPointerLock();
 }
 function failedLock(){
  if(!requesting)return;
  requesting=false;lockFailed=true;syncCapture();redraw();
 }
 function capture(){
  if(requesting)return;
  requesting=true;
  try{canvas.requestPointerLock()?.catch(failedLock);}catch{failedLock();}
 }
 function syncMode(){
  controls.hidden=toggle.hidden=firstPerson;
  document.body.dataset.view=firstPerson?'first-person':'angled';
  controls.dataset.mode=mode;document.body.dataset.pointerMode=firstPerson?'cast':mode;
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
 const switchClick=()=>{if(enabled()&&!firstPerson)change(nextMode());};
 toggle.onclick=switchClick;
 for(const button of buttons)button.onclick=()=>{if(enabled()&&!firstPerson)change(button.dataset.mode);};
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
 function endPrecision(){
  if(!precision)return;
  precision=false;cancel();center();
 }
 function suspend(keepLock=false){
  cancel();endPrecision();retainingLock=keepLock&&locked();
  if(!retainingLock)releasePointer();
  location=null;hover.hidden=true;
 }
 canvas.addEventListener('pointerdown',event=>{
  if(!enabled()||event.button!==0||event.ctrlKey||gesture)return;
  focus();
  if(firstPerson&&locked()){cast();return;}
  if(!firstPerson||precision)track(event);
  gesture={id:event.pointerId,button:event.button,mode,x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY,travel:0,dragging:false};
  canvas.setPointerCapture(event.pointerId);
 });
 canvas.addEventListener('pointermove',event=>{
  if(!enabled())return;
  if(firstPerson&&locked())return;
  if(!firstPerson||precision)track(event);
  if(gesture?.id!==event.pointerId)return;
  const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
  gesture.travel+=Math.hypot(dx,dy);gesture.x=event.clientX;gesture.y=event.clientY;
  if(firstPerson&&precision)return;
  const move=firstPerson?look:pan;
  if(gesture.dragging){move(dx,dy);redraw();return;}
  if(gesture.travel>dragThreshold){
   gesture.dragging=true;document.body.classList.add('panning');
   move(event.clientX-gesture.startX,event.clientY-gesture.startY);redraw();
  }
 });
 canvas.addEventListener('pointerup',event=>{
  if(gesture?.id!==event.pointerId)return;
  const action=event.button===gesture.button&&pointerAction(firstPerson?'cast':gesture.mode,gesture.button,gesture.travel+Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y));
  cancel();if(!enabled())return;
  if(firstPerson){
   if(!action)return;
   if(!precision&&!lockFailed&&canvas.requestPointerLock&&event.pointerType!=='touch'){capture();return;}
   if(precision)track(event);
   cast();return;
  }
  track(event);
  if(action==='cast')cast();
  if(action==='select'){selected=pick()?.entity??null;updateReading(target,selected);}
 });
 for(const event of ['pointercancel','lostpointercapture'])canvas.addEventListener(event,cancel);
 canvas.addEventListener('pointerleave',()=>{
  if(locked())return;
  if(firstPerson&&precision)center();else location=null;
  hover.hidden=true;redraw();
 });
 document.addEventListener?.('mousemove',event=>{
  if(!firstPerson||!locked())return;
  const {movementX:dx,movementY:dy}=event;
  if(!dx&&!dy)return;
  if(retainingLock){wheelMove(dx,dy);return;}
  if(!enabled())return;
  if(precision){
   const x=Math.max(8,Math.min(innerWidth-8,(location?.x??innerWidth/2)+dx));
   const y=Math.max(8,Math.min(innerHeight-8,(location?.y??innerHeight/2)+dy));
   track({clientX:x,clientY:y});
  }else{look(dx,dy);redraw();}
 },{signal});
 document.addEventListener?.('pointerlockchange',()=>{
  if(locked()){
   requesting=false;lockFailed=false;
   if(!firstPerson||!enabled()&&!retainingLock)releasePointer();
   else hadLock=true;
  }else if(hadLock){
   hadLock=false;retainingLock=false;endPrecision();onUnlock();
  }
  syncCapture();redraw();
 },{signal});
 document.addEventListener?.('pointerlockerror',failedLock,{signal});
 syncMode();
 if(firstPerson)point({clientX:innerWidth/2,clientY:innerHeight/2});
 return {
  get mode(){return firstPerson?'cast':mode;},get selected(){return selected;},get over(){return firstPerson||!!location;},
  get locked(){return locked();},get dragLook(){return dragLook();},
  setFirstPerson(active){
   if(firstPerson===active)return;
   suspend();firstPerson=active;lockFailed=false;syncMode();
   if(active)center();
  },
  setCastMode(){if(!firstPerson)change('cast');},
  leaveExplore(){if(!firstPerson&&mode==='explore')change('select');},
  clearTarget(){selected=null;updateReading(target,null);},
  key(event){
   if(event.repeat||!enabled())return false;
   if(firstPerson){
    if(event.key!=='Alt')return false;
    event.preventDefault();cancel();center();precision=true;return true;
   }
   if(!event.shiftKey&&!event.altKey&&event.key?.toLowerCase()==='q'){event.preventDefault();switchClick();return true;}
   if(event.code!=='Backquote')return false;
   event.preventDefault();
   change(pointerModes[(pointerModes.indexOf(mode)+1)%pointerModes.length]);
   return true;
  },
  up(event){if(event.key==='Alt')endPrecision();},
  resize(){if(firstPerson){endPrecision();center();}},
  resume(){retainingLock=false;},
  suspend,
  update(valid){
   if(selected&&!valid(selected))selected=null;
   updateReading(target,enabled()&&!firstPerson?selected:null);
   const subject=enabled()&&(firstPerson||location)&&!gesture&&(firstPerson||mode!=='explore')?pick()?.entity:null;
   updateReading(hover,subject===selected?null:subject);
   if(!hover.hidden){
    const x=location?.x??innerWidth/2,y=location?.y??innerHeight/2;
    hover.style.left=Math.max(4,Math.min(x+16,innerWidth-hover.offsetWidth-8))+'px';
    hover.style.top=Math.max(4,Math.min(y+19,innerHeight-hover.offsetHeight-8))+'px';
   }
  }
 };
}
