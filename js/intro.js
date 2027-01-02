/* ---------- the opening film, played live by the game engine ----------
   One entry in SHOTS per storyboard panel (docs/intro/storyboard-nub.png). The sets are in intro-sets.js. The hockey player and the side characters are
   base64 models in assets/, made like the kitten, with the same joint names, and load only when the film is first played.
   The kitten is the player's own model, lent to the film without her claws (she has not made them yet) and handed back at the end */
const ACTORS={};
const FILM={on:false,scene:null,cam:new THREE.PerspectiveCamera(36,1.5,.1,900),sets:null,i:0,t:0,clock:0,cast:{}};
const actorOf=(root,k)=>{const a={g:new THREE.Group(),m:new THREE.Group(),B:{},at:{},rest:{},k,pts:[],t:rnd(0,9),low:0};a.m.add(root);a.g.add(a.m);a.m.scale.setScalar(k);
  root.traverse(o=>{if(o.isBone)a.B[o.name]=o;if(o.isMesh){o.castShadow=true;o.frustumCulled=false}if(o.isSkinnedMesh&&!a.body)a.body=o});
  a.body.skeleton.bones.forEach((b,i)=>{a.rest[b.name]=new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(a.body.skeleton.boneInverses[i]).invert());a.at[b.name]=[0,0,0]});return a};
/* real hairs for the kitten (hair.js) in place of the game's fur. Phones get fewer */
const SMALL=matchMedia('(pointer:coarse)').matches,COAT=SMALL?{count:26000,segments:3,width:.0085}:{count:130000};
const bump=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* where the coat is long: cheeks, chest, back of the head and a small tuft on the crown; the face and ears stay short */
const headCoat=(x,y,z,cheek,crown)=>{x=Math.abs(x);const face=bump(.2,.4,z)*(1-bump(.26,.42,x)),chin=bump(.28,.4,z)*(1-bump(.26,.36,y)),ear=bump(.70,.8,y)*bump(.14,.22,x);return(1+(crown>.4?-.58:-.72)*chin+cheek*bump(.2,.36,x)*(1-bump(.4,.62,y))+crown*(1-bump(.05,.2,x))*bump(.72,.84,y)+.3*(1-bump(-.1,.25,z)))*(1-.32*face)*(1-.6*ear)};
const catCoat=(x,y,z)=>y>.12?headCoat(x,y,z,.8,.55):1.05;
async function loadActor(name,k){
  $('filmC').textContent='Loading… '+Math.round(Object.keys(ACTORS).length*10)+'%'; // ten models in all
  await addJs('assets/'+name+'.js');const A=ACTORS[name],bytes=Uint8Array.from(atob(A.glb),c=>c.charCodeAt(0));A.glb='';
  const gl=await readGlb(bytes),a=actorOf(gl.scene,k);a.src=gl.scene;a.body.material.metalness=.25;a.body.material.map.encoding=THREE.LinearEncoding;a.feet=A.feet;plant(a);return a}
/* points under the blades, used to stand the actor on the ice */
function plant(a){a.pts=a.feet.map(([n,x,y,z])=>[a.B[n],new THREE.Vector3(x,y,z).sub(a.rest[n])])}
/* another copy of an actor: shares the mesh and textures, has its own joints */
function twin(a){const r=a.src.clone(true),b={};r.traverse(o=>{if(o.isBone)b[o.name]=o});r.traverse(o=>{if(o.isSkinnedMesh)o.bind(new THREE.Skeleton(o.skeleton.bones.map(q=>b[q.name]),o.skeleton.boneInverses),o.bindMatrix)});const c=actorOf(r,a.k);c.src=a.src;c.feet=a.feet;plant(c);return c}
const fv=new THREE.Vector3(),fw=new THREE.Vector3(),fq=new THREE.Quaternion(),fm=new THREE.Matrix4();
/* ease the joints towards a pose ({joint:[x,y,z]}, as in kitten.js), then stand on the ice, or `up` above it */
function act3(a,o,dt,{rate=12,up=0,snap=false,sit=null,lie=null,turn=null}={}){const k=snap?1:1-Math.exp(-dt*rate);for(const n in a.at){const g=o[n]||[0,0,0],q=a.at[n];for(let i=0;i<3;i++)q[i]+=(g[i]-q[i])*k;a.B[n].rotation.set(q[0],q[1],q[2])}
  a.m.rotation.set(...(turn||[0,0,0]));if(sit!==null||lie!==null){a.m.position.y=a.low=lie!==null?lie:sit+.36*a.k;a.g.updateMatrixWorld(true);return} // on a seat at height `sit`, or the middle of the body at height `lie`, turned by `turn`
  a.m.position.y=0;a.g.updateMatrixWorld(true);let low=1e9;for(const[b,q]of a.pts)low=Math.min(low,fv.copy(q).applyMatrix4(b.matrixWorld).y);const d=a.g.position.y+up-low;a.low=snap?d:a.low+(d-a.low)*(1-Math.exp(-dt*22));if(!up)a.low=Math.max(a.low,d);a.m.position.y=a.low;a.g.updateMatrixWorld(true)}
