const melody=[0,7,10,7,5,2,0,null,3,7,12,10,7,3,2,null];
export function soundscape(button){
 let ctx,bus,next=0,beat=0,enabled=true,lastPaused=false,windGain,lastWild=false,nextCall=0;
 try{enabled=localStorage.getItem('alderwick.sound')!=='off';}catch{}
 function label(){button.textContent=enabled?'Sound on':'Sound off';button.setAttribute('aria-pressed',String(enabled));}
 function unlock(){
  if(!enabled)return;
  const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
  if(!ctx){ctx=new Context();bus=ctx.createGain();bus.gain.value=.22;bus.connect(ctx.destination);
   const buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),samples=buffer.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
   const wind=ctx.createBufferSource(),leaves=ctx.createBiquadFilter();
   wind.buffer=buffer;wind.loop=true;leaves.type='bandpass';leaves.frequency.value=720;leaves.Q.value=.55;
   windGain=ctx.createGain();windGain.gain.value=0;wind.connect(leaves);leaves.connect(windGain);windGain.connect(bus);wind.start();}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }
 function tone(hz,at,length,type,volume,end=hz){
  const osc=ctx.createOscillator(),env=ctx.createGain();osc.type=type;osc.frequency.setValueAtTime(hz,at);osc.frequency.exponentialRampToValueAtTime(end,at+length);
  env.gain.setValueAtTime(.0001,at);env.gain.exponentialRampToValueAtTime(volume,at+.016);env.gain.exponentialRampToValueAtTime(.0001,at+length);
  osc.connect(env);env.connect(bus);osc.start(at);osc.stop(at+length+.02);osc.onended=()=>{osc.disconnect();env.disconnect();};
 }
 document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock);
 button.onclick=()=>{enabled=!enabled;try{localStorage.setItem('alderwick.sound',enabled?'on':'off');}catch{}unlock();if(bus)bus.gain.value=enabled?.22:0;label();};label();
 return {update(paused,wild,daylight){
  if(!ctx||ctx.state!=='running'||!enabled)return;
  if(paused!==lastPaused){bus.gain.setTargetAtTime(paused?0:.22,ctx.currentTime,.06);lastPaused=paused;}
  if(wild!==lastWild){windGain.gain.setTargetAtTime(wild?.15:0,ctx.currentTime,.55);lastWild=wild;}
  if(!paused&&wild&&ctx.currentTime>=nextCall){
   const at=ctx.currentTime;
   if(daylight>.35){
    tone(1730,at,.13,'sine',.09,2250);tone(2150,at+.19,.18,'sine',.075,1580);
   }else{
    tone(368,at,.34,'sine',.2,305);tone(318,at+.47,.46,'sine',.16,262);
   }
   nextCall=at+5+Math.random()*6;
  }
  if(paused||ctx.currentTime<next)return;
  const root=wild?146.83:196,n=melody[beat%16],now=ctx.currentTime;
  if(n!==null)tone(root*2**(n/12),now,.62,'triangle',.24);
  if(beat%4===0)tone(root*(beat%16<8?.5:.375),now,1.5,'sine',.32);
  beat++;next=now+(wild?.36:.49);
 },cue(kind){
  if(!enabled||!ctx||ctx.state!=='running')return;
  const tells={wolf:[118,63,.4,'sawtooth'],spore:[450,820,.55,'sine'],boss:[95,44,.8,'triangle']};
  if(tells[kind]){const [a,b,length,wave]=tells[kind];tone(a,ctx.currentTime,length,wave,.22,b);return;}
  const pitches={cast:[310,870],hit:[160,52],step:[86,49],trade:[660,990],select:[470,630],dodge:[180,70]};
  const [a,b]=pitches[kind];tone(a,ctx.currentTime,kind==='cast'?.32:.13,kind==='hit'?'triangle':'sine',kind==='step'?.12:.48,b);
 }};
}
