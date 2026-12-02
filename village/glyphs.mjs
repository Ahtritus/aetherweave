// Original Aethari line drawings. Family contours remain legible in monochrome.
const glyphs={
 keth:'M12 1.7 22.2 12 12 22.3 1.8 12Z M7.1 12h9.8 M12 6.8l-2.7 5.1 2.7 5.3 2.7-5.3Z',
 torr:'M2.5 20.2V3.8h6.3 M15.2 3.8h6.3v16.4H15 M9 20.2H2.5 M7 7.5l5 4.5-5 4.5 M12 7.5l5 4.5-5 4.5',
 tov:'M7.6 2.5h8.8l5.1 5.1v8.8l-5.1 5.1H7.6l-5.1-5.1V7.6Z M12 7.8v2.4m0 3.6v2.4m-4.2-4.2h2.4m3.6 0h2.4 M11.8 12h.4'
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