/* put a paw on a point in the world: shoulder and elbow are solved, `bend` is the way the elbow points, in the chest's own directions */
function pawTo(a,s,to,bend=[0,-1,-.3],w=1){const A=a.B[s+'Arm'],F=a.B[s+'ForeArm'],r=a.rest,d1=new THREE.Vector3().subVectors(r[s+'ForeArm'],r[s+'Arm']),d2=new THREE.Vector3().subVectors(r[s+'Hand'],r[s+'ForeArm']),l1=d1.length(),l2=d2.length();
  const t=new THREE.Vector3().copy(to);A.parent.updateMatrixWorld(true);t.applyMatrix4(fm.copy(A.parent.matrixWorld).invert()).sub(A.position);const L=clamp(t.length(),Math.abs(l1-l2)+.01,(l1+l2)*.995);t.normalize();
  const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=new THREE.Vector3(...bend);p.addScaledVector(t,-p.dot(t)).normalize();
  const e=new THREE.Vector3().copy(t).multiplyScalar(x).addScaledVector(p,h),q1=new THREE.Quaternion().setFromUnitVectors(d1.normalize(),fv.copy(e).normalize()),q2=new THREE.Quaternion().setFromUnitVectors(d2.normalize(),fw.copy(t).multiplyScalar(L).sub(e).normalize());
  q2.premultiply(fq.copy(q1).invert());A.quaternion.slerp(q1,w);F.quaternion.slerp(q2,w);a.g.updateMatrixWorld(true)}
const handAt=(a,s,v=new THREE.Vector3())=>v.setFromMatrixPosition(a.B[s+'Hand'].matrixWorld);
/* skating stride: p is the phase, c how hard (0 to 1) */
function stride(p,c,lean=.3){const s=Math.sin(p),l=Math.max(0,s),r=Math.max(0,-s),q=.25+.35*c,o={Hips:[lean,s*.12,-s*.12],Spine02:[.06,0,0],Spine:[.04,-s*.2,s*.05],Head:[-lean*.8,s*.08,0]};
  o.LeftUpLeg=[-q+l*(q+.55)-lean*.5,0,l*.38];o.LeftLeg=[q*1.5-l*.35,0,0];o.RightUpLeg=[-q+r*(q+.55)-lean*.5,0,-r*.38];o.RightLeg=[q*1.5-r*.35,0,0];
  for(const[S,u]of[['Left',l],['Right',r]])o[S+'Foot']=[-(lean+o[S+'UpLeg'][0]+o[S+'Leg'][0])*(1-u)+u*.3,0,0];
  o.LeftArm=[-s*.8,0,.05];o.RightArm=[s*.8,0,-.05];o.LeftForeArm=[-.5,-.3,0];o.RightForeArm=[-.5,.3,0];return o}
