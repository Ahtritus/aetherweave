const melody=[0,7,10,7,5,2,0,null,3,7,12,10,7,3,2,null];
export function soundscape(button){
 let ctx,bus,next=0,beat=0,enabled=true,lastPaused=false;
 try{enabled=localStorage.getItem('alderwick.sound')!=='off';}catch{}
 function label(){button.textContent=enabled?'Sound on':'Sound off';button.setAttribute('aria-pressed',String(enabled));}
 function unlock(){
  if(!enabled)return;
  const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
  if(!ctx){ctx=new Context();bus=ctx.createGain();bus.gain.value=.22;bus.connect(ctx.destination);}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }
 function tone(hz,at,length,type,volume,end=hz){
  const osc=ctx.createOscillator(),env=ctx.createGain();osc.type=type;osc.frequency.setValueAtTime(hz,at);osc.frequency.exponentialRampToValueAtTime(end,at+length);
  env.gain.setValueAtTime(.0001,at);env.gain.exponentialRampToValueAtTime(volume,at+.016);env.gain.exponentialRampToValueAtTime(.0001,at+length);
  osc.connect(env);env.connect(bus);osc.start(at);osc.stop(at+length+.02);osc.onended=()=>{osc.disconnect();env.disconnect();};
 }
 document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock);
 button.onclick=()=>{enabled=!enabled;try{localStorage.setItem('alderwick.sound',enabled?'on':'off');}catch{}unlock();if(bus)bus.gain.value=enabled?.22:0;label();};label();
 return {update(paused,wild){
  if(!ctx||ctx.state!=='running'||!enabled)return;
  if(paused!==lastPaused){bus.gain.setTargetAtTime(paused?0:.22,ctx.currentTime,.06);lastPaused=paused;}
  if(paused||ctx.currentTime<next)return;
  const root=wild?146.83:196,n=melody[beat%16],now=ctx.currentTime;
  if(n!==null)tone(root*2**(n/12),now,.62,'triangle',.24);
  if(beat%4===0)tone(root*(beat%16<8?.5:.375),now,1.5,'sine',.32);
  beat++;next=now+(wild?.36:.49);
 },cue(kind){
  if(!enabled||!ctx||ctx.state!=='running')return;
  const pitches={cast:[310,870],hit:[160,52],step:[86,49],trade:[660,990],select:[470,630],dodge:[180,70]};
  const [a,b]=pitches[kind];tone(a,ctx.currentTime,kind==='cast'?.32:.13,kind==='hit'?'triangle':'sine',kind==='step'?.12:.48,b);
 }};
}
