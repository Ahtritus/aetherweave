export const townJobRewards=Object.freeze({forge:6,cellar:5,mill:7});

export function finishTownJob(progress,job){
 const flag={forge:'bookForgeLit',cellar:'bookCellarLit',mill:'bookMillRepaired'}[job];
 if(!flag||progress.flags[flag])return false;
 progress.flags[flag]=true;
 progress.gold+=townJobRewards[job];
 return true;
}

export function combustible({embers=false,working=false}={}){
 return {projectileTarget:true,hitHeight:1.5,materialState:{capacity:8,ignition:240,working:355},
  props:{MASS:4,TEMPERATURE:working?355:18,MOISTURE:0,BURNING:working,EMBERS:working||embers,BRIGHTNESS:12}};
}

export function checkForge(progress,coals){
 return coals.props.BURNING&&coals.props.TEMPERATURE>=coals.materialState.ignition&&finishTownJob(progress,'forge');
}

export function checkCellar(progress,reading,effects){
 return reading.props.BRIGHTNESS>=14&&effects.some(e=>e.op==='EMIT'&&e.id==='self'&&e.upkeep)&&finishTownJob(progress,'cellar');
}

export function wheelShaft(repaired=false){
 const flow=repaired ? .86 : 0;
 return {angle:0,speed:flow,flow,driveUntil:0,drivePower:0};
}

export function checkMill(progress,wheel){
 if(wheel.shaft.speed<.46||!finishTownJob(progress,'mill'))return false;
 wheel.shaft.flow=.86;
 return true;
}

export const bookTracks=['arrival','forge','cellar','mill','night','steam'];
export const bookTrackLabels={arrival:'Arrival',forge:'Edric’s forge',cellar:'Elara’s cellar',mill:'Alderwick Mill',night:'The night bell',steam:'Fire and water'};

export function bookObjective(progress){
 const f=progress.flags;
 switch(progress.bookTracked){
  case 'forge':return {title:bookTrackLabels.forge,label:f.bookForgeLesson?'Forge coals':'Edric Voss',target:f.bookForgeLesson?'forge_coals':'odo',hint:f.bookForgeLit?'Edric’s forge is working.':'Warm the forge coals with a fire bolt or Banked Ember.'};
  case 'cellar':return {title:bookTrackLabels.cellar,label:'Willow Inn',target:'innkeeper',hint:f.bookCellarLit?'Elara’s marked cask was found.':'Ask Elara about the dark cellar and bring Hearth Light to the far cask.'};
  case 'mill':return {title:bookTrackLabels.mill,label:'Anwen',target:'miller',hint:f.bookMillRepaired?'The mill is grinding again.':'Open the mill headgate or use Miller’s Turn on the axle.'};
  case 'steam':return f.bookSteamLensClean?{title:bookTrackLabels.steam,label:'Shrine lantern',target:'shrine_lens',hint:'Steam cleared the soot from the shrine lantern.'}:
   progress.words.includes('VANYR')?{title:bookTrackLabels.steam,label:'Shrine lantern',target:'shrine_lens',hint:'Inscribe Vanyr with Launch and Selected object. Try your spell on the sooted shrine lantern.'}:
   f.bookSteamClue?{title:bookTrackLabels.steam,label:'Forge boiler',target:'forge_boiler',hint:f.bookSteamProven?'Read the raised vane and attune Vanyr.':'Cast water and fire at the forge boiler to lift the vane.'}:
   {title:bookTrackLabels.steam,label:'Edric Voss',target:'odo',hint:'Once the forge is hot, ask Edric about the brass vane.'};
  case 'night':return f.bookNightHeard?{title:bookTrackLabels.night,label:f.bookNightWitness?'Alderwick Mill':'Shrine of the Last Light',target:f.bookNightWitness?'miller':'chaplain',hint:f.bookNightWitness?'Ilyen rang once. The second sound may have travelled along the millrace.':'The same three strikes sounded twice in the night. Ask Sister Ilyen about the evening bell.'}:
   {title:bookTrackLabels.night,label:'Willow Inn',target:'innkeeper',hint:'After helping with a local job, rest at the Willow Inn to listen for the bell.'};
  default:
   if(!f.willowVisited)return {title:'Find the Willow Inn',label:'Willow Inn',target:'innkeeper',hint:'Halden recommended the Willow Inn. Look for the willow sign and speak with Elara Wren.'};
   if(!f.maeronMagnitude)return {title:'Study with Maeron',label:'Maeron Vale',target:'sage',hint:'Find Maeron near the east gate. His practice bench compares how Min and Ghar change a working.'};
   return {title:'Explore Alderwick',label:'Alderwick waystone',target:'book_waystone',hint:'Visit the forge, mill or shrine. You can return to Maeron’s practice bench at any time.'};
 }
}

export function hearNightBell(progress){
 const f=progress.flags;
 if(f.bookNightHeard||!(f.bookForgeLit||f.bookMillRepaired||f.bookCellarLit))return false;
 f.bookNightHeard=true;
 return true;
}