/* small life for the two stars: breathing, tail, wings, ears, skirt and blinking ears */
function alive(a,o,t){const s=Math.sin;o.Spine=[(o.Spine||[0])[0]+s(t*2.1)*.025,(o.Spine||[0,0])[1],(o.Spine||[0,0,0])[2]];
  if(a.B.Tail1)for(let i=1;i<5;i++)o['Tail'+i]=[i===1?.15:-.04,s(t*2.2-i*.7)*.14,s(t*1.6-i*.6)*.06];else if(a.B.Tail)o.Tail=[0,s(t*13)*.4,0];
  if(a.B.LeftWing){const f=s(t*3)*.10+(o.wing||0);o.LeftWing=[0,0,f];o.RightWing=[0,0,-f];o.LeftWingTip=[0,0,f*.8];o.RightWingTip=[0,0,-f*.8]}
  if(a.B.SkirtFront){const f=(o.flare||0)+.03*s(t*2.4);o.SkirtFront=[-f,0,0];o.SkirtBack=[f,0,0];o.SkirtLeft=[0,0,f];o.SkirtRight=[0,0,-f]}
  const e=s(t*2.7)*.03;if(a.B.LeftEar){o.LeftEar=[e,0,0];o.RightEar=[-e,0,0]}if(a.fur)a.fur.uniforms.time.value=t;if(a.hair)a.hair.uniforms.time.value=t;return o}

/* a hockey stick: origin at the top hand, pointing down -y, blade at the end */
function stickMesh(){const g=new THREE.Group(),w=new THREE.MeshStandardMaterial({color:0x8a6a45,roughness:.6}),k=new THREE.MeshStandardMaterial({color:0x17181b,roughness:.8}),b=(m,x,y,z,px,py,pz,r=0)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(x,y,z),m);q.position.set(px,py,pz);q.rotation.x=r;q.castShadow=true;g.add(q)};
  b(w,.07,2.45,.10,0,-1.1,0);b(k,.085,.42,.115,0,-.02,0);b(k,.06,.17,.62,0,-2.38,.27,.06);return g}
/* both gloves on the stick, blade on the ice at (x,z) in the player's own directions */
function carry(a,x,z){const f=a.g.rotation.y,s=Math.sin(f),c=Math.cos(f),P=a.g.position,w=(lx,y,lz)=>new THREE.Vector3(P.x+lx*c+lz*s,P.y+y,P.z-lx*s+lz*c),K=a.k/1.5;
  const tip=w(x,.09,z),top=w(-.42*K*Math.sign(x||1),1.36*K,.62*K),d=new THREE.Vector3().subVectors(tip,top).normalize(),S=a.stick,A=x>0?['Right','Left']:['Left','Right'];
  pawTo(a,A[0],top);pawTo(a,A[1],fv.copy(top).addScaledVector(d,.95*K).clone());S.position.copy(top);S.scale.setScalar(top.distanceTo(tip)/2.44);S.quaternion.setFromUnitVectors(fw.set(0,-1,0),d);S.rotateY(f)}

const mix=(a,b,u)=>a+(b-a)*u,smooth=u=>u*u*(3-2*u);
/* camera from one place to another over the shot; each is [x,y,z, look x,y,z, lens] */
function shoot(F,A,B,u,shake=0){const t=F.clock,s=calm?0:shake;F.cam.position.set(mix(A[0],B[0],u)+Math.sin(t*9)*s,mix(A[1],B[1],u)+Math.sin(t*11.3)*s,mix(A[2],B[2],u));fv.set(mix(A[3],B[3],u)+Math.sin(t*7.1)*s,mix(A[4],B[4],u)+Math.sin(t*8.7)*s,mix(A[5],B[5],u));F.cam.lookAt(fv);F.focus=F.cam.position.distanceTo(fv);
  const f=mix(A[6],B[6],u)*DEG,as=innerWidth/innerHeight;F.cam.aspect=as;F.cam.fov=Math.min(84,2*Math.atan(Math.tan(f/2)*Math.max(1,1.5/as))/DEG);F.cam.updateProjectionMatrix()}
const onStage=(F,...who)=>{for(const a of F.all){a.g.visible=who.includes(a);if(a.g.visible&&a.g.parent!==F.scene)F.scene.add(a.g)}for(const b of F.team)b.stick.visible=b.g.visible&&!b.noStick};

