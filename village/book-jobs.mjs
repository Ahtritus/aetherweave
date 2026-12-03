import {heardTopic} from './dialogue.mjs';
import {research,researchFlag} from './research.mjs';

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

export function checkCellar(progress,reading){
 return cellarMarkVisible(reading)&&finishTownJob(progress,'cellar');
}

export const cellarMarkVisible=reading=>reading.props.BRIGHTNESS>=14;

export function wheelShaft(repaired=false){
 const flow=repaired ? .86 : 0;
 return {angle:0,speed:flow,flow,driveUntil:0,drivePower:0};
}

export function checkMill(progress,wheel){
 if(wheel.shaft.speed<.46||!finishTownJob(progress,'mill'))return false;
 wheel.shaft.flow=.86;
 return true;
}

export const bookTracks=['arrival','forge','cellar','mill','night','steam','ice','magma'];
export const bookTrackLabels={arrival:'Arrival',forge:'Edric’s forge',cellar:'Elara’s cellar',mill:'Alderwick Mill',night:'The night bell',steam:'Fire and water',ice:research.ice.title,magma:research.magma.title};

const finishedJobs=[['bookForgeLit','The forge is warm again.'],['bookCellarLit','The Willow Inn has its winter cider.'],['bookMillRepaired','The millwheel turns again.']];
const willowObjective={title:'Find the Willow Inn',label:'Willow Inn',target:'innkeeper',hint:'Look for a willow branch on the sign and speak with Elara Wren.'};

export function townJobReport(progress,job){
 const [flag,speaker,topic]=job==='forge'?['bookForgeLit','odo','forge-lit']:['bookCellarLit','innkeeper','cellar-lit'];
 return !!progress.flags[flag]&&!heardTopic(progress,speaker,topic);
}

export function releaseObjective(progress){
 const f=progress.flags;
 if(f.bookOpeningComplete)return {title:'Alderwick is yours to explore',hint:'You can still visit Maeron, help the other residents or follow the lab experiments in your journal.'};
 if(!f.willowVisited)return willowObjective;
 if(!finishedJobs.some(([flag])=>f[flag]))return {title:'Help someone in Alderwick',label:'Edric’s forge',target:'odo',hint:'Help Edric light the forge, Elara find a cider cask, or Anwen restart the mill. The journal tracks each job.'};
 if(!f.bookNightHeard)return {title:'Rest at the Willow Inn',label:'Willow Inn',target:'innkeeper',hint:'Elara offers a room or a free place by the hearth. Listen for the bell.'};
 if(!f.bookNightWitness)return {title:'Ask Ilyen about the bell',label:'Shrine of the Last Light',target:'chaplain',hint:'The same three strikes sounded twice. Ask Sister Ilyen what she heard.'};
 return {title:'Return to Elara',label:'Willow Inn',target:'innkeeper',hint:'Tell Elara what Sister Ilyen heard.'};
}

export function finishOpening(progress){
 const f=progress.flags;
 if(f.bookOpeningComplete||!f.willowVisited||!f.bookNightHeard||!f.bookNightWitness)return null;
 const jobs=finishedJobs.filter(([flag])=>f[flag]);
 if(!jobs.length)return null;
 f.bookOpeningComplete=true;
 return jobs.map(([,line])=>line).join(' ');
}

export function bookObjective(progress){
 const f=progress.flags;
 const trial=Object.hasOwn(research,progress.bookTracked)?research[progress.bookTracked]:null;
 if(trial){
  const title=trial.title;
  if(progress.words.includes(trial.word))return {title,label:trial.applicationName,target:trial.application,
   hint:f[researchFlag(trial,'used')]?trial.result:trial.useHint};
  if(f[researchFlag(trial,'clue')])return {title,label:trial.name,target:trial.station,
   hint:f[researchFlag(trial,'proven')]?'Inspect the inscription and attune its word.':`Inspect the ${trial.name.toLowerCase()} to read the trial and prepare its parents.`};
  return {title,label:trial.teacherName,target:trial.teacher,hint:`Ask ${trial.teacherName} about the ${trial.name.toLowerCase()}.`};
 }
 switch(progress.bookTracked){
  case 'forge':
   if(townJobReport(progress,'forge'))return {title:'Report the lit forge',label:'Edric Voss',target:'odo',hint:'Speak to Edric beside the lit coals. The forge work is done.'};
   if(f.bookForgeLit)return {title:bookTrackLabels.forge,hint:'Edric’s forge is working. Ask about the brass vane to try a separate experiment.'};
   return f.bookForgeLesson?{title:'Light Edric’s forge coals',label:'Forge coals',target:'forge_coals',hint:'Cast Banked Ember or a fire bolt on the coals beside Edric. The bed across the door is for practice.'}:
    {title:bookTrackLabels.forge,label:'Edric Voss',target:'odo',hint:'Ask Edric about the cold forge.'};
  case 'cellar':
   if(townJobReport(progress,'cellar'))return {title:'Report the marked cask',label:'Elara Wren',target:'innkeeper',hint:'Tell Elara the chalk mark reads Winter Press.'};
   if(f.bookCellarLit)return {title:bookTrackLabels.cellar,hint:'Elara knows which cask to fetch for supper.'};
   return {title:bookTrackLabels.cellar,label:'Willow Inn',target:'innkeeper',hint:'Use the hatch at the Willow Inn and light the far cask. Ask Elara if you need a light spell.'};
  case 'mill':return {title:bookTrackLabels.mill,label:'Anwen',target:'miller',hint:f.bookMillRepaired?'The mill is grinding again.':'Open the mill headgate or use Miller’s Turn on the axle.'};
  case 'steam':return f.bookSteamLensClean?{title:bookTrackLabels.steam,label:'Shrine lantern',target:'shrine_lens',hint:'Steam cleared the soot from the shrine lantern.'}:
   progress.words.includes('VANYR')?{title:bookTrackLabels.steam,label:'Shrine lantern',target:'shrine_lens',hint:'Inscribe Vanyr with Launch and Selected object. Try your spell on the sooted shrine lantern.'}:
   f.bookSteamClue?{title:bookTrackLabels.steam,label:'Forge boiler',target:'forge_boiler',hint:f.bookSteamProven?'Read the raised vane and attune Vanyr.':'Cast water and fire at the forge boiler to lift the vane.'}:
   {title:bookTrackLabels.steam,label:'Edric Voss',target:'odo',hint:'Once the forge is hot, ask Edric about the brass vane.'};
  case 'night':return f.bookNightHeard?{title:bookTrackLabels.night,label:f.bookNightWitness?'Alderwick Mill':'Shrine of the Last Light',target:f.bookNightWitness?'miller':'chaplain',hint:f.bookNightWitness?'Ilyen rang once. The second sound may have travelled along the millrace.':'The same three strikes sounded twice in the night. Ask Sister Ilyen about the evening bell.'}:
   {title:bookTrackLabels.night,label:'Willow Inn',target:'innkeeper',hint:'After helping with a local job, rest at the Willow Inn to listen for the bell.'};
  default:
   if(!f.willowVisited)return willowObjective;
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
