// Heading uses local +Z as forward.
export const eyeHeight=1.6;
export function lookVector(heading,elevation){
 const flat=Math.cos(elevation);
 return {dx:Math.sin(heading)*flat,dy:Math.sin(elevation),dz:Math.cos(heading)*flat};
}
export function groundAim(heading,elevation,height){
 const look=lookVector(heading,elevation);
 const distance=look.dy<-.005?Math.min(64,height/-look.dy):64;
 return {dx:look.dx*distance,dz:look.dz*distance};
}

export function walkingInput(heading,{forward=0,strafe=0}){
 let x=Math.sin(heading)*forward-Math.cos(heading)*strafe;
 let z=Math.cos(heading)*forward+Math.sin(heading)*strafe;
 const length=Math.hypot(x,z);if(length>1){x/=length;z/=length;}
 return {x,z,moving:length>0};
}