const SHOTS=[
 {cap:'The biggest game of the year',len:5,
  set(F){F.sets.light('night');onStage(F)},
  run(F,u){shoot(F,[66,98,182,2,12,14,40],[46,62,112,1,13,16,38],smooth(u))}},
 {cap:'Every seat is taken',len:5,
  set(F){F.sets.light('game');F.sets.lights.fill.intensity=.55;F.sets.clock('2:41','PERIOD 2');F.sets.gate(0);F.sets.goals[0].visible=true;onStage(F,...F.team);F.team.forEach((b,i)=>{b.ph=i*1.9;b.noStick=false;b.stick.visible=true});snd(500,1.6,.10,1)},
  run(F,u,t,dt,first){const z0=-14+t*6.5;
   F.team.forEach((b,i)=>{const[ox,oz,w]=[[0,0,.5],[-2.7,-2.1,.35],[2.9,-3.2,.4],[-5.2,-5.4,.3],[5.4,-6.4,.35],[.4,-6.6,.3]][i],p=t*7.2+b.ph,x=ox+Math.sin(t*1.1+i*1.7)*w,dx=Math.cos(t*1.1+i*1.7)*1.1*w;
    b.g.position.set(x,0,z0+oz);b.g.rotation.y=Math.atan2(dx,6.5);act3(b,stride(p,1,.38),dt,{snap:first});carry(b,i%2?-.75:.75,1.75+Math.sin(p*.5)*.12)});
   shoot(F,[3.6,.95,z0+8.2,-.1,1.75,z0,34],[-1.2,1.0,z0+8.3,.1,1.75,z0,34],smooth(u),.012)}},
 {cap:'Halftime',len:4.6,
  set(F){F.sets.light('game');F.sets.clock('15:00','HALFTIME');F.sets.gate(1);F.sets.goals[0].visible=false;onStage(F,...F.team);F.team.forEach((b,i)=>{b.ph=i*2.3});snd(190,1.3,.30);snd(95,1.3,.25)},
  run(F,u,t,dt,first){F.team.forEach((b,i)=>{const[x,z]=[[-3.6,13.5],[3.3,11],[-3.1,5.5],[2.9,2.5],[-2.3,-3.5],[2.1,-7.5]][i],zz=z-t*2.1;b.g.position.set(x*clamp((zz+32)/26,.25,1),0,zz);b.g.rotation.y=Math.PI+Math.sin(i*2.1)*.06;
     const o=stride(t*3.2+b.ph,.35,.16);o.Head=[.26+Math.sin(t*2+i)*.04,Math.sin(t*.9+i*2)*.18,0];act3(b,o,dt,{snap:first});carry(b,i%2?-.9:.9,1.35)});
   shoot(F,[0,3.0,27,0,8.5,-6,57],[0,3.8,25.8,0,8.7,-6,57],smooth(u))}},
 {cap:'And now, the stars of the show',len:6.5,
  set(F){F.sets.light('spot');F.sets.spotAt(4,0);F.sets.gate(0);onStage(F,F.cat,F.nub);
   /* they face the seats at the side, where the camera is; a soft warm light from there keeps their faces clear */
   const{fill,hemi,key}=F.sets.lights;key.intensity=.86;fill.color.set(0xffe2c4);fill.intensity=.62;fill.position.set(24,5,4);hemi.color.set(0x8f9cc4);hemi.groundColor.set(0xcfc8c0);hemi.intensity=.42;snd(1200,2.4,.05,1)},
  run(F,u,t,dt,first){const{cat,nub}=F,up=smooth(clamp((t-1.3)/.9,0,1)),wave=Math.sin(t*6.2)*.22*up,sway=Math.sin(t*2.1);
   cat.g.position.set(4,0,.70);nub.g.position.set(4,0,-.70);cat.g.rotation.y=Math.PI/2+.16;nub.g.rotation.y=Math.PI/2-.16;
   /* paw in paw, free arms thrown up to the crowd, a little bounce at the knees */
   const k=.10+.06*Math.sin(t*4.2),base=()=>({LeftUpLeg:[-k,0,.03],RightUpLeg:[-k,0,-.03],LeftLeg:[k*2,0,0],RightLeg:[k*2,0,0],LeftFoot:[-k,0,0],RightFoot:[-k,0,0]});
   const look=Math.sin(t*.9)*.25;
   act3(cat,alive(cat,{...base(),Spine:[-.04*up,0,sway*.03],Head:[-.10-.06*up,look-.10,-.06*up],RightArm:[-.25*up,0,-1.45*up-wave],RightForeArm:[0,0,-.35*up-wave],wing:.25*up,flare:.10+.10*up},t),dt,{snap:first});
   act3(nub,alive(nub,{...base(),Spine:[-.04*up,0,-sway*.03],Head:[-.06-.05*up,look+.10,.06*up],LeftArm:[-.25*up,0,1.35*up+wave],LeftForeArm:[0,0,.35*up+wave]},t+1),dt,{snap:first});
   const m=new THREE.Vector3(4.34,1.02+.05*Math.sin(t*2.1),0);pawTo(cat,'Left',fw.copy(m).add(fv.set(0,0,.06)).clone());pawTo(nub,'Right',fw.copy(m).add(fv.set(0,0,-.06)).clone());
   shoot(F,[22.6,5.6,0,4,2.7,0,32],[11.2,2.0,0,4,1.45,0,28],smooth(clamp((t-.5)/5,0,1)))}},
];

