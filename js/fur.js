// Shell fur for Three.js r128. growFur(mesh,mask,options) adds layered strands to a mesh whose geometry has a
// _fur attribute (xyz = comb direction, w = length). The mask texture says how long the hair is at each spot.
// Every layer is drawn in one instanced call. The returned object has uniforms to animate: bend, time, length.
function growFur(mesh,mask,{layers=28,density=215,thick=1,ref=.058}={}){
  const g=mesh.geometry,f=g.attributes._fur,ix=g.index.array,keep=[];
  for(let i=0;i<ix.length;i+=3)if(f.getW(ix[i])>.003||f.getW(ix[i+1])>.003||f.getW(ix[i+2])>.003)keep.push(ix[i],ix[i+1],ix[i+2]);
  const s=new THREE.InstancedBufferGeometry();for(const k in g.attributes)s.setAttribute(k,g.attributes[k]);s.setIndex(keep);
  s.setAttribute('layer',new THREE.InstancedBufferAttribute(Float32Array.from({length:layers},(_,i)=>(i+1)/layers),1));s.instanceCount=layers;
  mask.flipY=false;
  const u={furMask:{value:mask},density:{value:density},thick:{value:thick},furLength:{value:1},bend:{value:new THREE.Vector3()},time:{value:0},glow:{value:.5},span:{value:1}};
  const m=new THREE.MeshStandardMaterial({map:mesh.material.map,roughness:1,metalness:0,side:THREE.FrontSide,skinning:!!mesh.isSkinnedMesh});m.alphaToCoverage=true;
  m.onBeforeCompile=p=>{Object.assign(p.uniforms,u);
    p.vertexShader=p.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 _fur;attribute float layer;uniform vec3 bend;uniform float time,furLength,span;
varying vec3 vRoot,vRootN;varying float vLayer;`).replace('#include <begin_vertex>',`
float h=layer*span,len=_fur.w*furLength;vLayer=h;vRoot=position;vRootN=normal;
vec3 lean=_fur.xyz*.95+bend+.10*vec3(sin(time*1.7+position.y*6.+position.x*4.),0.,cos(time*1.3+position.y*5.));
lean-=normal*min(0.,dot(lean,normal)); // never push hair into the skin
vec3 grow=normal*h+lean*h*h;
vec3 transformed=position+normalize(grow+1e-5)*h*len;`);
    p.fragmentShader=p.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D furMask;uniform float density,thick,glow;varying vec3 vRoot,vRootN;varying float vLayer;float vStrand;
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i).x,h3(i+vec3(1,0,0)).x,f.x),mix(h3(i+vec3(0,1,0)).x,h3(i+vec3(1,1,0)).x,f.x),f.y),mix(mix(h3(i+vec3(0,0,1)).x,h3(i+vec3(1,0,1)).x,f.x),mix(h3(i+vec3(0,1,1)).x,h3(i+vec3(1,1,1)).x,f.x),f.y),f.z);}`)
    .replace('#include <map_fragment>',`#include <map_fragment>
float room=texture2D(furMask,vUv).r;if(room<.05)discard;
// far away a strand is smaller than a pixel: blend to a smooth coat instead of sparkling
float far=.8*smoothstep(.9,2.8,length(fwidth(vRoot))*density);
vec3 N0=normalize(vRootN),q=vRoot*density;
// clumps: strands lean together in small tufts, more so near the tips
vec3 tuft=vec3(ns(vRoot*26.),ns(vRoot*26.+19.),ns(vRoot*26.+47.))-.5;q+=tuft*vLayer*vLayer*3.2;
vec3 c=floor(q),d=fract(q)-.5-(h3(c+7.)-.5)*.45;d-=N0*dot(d,N0);
vec3 rnd=mix(h3(c),vec3(.5),far);float top=(.55+.45*rnd.x)*(.72+.56*ns(vRoot*17.+5.))*smoothstep(.02,.25,room);top=min(top,1.);
float t=vLayer/top,rad=mix(.62*thick*(1.-.8*t*t),1.,far*step(t,.8)),dist=length(d),aa=max(fwidth(dist),.06);
float a=(1.-smoothstep(rad-aa,rad+aa,dist))*step(t,1.);if(a<.15)discard;
vStrand=t;diffuseColor.a=a;
diffuseColor.rgb*=mix(1.,mix(.58,1.2,smoothstep(0.,mix(.9,.5,far),vLayer)),smoothstep(.05,.4,room))*(.86+.28*rnd.y)*(.9+.2*ns(vRoot*26.));`)
    // light wraps softly around fur, and the edges catch the light
    .replace('#include <dithering_fragment>',`float rim=pow(1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.),2.5);
gl_FragColor.rgb+=diffuseColor.rgb*rim*glow*vLayer*vLayer*.6;
#include <dithering_fragment>`)};
  const shell=mesh.isSkinnedMesh?new THREE.SkinnedMesh(s,m):new THREE.Mesh(s,m);if(mesh.isSkinnedMesh)shell.bind(mesh.skeleton,mesh.bindMatrix);shell.frustumCulled=false;shell.receiveShadow=true;mesh.add(shell);
  return{shell,bend:u.bend.value,uniforms:u,get layers(){return s.instanceCount},set layers(n){s.instanceCount=Math.min(n,layers);u.span.value=layers/s.instanceCount}};
}
