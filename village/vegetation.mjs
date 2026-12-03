const winds=new WeakMap();
const windSource=`
 vec2 windField(vec2 point,float time) {
  float swell=sin(dot(point,vec2(.17,.11))-time*1.4);
  float drift=sin(dot(point,vec2(-.08,.23))-time*.88);
  float gust=.35+.24*swell+.16*drift;
  return vec2(gust,.46*gust+.15*sin(point.y*.19-time*1.12));
 }
`;

export function windFor(scene){
 if(!winds.has(scene))winds.set(scene,{value:0});
 return winds.get(scene);
}

export function updateWind(scene,time,reduced){windFor(scene).value=reduced?0:time;}

export function grassWind(shader,time,waves){
 shader.uniforms.foliageTime=time;
 const count=waves.length;
 if(count)shader.uniforms.groundWaves={value:waves};
 shader.vertexShader=`uniform float foliageTime;\n${count?`uniform vec4 groundWaves[${count}];`:''}\n${windSource}`+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  vec2 stem=instanceMatrix[3].xz;
  vec2 bend=windField(stem,foliageTime)*.92;
  ${count?`for (int i=0;i<${count};i++) {
   vec4 wave=groundWaves[i];
   vec2 away=stem-wave.xy;
   float reach=length(away);
   float front=1.0-smoothstep(.02,.65,abs(reach-wave.z));
   bend+=away/max(.01,reach)*front*wave.w;
  }`:''}
  vec2 axisX=instanceMatrix[0].xz,axisZ=instanceMatrix[2].xz;
  transformed.xz+=vec2(dot(bend,axisX)/max(.01,dot(axisX,axisX)),dot(bend,axisZ)/max(.01,dot(axisZ,axisZ)))*position.y*position.y;
 `);
}

export function movingLeaves(material,time,individual){
 material.customProgramCacheKey=()=>individual?'paint-leaves':'paint-boughs';
 material.onBeforeCompile=shader=>{
  shader.uniforms.foliageTime=time;
  shader.vertexShader='uniform float foliageTime;\n'+windSource+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec2 stem=instanceMatrix[3].xz;
   vec2 gust=windField(stem,foliageTime);
   vec3 delta=vec3(0.);
   ${individual?`float flutter=sin(stem.x*5.1+stem.y*3.7+foliageTime*4.1);
   delta.y+=flutter*position.x*.07;`:`float flutter=0.;`}
   delta.xz+=(gust+vec2(flutter*.045,0.))*min(.42,instanceMatrix[3].y*.045);
   vec3 ax=instanceMatrix[0].xyz,ay=instanceMatrix[1].xyz,az=instanceMatrix[2].xyz;
   transformed+=vec3(dot(delta,ax)/max(.001,dot(ax,ax)),dot(delta,ay)/max(.001,dot(ay,ay)),dot(delta,az)/max(.001,dot(az,az)));
  `);
 };
}

export function foliageBand(distance,current,detail=1){
 const near=17+detail*6,far=33+detail*10,margin=2;
 if(distance<near+(current===2?margin:-margin))return 2;
 return distance<far+(current>0?margin:-margin)?1:0;
}