async function filmLoad(F){if(F.ready)return;await catReady;if(!window.introSets&&typeof introSets==='undefined')throw Error('no sets');
  F.scene=new THREE.Scene();F.sets=introSets(F.scene,ren);
  await filmNub(F);const bear=await loadActor('hockey',1.62);F.team=[bear];while(F.team.length<6)F.team.push(twin(bear));
  for(const b of F.team){b.stick=stickMesh();F.scene.add(b.stick)}
  for(const a of F.team)F.scene.add(a.g);await loadCast(F);F.look=filmLook(F);for(const n of['home','desk','alley','cave','shack'])F.places.build(n);F.ready=true}
/* her model's hem is ragged even when new, so before the fight she wears two whole layers of tulle over it. They follow the skirt's own joints */
function tulle(a){const g=a.body.geometry,at=g.attributes,N=36,cz=.06,far=new Float32Array(N).fill(.3),top=-.15,R=new THREE.Group();
  for(let i=0;i<at.position.count;i++){const y=at.position.getY(i);if(at._cloth.getX(i)<.5||y>-.27)continue;const x=at.position.getX(i),z=at.position.getZ(i)-cz,q=((Math.round(Math.atan2(x,z)/(Math.PI*2)*N)%N)+N)%N;far[q]=Math.max(far[q],Math.hypot(x,z))}
  for(let n=0;n<3;n++){const o=far.slice();for(let i=0;i<N;i++)far[i]=Math.max(o[i],(o[(i+1)%N]+o[(i+N-1)%N]+o[i]*2)/4)*(n?1:1)}
  const id=n=>a.body.skeleton.bones.indexOf(a.B[n]),hips=id('Hips'),B=[id('SkirtFront'),id('SkirtLeft'),id('SkirtBack'),id('SkirtRight')],M=216,K=10;
  for(const[low,out,op,seed]of[[-.50,.995,.85,0],[-.44,1.05,.55,2]]){const P=[],U=[],I=[],J=[],W=[];
    for(let i=0;i<=M;i++){const u=i/M,an=u*(Math.PI*2),f=u*N,q=Math.floor(f)%N,rad=mix(far[q],far[(q+1)%N],f%1)*out,fold=Math.sin(u*(Math.PI*2)*27+seed)+.45*Math.sin(u*(Math.PI*2)*11+seed*2);
      for(let k=0;k<=K;k++){const v=k/K,w=mix(.235,rad,Math.pow(v,.72))+fold*.017*v+.012,y=mix(top,low+.013*Math.cos(u*(Math.PI*2)*27+seed),v);P.push(Math.sin(an)*w,y,Math.cos(an)*w+cz);U.push(u*30,v*5);
        const b=u*4,b0=Math.floor(b)%4,c=b%1,s=Math.min(1,v*1.3);J.push(B[b0],B[(b0+1)%4],hips,0);W.push((1-c)*s,c*s,1-s,0);if(i<M&&k<K){const m=i*(K+1)+k;I.push(m,m+1,m+K+1,m+1,m+K+2,m+K+1)}}}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(J,4));G.setAttribute('skinWeight',new THREE.Float32BufferAttribute(W,4));G.setIndex(I);G.computeVertexNormals();
    const m=new THREE.SkinnedMesh(G,new THREE.MeshStandardMaterial({color:0xf3ecdf,roughness:.75,side:THREE.DoubleSide,transparent:true,opacity:op,skinning:true}));m.bind(a.body.skeleton,a.body.bindMatrix);m.frustumCulled=false;m.castShadow=op>.7;m.renderOrder=2+seed;R.add(m)}
  return R}
