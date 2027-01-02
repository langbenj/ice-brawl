// Shell fur for Three.js r128. growFur(mesh,mask,options) adds layered strands to a mesh whose geometry has a
// _fur attribute (xyz = comb direction, w = length). The mask texture says how long the hair is at each spot.
// Every layer is drawn in one instanced call. The returned object has uniforms to animate: bend, time, length.
// `kin` is the fur of another copy of the same model: its buffers are shared, only the uniforms and the number of layers are this one's own.
/* add to a material's shader, after whatever was added before. Materials with the same key share one program */
const wrapMat=(m,key,u,fn)=>{const old=m.onBeforeCompile;m.onBeforeCompile=(p,r)=>{old.call(m,p,r);Object.assign(p.uniforms,u);fn(p)};m.customProgramCacheKey=()=>key;m.needsUpdate=true};
/* dye a hoodie: where the green of the fur mask is 1, the cloth keeps its light and dark but takes the colour `tint`. Must be the last wrap of a body, so that
   the dye goes on before rips and stuffing are painted */
const dyeBody=(m,mask,tint)=>wrapMat(m,m.customProgramCacheKey().slice(0,60)+' dyed',{hoodMask:{value:mask},hoodTint:{value:tint}},p=>{p.fragmentShader=p.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 hoodTint;uniform sampler2D hoodMask;')
  .replace('#include <map_fragment>','#include <map_fragment>\n{float h=texture2D(hoodMask,vUv).g;diffuseColor.rgb=mix(diffuseColor.rgb,hoodTint*dot(diffuseColor.rgb,vec3(.3,.59,.11))/.165,h);}')});
