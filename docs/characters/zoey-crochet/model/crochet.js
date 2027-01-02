// yarnUp(renderer, mesh): finishes the Meshy crochet kitten as real yarn. Her stitches are in the shape itself, so this shades the gaps between them, corrects the
// colours (Meshy turns the grey yarn blades and gold thread into black metal), sews the back lacing properly and adds a thin halo of loose cotton fibres.
// Everything works in her own space: feet at y 0, about 1.9 tall, face towards +z.
const PNOISE=`vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i).x,h3(i+vec3(1,0,0)).x,f.x),mix(h3(i+vec3(0,1,0)).x,h3(i+vec3(1,1,0)).x,f.x),f.y),mix(mix(h3(i+vec3(0,0,1)).x,h3(i+vec3(1,0,1)).x,f.x),mix(h3(i+vec3(0,1,1)).x,h3(i+vec3(1,1,1)).x,f.x),f.y),f.z);}`;
// how deep each point lies under the smoothed surface: above 0 in the gaps between stitches, below 0 on top of a loop
function yarnDepth(g,rounds=4){const p=g.attributes.position.array,n=g.attributes.normal.array,N=p.length/3,id=new Int32Array(N),seen=new Map();let m=0;
  for(let i=0;i<N;i++){const k=Math.round(p[i*3]*2e4)+','+Math.round(p[i*3+1]*2e4)+','+Math.round(p[i*3+2]*2e4);let v=seen.get(k);if(v===undefined)seen.set(k,v=m++);id[i]=v}
  let a=new Float32Array(m*3);const ix=g.index?g.index.array:Uint32Array.from({length:N},(_,i)=>i),cnt=new Float32Array(m);for(let i=0;i<N;i++)for(let c=0;c<3;c++)a[id[i]*3+c]=p[i*3+c];
  for(let t=0;t<ix.length;t++)cnt[id[ix[t]]]+=2;
  for(let r=0;r<rounds;r++){const s=new Float32Array(m*3);for(let t=0;t<ix.length;t+=3){const A=id[ix[t]]*3,B=id[ix[t+1]]*3,C=id[ix[t+2]]*3;for(let c=0;c<3;c++){const x=a[A+c],y=a[B+c],z=a[C+c];s[A+c]+=y+z;s[B+c]+=x+z;s[C+c]+=x+y}}
    for(let i=0;i<m;i++)for(let c=0;c<3;c++)s[i*3+c]/=cnt[i]||1;a=s}
  const d=new Float32Array(N);for(let i=0;i<N;i++){const k=id[i]*3;d[i]=(a[k]-p[i*3])*n[i*3]+(a[k+1]-p[i*3+1])*n[i*3+1]+(a[k+2]-p[i*3+2])*n[i*3+2]}return d}