/* borrow the kitten: her own model, whole and without claws */
function filmCat(F,on){if(!CAT)return;faceOff(CAT);if(on){if(!F.cat){const r=CAT.g.children[0],a=actorOf(r,CATK);a.fur=CAT.fur;a.feet=[['LeftFoot',.17,-.945,.33],['LeftFoot',.17,-.945,-.1],['RightFoot',-.17,-.945,.33],['RightFoot',-.17,-.945,-.1]];a.home=CAT.g;a.root=r;F.cat=a;plant(a);a.hair=growHair(CAT.body,CAT.fur.uniforms.furMask.value,{...COAT,length:1.3,shape:catCoat});a.body.parent.add(a.tulle=tulle(a));a.brows=growBrows(a);if(CAT.claws)F.look.heat()}
    const a=F.cat;a.m.add(a.root);F.scene.add(a.g);if(CAT.dmg)CAT.dmg.reset();CAT.fur.shell.visible=false;a.tone=CAT.body.material.color.r;CAT.body.material.color.setScalar(1);a.hair.uniforms.map.value=CAT.body.material.map}
  else{CAT.fur.shell.visible=true;CAT.body.material.color.setScalar(F.cat.tone);F.cat.home.add(F.cat.root);wearCat(G.P)}
  F.cat.tulle.visible=F.cat.hair.mesh.visible=on;const c=CAT.claws;if(c)(Array.isArray(c)?c:[c]).forEach(m=>{m.visible=!on});CAT.fur.uniforms.glove.value=on?0:1}
/* Nub is lent in the same way, from the skater in the menu (MODELS.nub): whole and without claws. He keeps the game's short pile: long single hairs look wiry on a plush toy */
async function filmNub(F){if(F.nub)return;if(!catM.nub)await(catM.nub=loadCat('nub').catch(e=>{delete catM.nub;throw e}));const c=await catM.nub,r=c.g.children[0],a=actorOf(r,CATK);a.home=c;a.root=r;a.fur=c.fur;a.feet=MODELS.nub.pts.slice(0,4).map(([n,...p])=>[n,...p]);plant(a);
  c.fur.uniforms.furLength.value=CATS.nub[1]*HAIR;c.fur.uniforms.shag.value=CATS.nub[3];a.brows=growBrows(a,{x:.2,y:.56,z:.415,c:0x9a6434,w:.066});c.g.add(r);F.nub=a}
function lendNub(F,on){const a=F.nub;if(!a)return;const c=a.home,M=MODELS.nub,u=c.fur.uniforms;faceOff(c);(on?a.m:c.g).add(a.root);a.brows.set(false);if(on){F.scene.add(a.g);if(c.dmg)c.dmg.reset();c.fur.layers=c.cap;c.fur.bend.set(0,-.06,0)}
  for(const q of[c.body,c.fur.shell]){q.material.color.setScalar(on?.86:M.tone*(q===c.body?1:M.pale));q.material.emissive.setScalar(0)}c.claws.forEach(q=>{q.visible=!on});u.glove.value=on?0:1;u.glow.value=on?.25:.5}
