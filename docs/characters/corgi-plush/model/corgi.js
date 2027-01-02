// plushUp(renderer, mesh): finishes the Meshy corgi as a sewn toy: white tail tip, tan seat, head seams, satin stitched face, satin coat, and a short plush pile.
// Everything works in his own space: feet at y 0, about 1.9 tall, face towards +z.
const PNOISE=`vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i).x,h3(i+vec3(1,0,0)).x,f.x),mix(h3(i+vec3(0,1,0)).x,h3(i+vec3(1,1,0)).x,f.x),f.y),mix(mix(h3(i+vec3(0,0,1)).x,h3(i+vec3(1,0,1)).x,f.x),mix(h3(i+vec3(0,1,1)).x,h3(i+vec3(1,1,1)).x,f.x),f.y),f.z);}`;
// seam(p): 0 on a seam, growing with distance: down the middle of the head at the back, and below each ear where the face panel meets the back
const SEAMS=`float seam(vec3 p){float d=9.,ax=abs(p.x);if(p.y>1.08&&ax<.42){if(p.z<.12&&p.y<1.8)d=min(d,ax);if(ax>.2&&p.y<1.44)d=min(d,abs(p.z-.10));}return d;}`;
function plushUp(ren,mesh,{size=4096,layers=20,pile=.017,density=270}={}){
  const g=mesh.geometry,P=g.attributes.position,M=mesh.material,old=M.map;mesh.updateMatrixWorld(true);g.applyMatrix4(mesh.matrixWorld);mesh.position.set(0,0,0);mesh.rotation.set(0,0,0);mesh.scale.set(1,1,1);if(mesh.parent)mesh.parent.updateMatrixWorld(true);
  g.computeBoundingBox();const b=g.boundingBox;g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.computeBoundingBox();
  old.encoding=THREE.LinearEncoding;old.needsUpdate=true;
  const bake=out=>{const T=new THREE.WebGLRenderTarget(size,size,{minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true,anisotropy:8}),S=new THREE.Scene(),mat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{map:{value:old},off:{value:new THREE.Vector2()}},
    depthTest:false,depthWrite:false,vertexShader:`uniform vec2 off;varying vec2 vU;varying vec3 vP;void main(){vU=uv;vP=position;gl_Position=vec4(uv*2.-1.+off,0.,1.);}`,
    fragmentShader:`uniform sampler2D map;varying vec2 vU;varying vec3 vP;${PNOISE}${SEAMS}
void main(){vec3 c=texture2D(map,vU).rgb,p=vP;float lum=dot(c,vec3(.3,.59,.11)),ax=abs(p.x);

bool warm=c.r>c.b*1.38&&lum>.3,white=min(c.r,min(c.g,c.b))>.74&&c.r-c.b<.07,pink=c.r>c.g*1.06&&c.b>c.g*.90&&c.r>.6,dark=lum<.34;
bool headp=p.y>1.055+max(0.,ax-.17)*.45&&!(p.z<.12&&p.y<1.13)&&!(p.y<1.13&&ax>.24&&!white),tan_=warm&&p.y>1.1;
float fur=0.,rough=.95,stitch=0.;
// the tail: tan with a white tip; and the plush seat between the coat tails
if(warm&&p.z<-.26&&p.y<1.&&ax<.16){fur=1.;float s=(-p.z-.33)*.7+(p.y-.6)*.7+.02*(ns(p*45.)-.5);c=mix(c*1.04,vec3(.95,.935,.91),smoothstep(.135,.155,s));}
else if(p.y>.36&&p.y<.60&&ax<.155&&p.z<-.02&&p.z>-.262){c=vec3(.84,.64,.44)*(.94+.1*ns(p*30.));fur=.9;}
else if(headp&&(tan_||white||pink)){fur=1.;if(pink&&!tan_&&!white&&ax>.3&&p.y>1.35)fur=.55;if(tan_)c*=vec3(1.05,1.02,.97);}
else if(white&&distance(vec3(ax,p.y,p.z),vec3(.53,.73,.24))<.17)fur=1.;
// the face is embroidered: satin stitches instead of pile
float eye=p.z>.1?1.-smoothstep(.9,1.03,length((vec2(ax,p.y)-vec2(.20,1.38))/vec2(.043,.058))):0.,cheek=p.z>.0?1.-smoothstep(.92,1.03,length((vec2(ax,p.y)-vec2(.295,1.262))/vec2(.045,.047))):0.;
bool face=dark&&p.z>.3&&p.y>1.15;
float keep=max(max(eye,cheek),face?1.:0.);fur*=1.-keep;if(p.z>.3)fur*=mix(.45,1.,smoothstep(.6,1.25,length(vec2(ax,p.y-1.28)/vec2(.11,.11))));
if(eye>.3&&dark||face&&p.y>1.28){stitch=.5+.5*sin((p.y+.0012*sin(ax*900.))*1050.);c=mix(c,vec3(.20,.115,.10),.6)*(.72+.6*stitch);rough=.5;}
else if(cheek>.3){stitch=.5+.5*sin((p.y*.94+p.x*.34)*1050.);c=vec3(.925,.72,.755)*(.88+.18*stitch);rough=.55;}
// clothes
bool cream=!warm&&!white&&!dark&&p.y<1.14&&p.y>.27&&fur<.05,gold=warm&&p.y<1.13&&p.y>.6&&fur<.05;
if(gold&&p.z<.10&&p.y>.98){c=vec3(.875,.825,.745);gold=false;cream=true;}
if(cream){c=min(c*vec3(1.05,1.055,1.05),1.);float coat=max(smoothstep(.60,.66,p.y)*max(1.-smoothstep(.10,.18,p.z),smoothstep(.34,.38,ax)),1.-smoothstep(-.27,-.24,p.z));rough=mix(.92,.40,coat);}
if(gold){c=clamp(c*vec3(1.17,1.10,.88),0.,1.);rough=ax<.17&&p.y>.9?.34:.5;}
if(p.y<.27&&p.y>.12){rough=.42;}
if(p.y<.115){float l=.56+.16*h3(floor(p*330.)).x+.25*lum;c=vec3(l*.97,l*.985,l);rough=.6;}
float s=fur>0.?seam(p):9.,crease=1.-smoothstep(.0,.007,s);fur*=mix(.35,1.,smoothstep(.001,.018,s));c*=1.-.17*crease;c=min(c,1.);
${out}}`});
    const q=new THREE.Mesh(g,mat);q.frustumCulled=false;S.add(q);const C=new THREE.Camera(),cc=ren.getClearColor(new THREE.Color()),ca=ren.getClearAlpha();ren.setRenderTarget(T);ren.setClearColor(out.includes('fur*')?0:0xded3c2,1);ren.clear();
    ren.autoClear=false;for(const r of[6,4,2,1,0])for(let k=0;k<(r?8:1);k++){const a=k*Math.PI/4;mat.uniforms.off.value.set(Math.cos(a)*r*2/size,Math.sin(a)*r*2/size);ren.render(S,C)}
    ren.autoClear=true;ren.setRenderTarget(null);ren.setClearColor(cc,ca);return T.texture};
  const map=bake('gl_FragColor=vec4(c,1.);'),mask=bake('gl_FragColor=vec4(vec3(fur*.8),1.);'),gloss=bake('gl_FragColor=vec4(0.,rough,0.,1.);');map.encoding=THREE.sRGBEncoding;
  const base=new THREE.MeshStandardMaterial({map,normalMap:M.normalMap,normalScale:new THREE.Vector2(1.2,1.2),roughnessMap:gloss,roughness:1,metalness:0,side:THREE.DoubleSide});mesh.material=base;mesh.castShadow=mesh.receiveShadow=true;
  // the pile: many thin layers, each strand a dot that narrows towards its tip
  const s=new THREE.InstancedBufferGeometry();for(const k in g.attributes)s.setAttribute(k,g.attributes[k]);s.setIndex(g.index);s.setAttribute('layer',new THREE.InstancedBufferAttribute(Float32Array.from({length:layers},(_,i)=>(i+1)/layers),1));s.instanceCount=layers;
  const u={furMask:{value:mask},pile:{value:pile},density:{value:density}},m=new THREE.MeshStandardMaterial({map,roughness:1,metalness:0});m.alphaToCoverage=true;
  m.onBeforeCompile=p=>{Object.assign(p.uniforms,u);p.vertexShader=p.vertexShader.replace('#include <common>',`#include <common>
attribute float layer;uniform float pile;varying vec3 vRoot,vRootN;varying float vLayer;${PNOISE}`).replace('#include <begin_vertex>',`
vLayer=layer;vRoot=position;vRootN=normal;vec3 w=vec3(ns(position*9.+3.),ns(position*9.+23.),ns(position*9.+43.))-.5,lean=vec3(0.,-.75,-.1)+w*1.5;lean-=normal*dot(lean,normal);
vec3 transformed=position+normalize(normal+lean*.95*layer)*layer*pile*(.8+.4*ns(position*21.));`);
    p.fragmentShader=p.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D furMask;uniform float density;varying vec3 vRoot,vRootN;varying float vLayer;${PNOISE}`).replace('#include <map_fragment>',`#include <map_fragment>
float room=texture2D(furMask,vUv).r*1.25;if(room<.08)discard;vec3 N0=normalize(vRootN),q=vRoot*density;
vec3 tuft=vec3(ns(vRoot*48.),ns(vRoot*48.+19.),ns(vRoot*48.+47.))-.5;q+=tuft*vLayer*vLayer*3.4;
vec3 c=floor(q),d=fract(q)-.5-(h3(c+7.)-.5)*.45;d-=N0*dot(d,N0);vec3 rnd=h3(c);float far=.85*smoothstep(.8,2.4,length(fwidth(vRoot))*density);
float top=min(1.,(.62+.38*rnd.x)*mix(.7,1.15,ns(vRoot*34.))*room),t=vLayer/top;if(t>1.)discard;
float rad=mix(.66*(1.-.75*t*t),1.,far*step(t,.85)),dist=length(d),aa=max(fwidth(dist),.06),a=1.-smoothstep(rad-aa,rad+aa,dist);if(a<.15)discard;diffuseColor.a=a;
diffuseColor.rgb*=mix(mix(.66,.86,smoothstep(.55,.85,diffuseColor.b)),1.14,smoothstep(0.,.95,vLayer/max(room,.3)))*(.9+.2*rnd.y)*(.9+.2*ns(vRoot*30.));`)
    .replace('#include <dithering_fragment>',`float rim=pow(1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.),2.2);gl_FragColor.rgb+=diffuseColor.rgb*rim*vLayer*vLayer*.4;
#include <dithering_fragment>`)};
  const shell=new THREE.Mesh(s,m);shell.frustumCulled=false;shell.receiveShadow=true;mesh.add(shell);return{mesh,shell,map,mask,uniforms:u};
}
