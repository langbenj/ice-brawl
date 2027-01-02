// plushUp(renderer, mesh): finishes the Meshy wolf as a sewn toy: two plush fabrics, short pile, seams with hand stitches, felt patches and teeth, a fleece hoodie.
// Everything works in his own space: feet at y 0, about 1.9 tall, face towards +z.
const PNOISE=`vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i).x,h3(i+vec3(1,0,0)).x,f.x),mix(h3(i+vec3(0,1,0)).x,h3(i+vec3(1,1,0)).x,f.x),f.y),mix(mix(h3(i+vec3(0,0,1)).x,h3(i+vec3(1,0,1)).x,f.x),mix(h3(i+vec3(0,1,1)).x,h3(i+vec3(1,1,1)).x,f.x),f.y),f.z);}`;
// seam(p): distance to the nearest seam, and a length along it for the stitches: down the middle of the head, the outside of arms and legs
const SEAMS=`vec2 seam(vec3 p){float ax=abs(p.x);vec2 d=vec2(9.,0.);
if(p.y>1.28&&!(p.z>.30&&p.y<1.60))d=vec2(ax,atan(p.y-1.45,p.z)*.33);
if(ax>.33&&p.y>.72&&p.y<1.2){float e=abs(p.z-.03-(1.1-p.y)*.25);if(e<d.x)d=vec2(e,p.y);}
if(ax>.2&&p.y<.62&&p.y>.3){float e=abs(p.z-.04);if(e<d.x)d=vec2(e,p.y);}
return d;}
// patch(p): inside a felt patch below 1, its stitches just inside the edge
vec3 patchy(vec3 p){vec2 a=(p.x>.1&&p.z>.06?vec2(p.x-.235,p.y-.47):vec2(9.))/.058,b=(p.x<-.36&&p.y>.8?vec2(p.z-.075,p.y-.985):vec2(9.))/.066;vec2 q=abs(a.x)+abs(a.y)<abs(b.x)+abs(b.y)?a:b;q=mat2(.98,.17,-.17,.98)*q;return vec3(pow(pow(abs(q.x),6.)+pow(abs(q.y),6.),1./6.),q);}`;
function plushUp(ren,mesh,{size=4096,layers=20,pile=.021,density=235}={}){
  const g=mesh.geometry,P=g.attributes.position,M=mesh.material,old=M.map;mesh.updateMatrixWorld(true);g.applyMatrix4(mesh.matrixWorld);mesh.position.set(0,0,0);mesh.rotation.set(0,0,0);mesh.scale.set(1,1,1);if(mesh.parent)mesh.parent.updateMatrixWorld(true);
  g.computeBoundingBox();const b=g.boundingBox;g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.computeBoundingBox();
  old.encoding=THREE.LinearEncoding;old.needsUpdate=true;
  const bake=out=>{const T=new THREE.WebGLRenderTarget(size,size,{minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true,anisotropy:8}),S=new THREE.Scene(),mat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{map:{value:old},nmap:{value:M.normalMap},off:{value:new THREE.Vector2()}},
    depthTest:false,depthWrite:false,vertexShader:`uniform vec2 off;varying vec2 vU;varying vec3 vP;void main(){vU=uv;vP=position;gl_Position=vec4(uv*2.-1.+off,0.,1.);}`,
    fragmentShader:`uniform sampler2D map,nmap;varying vec2 vU;varying vec3 vP;${PNOISE}${SEAMS}
void main(){vec3 c=texture2D(map,vU).rgb,p=vP;float lum=dot(c,vec3(.3,.59,.11)),ax=abs(p.x);


vec3 soft=texture2D(map,vU,2.2).rgb;float sl=dot(soft,vec3(.3,.59,.11));
bool mouth=p.z>.2&&p.y>1.24&&p.y<1.44&&ax<.19,eyes=p.z>.22&&length((vec2(ax,p.y)-vec2(.14,1.54))/vec2(.085,.062))<1.,nose=p.z>.44&&lum<.3;
bool red=c.r>c.g*1.35&&lum>.12,cream=c.r-c.b>.075&&lum>.55,cool=c.b>c.r+.004&&lum>.45,cord=p.y>.95&&p.y<1.235&&p.z>.12&&ax>.055&&ax<.30,grey=!red&&!cream&&!cool&&!cord&&(lum>.30||sl>.37&&p.y<1.2||patchy(p).x<1.&&p.y<.7)&&p.y>.315,sewn=false;
bool tape=ax>.33&&p.y<.85&&p.y>.56&&soft.r-soft.b>.058&&lum>.45;
float fur=0.,rough=.95,keepN=1.;
if(grey&&!tape&&!eyes&&!(mouth&&lum>.86)){fur=1.;
  // two fabrics, cut and sewn: a brown-grey plush and a pale one, instead of painted hair
  float t=smoothstep(.535,.60,sl+.012*(ns(p*60.)-.5));
  // one brown body; pale only on the face, inside the ears and on the tail tip, each cut along a clean line
  if(p.y<1.1)t=p.z<-.2&&p.y<.66?smoothstep(.392,.402,-p.z+.02*(ns(p*24.)-.5)):0.;if(p.z>.24&&p.y<1.40&&p.y>1.16)t=1.;c=mix(vec3(.475,.425,.395),vec3(.86,.825,.775),t);c*=.96+.08*ns(p*26.);
  c*=1.-.16*(1.-abs(t*2.-1.));keepN=.12;
  if(p.z>.30)fur*=mix(.5,1.,smoothstep(.02,.12,abs(p.y-1.36)));
  vec2 s=seam(p);float k=1.-smoothstep(.0,.007,s.x);c*=1.-.34*k;fur*=mix(.12,1.,smoothstep(.002,.017,s.x));
  float st=abs(fract(s.y*19.)-.5);if(s.x<.017&&st<.085&&(p.y>1.28||ax>.1)){c=vec3(.20,.17,.16);fur=.0;}
  vec3 q=patchy(p);if(q.x<1.){sewn=true;c=vec3(.63,.565,.50)*(.92+.14*h3(floor(p*420.)).x);fur=0.;rough=1.;float al=abs(q.y)>abs(q.z)?q.z:q.y;if(q.x>.74&&q.x<.90&&abs(fract(al*3.2)-.5)<.27)c=vec3(.23,.19,.175);if(q.x>.955)c*=.7;}}
if(eyes){if(c.r>c.b*1.3&&lum>.4){c=vec3(.96,.72,.20);rough=.22;}else if(lum<.3){c*=.8;rough=.16;}else if(lum>.8)rough=.16;else if(lum<.37){c=vec3(.25,.215,.20);rough=.95;}else{c=sl>.57?vec3(.86,.825,.775):vec3(.475,.425,.395);fur=.55;}keepN=.25;}
// the mouth is felt: cream teeth on charcoal, nothing red
if(mouth&&!nose){if(red||lum<.22)c=vec3(.155,.135,.14),rough=1.;else if(lum>.80)c=vec3(.93,.90,.83)*(.95+.08*h3(floor(p*420.)).x),rough=1.;keepN=fur>0.?.12:.5;}
if(nose){float w=.5+.5*sin(p.y*900.);c=vec3(.115,.10,.105)*(.8+.5*w);rough=.55;}
if(tape){fur=0.;float w=max(sin(p.y*700.),sin((p.z+p.x)*700.));c=mix(c,vec3(.89,.84,.745),.5)*(.93+.08*w);rough=1.;}
// fleece hoodie, and soft boots
if(cord)c=min(c,vec3(.24));
bool cloth=fur<.01&&!sewn&&!grey&&!mouth&&!eyes&&!nose&&(lum<.30||cord);
if(cloth&&p.y>.33){float f=ns(p*150.)*.6+ns(p*330.)*.4;c=vec3(.175,.172,.185)*(.72+.55*f)+c*.35;rough=1.;keepN=.8;}
else if(cloth&&p.y>.10){c=c*.8+vec3(.105,.10,.108);rough=.72;}
if(p.y<.108&&!cloth){float l=.60+.16*h3(floor(p*330.)).x;c=vec3(l*.97,l*.985,l);rough=.75;}
c=min(c,1.);
${out}}`});
    const q=new THREE.Mesh(g,mat);q.frustumCulled=false;S.add(q);const C=new THREE.Camera(),cc=ren.getClearColor(new THREE.Color()),ca=ren.getClearAlpha();ren.setRenderTarget(T);ren.setClearColor(out.includes('fur*')?0:0x8a807a,1);ren.clear();
    ren.autoClear=false;for(const r of[5,2,0])for(let k=0;k<(r?4:1);k++){const a=(k+.5)*Math.PI/2;mat.uniforms.off.value.set(Math.cos(a)*r*2/size,Math.sin(a)*r*2/size);ren.render(S,C)}
    ren.autoClear=true;ren.setRenderTarget(null);ren.setClearColor(cc,ca);return T.texture};
  const map=bake('gl_FragColor=vec4(c,1.);'),mask=bake('gl_FragColor=vec4(vec3(fur*.8),1.);'),gloss=bake('gl_FragColor=vec4(0.,rough,0.,1.);'),nor=bake('gl_FragColor=vec4(mix(vec3(.5,.5,1.),texture2D(nmap,vU).rgb,keepN),1.);');map.encoding=THREE.sRGBEncoding;
  const base=new THREE.MeshStandardMaterial({map,normalMap:nor,normalScale:new THREE.Vector2(1.2,1.2),roughnessMap:gloss,roughness:1,metalness:0,side:THREE.DoubleSide});mesh.material=base;mesh.castShadow=mesh.receiveShadow=true;
  // the pile: many thin layers, each strand a dot that narrows towards its tip
  const s=new THREE.InstancedBufferGeometry();for(const k in g.attributes)s.setAttribute(k,g.attributes[k]);s.setIndex(g.index);s.setAttribute('layer',new THREE.InstancedBufferAttribute(Float32Array.from({length:layers},(_,i)=>(i+1)/layers),1));s.instanceCount=layers;
  const u={furMask:{value:mask},pile:{value:pile},density:{value:density}},m=new THREE.MeshStandardMaterial({map,roughness:1,metalness:0});m.alphaToCoverage=true;
  m.onBeforeCompile=p=>{Object.assign(p.uniforms,u);p.vertexShader=p.vertexShader.replace('#include <common>',`#include <common>
attribute float layer;uniform float pile;varying vec3 vRoot,vRootN;varying float vLayer;${PNOISE}`).replace('#include <begin_vertex>',`
vLayer=layer;vRoot=position;vRootN=normal;vec3 w=vec3(ns(position*9.+3.),ns(position*9.+23.),ns(position*9.+43.))-.5,lean=vec3(0.,-.6,-.1)+w*2.1;lean-=normal*dot(lean,normal);
vec3 transformed=position+normalize(normal+lean*.95*layer)*layer*pile*(.8+.4*ns(position*21.));`);
    p.fragmentShader=p.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D furMask;uniform float density;varying vec3 vRoot,vRootN;varying float vLayer;${PNOISE}`).replace('#include <map_fragment>',`#include <map_fragment>
float room=texture2D(furMask,vUv).r*1.25;if(room<.08)discard;vec3 N0=normalize(vRootN),q=vRoot*density;
vec3 tuft=vec3(ns(vRoot*48.),ns(vRoot*48.+19.),ns(vRoot*48.+47.))-.5;q+=tuft*vLayer*vLayer*3.4;
vec3 c=floor(q),d=fract(q)-.5-(h3(c+7.)-.5)*.45;d-=N0*dot(d,N0);vec3 rnd=h3(c);float far=.85*smoothstep(.8,2.4,length(fwidth(vRoot))*density);
float top=min(1.,(.62+.38*rnd.x)*mix(.7,1.15,ns(vRoot*34.))*room),t=vLayer/top;if(t>1.)discard;
float rad=mix(.66*(1.-.75*t*t),1.,far*step(t,.85)),dist=length(d),aa=max(fwidth(dist),.06),a=1.-smoothstep(rad-aa,rad+aa,dist);if(a<.15)discard;diffuseColor.a=a;
diffuseColor.rgb*=mix(mix(.56,.82,smoothstep(.25,.7,diffuseColor.b)),1.16,smoothstep(0.,.95,vLayer/max(room,.3)))*(.9+.2*rnd.y)*(.9+.2*ns(vRoot*30.));`)
    .replace('#include <dithering_fragment>',`float rim=pow(1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.),2.2);gl_FragColor.rgb+=diffuseColor.rgb*rim*vLayer*vLayer*.4;
#include <dithering_fragment>`)};
  const shell=new THREE.Mesh(s,m);shell.frustumCulled=false;shell.receiveShadow=true;mesh.add(shell);return{mesh,shell,map,mask,uniforms:u};
}
