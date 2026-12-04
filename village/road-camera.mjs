import * as T from '../node_modules/three/build/three.module.js';

const initialPitch=Math.PI*0.21;
const initialDistance=11.2;
const comfortableDistance=5.5;
const maxClearancePitch=Math.PI/2;
const minAimedPitch=-.15,maxAimedPitch=1.25,minAimedBoomPitch=.06;
const aimedSensitivity=.00155;
const bodySamples=[[0,.24],[0,.93],[0,1.76],[-.24,1.12],[.24,1.12]];
const eaveOffsets=[.9,1.6,2.1,2.5,Math.PI];
const eavePitch=1.25;
const streetOffsets=[.33,.66,1.05,1.57,2.15,2.62,Math.PI];
const streetDistance=4.2;
const corridorPitch=.24,corridorDistance=5.1;
const angleDifference=(to,from)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));

export function createFollowCamera(obstacles=[],{initialHeading=Math.PI,sightlines,street=false,aimed=false,boomDistance,boomPitch}={}){
 const camera=new T.PerspectiveCamera(aimed?57:49,1,.12,aimed?150:100);
 const pivot=new T.Vector3(),forward=new T.Vector3(),arm=new T.Vector3(),focus=new T.Vector3();
 const ray=new T.Ray(),boxHit=new T.Vector3();
 const eye=new T.Vector3(),sample=new T.Vector3(),toEye=new T.Vector3();
 let heading,pitch,distance,clearance,lift,side;
 let targetHeading,targetPitch;
 function recenter(){
  heading=initialHeading;
  pitch=boomPitch??(aimed?.48:initialPitch);
  distance=boomDistance??(aimed?6.2:initialDistance);
  clearance=distance;lift=side=0;
  targetHeading=heading;targetPitch=pitch;
 }
 function bodyClear(distance){
  eye.copy(pivot).addScaledVector(arm,distance);
  for(const [offset,height] of bodySamples){
   sample.set(pivot.x+forward.z*offset,pivot.y-1.25+height,pivot.z-forward.x*offset);
   const length=toEye.subVectors(eye,sample).length();
   if(sightlines.nearest(sample,toEye.multiplyScalar(1/length),length)<length-.025)return false;
  }
  return true;
 }
 function setArm(angle,offset){
  arm.set(-Math.sin(heading+offset)*Math.cos(angle),Math.sin(angle),-Math.cos(heading+offset)*Math.cos(angle));
 }
 function clearDistance(angle,offset=0,range=distance){
  setArm(angle,offset);
  ray.set(pivot,arm);
  let available=range;
  for(const box of obstacles){
   if(!box.containsPoint(pivot)&&ray.intersectBox(box,boxHit))available=Math.min(available,Math.max(.6,boxHit.distanceTo(pivot)-.30));
  }
  if(!sightlines)return available;
  const hit=sightlines.nearest(pivot,arm,available);
  if(hit<available)available=Math.max(.6,hit-.32);
  if(bodyClear(available)||available<=.6)return available;
  let clear=.6,blocked=available;
  for(let step=0;step<4;step++){
   const test=(clear+blocked)/2;
   if(bodyClear(test))clear=test;
   else blocked=test;
  }
  return clear;
 }
 function streetPose(base,pitch){
  let best={angle:pitch,offset:0,distance:base,score:Math.min(base,streetDistance)};
  if(base>=streetDistance)return best;
  const trial=(angle,offset)=>{
   const distance=clearDistance(angle,offset);
   const score=Math.min(distance,streetDistance)-Math.abs(offset)*.68-Math.abs(angle-pitch)*1.9;
   if(score>best.score)best={angle,offset,distance,score};
  };
  const flatter=Math.max(aimed?minAimedBoomPitch:.32,pitch-.16),higher=Math.min(aimed?maxAimedPitch:1.08,pitch+.16);
  trial(flatter,0);trial(higher,0);
  const direction=Math.sign(side)||1;
  for(const step of streetOffsets){
   for(const offset of [step*direction,-step*direction]){
    trial(pitch,offset);
    if(best.distance<streetDistance){trial(flatter,offset);trial(higher,offset);}
   }
   if(best.distance>=streetDistance)break;
  }
  return best;
 }
 function corridorPose(axis){
  const lane=axis==='x'?Math.PI/2:0;
  const ends=[angleDifference(lane,heading),angleDifference(lane+Math.PI,heading)]
   .sort((a,b)=>Math.abs(a)-Math.abs(b));
  let best;
  for(const end of ends){
   for(const nudge of [0,-.24,.24,-.52,.52,-.9,.9]){
    const offset=end+nudge,available=clearDistance(corridorPitch,offset,corridorDistance);
    const score=available-Math.abs(offset)*.34-Math.abs(nudge)*.66;
    if(!best||score>best.score)best={angle:corridorPitch,offset,distance:available,score};
    if(nudge===0&&available===corridorDistance)return best;
   }
   if(best.distance>4.75)break;
  }
  return best;
 }
 recenter();
 return {
  camera,get heading(){return heading;},recenter,
  resize(width,height){camera.aspect=width/height;camera.updateProjectionMatrix();},
  orbit(dx,dy){
   if(aimed){
    targetHeading-=dx*aimedSensitivity;
    targetPitch=T.MathUtils.clamp(targetPitch+dy*aimedSensitivity,minAimedPitch,maxAimedPitch);
    return;
   }
   heading=T.MathUtils.euclideanModulo(heading-dx*.006,2*Math.PI);
   pitch=T.MathUtils.clamp(pitch+dy*.005,.43,1.02);
  },
  zoom(delta){distance=T.MathUtils.clamp(distance*Math.exp(delta*.0018),8.5,15.5);},
  update(player,dt,reducedMotion,corridor){
   if(aimed){
    const response=reducedMotion?1:-Math.expm1(-13*dt);
    heading=T.MathUtils.lerp(heading,targetHeading,response);
    pitch=T.MathUtils.lerp(pitch,targetPitch,response);
   }
   forward.set(Math.sin(heading),0,Math.cos(heading));
   pivot.set(player.x,player.y+1.25,player.z);
   sightlines?.prepare(pivot.x,pivot.z,distance+.8);
   const boomPitch=aimed?Math.max(minAimedBoomPitch,pitch):pitch;
   let safePitch=boomPitch,safeSide=0,bestDistance=0;
   if(street||aimed){
    const pose=corridor?corridorPose(corridor):streetPose(clearDistance(boomPitch),boomPitch);
    safePitch=pose.angle;safeSide=pose.offset;bestDistance=pose.distance;
   }else bestDistance=clearDistance(pitch);
   // Above a close obstruction there may be room to keep the traveller in frame.
   for(let angle=pitch;!street&&!aimed&&bestDistance<comfortableDistance&&angle<maxClearancePitch;){
    angle=Math.min(maxClearancePitch,angle+.14);
    const available=clearDistance(angle);
    if(available>bestDistance){safePitch=angle;bestDistance=available;}
   }
   // Right against an overhang, even a vertical arm can hit its underside.
   // Try perches off to either side while keeping the mouse heading for movement.
   if(!street&&!aimed&&sightlines&&bestDistance<comfortableDistance){
    const preferredSide=Math.sign(side)||1;
    for(const offset of eaveOffsets){
     for(const sign of [preferredSide,-preferredSide]){
      const available=clearDistance(eavePitch,offset*sign);
      if(available>bestDistance){safePitch=eavePitch;safeSide=offset*sign;bestDistance=available;}
      if(bestDistance>=comfortableDistance)break;
     }
     if(bestDistance>=comfortableDistance)break;
    }
   }
   const recovery=1-Math.exp(-12*dt);
   const requiredLift=safePitch-boomPitch;
   lift=corridor||reducedMotion||!street&&!aimed&&lift<=requiredLift?requiredLift:T.MathUtils.lerp(lift,requiredLift,recovery);
   side=corridor||reducedMotion||!street&&!aimed&&safeSide||Math.abs(side-safeSide)<.005?safeSide:T.MathUtils.lerp(side,safeSide,recovery);
   let angle=Math.min(maxClearancePitch,boomPitch+lift);
   let available=Math.abs(angle-safePitch)<1e-6&&side===safeSide?bestDistance:clearDistance(angle,side);
   if(available<(street||aimed?2.5:comfortableDistance)&&available+.5<bestDistance){
    lift=requiredLift;side=safeSide;angle=safePitch;available=bestDistance;
   }
   setArm(angle,side);
   clearance=available<clearance||reducedMotion?available:T.MathUtils.lerp(clearance,available,recovery);
   camera.position.copy(pivot).addScaledVector(arm,clearance);
   const facing=corridor?heading+side:heading;
   const lookDown=aimed?T.MathUtils.smoothstep(pitch,.52,1.12):0;
   const ahead=aimed?Math.min(2.6,clearance*.39)*(1-.79*lookDown):Math.min(corridor ? .92 : 2.25,clearance*.24);
   const shoulder=aimed?Math.min(.92,clearance*.18):corridor?0:Math.min(.55,clearance*.055);
   const dx=Math.sin(facing),dz=Math.cos(facing);
   focus.set(pivot.x+dx*ahead-dz*shoulder,pivot.y+(aimed?Math.min(.45,clearance*.10):0),pivot.z+dz*ahead+dx*shoulder);
   // Let the reticle rise above the horizon while keeping the camera boom above the traveller.
   if(pitch<boomPitch){
    const horizontal=Math.hypot(focus.x-camera.position.x,focus.z-camera.position.z);
    const elevation=Math.atan2(focus.y-camera.position.y,horizontal)+boomPitch-pitch;
    focus.y=camera.position.y+horizontal*Math.tan(elevation);
   }
   if(!street&&!aimed&&Math.abs(side)>.005)camera.up.copy(forward);
   else camera.up.set(0,1,0);
   if(street){
    const wantedFov=corridor?64:49+15*(1-T.MathUtils.smoothstep(clearance,2.7,5.5));
    const fov=corridor||reducedMotion?wantedFov:T.MathUtils.lerp(camera.fov,wantedFov,recovery);
    if(Math.abs(fov-camera.fov)>.015){camera.fov=fov;camera.updateProjectionMatrix();}
   }
   camera.lookAt(focus);camera.updateMatrixWorld();
  }
 };
}
