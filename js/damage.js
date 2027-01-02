/* ---------- damage: rips and stuffing ----------
   The kitten comes apart as health drops, like the character sheets. One painted map (assets/cat-damage.js, made by tools/damage.py)
   holds the damage level at which each spot rips, gets a stitch or loses its fur, so it works on every skin. Levels run from 0, clean, to 1.
   Front, back, left and right each have their own level (`dmgSide`), and the `side` map says which one each spot follows: a hit in the back tears only the back.
   growDamage(body,fur,data) (gamma '2.2' where the page works in linear colour) adds it to the body and the fur, and gives each rip a tuft of cotton on the bone under it */
/* strands that swirl: noise stretched along a direction that drifts from place to place */
const FIBRE=`float fibres(vec3 p,float k){vec3 w=vec3(ns(p*2.1*k+3.),ns(p*2.1*k+17.),ns(p*2.1*k+41.))-.5,d=normalize(w+.001);vec3 q=p+w*.5/k;q-=d*dot(d,q)*.90;
float a=1.-abs(2.*ns(q*12.*k)-1.),b=1.-abs(2.*ns(q*27.*k+9.)-1.);return a*.6+b*.4;}`;
/* levels from the health lost to hits on each side, 0 to 1 in all. A side that was never hit stays whole. The first hits on a side show at once,
   later ones less, and near the end every side that was hit comes apart */
const sideLevels=a=>{const d=a[0]+a[1]+a[2]+a[3];return a.map(q=>Math.min(.97,1-Math.exp(-2.2*q)+.55*clamp01((d-.6)/.37)*clamp01(q/.15)))};
const DMG_GLSL=FIBRE+`uniform sampler2D dmgMap,dmgCol,dmgWho;uniform vec4 dmgSide;float dmg;
float dmgAt(vec2 uv){vec3 s=texture2D(dmgWho,uv).rgb;return dot(dmgSide,vec4(s,max(0.,1.-s.r-s.g-s.b)));}
vec3 cotton(vec3 p,float open){float n=fibres(p*8.,1.)*.45+.75*smoothstep(.25,.75,ns(p*19.)*.65+ns(p*43.)*.35);return mix(vec3(.82,.78,.73),mix(vec3(.90,.86,.80),vec3(1.16,1.12,1.05),n),smoothstep(.0,.16,open+.07*(n-.5)));}`;
/* pulled cotton: lumps and long loose fibres in one geometry. The lumps are drawn in layers that thin out into wisps, like the fur.
   `fold` is baked shade, dark where lumps meet and near the rip; `hair` is 0 to 1 along a loose fibre, -1 on a lump */
