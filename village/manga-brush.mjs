import * as T from '../node_modules/three/build/three.module.js';

export function inkRandom(seed) {
 return () => {
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/4294967296;
 };
}

function surface(size) {
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=size;
 return canvas.getContext('2d');
}

function texture(pen, repeat=true) {
 const map=new T.CanvasTexture(pen.canvas);
 map.wrapS=map.wrapT=repeat?T.RepeatWrapping:T.ClampToEdgeWrapping;
 map.anisotropy=4;
 return map;
}

function stroke(pen,x,y,angle,length,width,gray,opacity) {
 pen.save();
 pen.translate(x,y);
 pen.rotate(angle);
 pen.globalAlpha=opacity;
 pen.fillStyle=`rgb(${gray},${gray},${gray})`;
 pen.beginPath();
 pen.moveTo(0,0);
 pen.quadraticCurveTo(length*.28,-width,length*.66,-width*.48);
 pen.quadraticCurveTo(length*.92,-width*.33,length,0);
 pen.quadraticCurveTo(length*.6,width*.3,0,0);
 pen.fill();
 pen.restore();
}

export function paintInk(style) {
 const size=1024,pen=surface(size),random=inkRandom(9231);
 pen.fillStyle='#fff';
 pen.fillRect(0,0,size,size);
 for(let i=0;i<36;i++){
  const x=random()*size,y=random()*size;
  const angle=style==='bark'?1.48:-.39+random()*.80;
  for(let j=0;j<24;j++){
   const xx=x+(random()-.5)*89,yy=y+(random()-.5)*62;
   const length=20+random()**2*120,width=3+random()**2*22;
   for(const dx of [-size,0,size])for(const dy of [-size,0,size]){
    if(xx+dx < -length||xx+dx>size+length||yy+dy < -length||yy+dy>size+length)continue;
    stroke(pen,xx+dx,yy+dy,angle+(random()-.5)*.25,length,width,15,.08+random()*.16);
   }
  }
 }
 for(let i=0;i<1150;i++){
  const x=random()*size,y=random()*size;
  const length=9+random()**2*140,width=1+random()**2*20;
  const angle=style==='bark'?1.49+(random()-.5)*.37:-.64+(random()-.5)*.56;
  const gray=style==='bark'?32:45;
  for(const dx of [-size,0,size])for(const dy of [-size,0,size]){
   if(x+dx < -length||x+dx>size+length||y+dy < -length||y+dy>size+length)continue;
   stroke(pen,x+dx,y+dy,angle,length,width,gray,style==='bark'?.55:random()*.27);
  }
 }
 for(let i=0;i<2300;i++){
  pen.fillStyle=i%3===0?'#b4b4b4':'#e3e3e3';
  pen.beginPath();
  pen.ellipse(random()*size,random()*size,.4+random()*1.9,.5+random()*2.6,random()*3,0,Math.PI*2);
  pen.fill();
 }
 if(style==='stone'||style==='plaster'){
  for(let i=0;i<(style==='stone'?23:9);i++){
   let x=random()*size,y=random()*size,angle=style==='stone'?-.31:1.12;
   pen.lineWidth=1.4+random()*2;pen.strokeStyle=style==='stone'?'#585858':'#929292';
   pen.beginPath();pen.moveTo(x,y);
   for(let j=0;j<9;j++){
    const step=6+random()*16;
    x+=Math.cos(angle)*step;y+=Math.sin(angle)*step;pen.lineTo(x,y);
    if(j===4){pen.lineTo(x-10,y-13);pen.moveTo(x,y);}
    angle+=(random()-.5)*1.05;
   }
   pen.stroke();
  }
 }
 return texture(pen);
}

export function paintPaving() {
 const size=1024,pen=surface(size),random=inkRandom(451),rows=8,columns=7;
 const points=Array.from({length:rows},()=>Array.from({length:columns},()=>[random()-.5,random()-.5]));
 const point=(x,y)=>{
  const [dx,dy]=points[(y+rows)%rows][(x+columns)%columns];
  return [(x+dx*.6+(y%2)*.41)*size/columns,(y+dy*.58)*size/rows];
 };
 pen.fillStyle='#969696';
 pen.fillRect(0,0,size,size);
 for(let y=-1;y<=rows;y++)for(let x=-1;x<=columns;x++){
  const vertices=[point(x,y),point(x+1,y),point(x+1,y+1),point(x,y+1)];
  const cx=vertices.reduce((sum,v)=>sum+v[0],0)/4,cy=vertices.reduce((sum,v)=>sum+v[1],0)/4;
  const seam=2+random()*3;
  const corners=vertices.map(([px,py])=>[px+(cx-px)*.045,py+(cy-py)*.045]);
  const tone=196+Math.round(random()*53);
  pen.fillStyle=`rgb(${tone},${tone},${tone})`;
  pen.strokeStyle='#505050';
  pen.lineWidth=seam;
  pen.beginPath();
  for(let i=0;i<4;i++){
   const [a,b]=corners[i], [u,v]=corners[(i+1)%4];
   if(i===0)pen.moveTo(a,b);
   pen.lineTo(a*.64+u*.36+(random()-.5)*7,b*.64+v*.36+(random()-.5)*7);
   pen.lineTo(a*.23+u*.77+(random()-.5)*9,b*.23+v*.77+(random()-.5)*9);
   pen.lineTo(u,v);
  }
  pen.closePath();pen.fill();pen.stroke();
  pen.save();pen.clip();
  for(let i=0;i<54;i++){
   const xx=cx+(random()-.5)*160, yy=cy+(random()-.5)*145;
   stroke(pen,xx,yy,-.36+random()*.68,3+random()**2*61,1+random()*6,36,.08+random()*.24);
  }
  pen.restore();
 }
 return texture(pen);
}

