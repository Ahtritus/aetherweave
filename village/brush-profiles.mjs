import {random} from './world.mjs';

// Length, width and inclination are in texels of a 256-square repeating tile.
const profiles = {
 grass: {clusters:110, marks:12, spread:17, length:8, width:2.6, angle:-.65},
 foliage: {clusters:76, marks:18, spread:14, length:11, width:5, angle:-.48},
 brush: {clusters:64, marks:7, spread:20, length:12, width:3, angle:-.2},
 cloth: {clusters:86, marks:11, spread:17, length:10, width:1.4, angle:1.46},
 leather: {clusters:49, marks:8, spread:11, length:5, width:1.7, angle:.33},
 mud: {clusters:92, marks:8, spread:19, length:10, width:3, angle:-.21},
 plaster: {clusters:50, marks:9, spread:16, length:8, width:2, angle:1.2},
 wood: {clusters:62, marks:7, spread:12, length:17, width:1.3, angle:1.55},
 roof: {clusters:75, marks:6, spread:12, length:8, width:2, angle:-.12},
 stone: {clusters:60, marks:8, spread:17, length:6, width:2, angle:-.27},
 slate: {clusters:84, marks:12, spread:12, length:12, width:1.3, angle:.23},
 cobble: {clusters:55, marks:7, spread:14, length:5, width:2, angle:-.18},
 ruin: {clusters:95, marks:11, spread:11, length:7, width:3, angle:-.85}
};

export function surfaceSeed(kind) {
 let seed = 218;
 for (const char of kind) seed = Math.imul(seed,31) + char.charCodeAt(0);
 return seed >>> 0;
}

export function paintSurface(context,kind) {
 const p = profiles[kind] || profiles.brush;
 const rng = random(surfaceSeed(kind));
 const size = context.canvas.width;
 for (let i=0;i<p.clusters;i++) {
  const cx=rng()*size, cy=rng()*size, direction=p.angle+(rng()-.5)*.8;
  context.fillStyle=(kind==='cloth'?['#251f2f42','#48384936','#e4d3ba63','#fff1e04c']:['#33494839','#65533b35','#fff4bd60','#fff2d63b'])[i%4];
  for(let j=0;j<p.marks;j++) {
   const x=(cx+(rng()+rng()-1)*p.spread+size)%size;
   const y=(cy+(rng()+rng()-1)*p.spread+size)%size;
   const angle=direction+(rng()-.5)*.5;
   const length=(.35+rng())*p.length, thickness=(.4+rng())*p.width;
   const dx=Math.cos(angle)*length, dy=Math.sin(angle)*length;
   const nx=-Math.sin(angle)*thickness, ny=Math.cos(angle)*thickness;
   // Repeat only the strokes which cross a tile boundary.
   for(const ox of [0,x<length+thickness?size:-size]){
    if(ox && x>length+thickness && x<size-length-thickness)continue;
    for(const oy of [0,y<length+thickness?size:-size]){
     if(oy && y>length+thickness && y<size-length-thickness)continue;
     const a=x+ox,b=y+oy;
     context.beginPath();context.moveTo(a-dx,b-dy);
     context.lineTo(a+nx,b+ny);context.lineTo(a+dx,b+dy);
     context.lineTo(a-nx*.5,b-ny*.5);context.fill();
    }
   }
  }
 }
}