function yarnUp(ren,mesh,{size=4096,layers=10,pile=.013,density=210}={}){
  const g=mesh.geometry,M=mesh.material,old=M.map;mesh.updateMatrixWorld(true);g.applyMatrix4(mesh.matrixWorld);mesh.position.set(0,0,0);mesh.rotation.set(0,0,0);mesh.scale.set(1,1,1);if(mesh.parent)mesh.parent.updateMatrixWorld(true);
  g.computeBoundingBox();const b=g.boundingBox;g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.computeBoundingBox();
  g.setAttribute('deep',new THREE.BufferAttribute(yarnDepth(g),1));
  old.encoding=THREE.LinearEncoding;old.needsUpdate=true;
  const bake=out=>{const T=new THREE.WebGLRenderTarget(size,size,{minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true,anisotropy:8}),S=new THREE.Scene(),mat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{map:{value:old},off:{value:new THREE.Vector2()}},
    depthTest:false,depthWrite:false,vertexShader:`uniform vec2 off;attribute float deep;varying vec2 vU;varying vec3 vP,vN;varying float vD;void main(){vU=uv;vP=position;vN=normal;vD=deep;gl_Position=vec4(uv*2.-1.+off,0.,1.);}`,
    fragmentShader:`uniform sampler2D map;varying vec2 vU;varying vec3 vP,vN;varying float vD;${PNOISE}
void main(){vec3 c=texture2D(map,vU).rgb,p=vP;float lum=dot(c,vec3(.3,.59,.11)),ax=abs(p.x);
bool head=p.y>1.18,orange=c.r>c.g*1.35&&c.g>c.b*1.25&&c.r>.3,dark=lum<.3&&c.r>c.b*1.12,pink=c.r>.55&&c.b>c.g*.93&&c.r>c.g*1.12,white=min(c.r,min(c.g,c.b))>.72&&c.r-c.b<.06;bool cream=false;float fine=clamp(lum-dot(texture2D(map,vU,4.).rgb,vec3(.3,.59,.11)),-.09,.06);
if(!orange&&!dark&&lum>.5&&p.y>.38&&p.y<.60&&distance(vec2(ax,p.z),vec2(.17,0.))<.125){c=vec3(.72,.40,.18)*(.9+.2*ns(p*60.));orange=true;white=false;}

float eye=step(.1,p.z)*(1.-smoothstep(.056,.062,distance(vec2(ax,p.y),EYE))),face=step(.25,p.z)*step(ax,.085)*step(1.27,p.y)*step(p.y,1.47);
bool blade=p.y<.17&&lum<.5&&abs(c.r-c.b)<.12,gold=!orange&&!dark&&!head&&p.y>.72&&ax<.27&&c.r>c.b*1.45&&lum<.72;
bool lace=p.z<-.02&&ax<.13&&p.y>.86&&p.y<1.23;
float fuzz=1.;
if(orange&&eye<.5)c=clamp(pow(c,vec3(.92))*vec3(1.05,1.11,1.08),0.,1.);
bool boot=p.y<.345&&p.y>.1&&p.z>-.21&&ax<.34;if(boot&&!blade&&(orange||dark||lum<.6)){c=vec3(.9);fine=0.;white=true;orange=dark=false;}
if(!white&&!orange&&!dark&&!pink&&!gold&&!blade&&eye<.5&&lum>.5){cream=true;c=c*vec3(1.02,.985,.95)+fine*.7;}
if(white&&!gold){c=vec3(.865,.85,.825)+fine*1.9;
 if(boot){float ang=atan(p.x-sign(p.x)*.17,p.z-.02),row=p.y/.0245,k=floor(row),fr=fract(row)-.5,col=fract(ang*7.64+k*.5)-.5,v=abs(fr+.9*abs(col)-.22),flat_=1.-smoothstep(.55,.85,abs(vN.y));c*=1.-flat_*(.17*smoothstep(.3,.5,abs(fr))+.13*(1.-smoothstep(.03,.14,abs(col)))+.05*smoothstep(.1,.3,v));}}
if(gold&&!lace){c=clamp(c*vec3(1.22,1.12,.82),0.,1.);fuzz=0.;}
if(lace){if(c.r>c.b*1.3||lum<.5)c=vec3(.86,.82,.745)*(.93+.1*ns(p*90.));float e=9.;e=min(min(distance(vec2(ax,p.y),vec2(.0608,1.1515)),distance(vec2(ax,p.y),vec2(.0608,1.0705))),min(distance(vec2(ax,p.y),vec2(.0608,1.0105)),distance(vec2(ax,p.y),vec2(.0608,.940))));
 float ring=1.-smoothstep(.0045,.006,abs(e-.0175));c=mix(c,vec3(.80,.60,.22)*(.8+.45*smoothstep(-.008,.008,.0175-e)),ring);fuzz*=.5*(1.-ring);}
if(p.y<.128)blade=true;
if(blade){float l=.45+.22*lum;c=vec3(l*.97,l*.99,l*1.02);fuzz=.45;}
if(face>.5||(p.z>.1&&distance(vec2(ax,p.y),EYE)<.078))fuzz=0.;
// gaps between the loops fall into shade, the tops of the loops catch the light
float gap=eye>.5?0.:smoothstep(.0003,.0042,vD),top=eye>.5?0.:smoothstep(.0,.0035,-vD);if(pink)gap*=.45;
vec3 sh=vec3(.40,.36,.34);if(white)sh=vec3(.60,.57,.55);if(cream)sh=vec3(.66,.60,.52);c*=mix(vec3(1.),sh,gap);c*=1.+.07*top;c=min(c,1.);fuzz*=1.-.75*gap;
${out}}`.replace(/EYE/g,'vec2(.155,1.49)')});
    const q=new THREE.Mesh(g,mat);q.frustumCulled=false;S.add(q);const C=new THREE.Camera(),cc=ren.getClearColor(new THREE.Color()),ca=ren.getClearAlpha();ren.setRenderTarget(T);ren.setClearColor(out.includes('fuzz*')?0:0xd9cdb8,1);ren.clear();
    ren.autoClear=false;for(const r of[6,4,2,1,0])for(let k=0;k<(r?8:1);k++){const a=k*Math.PI/4;mat.uniforms.off.value.set(Math.cos(a)*r*2/size,Math.sin(a)*r*2/size);ren.render(S,C)}
    ren.autoClear=true;ren.setRenderTarget(null);ren.setClearColor(cc,ca);mat.dispose();return T.texture};
  const map=bake('gl_FragColor=vec4(c,1.);'),mask=bake('gl_FragColor=vec4(vec3(fuzz*.8),1.);');map.encoding=THREE.sRGBEncoding;
  mesh.material=new THREE.MeshStandardMaterial({map,normalMap:M.normalMap,normalScale:new THREE.Vector2(1.25,1.25),roughnessMap:M.roughnessMap,roughness:1,metalness:0,side:THREE.DoubleSide});mesh.castShadow=mesh.receiveShadow=true;
  // the halo: sparse, thin, bent fibres, never a coat of fur
  const s=new THREE.InstancedBufferGeometry();for(const k in g.attributes)s.setAttribute(k,g.attributes[k]);s.setIndex(g.index);s.setAttribute('layer',new THREE.InstancedBufferAttribute(Float32Array.from({length:layers},(_,i)=>(i+1)/layers),1));s.instanceCount=layers;
  const u={fuzzMask:{value:mask},pile:{value:pile},density:{value:density}},m=new THREE.MeshStandardMaterial({map,roughness:1,metalness:0,transparent:true,depthWrite:false});
  m.onBeforeCompile=p=>{Object.assign(p.uniforms,u);p.vertexShader=p.vertexShader.replace('#include <common>',`#include <common>
attribute float layer;uniform float pile;varying vec3 vRoot,vRootN;varying float vLayer;`).replace('#include <begin_vertex>',`
vLayer=layer;vRoot=position;vRootN=normal;vec3 transformed=position+normal*layer*pile;`);
    p.fragmentShader=p.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D fuzzMask;uniform float density;varying vec3 vRoot,vRootN;varying float vLayer;${PNOISE}`).replace('#include <map_fragment>',`#include <map_fragment>
float room=texture2D(fuzzMask,vUv).r*1.25;if(room<.1)discard;vec3 N0=normalize(vRootN),q=vRoot*density;
q+=(vec3(ns(vRoot*70.),ns(vRoot*70.+19.),ns(vRoot*70.+47.))-.5)*vLayer*9.;
vec3 k=floor(q),d=fract(q)-.5-(h3(k+7.)-.5)*.5;d-=N0*dot(d,N0);vec3 rnd=h3(k);if(rnd.z>.42||vLayer>room*(.35+.65*rnd.x))discard;
float dist=length(d),aa=max(fwidth(dist),.05),a=(1.-smoothstep(.2-aa,.2+aa,dist))*(1.-.6*vLayer)*.6/(1.+aa*1.5)*(.3+.7*pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.5));if(a<.02)discard;diffuseColor.a=a;diffuseColor.rgb=min(diffuseColor.rgb*1.22+.03,1.);`)};
  const shell=new THREE.Mesh(s,m);shell.frustumCulled=false;shell.receiveShadow=true;mesh.add(shell);return{mesh,shell,map,mask,uniforms:u};
}
