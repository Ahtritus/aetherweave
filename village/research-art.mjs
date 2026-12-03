import * as T from '../node_modules/three/build/three.module.js';
import {box,paintedMaterial,tube} from './art.mjs';
import {paintGlyphs} from './glyphs.mjs';
import {random} from './world.mjs';

const brass=0xbf9a61,basalt=0x53615e,water=0x5c99a1,ice=0xa8d5d9,glow=0xf38d4c;
const coated=(mesh,color,surface)=>{mesh.material=paintedMaterial(color,surface);return mesh;};
const crystalGeometry=new T.OctahedronGeometry(1);

function frostEdge(g){
 const count=26,rng=random(631),pose=new T.Object3D();
 const crystals=new T.InstancedMesh(crystalGeometry,paintedMaterial(0xffffff,'slate'),count);
 const colours=[0xb9dddc,0xdfece0,0x76a9b6];
 for(let i=0;i<count;i++){
  const x=-.67+1.34*i/(count-1),size=.026+.026*rng();
  pose.position.set(x,.825,(i%2?-1:1)*(.20+rng()*.085));
  pose.rotation.set(.32-rng()*.64,rng()*Math.PI,.2+rng()*.5);
  pose.scale.set(size*1.8,size*.66,size);pose.updateMatrix();
  crystals.setMatrixAt(i,pose.matrix);crystals.setColorAt(i,new T.Color(colours[i%colours.length]));
 }
 crystals.receiveShadow=true;crystals.computeBoundingSphere();crystals.count=0;
 crystals.name='Frost crystals';g.add(crystals);return crystals;
}

function inscriptionAt(g,word,x,y){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
 const ctx=canvas.getContext('2d');ctx.scale(1.45,1.45);ctx.translate(1,1);
 paintGlyphs(ctx,[word],{attuned:true});
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const mark=new T.Mesh(new T.PlaneGeometry(.42,.42),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
 mark.rotation.x=-Math.PI/2;mark.position.set(x,y,0);g.add(mark);return mark;
}

export function drawTrial(g,key,word){
 const frosts=key==='ice';
 for(const x of [-.64,.64])coated(box(g,0x766d59,x,.32,0,.36,.64,.73),0x766d59,'stone');
 box(g,basalt,0,.68,0,1.95,.22,.92);
 if(frosts){
  for(const z of [-.4,.4])box(g,brass,0,.86,z,1.73,.12,.13);
  for(const x of [-.64,.64])box(g,brass,x,.86,0,.025,.14,.67);
 }else{
  tube(g,0x493a30,-.54,1.03,0,.34,.57);
  tube(g,brass,-.54,1.32,0,.35,.07);
  tube(g,0x292b29,-.54,1.36,0,.27,.016);
  box(g,basalt,.44,.9,0,.76,.27,.64);
  box(g,0x262e2b,.44,1.04,0,.60,.017,.5);
  box(g,0x766554,-.02,1.01,0,.36,.085,.23);
 }
 const source=frosts?box(g,water,0,.792,0,1.39,.024,.62):tube(g,glow,-.54,1.37,0,.25,.019);
 const x=frosts?0:.44,width=frosts?1.34:.57;
 const sample=coated(box(g,frosts?ice:glow,x,frosts?.818:1.06,0,width,.026,frosts?.61:.47),frosts?ice:glow,'slate');
 sample.name='Forming sample';
 const crystals=frosts?frostEdge(g):null;
 const stream=frosts?null:box(g,glow,-.021,1.061,0,.33,.028,.095);
 const molten=stream&&new T.MeshStandardMaterial({color:glow,emissive:0xe75519,emissiveIntensity:.58,roughness:.78});
 const setStone=stream&&paintedMaterial(0x917463,'slate');
 const ore=stream&&paintedMaterial(0x77716a,'stone');
 if(stream){stream.name='Molten channel';stream.material=molten;source.name='Crucible charge';}
 const inscription=inscriptionAt(g,word,frosts?0:.44,frosts?.839:1.081);
 return trial=>{
  source.visible=trial.charge[frosts?0:1]>.05&&!trial.latched;
  const fill=trial.latched?1:Math.max(0,Math.min(1,trial.elapsed/trial.hold));
  sample.visible=fill>0;
  sample.scale.x=width*fill;
  sample.position.x=x-width*(1-fill)/2;
  if(crystals)crystals.count=Math.round(crystals.instanceMatrix.count*fill);
  if(stream){
   stream.visible=fill>0&&!trial.latched;
   source.material=trial.charge[0]>.05?molten:ore;
   sample.material=trial.latched?setStone:molten;
  }
  if(inscription)inscription.visible=trial.latched;
 };
}

export function drawResearchUse(g,key){
 if(key==='ice'){
  for(const x of [-.33,.33])coated(tube(g,0x715847,x,.24,0,.105,.48),0x715847,'wood');
  coated(tube(g,0x806345,0,.84,0,.62,.96),0x806345,'wood');
  for(const y of [.48,1.15])tube(g,0x435452,0,y,0,.631,.08);
  const leak=box(g,water,0,.37,.58,.08,.53,.05);leak.rotation.x=-.23;leak.name='Tank leak';
  const plug=new T.Mesh(crystalGeometry,paintedMaterial(ice,'slate'));
  plug.position.set(0,.67,.62);plug.scale.set(.14,.11,.095);plug.rotation.z=.27;
  plug.name='Ice plug';g.add(plug);
  return done=>{leak.visible=!done;plug.visible=done;};
 }
 box(g,0x796d5e,0,.19,0,.84,.38,.71);
 box(g,0x302c29,0,.389,0,.48,.035,.11);
 const seam=coated(box(g,0xa46c4c,0,.405,0,.48,.036,.11),0xa46c4c,'slate');seam.name='Filled socket';
 const marker=box(g,0x969785,0,.78,0,.3,.74,.22);
 marker.name='Shrine marker';
 return done=>{marker.rotation.z=done?0:-.31;seam.visible=done;};
}
