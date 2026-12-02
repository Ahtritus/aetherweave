const range={water:18,mill:11,work:15,birds:28,dog:21};

export function localSound(source,listener,indoors){
 const radius=range[source.kind],dx=source.x-listener.x,dz=source.z-listener.z;
 const fade=Math.max(0,1-Math.hypot(dx,dz)/radius);
 return {level:fade*fade*(indoors?.27:1),pan:Math.max(-.8,Math.min(.8,(dx-dz*.55)/radius))};
}

const notePatterns={birds:[.95,1.14,4.25,4.48,4.67],dog:[2.23,2.49,6.23],work:[1.02,1.39,3.11,5.35,5.69],mill:[.45,1.45,2.45,3.45,4.45,5.45,6.45,7.45]};

function loop(context,kind){
 const rate=context.sampleRate,seconds=kind==='water'?4:8,buffer=context.createBuffer(1,rate*seconds,rate),data=buffer.getChannelData(0);
 let random=12875,low=0,mid=0;
 for(let i=0;i<data.length;i++){
  random=(Math.imul(1664525,random)+1013904223)>>>0;
  const white=random/2147483648-1,t=i/rate;
  low=.987*low+.013*white;mid=.77*mid+.23*white;
  if(kind==='water')data[i]=(.65*low+.19*mid)*(.69+.31*Math.cos(t*Math.PI*1.5));
  else{
   for(const start of notePatterns[kind]){
    const age=t-start;
    if(age<0||age>.33)continue;
    const ramp=Math.min(1,age/.014),fall=Math.exp(-age*(kind==='birds'?12:18));
    const tone=kind==='birds'?Math.sin(2*Math.PI*(1780*age+3600*age*age))*.23:
     kind==='dog'?Math.sin(2*Math.PI*(151*age-120*age*age))*.22+mid*.32:
     kind==='work'?Math.sin(2*Math.PI*790*age)*.15+Math.sin(2*Math.PI*1196*age)*.08+mid*.32:
     Math.sin(2*Math.PI*96*age)*.13+low*.68;
    data[i]+=tone*ramp*fall;
   }
  }
 }
 return buffer;
}

export function createAmbience(context,output){
 const voices=new Map(),buffers=new Map();
 let nextMix=0;
 return (sources,listener,indoors,active)=>{
  if(context.state!=='running'||context.currentTime<nextMix)return;
  nextMix=context.currentTime+.08;
  for(const source of sources){
   let voice=voices.get(source.id);
   const {level,pan}=localSound(source,listener,indoors);
   const volume=active&&source.active!==false?level:0;
   if(!voice&&volume>.004){
    const player=context.createBufferSource(),gain=context.createGain(),balance=context.createStereoPanner();
    if(!buffers.has(source.kind))buffers.set(source.kind,loop(context,source.kind));
    player.loop=true;player.buffer=buffers.get(source.kind);gain.gain.value=0;
    player.connect(gain);gain.connect(balance);balance.connect(output);player.start(0,(source.x*source.x+source.z*source.z)%player.buffer.duration);
    voice={gain,balance};voices.set(source.id,voice);
   }
   if(voice){voice.gain.gain.setTargetAtTime(volume*.52,context.currentTime,.2);voice.balance.pan.setTargetAtTime(pan,context.currentTime,.15);}
  }
 };
}
