/* ---------- real hair for the film ----------
   The game's fur (fur.js) is a stack of see-through layers, which is fast but fuzzy close up. Here every hair is its own thin curved
   ribbon, drawn in one instanced call: it follows the joints, lies along the combed coat, gathers in tufts with its neighbours, and is
   lit as a hair is, with a shine across it, darker roots and light coming through from behind. Too heavy for the fights, so film only.
   growHair(body,mask,{count,length,...}) wants the same _fur attribute and mask as growFur */
const pixelsOf=t=>{const c=document.createElement('canvas'),i=t.image;c.width=Math.min(1024,i.width);c.height=Math.min(1024,i.height);const q=c.getContext('2d');q.drawImage(i,0,0,c.width,c.height);const d=q.getImageData(0,0,c.width,c.height).data,w=c.width,h=c.height;return(u,v)=>d[((Math.min(h-1,(v-Math.floor(v))*h|0))*w+Math.min(w-1,(u-Math.floor(u))*w|0))*4]/255};
const HAIR_V=`#include <common>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
attribute vec3 aRoot,aNormal,aComb,aTuft,aWay;attribute vec4 aRnd;attribute vec3 aUv;
uniform sampler2D map,dmgMap,dmgWho;uniform vec4 dmgSide;uniform float glove;uniform vec3 gloveAt;uniform float length_,width,wide,high,time,lay,gather;uniform vec3 tint;
varying vec3 vCol,vN,vT,vP;varying float vAlong,vFogDepth,vEdge,vDeep,vLong;varying vec2 vR;
vec3 hair(float t,vec3 flow,float L){
  float wave=sin(t*(4.+5.*aRnd.x)+aRnd.y*6.3)*t;vec3 side=normalize(cross(aNormal,flow)+vec3(1e-4));
  return aRoot+L*(aNormal*(t*1.02-t*t*.50)+flow*(.22*t+.66*t*t)+side*wave*.055)+aTuft*gather*pow(t,1.25);}
void main(){
  float t=position.y,L=aUv.z*length_*(.72+.5*aRnd.z);
  /* none in a rip (damage.js paints the cotton there) or under the steel gloves (claws.js, the same frame as PAW) */
  float gone=0.;if(dot(dmgSide,vec4(1.))>.01){vec3 who=texture2D(dmgWho,aUv.xy).rgb,D=texture2D(dmgMap,aUv.xy).rgb;float d=dot(dmgSide,vec4(who,max(0.,1.-who.r-who.g-who.b)));if(d>D.g||d>D.r+.015+.13*aRnd.z*aRnd.z)gone=1.;}
  if(glove>.5){vec3 hp=vec3(abs(aRoot.x),aRoot.yz)-gloveAt;float gz=dot(hp,vec3(.743,-.557,.371)),gy=dot(hp,vec3(.498,.830,.249)),gx=dot(hp,vec3(-.447,0.,.894));if(length(vec2(gx-.04,gy+.04))<.2&&gz>-.05&&(gz<.02||gz<.05&&gy>.03))gone=1.;}
  vLong=smoothstep(.015,.075,L);
  vec3 stray=vec3(aRnd.x,aRnd.y,aRnd.w)-.5;float loose=step(.985,aRnd.w); // a few hairs stand away from the coat
  vec3 flow=aComb*lay+aWay+stray*(.26+.55*loose)+vec3(0.,-.22,0.)*t+.045*vec3(sin(time*1.6+aRoot.y*5.+aRoot.x*4.),0.,cos(time*1.2+aRoot.y*4.));
  flow-=aNormal*min(0.,dot(flow,aNormal)+.12);
  vec3 objectNormal=aNormal,p=hair(t,flow,L),q=hair(t+.03,flow,L)-p;
  #include <skinbase_vertex>
  mat4 sk=bindMatrixInverse*(skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW)*bindMatrix;
  vec4 mv=modelViewMatrix*(sk*vec4(p,1.));vT=normalize((modelViewMatrix*(sk*vec4(q,0.))).xyz);vN=normalize((modelViewMatrix*(sk*vec4(aNormal,0.))).xyz);
  float size=length(modelMatrix[0].xyz),w=width*size*wide*(1.-.82*t*t)*(.75+.5*aRnd.y),px=-mv.z*2./(projectionMatrix[1][1]*high); // never thinner than most of a pixel
  vec3 over=normalize(cross(vT,normalize(mv.xyz)));mv.xyz+=over*position.x*max(w,px*.8)*.5;
  gl_Position=projectionMatrix*mv;vP=-mv.xyz;vFogDepth=-mv.z;if(gone>.5)gl_Position=vec4(2.,2.,2.,1.);vAlong=t;vR=aRnd.zw;vEdge=position.x;
  vec3 c=texture2D(map,aUv.xy).rgb;float g=dot(c,vec3(.3,.59,.11));c*=tint*clamp(pow(g/.62,.75),.5,1.12);g=dot(c,vec3(.3,.59,.11)); // a little more contrast, so stripes survive the tufts
  vCol=mix(vec3(g),c,1.+.10*(aRnd.x-.5))*(.88+.24*aRnd.y)*(1.+.30*(aWay.x+aWay.z));
  vDeep=clamp(length(aTuft)*18.,0.,1.); // hairs at the edge of a tuft sit lower, in its shade
  vec3 transformedNormal=vN;vec4 worldPosition=modelMatrix*(sk*vec4(p+aNormal*.05,1.));
  #include <shadowmap_vertex>
}`;
const HAIR_F=`#include <common>
#include <packing>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
uniform vec3 fogColor;uniform float fogNear,fogFar,shine;
varying vec3 vCol,vN,vT,vP;varying float vAlong,vFogDepth,vEdge,vDeep,vLong;varying vec2 vR;
float lobe(vec3 T,vec3 H,float n){float d=dot(T,H);return smoothstep(-1.,0.,d)*pow(sqrt(max(0.,1.-d*d)),n);}
vec3 lit(vec3 col,vec3 L,vec3 I,vec3 T,vec3 N,vec3 V,float sh){
  float nl=dot(N,L),wrap=clamp((nl+.55)/1.55,0.,1.),tl=dot(T,L),round=sqrt(max(0.,1.-tl*tl)),open=mix(wrap,1.,.12)*mix(1.,sh,smoothstep(-.1,.25,nl));
  vec3 H=normalize(L+V);float j=(vR.x-.5)*.16;
  vec3 s=vec3(1.,.97,.92)*lobe(normalize(T+N*(-.10+j)),H,70.)*.16+col*lobe(normalize(T+N*(.16+j)),H,14.)*.34;
  float back=pow(clamp(dot(-V,L)*.5+.5,0.,1.),3.)*pow(1.-abs(dot(N,V)),2.)*vAlong;
  return I*(col*(wrap*mix(1.,sh,smoothstep(-.1,.2,nl))*mix(.72,1.,round))+s*shine*open*wrap*mix(.35,1.,vAlong)+col*back*.55*sh);}
void main(){
  vec3 T=normalize(vT),N=normalize(vN),V=normalize(vP),sum=vec3(0.);N=normalize(N+T*.22);
  float t=vAlong,shade=mix(.56,1.08,smoothstep(0.,.62,t))*mix(1.05,.76,vDeep*vDeep*(1.-t*.55)); // light does not reach the roots
  shade=mix(mix(.9,1.03,t),shade,vLong); // short hair on the muzzle and ears hides less light
  vec3 col=pow(vCol,vec3(mix(1.2,.90,t)))*mix(.96,1.06,t);
  GeometricContext geometry;geometry.position=-vP;geometry.normal=N;geometry.viewDir=V;IncidentLight dl;float sh;
  #if NUM_SPOT_LIGHTS>0
  {SpotLight s=spotLights[0];getSpotDirectLightIrradiance(s,geometry,dl);sh=1.;
   #if defined(USE_SHADOWMAP)&&NUM_SPOT_LIGHT_SHADOWS>0
   SpotLightShadow k=spotLightShadows[0];sh=receiveShadow?getShadow(spotShadowMap[0],k.shadowMapSize,k.shadowBias-.0004,k.shadowRadius*2.,vSpotShadowCoord[0]):1.;
   #endif
   sum+=lit(col,dl.direction,dl.color,T,N,V,sh);}
  #endif
  #if NUM_DIR_LIGHTS>0
  for(int i=0;i<NUM_DIR_LIGHTS;i++)sum+=lit(col,directionalLights[i].direction,directionalLights[i].color,T,N,V,1.);
  #endif
  #if NUM_HEMI_LIGHTS>0
  for(int i=0;i<NUM_HEMI_LIGHTS;i++)sum+=col*mix(hemisphereLights[i].groundColor,hemisphereLights[i].skyColor,.5+.5*dot(N,hemisphereLights[i].direction));
  #endif
  sum=max(vec3(0.),(sum+ambientLightColor*col)*shade*(1.-.18*vEdge*vEdge));if(!(dot(sum,vec3(1.))<60.))sum=col*.5;
  float m=max(max(sum.r,sum.g),sum.b);if(m>.62)sum*=(.62+.38*(1.-exp(-(m-.62)/.38)))/m; // strong light rolls off instead of burning out
  gl_FragColor=vec4(mix(sum,fogColor,smoothstep(fogNear,fogFar,vFogDepth)),1.);
}`;
/* shape(x,y,z,n) returns how long the coat is there (1 is the model's own length) */
function growHair(body,mask,{count=80000,length=1,width=.0046,lay=1,gather=.46,tufts=42,segments=5,shape=()=>1,tint=1.32,seed=11}={}){
  const g=body.geometry,A=g.attributes,ix=g.index.array,room=pixelsOf(mask);let s=seed;const rnd1=()=>{s=s+0x6D2B79F5|0;let q=Math.imul(s^s>>>15,1|s);q=q+Math.imul(q^q>>>7,61|q)^q;return((q^q>>>14)>>>0)/4294967296};
  const V=(a,i,o)=>o.set(a.getX(i),a.getY(i),a.getZ(i)),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),n=new THREE.Vector3(),m=new THREE.Vector3(),sum=[],tri=[];let total=0;
  for(let i=0;i<ix.length;i+=3){const[x,y,z]=[ix[i],ix[i+1],ix[i+2]],f=(A._fur.getW(x)+A._fur.getW(y)+A._fur.getW(z))/3;if(f<.003||x===y||y===z)continue;V(A.position,x,a);V(A.position,y,b).sub(a);V(A.position,z,c).sub(a);total+=b.cross(c).length();sum.push(total);tri.push(i)}
  const P=new Float32Array(count*3),N=new Float32Array(count*3),C=new Float32Array(count*3),T=new Float32Array(count*3),W=new Float32Array(count*3),U=new Float32Array(count*3),R=new Float32Array(count*4),J=new Uint16Array(count*4),K=new Float32Array(count*4),un=A.skinWeight.normalized?1/255:1;let k=0;
  for(let tries=0;k<count&&tries<count*4;tries++){const pick=rnd1()*total;let lo=0,hi=sum.length-1;while(lo<hi){const q=lo+hi>>1;if(sum[q]<pick)lo=q+1;else hi=q}
    const v=[ix[tri[lo]],ix[tri[lo]+1],ix[tri[lo]+2]],r=Math.sqrt(rnd1()),e=rnd1(),w=[1-r,r*(1-e),r*e],mixed=(at,o)=>{o.set(0,0,0);for(let i=0;i<3;i++)o.addScaledVector(V(at,v[i],m),w[i]);return o};
    let u=0,z=0,f=0;for(let i=0;i<3;i++){u+=A.uv.getX(v[i])*w[i];z+=A.uv.getY(v[i])*w[i];f+=A._fur.getW(v[i])*w[i]}
    const ro=room(u,z);if(ro<.08)continue;mixed(A.position,a);mixed(A.normal,n).normalize();mixed(A._fur,c);c.addScaledVector(n,-c.dot(n));if(c.lengthSq()<1e-6)c.set(0,-1,0).addScaledVector(n,n.y);c.normalize();
    const L=f*Math.min(1,.25+ro*2.6)*shape(a.x,a.y,a.z,n);if(L<.004)continue;
    a.toArray(P,k*3);n.toArray(N,k*3);c.toArray(C,k*3);U.set([u,z,L],k*3);R.set([rnd1(),rnd1(),rnd1(),rnd1()],k*4);
    const B=new Map();for(let i=0;i<3;i++)for(let q=0;q<4;q++){const x=A.skinWeight.array[v[i]*4+q]*un*w[i];if(x>0){const j=A.skinIndex.array[v[i]*4+q];B.set(j,(B.get(j)||0)+x)}}
    const top=[...B].sort((p,q)=>q[1]-p[1]).slice(0,4),all=top.reduce((p,q)=>p+q[1],0);top.forEach(([j,x],q)=>{J[k*4+q]=j;K[k*4+q]=x/all});k++}
  /* tufts: each hair leans to the nearest of a smaller number of leading hairs, and each tuft has its own way of lying */
  const lead=Math.max(1,k/tufts|0),cell=.065,grid=new Map(),key=(x,y,z)=>(x+40)*10000+(y+40)*100+z+40,at=i=>[Math.floor(P[i*3]/cell),Math.floor(P[i*3+1]/cell),Math.floor(P[i*3+2]/cell)];
  for(let i=0;i<lead;i++){const q=key(...at(i));grid.has(q)?grid.get(q).push(i):grid.set(q,[i])}
  const way=i=>{const h=j=>{const x=Math.sin(i*12.9898+j*78.233)*43758.5453;return x-Math.floor(x)-.5},x=P[i*3],y=P[i*3+1],z=P[i*3+2];return[h(1)*.62+.22*Math.sin(x*9+y*7),h(2)*.5+.16*Math.sin(y*8+z*6),h(3)*.62+.22*Math.sin(z*9-y*5)]};
  for(let i=0;i<k;i++){const[x,y,z]=at(i);let best=-1,bd=.0042;for(let p=-1;p<2;p++)for(let q=-1;q<2;q++)for(let r=-1;r<2;r++)for(const j of grid.get(key(x+p,y+q,z+r))||[]){const d=(P[i*3]-P[j*3])**2+(P[i*3+1]-P[j*3+1])**2+(P[i*3+2]-P[j*3+2])**2;if(d<bd&&N[i*3]*N[j*3]+N[i*3+1]*N[j*3+1]+N[i*3+2]*N[j*3+2]>.5){bd=d;best=j}}
    if(best>=0){for(let q=0;q<3;q++)T[i*3+q]=P[best*3+q]-P[i*3+q];W.set(way(best),i*3);U[i*3+2]*=.78+.44*Math.abs(Math.sin(best*7.13))}else W.set(way(i),i*3)}
  const G=new THREE.InstancedBufferGeometry(),pos=[],id=[];for(let i=0;i<=segments;i++){const t=i/segments;pos.push(-1,t,0,1,t,0);if(i<segments){const q=i*2;id.push(q,q+1,q+2,q+1,q+3,q+2)}}
  G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setIndex(id);const add=(name,ar,n)=>G.setAttribute(name,new THREE.InstancedBufferAttribute(ar.subarray(0,k*n),n));
  add('aRoot',P,3);add('aNormal',N,3);add('aComb',C,3);add('aTuft',T,3);add('aWay',W,3);add('aUv',U,3);add('aRnd',R,4);add('skinIndex',J,4);add('skinWeight',K,4);G.instanceCount=k;
  const u=THREE.UniformsUtils.merge([THREE.UniformsLib.lights,THREE.UniformsLib.fog]);Object.assign(u,{map:{value:body.material.map},length_:{value:length},width:{value:width},wide:{value:1},high:{value:720},time:{value:0},lay:{value:lay},gather:{value:gather},shine:{value:1},dmgMap:{value:null},dmgWho:{value:null},dmgSide:{value:new THREE.Vector4(0,0,0,0)},glove:{value:0},gloveAt:{value:new THREE.Vector3()},tint:{value:new THREE.Color(tint,tint,tint)}});
  const M=new THREE.ShaderMaterial({uniforms:u,vertexShader:HAIR_V,fragmentShader:HAIR_F,lights:true,fog:true,side:THREE.DoubleSide,skinning:true}),h=new THREE.SkinnedMesh(G,M);h.bind(body.skeleton,body.bindMatrix);h.frustumCulled=false;h.receiveShadow=true;body.add(h);
  const size=new THREE.Vector2(),p1=new THREE.Vector3();
  return{mesh:h,uniforms:u,count:k,
    /* fewer, wider hairs when small on screen */
    fit(cam,high){ren.getDrawingBufferSize(size);if(high)size.y=high;u.high.value=size.y;p1.setFromMatrixPosition(body.skeleton.bones[0].matrixWorld);const tall=size.y*2.1/(2*Math.tan(cam.fov*DEG/2)*Math.max(1,p1.distanceTo(cam.position))),q=clamp(tall/620,.12,1);G.instanceCount=Math.round(k*q);u.wide.value=1/Math.sqrt(q)}}}
