export const pointerModes=['select','cast','explore'];
const dragThreshold=5;

export function pointerAction(mode,button,travel){
 if(button!==0||travel>dragThreshold)return null;
 return mode==='select'?'select':mode==='cast'?'cast':null;
}

export function setupPointer({canvas,enabled,point,pick,cast,pan,recenter,redraw,focus}){
 const controls=document.getElementById('pointerModes'),toggle=document.getElementById('pointerModeToggle'),hover=document.getElementById('pointerReading'),target=document.getElementById('selectedReading');
 const buttons=[...controls.querySelectorAll('button')];
 let mode='select',selected=null,gesture=null,location=null;
 function syncMode(){
  controls.dataset.mode=mode;document.body.dataset.pointerMode=mode;
  for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
  const name=mode[0].toUpperCase()+mode.slice(1);
  toggle.textContent='Q · '+name;toggle.setAttribute('aria-label',name+' mode. Switch to '+(mode==='cast'?'Select':'Cast')+' (Q)');
 }
 function change(next){
  if(mode===next)return;
  cancel();mode=next;
  if(mode!=='explore')recenter();
  syncMode();
  hover.hidden=true;focus();redraw();
 }
 const switchClick=()=>{if(enabled())change(mode==='cast'?'select':'cast');};
 toggle.onclick=switchClick;
 for(const button of buttons)button.onclick=()=>{if(enabled())change(button.dataset.mode);};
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
 function track(event){location={x:event.clientX,y:event.clientY};point(event);redraw();}
 canvas.addEventListener('pointerdown',event=>{
  if(!enabled()||event.button!==0||event.ctrlKey||gesture)return;
  track(event);focus();
  gesture={id:event.pointerId,button:event.button,mode,x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY,travel:0,dragging:false};
  canvas.setPointerCapture(event.pointerId);
 });
 canvas.addEventListener('pointermove',event=>{
  if(!enabled())return;
  track(event);
  if(gesture?.id!==event.pointerId)return;
  const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
  gesture.travel+=Math.hypot(dx,dy);gesture.x=event.clientX;gesture.y=event.clientY;
  if(gesture.dragging){pan(dx,dy);return;}
  if(gesture.travel>dragThreshold){
   gesture.dragging=true;document.body.classList.add('panning');
   pan(event.clientX-gesture.startX,event.clientY-gesture.startY);
  }
 });
 canvas.addEventListener('pointerup',event=>{
  if(gesture?.id!==event.pointerId)return;
  const action=event.button===gesture.button&&pointerAction(gesture.mode,gesture.button,gesture.travel+Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y));
  cancel();if(!enabled())return;
  track(event);
  if(action==='cast')cast();
  if(action==='select'){selected=pick()?.entity??null;updateReading(target,selected);}
 });
 for(const event of ['pointercancel','lostpointercapture'])canvas.addEventListener(event,cancel);
 canvas.addEventListener('pointerleave',()=>{location=null;hover.hidden=true;redraw();});
 syncMode();
 return {
  get mode(){return mode;},get selected(){return selected;},get over(){return !!location;},
  setCastMode(){change('cast');},
  leaveExplore(){if(mode==='explore')change('select');},
  clearTarget(){selected=null;updateReading(target,null);},
  key(event){
   if(event.repeat||!enabled())return false;
   if(!event.shiftKey&&event.key?.toLowerCase()==='q'){event.preventDefault();switchClick();return true;}
   if(event.code!=='Backquote')return false;
   event.preventDefault();change(pointerModes[(pointerModes.indexOf(mode)+1)%pointerModes.length]);return true;
  },
  suspend(){cancel();location=null;hover.hidden=true;},
  update(valid){
   if(selected&&!valid(selected))selected=null;
   updateReading(target,enabled()?selected:null);
   const subject=enabled()&&location&&!gesture&&mode!=='explore'?pick()?.entity:null;
   updateReading(hover,subject===selected?null:subject);
   if(!hover.hidden){
    hover.style.left=Math.max(4,Math.min(location.x+16,innerWidth-hover.offsetWidth-8))+'px';
    hover.style.top=Math.max(4,Math.min(location.y+19,innerHeight-hover.offsetHeight-8))+'px';
   }
  }
 };
}
