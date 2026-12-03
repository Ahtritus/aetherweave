import * as T from '../node_modules/three/build/three.module.js';

const capacity=24;
const trailVertex=`
 attribute vec3 strokeTangent;
 attribute vec2 stroke;
 varying vec2 brush;
 uniform float width;
 void main(){
  vec3 normal=cross(strokeTangent,cameraPosition-position);
  if(dot(normal,normal)<.00001)normal=cross(strokeTangent,vec3(.8,.4,.2));
  vec3 point=position+normal*inversesqrt(max(.00001,dot(normal,normal)))*stroke.x*stroke.y*width;
  brush=stroke;
  gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
 }
`;
const trailFragment=`
 varying vec2 brush;
 uniform vec3 tint;
 uniform float opacity;
 void main(){
  float across=abs(brush.x);
  float marks=.84+.16*sin(brush.y*43.+across*7.);
  float edge=(1.-smoothstep(.18,1.,across))*marks;
  float core=1.-smoothstep(.03,.42,across);
  gl_FragColor=vec4(mix(tint,vec3(1.,.98,.91),core*.70),opacity*brush.y*edge);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`;

export function spellTrail({color,width,duration,opacity}){
 const geometry=new T.BufferGeometry(),position=new Float32Array(capacity*6),tangent=new Float32Array(capacity*6),stroke=new Float32Array(capacity*4);
 const attributes=[['position',position,3],['strokeTangent',tangent,3],['stroke',stroke,2]];
 for(const [name,values,size] of attributes)geometry.setAttribute(name,new T.BufferAttribute(values,size).setUsage(T.DynamicDrawUsage));
 const indices=[];
 for(let i=0;i<capacity-1;i++){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
 geometry.setIndex(indices);geometry.setDrawRange(0,0);
 const material=new T.ShaderMaterial({vertexShader:trailVertex,fragmentShader:trailFragment,transparent:true,side:T.DoubleSide,depthWrite:false,
  uniforms:{tint:{value:new T.Color(color)},width:{value:width},opacity:{value:opacity}}});
 const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;

 const history=Array.from({length:capacity},()=>({x:0,y:0,z:0,time:0}));
 let first=0,count=0;
 const at=index=>history[(first+index)%capacity];
 function update(point,time,reduced){
  mesh.visible=!reduced;
  if(reduced){first=count=0;geometry.setDrawRange(0,0);return;}
  const last=count?at(count-1):null;
  if(point&&(!last||time>last.time)){
   if(count===capacity){first=(first+1)%capacity;count--;}
   const sample=at(count++);sample.x=point.x;sample.y=point.y??1.1;sample.z=point.z;sample.time=time;
  }
  while(count>1&&time-at(0).time>duration){first=(first+1)%capacity;count--;}
  geometry.setDrawRange(0,Math.max(0,count-1)*6);
  for(let i=0;i<count;i++){
   const sample=at(i),older=at(Math.max(0,i-1)),newer=at(Math.min(count-1,i+1));
   const weight=Math.max(0,1-(time-sample.time)/duration);
   for(let side=0;side<2;side++){
    const vertex=i*2+side,p=vertex*3;
    position[p]=sample.x;position[p+1]=sample.y;position[p+2]=sample.z;
    tangent[p]=newer.x-older.x;tangent[p+1]=newer.y-older.y;tangent[p+2]=newer.z-older.z;
    stroke[vertex*2]=side*2-1;stroke[vertex*2+1]=weight;
   }
  }
  for(const [name] of attributes)geometry.attributes[name].needsUpdate=true;
  return count>1;
 }
 return {mesh,update};
}