export function paintLeaves() {
 const size=256,pen=surface(size),random=inkRandom(392);
 for(let i=0;i<94;i++){
  const a=random()*Math.PI*2,r=random()**.65;
  const x=128+Math.cos(a)*r*106,y=130+Math.sin(a)*r*107;
  const direction=a+(random()-.5)*1.8,length=9+random()**2*32,width=3+random()*8;
  const gray=22+Math.round(random()**1.5*171);
  stroke(pen,x,y,direction,length,width,gray,1);
  if(i%4===0)stroke(pen,x+2,y-1,direction,length*.76,1,214,.88);
 }
 return texture(pen,false);
}

export function mantleWeave(){
 const pen=surface(512),rng=inkRandom(729);
 pen.fillStyle='#5e5e5e';pen.fillRect(0,0,512,512);
 for(let i=0;i<1100;i++)stroke(pen,rng()*512,rng()*512,1.55+rng()*.25,4+rng()*28,1,24,.22);
 // Double-stitched hem and climbing silver willow leaves along the open edge.
 for(const y of [12,20,35]){
  pen.strokeStyle=y===20?'#dddddd':'#303030';pen.lineWidth=y===20?3:2;
  pen.beginPath();pen.moveTo(0,y);pen.lineTo(512,y);pen.stroke();
 }
 for(const side of [-1,1]){
  pen.save();if(side<0){pen.translate(512,0);pen.scale(-1,1);}
  pen.strokeStyle='#b9b9b9';pen.lineWidth=2.6;pen.beginPath();pen.moveTo(19,0);
  pen.bezierCurveTo(78,95,8,188,38,304);pen.stroke();
  for(let i=0;i<19;i++){
   const y=22+i*14, x=30+12*Math.sin(y*.017);
   stroke(pen,x,y,i%2?-1.05:-2.37,15+5*Math.sin(i),5,198,.95);
  }
  pen.restore();
 }
 return texture(pen,false);
}

// Bake cloud values once. The sky moves by sampling this seamless plate.
export function cloudPlate(){
 const size=512,pen=surface(size),pixels=pen.createImageData(size,size);
 const rng=inkRandom(214),lattice=new Float32Array(128*128);
 for(let i=0;i<lattice.length;i++)lattice[i]=rng();
 function noise(x,y,n){
  const px=x*n,py=y*n,ix=Math.floor(px),iy=Math.floor(py);
  const u=px-ix,v=py-iy,s=u*u*(3-2*u),t=v*v*(3-2*v);
  const read=(i,j)=>lattice[(j%n)*128+i%n];
  const a=read(ix,iy),b=read(ix+1,iy),c=read(ix,iy+1),d=read(ix+1,iy+1);
  return (a+(b-a)*s)*(1-t)+(c+(d-c)*s)*t;
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size;
  const shape=.52*noise(u,v,8)+.25*noise(u,v,16)+.14*noise(u,v,32)+.06*noise(u,v,64)+.03*noise(u,v,128);
  const cut=Math.max(0,Math.min(1,(shape-.43)*9));
  const light=.61+.35*cut-.08*Math.exp(-((shape-.465)**2)/.00038);
  const i=(y*size+x)*4;
  pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=Math.round(255*light);
  pixels.data[i+3]=255;
 }
 pen.putImageData(pixels,0,0);return texture(pen);
}

export function portraitEyes(){
 const pen=surface(512);
 // Paint in two mirrored eye sockets. Catchlights stay on the sunward side.
 for(const side of [-1,1]){
  pen.save();pen.translate(256+side*116,259);pen.scale(side,1);
  pen.fillStyle='#292929';pen.beginPath();pen.moveTo(-80,3);
  pen.bezierCurveTo(-50,-48,18,-62,79,-38);pen.lineTo(97,-55);
  pen.quadraticCurveTo(83,-18,67,-12);pen.quadraticCurveTo(12,53,-80,3);pen.fill();
  pen.save();pen.beginPath();pen.moveTo(-76,4);pen.quadraticCurveTo(-9,-51,77,-27);
  pen.quadraticCurveTo(15,53,-76,4);pen.clip();pen.fillStyle='#f3f3f3';pen.fillRect(-90,-60,180,120);
  pen.fillStyle='#555';pen.beginPath();pen.ellipse(1,-8,31,44,0,0,Math.PI*2);pen.fill();
  pen.fillStyle='#202020';pen.beginPath();pen.ellipse(2,-10,16,29,0,0,Math.PI*2);pen.fill();
  pen.fillStyle='#fff';pen.beginPath();pen.arc(-side*9,-23,8,0,Math.PI*2);pen.fill();
  pen.restore();pen.beginPath();pen.moveTo(-74,-77);pen.quadraticCurveTo(-13,-106,74,-95);
  pen.quadraticCurveTo(-4,-91,-68,-65);pen.fillStyle='#333';pen.fill();pen.restore();
 }
 const map=texture(pen,false);map.colorSpace=T.SRGBColorSpace;return map;
}
