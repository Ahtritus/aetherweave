import * as T from '../node_modules/three/build/three.module.js';

const cellSize=12;
const emptyBounds=[];
const cell=value=>Math.floor(value/cellSize);
const key=(x,z)=>`${x},${z}`;

export function streetCorridor(buildings,point,previous){
 let best=null,bestWidth=4.3;
 for(const [along,across,length,depth] of [['x','z','w','d'],['z','x','d','w']]){
  let left=Infinity,right=Infinity;
  const margin=along===previous ? .34 : 0;
  for(const building of buildings){
   if(Math.abs(point[along]-building[along])>building[length]/2+margin)continue;
   const side=building[across]-point[across],gap=Math.abs(side)-building[depth]/2;
   if(gap<-.12)continue;
   if(side<0)left=Math.min(left,Math.max(0,gap));
   else right=Math.min(right,Math.max(0,gap));
  }
  if(left+right<bestWidth){best=along;bestWidth=left+right;}
 }
 return best;
}

export function sceneObjectVisible(object){
 for(let parent=object;parent;parent=parent.parent)if(!parent.visible)return false;
 return true;
}

export function cameraMeshBounds(scene){
 scene.updateMatrixWorld(true);
 const meshes=[];
 scene.traverse(mesh=>{
  if(!mesh.isMesh)return;
  for(let parent=mesh;parent;parent=parent.parent)if(parent.userData.cameraActor||parent.userData.entity?.movable)return;
  meshes.push({mesh,bounds:new T.Box3().setFromObject(mesh)});
 });
 return meshes;
}

// Index rendered surfaces once per scene. Preserve the openings and roof slopes
// by testing the mesh after its bounds pass the broad phase.
export function createCameraSightlines(meshes,{volumes=emptyBounds,generatedBounds=()=>emptyBounds}={}){
 const grid=new Map(),nearby=new Set(),generated=[];
 for(const entry of [...meshes,...volumes.map(bounds=>({bounds}))]){
  const {mesh,bounds}=entry;
  if(bounds.isEmpty()||bounds.max.y<.7||bounds.max.y-bounds.min.y<.06||mesh?.isInstancedMesh&&mesh.count>180)continue;
  for(let x=cell(bounds.min.x);x<=cell(bounds.max.x);x++)for(let z=cell(bounds.min.z);z<=cell(bounds.max.z);z++){
   const id=key(x,z);
   if(!grid.has(id))grid.set(id,[]);
   grid.get(id).push(entry);
  }
 }
 const raycaster=new T.Raycaster(),crossing=new T.Vector3(),hits=[];
 let lastArea='',lastGenerated;
 return {
  prepare(x,z,range){
   const minX=cell(x-range),maxX=cell(x+range),minZ=cell(z-range),maxZ=cell(z+range);
   const area=`${minX},${maxX},${minZ},${maxZ}`;
   const buildings=generatedBounds(),moved=area!==lastArea;
   if(moved){
    lastArea=area;nearby.clear();
    for(let i=minX;i<=maxX;i++)for(let j=minZ;j<=maxZ;j++){
     const entries=grid.get(key(i,j));
     if(entries)for(const entry of entries)nearby.add(entry);
    }
   }
   if(moved||lastGenerated!==buildings){
    lastGenerated=buildings;generated.length=0;
    for(const bounds of buildings){
     if(bounds.min.x<=(maxX+1)*cellSize&&bounds.max.x>=minX*cellSize&&bounds.min.z<=(maxZ+1)*cellSize&&bounds.max.z>=minZ*cellSize)generated.push(bounds);
    }
   }
  },
  nearest(origin,direction,limit){
   raycaster.set(origin,direction);
   for(const bounds of generated){
    if(raycaster.ray.intersectBox(bounds,crossing))limit=Math.min(limit,crossing.distanceTo(origin));
   }
   for(const {mesh,bounds} of nearby){
    if(mesh?.visible===false||!raycaster.ray.intersectBox(bounds,crossing)||!bounds.containsPoint(origin)&&crossing.distanceToSquared(origin)>limit*limit)continue;
    if(!mesh){limit=bounds.containsPoint(origin)?0:Math.min(limit,crossing.distanceTo(origin));continue;}
    if(!sceneObjectVisible(mesh))continue;
    raycaster.far=limit;hits.length=0;
    raycaster.intersectObject(mesh,false,hits);
    if(hits.length)limit=hits[0].distance;
   }
   return limit;
  }
 };
}