const PUFF=14;
function cottonGeo(seed,small){const layers=small===true?3:PUFF;small=small===true;const P=[],N=[],I=[],F=[],H=[],v=new THREE.Vector3(),n=new THREE.Vector3(),d=new THREE.Vector3(),e=new THREE.Vector3();let c=seed*97+1;const rn=()=>{const s=Math.sin(c++*127.1)*43758.5453;return s-Math.floor(s)};
  /* a billowy mass of uneven clumps, and one wad pulled out of it that sags and tapers to a torn point, as in photos of ripped toys.
     Each ball is centre, size, and the way it is pulled */
  const balls=[[.1*(rn()-.5),.1*(rn()-.5),.0,.52,0,0,.1]],cnt=small?4:8,side=rn()<.5?-1:1;
  for(let i=0;i<cnt;i++){const a=(i+rn()*.9)/cnt*6.283,r=.28+.36*rn(),b=.20+.24*rn()*rn()+.06*(i%3);balls.push([Math.cos(a)*r,Math.sin(a)*r*.85,-.02+.38*rn(),b,Math.cos(a)*.45*rn()*rn(),Math.sin(a)*.4*rn()*rn()-.08,.18*rn()])}
  {let a=-1.57+side*(.35+.6*rn()),x=side*.16,y=-.16,z=.34,r=.30;const n=small?2:4;for(let k=0;k<n;k++){const end=k===n-1,dx=Math.cos(a),dy=Math.sin(a);balls.push([x,y,z,r*(.85+.3*rn()),dx*(end?.5:.15),dy*(end?.5:.15),end?-.05:.06]);const l=r*(.62+.25*rn());x+=dx*l;y+=dy*l;z-=.07*k;a+=(rn()-.5)*.8;r*=.80}}
  const s=small?new THREE.SphereGeometry(1,8,5):new THREE.SphereGeometry(1,10,7),sp=s.attributes.position,si=s.index.array;
  balls.forEach(([x,y,z,r,px,py,pz],j)=>{const o=P.length/3;for(let i=0;i<sp.count;i++){n.fromBufferAttribute(sp,i);const b=1+.13*Math.sin(n.x*5+x*9+seed)*Math.sin(n.y*6+y*7+1)+.09*Math.sin(n.z*9+x*5)*Math.sin(n.x*10+2),t=Math.max(0,n.x*px+n.y*py+n.z*pz)*2;v.set(x+n.x*r*b+px*t,y+n.y*r*b+py*t,z+n.z*r*b+pz*t);
      let f=1;balls.forEach((q,k)=>{if(k!==j)f*=.42+.58*clamp01((Math.hypot(v.x-q[0],v.y-q[1],v.z-q[2])-q[3])/.22)});f*=.35+.65*clamp01((v.z+.15)/.65);P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);F.push(f);H.push(-1)}for(const q of si)I.push(q+o)});
  const lumps=I.length;
  /* fibres: thin ribbons that leave a lump, curl and droop */
  for(let i=0;i<(small?0:24);i++){const q=balls[i%balls.length],a=rn()*6.283,u=rn()*1.1-.1;n.set(Math.cos(a),Math.sin(a),u).normalize();v.set(q[0],q[1],q[2]).addScaledVector(n,q[3]*.85);e.set(rn()-.5,rn()-.5,rn()-.5).normalize();d.crossVectors(n,e).normalize().addScaledVector(n,.25+.5*rn()).normalize();const len=.35+.75*rn(),w=.007+.009*rn(),K=8,o=P.length/3,side=new THREE.Vector3().crossVectors(n,e).normalize();
    for(let k=0;k<=K;k++){const t=k/K,h=w*(1-t*.75);for(const g of[-1,1]){P.push(v.x+side.x*h*g,v.y+side.y*h*g,v.z+side.z*h*g);N.push(n.x,n.y,n.z);F.push(.55+.45*t);H.push(t)}if(k<K){const m=o+k*2;I.push(m,m+1,m+2,m+1,m+3,m+2)}d.addScaledVector(e,.55).addScaledVector(n,-.10).normalize();e.applyAxisAngle(d,.5+.5*Math.sin(i+k));v.addScaledVector(d,len/K)}}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('layer',new THREE.InstancedBufferAttribute(Float32Array.from({length:layers},(_,i)=>small?-i/2:i/PUFF),1));g.instanceCount=layers;
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('fold',new THREE.Float32BufferAttribute(F,1));g.setAttribute('hair',new THREE.Float32BufferAttribute(H,1));g.setIndex(I.slice(0,lumps));if(small)return g;
  const h=new THREE.BufferGeometry();for(const k of['position','normal','fold','hair'])h.setAttribute(k,g.attributes[k]);h.setAttribute('layer',new THREE.BufferAttribute(new Float32Array(P.length/3),1));h.setIndex(I.slice(lumps));return{lumps:g,fibres:h}}
const clamp01=v=>Math.max(0,Math.min(1,v));
/* `kin` is the damage of another copy of the same model: where its tufts sit is known already, and with `kin.twin` the cotton is shared too.
   Levels, rips and the size of each tuft always belong to this copy alone */
