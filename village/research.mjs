export const research = Object.freeze({
 ice:{
  title:'Water and air',station:'frost_trough',name:'Frost trough',teacher:'miller',teacherName:'Anwen',
  words:['NYR','AERIS'],parents:['WATER','AIR'],parentNames:['Water','Air'],word:'NYRIS',nameOfEssence:'Ice',phrase:'Nyris Draev Tov',
  clue:'Anwen stretched a skin of water over the gap between these brass marks. Send Water and Air into the trough. If the film holds for three seconds, frost will spell a word along the rim.',
  missing:['The trough is dry. Cast Water into it.','The film is still liquid. Cast Air to chill it.'],
  measuring:'Ice spans the brass marks. The film must hold for three seconds.',
  proven:'The film held. Frost has left an inscription between the brass marks.',
  application:'mill_leak',applicationName:'Leaking mill tank',result:'Ice plugs the leak. The mill tank is holding water.',
  useHint:'Aim an Ice working at the leak in the tank by the mill’s tailrace.',resource:'ICE'
 },
 magma:{
  title:'Fire and earth',station:'stone_mould',name:'Stone mould',teacher:'odo',teacherName:'Edric Voss',
  words:['VAEL','DHOR'],parents:['HEAT','EARTH'],parentNames:['Fire','Earth'],word:'VOLDHAR',nameOfEssence:'Magma',phrase:'Voldhar Draev Tov',
  clue:'Edric cut a narrow channel from the crucible to this mould. Cast Fire and Earth into the crucible. The sample needs to stay fluid long enough to fill the mould.',
  missing:['The crucible is too cold for the sample to flow. Cast Fire to heat it.','The crucible is empty. Cast Earth to add a mineral charge.'],
  measuring:'Molten stone is flowing into the mould.',
  proven:'The mould filled. Raised strokes are cooling on its surface.',
  application:'shrine_socket',applicationName:'Broken shrine socket',result:'Molten stone fills the crack and sets. The shrine marker is standing straight.',
  useHint:'Aim a Magma working at the broken marker socket along the shrine path.',resource:'MAGMA'
 }
});

export function researchFlag(trial,state){return `${trial.station}_${state}`;}

export function newTrial(trial,proven=false){
 return {parents:trial.parents,charge:[0,0],elapsed:0,hold:3,latched:proven};
}

export function trialReading(progress,trial,sample){
 if(!progress.flags[researchFlag(trial,'clue')])return `Ask ${trial.teacherName} how to run this experiment.`;
 const missing=trial.words.filter(word=>!progress.words.includes(word));
 if(missing.length)return `Learn ${missing.map(word=>`${word[0]+word.slice(1).toLowerCase()} (${trial.parentNames[trial.words.indexOf(word)]})`).join(' and ')} before you can read the experiment.`;
 if(sample.latched)return trial.proven;
 const measurement=`${sample.elapsed.toFixed(1)} / ${sample.hold} seconds.`;
 if(!sample.charge.some(value=>value>=1))return `Both parents need a full cast. Use ${trial.parentNames.join(' and ')} on the trial.`;
 const low=sample.charge.findIndex(value=>value<1);
 return low<0?`${measurement} ${trial.measuring}`:trial.missing[low];
}

export function canAttuneResearch(progress,trial){
 return !!progress.flags[researchFlag(trial,'proven')]&&trial.words.every(word=>progress.words.includes(word))&&
  !progress.words.includes(trial.word);
}

export function recordResearchProof(progress,trial,sample){
 const key=researchFlag(trial,'proven');
 if(progress.flags[key]||!sample.latched||!progress.flags[researchFlag(trial,'clue')]||!trial.words.every(word=>progress.words.includes(word)))return false;
 progress.flags[key]=true;
 return true;
}

export function recordResearchApplication(progress,trial,use){
 const key=researchFlag(trial,'used');
 if(!use.done||progress.flags[key])return false;
 progress.flags[key]=true;
 return true;
}
