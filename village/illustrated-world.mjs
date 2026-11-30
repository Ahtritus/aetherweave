import * as T from '../node_modules/three/build/three.module.js';
import {box,round,tube} from './art.mjs';

const skyVertex=`
 varying vec3 direction;
 void main(){
  direction=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
 }
`;
const skyFragment=`
 uniform float daylight;
 uniform float clock;
 varying vec3 direction;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 uv){
  vec2 i=floor(uv),f=fract(uv);f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
 }
 float cloud(vec2 p){
  return .56*noise(p)+.26*noise(p*2.12)+.12*noise(p*4.53)+.06*noise(p*9.18);
 }
 void main(){
  vec3 ray=normalize(direction);
  float height=max(ray.y,0.0);
  vec3 horizon=mix(vec3(.091,.105,.176),vec3(.82,.62,.46),daylight);
  vec3 zenith=mix(vec3(.012,.022,.06),vec3(.095,.24,.34),daylight);
  vec3 sky=mix(horizon,zenith,smoothstep(0.0,.65,height));
  vec2 uv=ray.xz/(.23+height)*2.2+vec2(clock*.008,0.);
  float density=cloud(uv);
  float banks=smoothstep(.45,.68,density)*smoothstep(.008,.10,height);
  vec3 mist=mix(vec3(.16,.17,.24),mix(vec3(.36,.44,.49),vec3(1.0,.77,.57),smoothstep(.47,.78,density)),daylight);
  gl_FragColor=vec4(mix(sky,mist,banks*.82),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`;

export function paintedSky(scene){
 const material=new T.ShaderMaterial({
  uniforms:{daylight:{value:1},clock:{value:0}},vertexShader:skyVertex,fragmentShader:skyFragment,
  side:T.BackSide,depthWrite:false,fog:false
 });
 const dome=new T.Mesh(new T.SphereGeometry(275,32,18),material);
 dome.frustumCulled=false;dome.renderOrder=-10;scene.add(dome);
 return (camera,daylight,time)=>{
  dome.position.copy(camera.position);
  material.uniforms.daylight.value=daylight;
  material.uniforms.clock.value=time;
 };
}

export function distantRidges(scene){
 // Two overlapping ridges keep the valley enclosed as the camera orbits.
 for(let layer=0;layer<2;layer++){
  const vertices=[],colors=[],indices=[],count=140,radius=135+layer*38;
  const rock=new T.Color(layer===0?0x657b77:0x87939c);
  for(let n=0;n<=count;n++){
   const a=n/count*Math.PI*2;
   const peak=12+layer*15+8*Math.sin(a*10+layer)+6*Math.sin(a*17-1)+3*Math.cos(a*31);
   const x=Math.cos(a)*radius,z=Math.sin(a)*radius;
   vertices.push(x,-2,z,x,peak,z);
   colors.push(rock.r*.7,rock.g*.78,rock.b*.82,rock.r,rock.g,rock.b);
   if(n>0){const i=n*2;indices.push(i-2,i-1,i,i-1,i+1,i);}
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  scene.add(new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
 }
}

export function animateResident(group,rig,traveller=false){
 const rest=rig.legs.map(leg=>leg.position.y);
 const coat=traveller&&travelCloak(group);
 if(coat){
  const pack=box(coat,0x6b4d3d,0,1.01,-.55,.44,.47,.20);
  pack.rotation.z=-.07;
  const roll=tube(coat,0x9f825d,0,1.26,-.57,.109,.58);
  roll.rotation.z=Math.PI/2;
  for(const side of [-1,1]){
   box(coat,0x4e3d34,side*.15,1.04,-.67,.045,.39,.045);
   round(coat,0xe1b573,side*.15,.99,-.70,.045,.06,.023);
  }
 }
 return {update(camera,heading,walking,time){
  const pace=time*9,step=walking?Math.sin(pace):0;
  for(let index=0;index<rig.legs.length;index++){
   const sign=index===0?1:-1;
   rig.legs[index].rotation.x=step*sign*.5;
   rig.legs[index].position.y=rest[index]+Math.max(0,step*sign)*.044;
   rig.arms[index].rotation.x=-step*sign*.26;
  }
  if(coat)coat.rotation.x=Math.sin(time*2.6)*.025-(walking?.09:0);
 }};
}

function travelCloak(group){
 const vertices=[],indices=[],columns=18;
 for(let row=0;row<=8;row++){
  const t=row/8;
  for(let i=0;i<=columns;i++){
   const angle=(i/columns-.5)*3.85;
   const radius=.34+.24*t+.027*Math.cos(angle*9)*t;
   vertices.push(Math.sin(angle)*radius,1.44-t*.92+.12*t*Math.abs(angle),-Math.cos(angle)*radius-.10*t);
   if(i&&row){const j=row*(columns+1)+i;indices.push(j,j-1,j-columns-1,j-1,j-columns-2,j-columns-1);}
  }
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geometry.setIndex(indices);geometry.computeVertexNormals();
 const coat=new T.Mesh(geometry,new T.MeshStandardMaterial({color:0x2d6061,roughness:.91,side:T.DoubleSide}));
 coat.castShadow=true;coat.receiveShadow=true;group.add(coat);return coat;
}