function growDamage(body,shell,{map,color,side,wounds,gamma='1.'},kin=null){
  map.flipY=color.flipY=side.flipY=false;const u={dmgMap:{value:map},dmgCol:{value:color},dmgWho:{value:side},dmgSide:{value:new THREE.Vector4()}},g=body.geometry,at=g.attributes,bones=body.skeleton.bones;wounds=wounds.map(w=>({...w,was:0}));const cloth=new Float32Array(at.position.count);
  const get=(a,i,k)=>k?k===1?a.getY(i):k===2?a.getZ(i):a.getW(i):a.getX(i),unit=at.skinWeight.normalized?1/255:1;
  if(!kin)for(let i=0;i<cloth.length;i++)for(let k=0;k<4;k++)if(bones[get(at.skinIndex,i,k)].name.startsWith('Skirt'))cloth[i]+=get(at.skinWeight,i,k)*unit;
  if(!kin)g.setAttribute('_cloth',new THREE.BufferAttribute(cloth,1));
  const wrap=(m,key,fn)=>wrapMat(m,key,u,fn);
  wrap(body.material,'cat-body',p=>{
    p.vertexShader=p.vertexShader.replace('#include <common>','#include <common>\nattribute float _cloth;attribute vec4 _fur;varying float vCloth,vBare;varying vec3 vAt;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAt=position;vCloth=_cloth;vBare=1.-smoothstep(.002,.008,_fur.w);');
    p.fragmentShader=p.fragmentShader.replace('#include <common>',`#include <common>\nvarying float vCloth,vBare;varying vec3 vAt;\n${NOISE}\n${DMG_GLSL}`).replace('#include <map_fragment>',`#include <map_fragment>
dmg=dmgAt(vUv);if(dmg>.01){vec3 D=texture2D(dmgMap,vUv).rgb;float open=dmg-D.r;if(open>0.&&vCloth>.25)discard;
float eyes=step(.2,vAt.z)*step(length(vec2(abs(vAt.x)-.17,vAt.y-.495)),.1);
float dirt=smoothstep(.62-.22*dmg,.80-.1*dmg,ns(vAt*7.+3.)*.65+ns(vAt*23.)*.35)*dmg*.55*(1.-eyes);
diffuseColor.rgb*=1.-.28*dirt;
diffuseColor.rgb=mix(diffuseColor.rgb,mapTexelToLinear(texture2D(dmgCol,vUv)).rgb,smoothstep(-.01,.01,dmg-D.g));
float by=step(D.b,.985); // only near a rip: elsewhere the map is 1
diffuseColor.rgb*=pow(1.-.12*by*smoothstep(-.04,.10,dmg-D.b),${gamma}); // barely any shade round a rip: darker, it turns rust red on orange fur and reads as blood
if(open>0.){float n=fibres(vAt*12.,1.),e=open+.05*(n-.5),lip=(1.-smoothstep(.045,.075,e))*vBare;
// torn cloth has a pale frayed lip with a shadow under it, then cotton
diffuseColor.rgb=mapTexelToLinear(vec4(mix(cotton(vAt,open+.05)*mix(.90,.74+.20*smoothstep(.06,.18,e),vBare),vec3(.90,.84,.73)*mix(.66,1.08,n),lip),1.)).rgb;}}`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(dmg>.01&&dmg>texture2D(dmgMap,vUv).r)roughnessFactor=1.;').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nif(dmg>.01&&dmg>texture2D(dmgMap,vUv).r)metalnessFactor=0.;')});
  wrap(shell.material,'cat-fur',p=>{
    p.fragmentShader=p.fragmentShader.replace('#include <common>','#include <common>\n'+'/*dmg*/').replace('float vStrand;',`float vStrand;`).replace('float room=texture2D(furMask,vUv).r;',`float room=texture2D(furMask,vUv).r,trim=1.;dmg=dmgAt(vUv);
if(dmg>.01){vec3 D=texture2D(dmgMap,vUv).rgb;if(dmg>D.g)discard;float own=h3(floor(vRoot*density)+2.).x;bool torn=dmg>D.r+.015+.13*own*own; // strands thin out into the rip, and the rest fall over the stuffing
float by=step(D.b,.985);trim=1.-.25*own*by*smoothstep(-.03,.05,dmg-D.b);{float k=by*smoothstep(-.04,.14,dmg-D.b)*(1.-.45*vLayer);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),.15*k)*pow(1.-.16*k,${gamma});} // faint and a little greyer, never rust red

float dirt=smoothstep(.62-.22*dmg,.80-.1*dmg,ns(vRoot*7.+3.)*.65+ns(vRoot*23.)*.35)*dmg*.55;diffuseColor.rgb*=1.-.28*dirt;trim*=1.-.35*dirt;
if(torn){if(room<.03)discard;float c=ns(vRoot*19.)*.65+ns(vRoot*43.)*.35;trim=.16+.34*c;diffuseColor.rgb=pow(mix(vec3(1.16,1.08,.98),vec3(1.62,1.54,1.42),smoothstep(.25,.7,c)),vec3(${gamma}));}} // inside the rip: short fuzzy cotton`)
    .replace('top=min(top,1.);','top=min(top,1.)*trim;').replace('/*dmg*/','')
    .replace('void main()',DMG_GLSL+'\nvoid main()')});
  /* cotton: one tuft for each rip, on the bone that moves the skin there */
  const share=kin&&kin.twin,geo=share?kin.geo:[1,2,3].map(q=>cottonGeo(q)),m=share?kin.cotton:new THREE.MeshStandardMaterial({color:0xfdf6ea,emissive:0xffe8d0,emissiveIntensity:.07,roughness:1,side:THREE.DoubleSide}),pos=at.position,inv=body.skeleton.boneInverses,v=new THREE.Vector3(),q=new THREE.Vector3(),mx=new THREE.Matrix4();
  // layers below 0 belong to loose scraps, which always use all of theirs
  const puffSpan=share?kin.puffSpan:{value:1};m.alphaToCoverage=true;if(!share)m.onBeforeCompile=p=>{p.uniforms.puffSpan=puffSpan;
    p.vertexShader=p.vertexShader.replace('#include <common>','#include <common>\nattribute float layer,fold,hair;uniform float puffSpan;varying float vL,vFold,vHair;varying vec3 vP;').replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(normal*.9+normalize(position+vec3(0.,0.,.7))*.35);')
      .replace('#include <begin_vertex>','vL=layer<0.?-layer:min(layer*puffSpan,1.);vP=position;vFold=fold;vHair=hair;vec3 transformed=hair<0.?position+normal*vL*(layer<0.?.55:.15+.34*pow(.5+.5*sin(position.x*11.+position.z*6.)*sin(position.y*13.+position.x*4.),3.))+vec3(sin(position.y*9.+position.z*5.),cos(position.x*8.)-.5,sin(position.x*7.))*vL*vL*.12:position*step(abs(layer),0.);');
    p.fragmentShader=p.fragmentShader.replace('#include <common>',`#include <common>\nvarying float vL,vFold,vHair;varying vec3 vP;\n${NOISE}\n${FIBRE}`).replace('#include <map_fragment>',`if(vHair<0.&&!gl_FrontFacing)discard;float f=fibres(vP,1.),fine=ns(vP*44.)*.6+ns(vP*88.+5.)*.4,clump=ns(vP*3.6+2.),a=1.;
if(vHair<0.&&vL>0.){float top=.25+.55*clump+.35*f;a=smoothstep(vL*.50+.20,vL*.50+.42,fine*.7+f*.25+.34*(top-.5))*(1.-.55*vL*vL);if(a<.12)discard;}
if(vHair>.55){a=1.-smoothstep(.55,1.,vHair);if(a<.2)discard;}
diffuseColor.a=a;
float lit=mix(.26,1.,vFold)*mix(.80,1.04,smoothstep(.25,.65,clump))*(vHair<0.?mix(.72,1.,smoothstep(0.,.7,vL))*mix(.88,1.06,f):1.);
diffuseColor.rgb*=pow(mix(vec3(.42,.39,.41),vec3(1.24,1.22,1.18),clamp(lit*1.16,0.,1.)),vec3(${gamma}));`)};
  /* the same cotton, lit up white for the flash of a hit */
  const hot=share?kin.hot:m.clone();if(!share){hot.onBeforeCompile=m.onBeforeCompile;hot.emissive.set(0xffffff);hot.emissiveIntensity=1;if(m.customProgramCacheKey)hot.customProgramCacheKey=m.customProgramCacheKey}let isHot=false;
  const spots=kin?kin.spots:wounds.flatMap((w,n)=>!w.puff?[]:w.r[0]>2*w.r[1]?[[n,-1],[n,1]]:[[n,0]]).map(([wn,dx])=>{const w=wounds[wn];q.fromArray(w.p);let best=9,bi=0;for(let i=0;i<pos.count;i++){const d=v.fromBufferAttribute(pos,i).distanceToSquared(q);if(d<best){best=d;bi=i}}
    let b=0,bw=-1;for(let k=0;k<4;k++){const c=get(at.skinWeight,bi,k);if(c>bw){bw=c;b=get(at.skinIndex,bi,k)}}
    const turn=new THREE.Quaternion(),n=new THREE.Vector3().fromArray(w.n),t=new THREE.Vector3().fromArray(w.t);turn.setFromRotationMatrix(mx.makeBasis(t,v.crossVectors(n,t),n));if(dx)q.addScaledVector(t,dx*w.r[0]*.42).addScaledVector(v,dx*w.r[1]*.12);return{wn,b,turn,pos:q.clone().applyMatrix4(inv[b]),r:dx?[w.r[0]*.62,w.r[1]*(dx>0?1.02:.88)]:w.r}});
  const tufts=spots.map((p,i)=>{const o=new THREE.Mesh(geo[i%3].lumps,m);o.add(new THREE.Mesh(geo[i%3].fibres,m));o.position.copy(p.pos);o.quaternion.copy(p.turn);o.visible=false;bones[p.b].add(o);return{o,w:wounds[p.wn],s:0,v:0,r:p.r}});
  const now4=[0,0,0,0],at4=w=>w.side.reduce((t,k,i)=>t+k*now4[i],0);
  return{uniforms:u,tufts,wounds,cotton:m,hot,geo,
    lit(on){if(on===isHot)return;isHot=on;for(const t of tufts)t.o.material=t.o.children[0].material=on?hot:m},
    puffSpan,spots,data:{map,color,side,wounds,gamma},scrap:kin?kin.scrap:cottonGeo(7,true),
    /* fewer layers when small on screen; 1 is all of them */
    detail(k){const n=Math.max(2,Math.round(clamp01(k)*PUFF));puffSpan.value=PUFF/n;for(const g of geo)g.lumps.instanceCount=n},
    /* clean at once, for a new match */
    reset(){this.lit(false);now4.fill(0);u.dmgSide.value.set(0,0,0,0);for(const w of wounds)w.was=0;for(const t of tufts){t.s=t.v=0;t.o.visible=false}},
    /* levels now on [front, back, left, right], and on the worst side */
    sides:now4,top:()=>Math.max(...now4),
    /* ease towards the damage a on [front, back, left, right], which adds up to 1 at most. Returns the rips that burst open just now */
    update(a,dt){sideLevels(a).forEach((d,i)=>{const was=now4[i];now4[i]=Math.abs(d-was)<.002?d:was+(d-was)*Math.min(1,dt*(d>was?14:3))});u.dmgSide.value.fromArray(now4);const fresh=[];dt=Math.min(dt,.033);
      for(const t of tufts){const{at,grow,full}=t.w,now=at4(t.w),l=now-at,mid=Math.max(full,at+.04),to=l<=.017?0:.5+.5*Math.sqrt(Math.min(1,l/(mid-at)))+(grow-1)*clamp01((now-mid)/Math.max(.01,.97-mid));t.v+=(260*(to-t.s)-17*t.v)*dt;t.s=Math.max(0,t.s+t.v*dt);t.o.visible=t.s>.03;const[a,b]=t.r,s=t.s*t.w.puff;const fill=t.w.cloth?1.16:1;t.o.scale.set(a*s*.96*fill,b*s*fill,(Math.min(a,b)*.85+.045)*s)}
      for(const w of wounds){const now=at4(w);if(w.was<=w.at&&now>w.at)fresh.push(w);w.was=now}return fresh},
    worldOf(w,out){const t=tufts.find(t=>t.w===w);return t?t.o.getWorldPosition(out):null}}}
