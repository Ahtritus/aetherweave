export const steamPhrase='Vanyr Draev Tov';
const steamParents=['VAEL','NYR'];

export function steamBoiler(proven=false){
 return {temperature:18,water:0,pressure:0,vane:0,latched:proven,nextPlume:0};
}

export function steamReading(boiler){
 if(boiler.latched)return 'The vane has reached the brass mark. The catch holds it at the top.';
 const measurement=`${Math.round(boiler.temperature)} °C · ${boiler.water.toFixed(2)} L`;
 if(boiler.water<.025)return `${measurement}. The boiler is dry. Cast water into its open mouth.`;
 if(boiler.temperature<100)return `${measurement}. There is water in the boiler, but the vane is still. Heat the copper with a fire bolt.`;
 return `${measurement}. Vapour is entering the pipe. Watch the vane rise.`;
}

export function recordSteamProof(progress,boiler){
 if(!progress.flags.bookSteamClue||progress.flags.bookSteamProven||!boiler.latched)return false;
 if(!steamParents.every(word=>progress.words.includes(word)))return false;
 progress.flags.bookSteamProven=true;
 return true;
}

export function canAttuneSteam(progress){
 return !!progress.flags.bookSteamProven&&steamParents.every(word=>progress.words.includes(word));
}
