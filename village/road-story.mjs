import {heardTopic} from './dialogue.mjs';

const haldenChoices=[['I’m bound for Alderwick.','passage'],['What are you carrying?','cargo'],['What happened to the bridge?','crossing'],['What do you know about the stone?','stone']];
const willowChoice=['Where is the Willow Inn?','willow'];

function heardOnRoad(progress,speaker,topic){
 const oldFlags={greeting:'caravanMet',cargo:'caravanCargo',stone:'caravanBell',repaired:'caravanPaidHeard'};
 return heardTopic(progress,speaker,topic)||!!(speaker==='halden'&&progress.flags[oldFlags[topic]]);
}

export function roadConversation(progress,speaker,topic){
 const {bridge}=progress;
 const opening=bridge.repaired?'repaired':'greeting';
 const reply=topic??(heardOnRoad(progress,speaker,opening)?null:opening);
 const available=id=>id!==reply&&!heardOnRoad(progress,speaker,id);
 if(speaker==='halden'){
  const lines={
   greeting:'Halden Mercer. I hire hands when the road asks for them. Alderwick is just through those trees, but the bridge went out before dawn. You headed there too?',
   passage:'Then we have the same problem. I have glass that needs to arrive whole and two people I’d like to bring home dry. Walk with us as far as the river.',
   cargo:'Lamp glass from Mereth, packed in lambswool. Two sacks of white salt for Sister Ilyen. Elara asked me to bring a small mirror for the inn. She said the last one came back in the wagon after she’d already sold it.',
   crossing:'Nessa heard a crack under the wagon and got the team back in time. One of the stringers slid uphill. You can see it from here. If we get it between those stakes, she and Iven can haul it into the old socket.',
   stone:'I passed that stone every spring for twelve years. Yesterday there was light inside the cuts. I heard the Alderwick bell strike three times, and then heard the very same three strikes again. I may be old, but I know an echo when I hear one.',
   repaired:'That timber was heavier than it looked. Here’s six crowns for your part. Find Elara at the Willow Inn and tell her you came with me. If she asks about the bell, tell her I heard it twice too.',
   willow:'Follow the road through the east gate. Look for a willow branch on a board by the door. Elara keeps a good fire and a very precise count of her spoons.'
  };
  const options=bridge.repaired?[willowChoice,...haldenChoices.filter(([,id])=>id==='cargo'||id==='stone')]:haldenChoices;
  const choices=options.filter(([,id])=>available(id)),prompt=[...haldenChoices,willowChoice].find(([,id])=>id===reply)?.[0]||'';
  return {line:lines[reply]||'What else can I tell you?',reply,prompt,choices};
 }
 const nessa=speaker==='crew-a';
 const lines={
  repaired:nessa?'Step on the middle of the boards. They’ll settle some before evening. I want to feel that wagon get to the far side before I call it a bridge.':'Go ahead to Alderwick. I’ll walk the wheels across one at a time. The glass will make more noise than I will.',
  handoff:nessa?'See those two short stakes? Slide the loose beam between them. Iven and I can lift from there without putting a foot in the water.':'Nessa can read a split in wood like I read weather. I’ll follow her count when the beam comes down.',
  greeting:nessa?'Nessa. Mind the edge. The old stone sill is sound, but it’s no place to stand in wet boots.':'Iven. I drive when the road is dry and carry when it isn’t. Today was supposed to be dry.'
 };
 const prompt='How can I help?';
 return {line:lines[reply]||'Mind your footing by the river.',reply,prompt:reply==='handoff'?prompt:'',choices:!bridge.repaired&&available('handoff')?[[prompt,'handoff']]:[]};
}

export function hasRoadConversation(progress,speaker){
 const {reply,choices}=roadConversation(progress,speaker);
 return !!reply||choices.length>0;
}

export function caravanNotes({bridge,flags}){
 const notes=[];
 if(flags.caravanMet)notes.push('Halden Mercer is bound for Alderwick with Nessa and Iven. The river has taken a timber out of the crossing.');
 if(flags.caravanCargo)notes.push('Halden carries Mereth lamp glass, shrine salt for Sister Ilyen and a mirror for Elara Wren.');
 if(flags.caravanBell)notes.push('Halden saw light in the standing stone and heard the same three bell strokes twice. Ask Elara at the Willow Inn.');
 if(bridge.repaired)notes.push('Nessa and Iven laid a new deck over the crossing. Halden paid six crowns and named the Willow Inn.');
 return notes;
}
