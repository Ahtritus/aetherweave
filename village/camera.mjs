// Heading uses the avatar's local +Z as forward, in both camera modes.
export function smoothAngle(current,target,dt,rate=12){
 const delta=Math.atan2(Math.sin(target-current),Math.cos(target-current));
 return current+delta*(1-Math.exp(-Math.max(0,dt)*rate));
}
export function followInput(heading,{forward=0,turn=0,strafe=0},dt){
 heading-=turn*dt*1.95;
 let x=Math.sin(heading)*forward-Math.cos(heading)*strafe;
 let z=Math.cos(heading)*forward+Math.sin(heading)*strafe;
 const length=Math.hypot(x,z);if(length>1){x/=length;z/=length;}
 return {heading,x,z,moving:length>0};
}
export function followPose(player,heading,distance=9.5,pitch=.46,elevation=0){
 const x=Math.sin(heading),z=Math.cos(heading),flat=distance*Math.cos(pitch);
 return {eye:{x:player.x-x*flat,y:(player.y||0)+1.45+distance*Math.sin(pitch),z:player.z-z*flat},
  look:{x:player.x+x*6,y:(player.y||0)+1.42+Math.tan(elevation)*14,z:player.z+z*6}};
}
