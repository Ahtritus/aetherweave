const aether=value=>String(Number(value.toFixed(2)));

export function castNotice(error,recovery){
 if(error.code==='insufficient-aether')return {
  title:'Not enough aether',
  detail:`${aether(error.required)} ae needed · ${aether(error.available)} ae available. ${recovery}`,
  low:true
 };
 return {title:'Cast failed',detail:error.message,low:false};
}

export function setupFieldHud({focus,recovery,signal}){
 const $=id=>document.getElementById(id),dock=$('storyDock'),tools=$('fieldTools'),scenery=$('sceneryView');
 const toast=$('fieldNotice'),title=$('noticeTitle'),message=$('feedback'),live=$('fieldAnnounce');
 let titleUntil=0,timeout;
 function setTools(expanded){
  document.body.classList.toggle('field-tools-open',expanded);
  tools.setAttribute('aria-expanded',String(expanded));
  tools.textContent=expanded?'Close controls':'Field controls';
 }
 function clear(){
  clearTimeout(timeout);toast.hidden=true;live.textContent='';titleUntil=0;document.body.classList.remove('aether-rejected');
 }
 function show(text,heading='',low=false){
  if(!heading&&performance.now()<titleUntil)return;
  clear();title.textContent=heading;title.hidden=!heading;message.textContent=text;
  live.textContent=heading?heading+'. '+text:text;
  toast.classList.toggle('failure',!!heading);toast.hidden=false;
  document.body.classList.toggle('aether-rejected',low);
  const duration=heading?4100:2600;
  if(heading)titleUntil=performance.now()+duration;
  timeout=setTimeout(clear,duration);
 }
 function toggleScenery(){
  const clean=document.body.classList.toggle('scenery-view');
  if(clean){setTools(false);$('objectiveDetails').open=false;}
  scenery.setAttribute('aria-pressed',String(clean));scenery.title=clean?'Show HUD (F2)':'Hide HUD (F2)';
  scenery.setAttribute('aria-label',scenery.title);focus();
 }
 tools.onclick=()=>setTools(tools.getAttribute('aria-expanded')!=='true');
 scenery.onclick=toggleScenery;
 document.addEventListener('keydown',event=>{
  if(event.key!=='F2'||event.repeat||document.querySelector('dialog[open]')||dock.classList.contains('conversation'))return;
  event.preventDefault();toggleScenery();
 },{signal});
 return {show,clear,failed(error){const result=castNotice(error,recovery);show(result.detail,result.title,result.low);}};
}