/* her claws, from the shot where she forges them, and the damage of the fight on her dress and coat */
FILM.claws=on=>{[].concat(CAT.claws||[]).forEach(m=>{m.visible=on});CAT.fur.uniforms.glove.value=on?1:0;const u=FILM.cat.hair.uniforms;u.glove.value=on?1:0;u.gloveAt.value.copy(CAT.fur.uniforms.gloveAt.value)};
/* the colour of the light on the two coats alone: night sets are so blue that orange would turn grey */
FILM.warm=(...c)=>{FILM.cat.hair.uniforms.tint.value.setRGB(...c);FILM.nub.fur.shell.material.color.setRGB(...c).multiplyScalar(.68)}; // he is much paler than she is
FILM.hurtNow=()=>{const F=FILM,D=CAT.dmg;if(!D)return;const u=F.cat.hair.uniforms;u.dmgMap.value=D.uniforms.dmgMap.value;u.dmgWho.value=D.uniforms.dmgWho.value;if(!F.hurt){if(D.top())D.reset()}else if(F.hurt!==F.hurtWas)for(let i=0;i<60;i++)D.update(F.hurt,.033);F.hurtWas=F.hurt;u.dmgSide.value.copy(D.uniforms.dmgSide.value)};
/* the film was made with the first kitten, so Zoey steps aside while it plays (F.was) */
async function playFilm(){const F=FILM;if(F.on||F.busy)return;F.busy=true;audio();document.body.classList.add('film');$('filmC').textContent='Loading…';
  F.was=null;try{await catReady;if(CAT&&modelOf(catK)!=='kitten'){F.was=catK;await catSkin('persian')}await filmLoad(F);filmCat(F,true);lendNub(F,true)}catch(e){lendNub(F,false);if(F.was)catSkin(F.was);console.warn('The intro could not be played.',e.message);document.body.classList.remove('film');F.busy=false;return false}
  F.all=[F.cat,F.nub,...F.team,...F.cast2];F.busy=false;F.on=true;F.clock=0;cutTo(F,0);return true}
function cutTo(F,i){F.i=i;F.t=0;const S=SHOTS[i];F.sets.stadium.visible=i===0;F.sets.arena.visible=i>0;F.air=false;F.slow=1;F.hurt=null;F.blink=0;F.creak=false;F.cat.tulle.visible=true;F.claws(false);F.cat.brows.set(false);F.nub.brows.set(false);for(const o of[...F.stars,...F.hats,F.cam1,F.cam2,F.crane,F.desk,F.wall,F.watchProp,F.board,...F.fans.map(a=>a.sign).filter(Boolean)])o.visible=false;for(const a of F.cast2)if(a.headset)a.headset.visible=false;if(F.props.bits.parent!==F.scene)F.scene.add(F.props.bits);F.props.bits.clear();F.props.bits.tone(.94);F.props.roses.clear();F.sets.goals[0].visible=true;F.places.show(null);F.hang();F.beams();F.mist();F.tipHeat=0;F.sets.gate(0);F.warm(1.32,1.32,1.32);F.cast.owl.g.scale.setScalar(1);S.set(F);F.hurtNow();$('filmC').textContent=S.cap;F.first=true}
function endFilm(){const F=FILM;if(!F.on)return;F.on=false;F.hurt=null;F.hurtNow();F.cat.brows.set(false);if(F.hots)for(const o of F.hots)o.visible=false;filmCat(F,false);lendNub(F,false);if(F.was)catSkin(F.was);document.body.classList.remove('film');$('filmB').style.opacity=0;ui()}
function filmFrame(d,draw=true){const F=FILM,dt=Math.min(d,.05);F.t+=dt;F.clock+=dt;let S=SHOTS[F.i];if(F.t>=S.len){if(F.i===SHOTS.length-1)return endFilm();cutTo(F,F.i+1);S=SHOTS[F.i]}
  S.run(F,clamp(F.t/S.len,0,1),F.t,dt,F.first);F.first=false;F.hurtNow();F.sets.update(dt,F.clock);F.props.update(dt*F.slow,F.clock);if(S.away)F.places.update(dt,F.clock);
  /* fade up from black at the start, down at the end */
  const last=F.i===SHOTS.length-1;$('filmB').style.opacity=Math.max(F.i===0?1-F.t/.8:0,last?1-(S.len-F.t)/.8:0,0);
  if(draw){if(F.air)F.snapshot();for(const a of F.all)if(a.hair&&a.g.visible)a.hair.fit(F.cam);if(F.hots){for(const o of F.hots)o.visible=F.tipHeat>0;F.heat.value=F.tipHeat}F.look.tick(F.clock);F.look.pace(d);F.look.draw(S.away?F.away:F.scene,F.cam)}}
$('filmS').onclick=endFilm;$('inB').onclick=playFilm;
addEventListener('keydown',e=>{if(FILM.on&&['Escape','Enter','Space'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();endFilm()}},true);
