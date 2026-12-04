import * as T from '../node_modules/three/build/three.module.js';
import {paintInk,cloudPlate} from './manga-brush.mjs';

export const mangaEdition=typeof location!=='undefined'&&!location.pathname.endsWith('/manga.html')&&new URLSearchParams(location.search).get('art')!=='painted';
export const inkRamp=new T.DataTexture(new Uint8Array([9,18,33,68,129,203,245,255]),8,1,T.RedFormat);
inkRamp.needsUpdate=true;

const styled=new WeakSet(),brushes=new Map();
function inkMaterial(material){
 if(styled.has(material))return;
 styled.add(material);
 const previous=material.onBeforeCompile,cache=material.customProgramCacheKey();
 material.onBeforeCompile=shader=>{
  previous.call(material,shader);
  if(shader.fragmentShader.includes('#include <color_fragment>')){
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float paperValue=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
    diffuseColor.rgb=vec3(paperValue);
   `);
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    totalEmissiveRadiance=vec3(dot(totalEmissiveRadiance,vec3(.2126,.7152,.0722)));
   `);
  }else{
   // Environmental river and sky shaders own their complete fragment source.
   shader.fragmentShader=shader.fragmentShader.replace('#include <tonemapping_fragment>',
    'gl_FragColor.rgb=vec3(dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722)));\n#include <tonemapping_fragment>');
   if(!shader.fragmentShader.includes('#include <tonemapping_fragment>'))
    shader.fragmentShader=shader.fragmentShader.replace(/}\s*$/, 'gl_FragColor.rgb=vec3(dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722)));\n}');
  }
 };
 material.customProgramCacheKey=()=>cache+'/manga';
 material.needsUpdate=true;
}

export function drawnMaterial(color,kind){
 const brush=['wood','cloth','stone','slate','roof','mud','grass'].includes(kind)?kind:'paper';
 if(!brushes.has(brush))brushes.set(brush,paintInk(brush==='wood'?'bark':brush==='cloth'?'cloth':brush==='grass'?'ground':brush==='stone'?'stone':'paper'));
 const material=new T.MeshToonMaterial({color,gradientMap:inkRamp,map:brushes.get(brush),name:kind});
 material.userData.drawn=true;
 inkMaterial(material);
 return material;
}

export function bookInk(renderer){
 if(!mangaEdition)return {update(){}};
 renderer.toneMapping=T.NoToneMapping;
 const known=new WeakSet();
 const shader=new T.ShaderMaterial({
  uniforms:{clouds:{value:cloudPlate()},clock:{value:0},day:{value:1}},
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D clouds;uniform float clock,day;varying vec3 ray;
  void main(){vec3 d=normalize(ray);float v=texture2D(clouds,d.xz/(.48+max(0.,d.y))*.86+vec2(clock*.0016,0.)).r;
  gl_FragColor=vec4(vec3(mix(.085,mix(.87,v,smoothstep(.01,.29,d.y)),day)),1.);}`
 });
 const skies=new WeakMap();
 return {update(scene,camera,time,day=1){
  scene.traverse(object=>{
   if(known.has(object)&&!object.isLight)return;
   if(object.userData.aether)return;
   for(let p=object.parent;p;p=p.parent)if(p.userData.aether)return;
   if(object.isLight){
    object.color.setHex(0xffffff);
    if(object.isHemisphereLight){object.groundColor.setHex(0x424242);object.intensity=Math.min(object.intensity,.65);}
   }
   if(known.has(object))return;
   known.add(object);
   if(object.material)for(const material of [object.material].flat())inkMaterial(material);
  });
  if(scene.background?.isColor)scene.background.setScalar(.82*day+.055);
  if(scene.fog){scene.fog.color.setScalar(.77*day+.055);scene.fog.density=Math.max(.018,scene.fog.density);}
  let sky=skies.get(scene);
  if(!sky&&camera.isPerspectiveCamera){
   sky=new T.Mesh(new T.SphereGeometry(220,20,12),shader);sky.renderOrder=-20;sky.frustumCulled=false;
   sky.userData.aether=true;scene.add(sky);skies.set(scene,sky);
  }
  if(sky){sky.visible=camera.isPerspectiveCamera;sky.position.copy(camera.position);}
  shader.uniforms.clock.value=time;shader.uniforms.day.value=day;
 }};
}

// Keep batches inside the roof or room that owns visibility and doorway state.
export function batchBuilding(scope){
 if(!mangaEdition)return;
 scope.updateWorldMatrix(true,true);
 const inverse=scope.matrixWorld.clone().invert(),batches=new Map();
 scope.traverse(mesh=>{
  if(!mesh.isMesh||mesh.isInstancedMesh||mesh.children.length||Array.isArray(mesh.material)||mesh.material.transparent)return;
  const key=[mesh.material.uuid,mesh.castShadow,mesh.receiveShadow].join('/');
  if(!batches.has(key))batches.set(key,[]);
  batches.get(key).push(mesh);
 });
 const matrix=new T.Matrix4(),normalMatrix=new T.Matrix3(),point=new T.Vector3();
 for(const meshes of batches.values()){
  if(meshes.length<3)continue;
  const positions=[],normals=[],uvs=[],colors=[];
  for(const mesh of meshes){
   matrix.multiplyMatrices(inverse,mesh.matrixWorld);normalMatrix.getNormalMatrix(matrix);
   const geometry=mesh.geometry,attribute=geometry.attributes;
   const count=geometry.index?.count??attribute.position.count;
   for(let i=0;i<count;i++){
    const index=geometry.index?geometry.index.getX(i):i;
    point.fromBufferAttribute(attribute.position,index).applyMatrix4(matrix);
    positions.push(point.x,point.y,point.z);
    if(attribute.normal)point.fromBufferAttribute(attribute.normal,index).applyNormalMatrix(normalMatrix);
    else point.set(0,1,0);
    normals.push(point.x,point.y,point.z);
    uvs.push(attribute.uv?.getX(index)??0,attribute.uv?.getY(index)??0);
    colors.push(attribute.color?.getX(index)??1,attribute.color?.getY(index)??1,attribute.color?.getZ(index)??1);
   }
   mesh.removeFromParent();
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const first=meshes[0],batch=new T.Mesh(geometry,first.material);
  batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow;
  geometry.computeBoundingSphere();scope.add(batch);
 }
}
