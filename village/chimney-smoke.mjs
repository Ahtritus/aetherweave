import * as T from '../node_modules/three/build/three.module.js';

export function chimneySmoke(scene,sites){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
 const ctx=canvas.getContext('2d');
 for(const [x,y,r] of [[32,34,29],[24,27,19],[41,24,17]]){
  const wash=ctx.createRadialGradient(x,y,0,x,y,r);
  wash.addColorStop(0,'#e1ddcc7c');wash.addColorStop(.47,'#dbd7c449');wash.addColorStop(1,'#d7d2bc00');
  ctx.fillStyle=wash;ctx.fillRect(0,0,64,64);
 }
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const plumes=sites.map(site=>({site,puffs:Array.from({length:6},()=>{
  const puff=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));scene.add(puff);return puff;
 })}));
 return (time,view,reduced)=>{
  for(const {site,puffs} of plumes){
   const near=site.active()&&Math.hypot(view.x-site.x,view.z-site.z)<42;
   for(const [i,puff] of puffs.entries()){
    puff.visible=near&&(!reduced||i===2);
    if(!puff.visible)continue;
    const phase=((reduced?0:time*.31)+i/puffs.length+site.x*.11)%1;
    const age=(phase+1)%1;
    puff.position.set(site.x+age*age*1.9,site.y+age*3.7,site.z+age*.8+Math.sin(age*4)*.16);
    puff.scale.setScalar(.63+age*2);puff.material.opacity=.8*Math.sin(Math.PI*age)**.7;
   }
  }
 };
}
