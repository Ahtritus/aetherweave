// Original Aethari line drawings. Family contours remain legible in monochrome.
const glyphs={
 keth:'M12 1.7 22.2 12 12 22.3 1.8 12Z M7.1 12h9.8 M12 6.8l-2.7 5.1 2.7 5.3 2.7-5.3Z',
 torr:'M2.5 20.2V3.8h6.3 M15.2 3.8h6.3v16.4H15 M9 20.2H2.5 M7 7.5l5 4.5-5 4.5 M12 7.5l5 4.5-5 4.5',
 tov:'M7.6 2.5h8.8l5.1 5.1v8.8l-5.1 5.1H7.6l-5.1-5.1V7.6Z M12 7.8v2.4m0 3.6v2.4m-4.2-4.2h2.4m3.6 0h2.4 M11.8 12h.4',
 min:'M3 6h5l4 4 4-4h5M3 18h5l4-4 4 4h5M12 10v4',
 ghar:'M3 10h3l6-7 6 7h3M3 14h3l6 7 6-7h3M12 3v18',
 luma:'M12 2 22 12 12 22 2 12Z M7 12h10m-5-5v10m-3-8 6 6m0-6-6 6',
 orbis:'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20Z M12 2c-6 5-6 15 0 20m0-20c6 5 6 15 0 20M2 12h20',
 cyr:'M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18Z M12 7a5 5 0 1 0 0 10 5 5 0 1 0 0-10Z',
 thren:'M3 20V4h5m8 0h5v16h-5M8 20H3M7 13a5 5 0 1 1 5 4m-3-2 3 2-2 3',
 vael:'M12 2 22 12 12 22 2 12Z M12 6c2 4 5 5 4 8a4 4 0 0 1-8 0c0-2 3-3 4-8Z',
 nyr:'M12 2 22 12 12 22 2 12Z M6 13c2-4 4-4 6 0s4 4 6 0',
 vanyr:'M12 2 22 12 12 22 2 12Z M7 14c2 3 4 3 6 0 M10 13c-3-3 3-3 2-6m3 7c-2-2 2-3 2-5',
 aeris:'M12 2 22 12 12 22 2 12Z M7 11c4 0 4-4 7-4m-8 6h9c3 0 4 3 1 4',
 dhor:'M12 2 22 12 12 22 2 12Z M6 13l5-5 6 6m-9 1h9m-7 2h4',
 nyris:'M12 2 22 12 12 22 2 12Z M12 6v12m-5-9 10 6m0-6-10 6',
 voldhar:'M12 2 22 12 12 22 2 12Z M7 14l4-6 3 4 3-1 1 3m-10 2h8m-6-4 2 3',
 draev:'M3 20V4h5m8 0h5v16h-5M8 20H3M6 12h12m-5-5 5 5-5 5',
 velis:'M3 20V4h5m8 0h5v16h-5M8 20H3M9 8a5 5 0 1 1-2 6m1-2 1-4 4 1'
};

export function glyphImage(id){
 const path=glyphs[id];
 if(!path)return null;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.classList.add('aethari-glyph');
 const shape=document.createElementNS(svg.namespaceURI,'path');
 for(const [key,value] of Object.entries({d:path,fill:'none',stroke:'currentColor','stroke-width':'1.45','stroke-linecap':'round','stroke-linejoin':'round'}))shape.setAttribute(key,value);
 svg.append(shape);
 return svg;
}

export function paintGlyphs(context,ids,{attuned=false}={}){
 context.lineWidth=1.05;context.lineCap='round';context.lineJoin='round';
 ids.forEach((id,i)=>{
  context.save();context.translate(9+i*29,9);
  const path=new Path2D(glyphs[id]);
  context.strokeStyle='#101b1b';context.stroke(path);
  context.translate(.45,-.46);context.strokeStyle=attuned?'#ffe3a1':'#c6c5a3';
  if(attuned){context.lineWidth=1.55;context.shadowBlur=7;context.shadowColor='#ffc566';}
  context.stroke(path);
  context.restore();
 });
}