const NOISE=`vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i).x,h3(i+vec3(1,0,0)).x,f.x),mix(h3(i+vec3(0,1,0)).x,h3(i+vec3(1,1,0)).x,f.x),f.y),mix(mix(h3(i+vec3(0,0,1)).x,h3(i+vec3(1,0,1)).x,f.x),mix(h3(i+vec3(0,1,1)).x,h3(i+vec3(1,1,1)).x,f.x),f.y),f.z);}`;
function growFur(mesh,mask,{layers=28,density=215,thick=1,kin=null}={}){
  const g=mesh.geometry,f=g.attributes._fur,ix=g.index.array,keep=[],from=kin?kin.shell.geometry:g;if(kin)layers=kin.max;
  if(!kin)for(let i=0;i<ix.length;i+=3)if(f.getW(ix[i])>.003||f.getW(ix[i+1])>.003||f.getW(ix[i+2])>.003)keep.push(ix[i],ix[i+1],ix[i+2]);
  const s=new THREE.InstancedBufferGeometry();for(const k in from.attributes)s.setAttribute(k,from.attributes[k]);s.setIndex(kin?from.index:keep);
  if(!kin)s.setAttribute('layer',new THREE.InstancedBufferAttribute(Float32Array.from({length:layers},(_,i)=>(i+1)/layers),1));s.instanceCount=layers;
  mask.flipY=false;
  const u={furMask:{value:mask},density:{value:density},thick:{value:thick},furLength:{value:1},bend:{value:new THREE.Vector3()},time:{value:0},glow:{value:.5},span:{value:1},shag:{value:1},glove:{value:0},gloveAt:{value:new THREE.Vector3()},gloveTurn:{value:new THREE.Matrix3()},gloveMid:{value:new THREE.Vector2()},yarn:{value:0}};
  const m=new THREE.MeshStandardMaterial({map:mesh.material.map,roughness:1,metalness:0,side:THREE.FrontSide,skinning:!!mesh.isSkinnedMesh});m.alphaToCoverage=true;
  m.onBeforeCompile=p=>{Object.assign(p.uniforms,u);
    p.vertexShader=p.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 _fur;attribute float layer;uniform vec3 bend;uniform float time,furLength,span,shag;
varying vec3 vRoot,vRootN,vComb;varying float vLayer,vShag;
${NOISE}`).replace('#include <begin_vertex>',`
float h=layer*span,len=_fur.w*furLength;
// where the coat is shaggy: cheek ruffs, back of the head and a tuft on the crown. Face and ears stay short
float ax=abs(position.x),head=smoothstep(.10,.2,position.y)*(1.-smoothstep(.5,.6,ax)),face=smoothstep(.22,.4,position.z)*(1.-smoothstep(.3,.42,ax)),ear=smoothstep(.72,.8,position.y)*smoothstep(.14,.22,ax);
float ruff=smoothstep(.2,.34,ax)*(1.-smoothstep(.42,.62,position.y)),crown=(1.-smoothstep(.06,.2,ax))*smoothstep(.74,.84,position.y),back=1.-smoothstep(-.1,.25,position.z);
float wild=head*(1.-face*.85)*(1.-ear);vShag=shag*mix(.45,1.,wild);vComb=_fur.xyz;
len*=1.+shag*(wild*(.7+1.5*ruff+.85*crown+.5*back)+.25*(1.-head))*mix(.25,1.75,smoothstep(.2,.8,ns(position*11.+3.)));
vLayer=h;vRoot=position;vRootN=normal;
vec3 lean=_fur.xyz*(.95+.9*wild*shag*(1.-crown))+shag*wild*(ruff*vec3(sign(position.x)*.5,-.7,-.2)+crown*vec3(0.,.15,-.1))+bend+shag*(.25+wild*.75)*1.3*(vec3(ns(position*8.+11.),ns(position*8.+31.),ns(position*8.+53.))-.5)+.10*vec3(sin(time*1.7+position.y*6.+position.x*4.),0.,cos(time*1.3+position.y*5.));
lean-=normal*min(0.,dot(lean,normal)); // never push hair into the skin
vec3 grow=normal*h+lean*h*h;
vec3 transformed=position+normalize(grow+1e-5)*h*len;`);
    p.fragmentShader=p.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D furMask;uniform float density,thick,glow,glove,yarn;uniform vec3 gloveAt;uniform mat3 gloveTurn;uniform vec2 gloveMid;varying vec3 vRoot,vRootN,vComb;varying float vLayer,vShag;float vStrand;
${NOISE}`)
    .replace('#include <map_fragment>',`#include <map_fragment>
float room=texture2D(furMask,vUv).r;if(room<.05)discard;
// yarn has no coat: only a few loose fibres, which vanish once they are smaller than a pixel
if(yarn>.5&&length(fwidth(vRoot))*density>1.3)discard;
// no hair under the steel gloves (claws.js), measured along, above and across the paw
if(glove>.5){vec3 hp=(vec3(abs(vRoot.x),vRoot.yz)-gloveAt)*gloveTurn;if(length(hp.xy-gloveMid)<.2&&hp.z>-.05&&(hp.z<.02||hp.z<.05&&hp.y>.03))discard;}
// far away a strand is smaller than a pixel: blend to a smooth coat instead of sparkling
float far=.8*smoothstep(.9,2.8,length(fwidth(vRoot))*density);
vec3 N0=normalize(vRootN),q=vRoot*density;
// clumps: strands lean together in small tufts, more so near the tips
vec3 tuft=vec3(ns(vRoot*26.),ns(vRoot*26.+19.),ns(vRoot*26.+47.))-.5;q+=tuft*vLayer*vLayer*3.2;
vec3 c=floor(q),d=fract(q)-.5-(h3(c+7.)-.5)*.45;d-=N0*dot(d,N0);
vec3 rnd=mix(h3(c),vec3(.5),far);// locks: hair stands in tufts that narrow towards the tip, with short hair between them
// and stretched along the way the coat is combed, so they read as streaks
vec3 cb=normalize(vComb+1e-4),hc=vRoot-vec3(0.,.5,.05),sq=vRoot-cb*dot(cb,hc)*.72;
float lk=.55*ns(sq*27.+5.)+.45*ns(sq*58.+9.),locks=mix(.42,1.2,smoothstep(.2,.78,lk));
float top=(.55+.45*rnd.x)*mix(.72+.56*ns(vRoot*17.+5.),locks,vShag)*smoothstep(.02,.25,room);top=min(top,1.);
float t=vLayer/top,rad=mix(.62*thick*(1.-.8*t*t),1.,far*step(t,.8)),dist=length(d),aa=max(fwidth(dist),.06);
if(yarn>.5){if(h3(c).z>.4)discard;rad=.2;}
float a=(1.-smoothstep(rad-aa,rad+aa,dist))*step(t,1.)*(1.-.55*yarn);if(a<.15)discard;
vStrand=t;diffuseColor.a=a;
if(yarn>.5)diffuseColor.rgb*=1.15;else diffuseColor.rgb*=mix(1.,mix(.58,1.2,smoothstep(0.,mix(.9,.5,far),vLayer)),smoothstep(.05,.4,room))*(.86+.28*rnd.y)*(.9+.2*ns(vRoot*26.));`)
    // light wraps softly around fur, and the edges catch the light
    .replace('#include <dithering_fragment>',`float rim=pow(1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.),2.5);
gl_FragColor.rgb+=diffuseColor.rgb*rim*glow*vLayer*vLayer*.6;
#include <dithering_fragment>`)};
  const shell=mesh.isSkinnedMesh?new THREE.SkinnedMesh(s,m):new THREE.Mesh(s,m);if(mesh.isSkinnedMesh)shell.bind(mesh.skeleton,mesh.bindMatrix);shell.frustumCulled=false;shell.receiveShadow=true;mesh.add(shell);
  return{shell,max:layers,bend:u.bend.value,uniforms:u,get layers(){return s.instanceCount},set layers(n){s.instanceCount=Math.min(n,layers);u.span.value=layers/s.instanceCount}};
}
