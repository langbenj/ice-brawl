/* ---------- the kitten: the player's look ----------
   Three models: Zoey, the plush kitten; crochet Zoey; and the first kitten with its seven coats. All have the same joints, so the poses below fit them all.
   Only what you see. The game still moves the player's plain body `S.b` (lean, spin, flips, falls); the kitten rides on it, and
   this file poses its own joints to match the move. Model and skins are base64 scripts in assets/, so index.html works from disk too.
   Until they have loaded, or if they never do, the player keeps the blocky skater */
const KITTEN={glb:'',mask:'',skins:{},more:{}};
/* what differs between the models: points that must not sink into the ice (blades first, then head, seat and paws; the ninth is the nose),
   the frame of the paw for the claws (see PAW in claws.js), how bright the coat is drawn, so that white fur reads as white under the arena lights,
   and how much lower the arms cross in an axel (Zoey's muzzle sticks out further) */
const MODELS={kitten:{tone:1.2,pts:[['LeftFoot',.17,-.945,.33],['LeftFoot',.17,-.945,-.1],['RightFoot',-.17,-.945,.33],['RightFoot',-.17,-.945,-.1],['Head',0,.55,-.25],['Head',0,.9,0],['Head',.4,.5,0],['Head',-.4,.5,0],['Head',0,.35,.46],['Hips',0,-.38,-.2],['LeftHand',.62,-.2,.2],['RightHand',-.62,-.2,.2]]},
  zoey:{tone:1.3,low:.35,pts:[['LeftFoot',.195,-.95,.40],['LeftFoot',.195,-.95,-.01],['RightFoot',-.195,-.95,.40],['RightFoot',-.195,-.95,-.01],['Head',0,.55,-.13],['Head',0,.87,.17],['Head',.34,.5,.17],['Head',-.34,.5,.17],['Head',0,.44,.59],['Hips',0,-.40,-.02],['LeftHand',.60,-.24,.42],['RightHand',-.60,-.24,.42]],
    paw:{z:new THREE.Vector3(.630,-.652,.423).normalize(),y:new THREE.Vector3(.541,.758,.363).normalize(),mid:[-.002,-.003],r:.118}},
  /* crocheted: hardly any fuzz, so a few layers are enough */
  crochet:{tone:1.3,low:.35,yarn:1,layers:10,pts:[['LeftFoot',.198,-.95,.45],['LeftFoot',.198,-.95,-.03],['RightFoot',-.198,-.95,.45],['RightFoot',-.198,-.95,-.03],['Head',0,.54,-.127],['Head',0,.88,.18],['Head',.38,.5,.17],['Head',-.38,.5,.17],['Head',0,.47,.59],['Hips',0,-.40,-.02],['LeftHand',.60,-.25,.42],['RightHand',-.60,-.25,.42]],
    paw:{z:new THREE.Vector3(.578,-.706,.410).normalize(),y:new THREE.Vector3(.585,.708,.394).normalize(),mid:[-.005,.003],r:.122}}};
/* name, fur length, strand thickness, shagginess (how much the length varies), and the model if it is not the first kitten */
const CATS={zoey:['Zoey',1/1.75,1,.12,'zoey'],crochet:['Crochet Zoey',1/1.75,1,0,'crochet'],persian:['Orange',1,.95,.85],tortie:['Persian',1.55,.88,1],calico:['Calico',1.45,.9,1],original:['Original',1.25,1,1],siamese:['Siamese',.62,.95,.5],'maine-coon':['Maine Coon',1.35,.9,1],bengal:['Bengal',.5,.95,.5],'british-shorthair':['British Shorthair',.8,1.12,.6]};
const HAIR=1.75; // hair length for every cat: the preview page's slider, where 1 is 100%
let CAT=null,catK='zoey';try{const k=localStorage.getItem('icebrawl-cat');if(CATS[k])catK=k}catch(e){}
const addJs=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(Error('could not load '+src));document.head.append(s)});
const catTex=src=>new Promise((ok,no)=>new THREE.TextureLoader().load(src,t=>{t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;ok(t)},undefined,no));
/* wear a cat, loading its model and coat the first time */
const catM={},modelOf=k=>CATS[k]&&CATS[k][4]||'kitten';
async function catSkin(k){catK=k;const m=modelOf(k);if(!CAT&&!catM[m])return;
  if(!catM[m])await(catM[m]=loadCat(m).catch(e=>{delete catM[m];throw e}));const c=await catM[m];
  if(!c.maps[k]){if(!KITTEN.skins[k])await addJs('assets/cat-'+k+'.js');c.maps[k]=await catTex(KITTEN.skins[k])}
  if(catK!==k)return;if(CAT!==c){CAT=c;wearCat(G.P)}CAT.body.material.map=CAT.fur.shell.material.map=CAT.maps[k];CAT.fur.uniforms.furLength.value=CATS[k][1]*HAIR;CAT.fur.uniforms.thick.value=CATS[k][2];CAT.fur.uniforms.shag.value=CATS[k][3];if(CAT.tufts)CAT.tufts.visible=k==='maine-coon'}
async function loadCat(model){const M=MODELS[model];
  await addJs('assets/'+model+'.js');const src=KITTEN.more[model]||KITTEN,bytes=Uint8Array.from(atob(src.glb),c=>c.charCodeAt(0));src.glb='';
  const bitmap=window.createImageBitmap;window.createImageBitmap=undefined; // textures as plain images, which every host allows
  let gl;try{gl=await new Promise((ok,no)=>new THREE.GLTFLoader().parse(bytes.buffer,'',ok,no))}finally{window.createImageBitmap=bitmap}
  const c={low:M.low||0,loose:0,looseT:0,g:new THREE.Group(),B:{},at:{},sp:{},maps:{},rest:{},off:0,yaw:0,t:0,cap:30,back:{on:false,a:0,to:0,side:1,t:5,fast:false}};gl.scene.traverse(o=>{if(o.isBone)c.B[o.name]=o;if(o.name==='EarTufts')c.tufts=o;if(o.isMesh){o.castShadow=true;o.frustumCulled=false;if(o.geometry.attributes._fur)c.body=o}});
  c.body.material.map.encoding=THREE.LinearEncoding;c.maps[model==='kitten'?'original':model]=c.body.material.map; // the game draws colours as they are
  freePaws(c.body);
  const mask=await catTex(src.mask);c.fur=growFur(c.body,mask,{layers:M.layers||30});c.fur.uniforms.yarn.value=M.yarn||0;if(matchMedia('(pointer:coarse)').matches)c.cap=16;
  c.body.skeleton.bones.forEach((b,i)=>{c.rest[b.name]=new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(c.body.skeleton.boneInverses[i]).invert());c.at[b.name]=[0,0,0]});
  c.pts=M.pts.map(([n,x,y,z])=>[c.B[n],new THREE.Vector3(x,y,z).sub(c.rest[n])]);
  for(const m of[c.body.material,c.fur.shell.material])m.color.setScalar(M.tone);
  try{await addJs(model==='kitten'?'assets/cat-damage.js':'assets/'+model+'-damage.js');const d=src.damage;c.dmg=growDamage(c.body,c.fur.shell,{map:await catTex(d.map),color:await catTex(d.color),side:await catTex(d.side),wounds:d.wounds});src.damage=null;for(const p of puffs)if(!p.o.children.length){p.o.geometry=new THREE.BufferGeometry();const q=new THREE.Mesh(c.dmg.scrap,c.dmg.cotton);q.scale.set(rnd(.13,.22),rnd(.10,.15),rnd(.07,.11));q.rotation.set(-1.57+rnd(-.3,.3),0,rnd(0,6));p.o.add(q)}}catch(e){console.warn('Kitten will not show damage.',e.message)}
  growClaws(c,M.paw);c.g.add(gl.scene);c.g.scale.setScalar(CATK);return c}
const catReady=(async()=>{const m=modelOf(catK);CAT=await(catM[m]=loadCat(m));await catSkin(catK).catch(()=>catSkin(m==='kitten'?'original':m));wearCat(G.P);ren.compile(scene,cam);return true})().catch(e=>{console.warn('Kitten not loaded, keeping the blocky skater.',e.message);return false});
const CATK=1.11; // model size to game size
function wearCat(S){if(!CAT||S.kind!=='player')return;if(S.cat)S.b.remove(S.cat.g);if(CAT.g.parent)CAT.g.parent.remove(CAT.g);S.b.traverse(o=>{if(o.isMesh&&!(S.flames||[]).includes(o))o.visible=false});S.b.add(CAT.g);S.cat=CAT;if(CAT.dmg)CAT.dmg.reset();CAT.torn=[0,0,0,0];Object.assign(CAT.back,{on:false,a:0,to:0,t:5});CAT.off=0;CAT.yaw=S.f;for(const k in CAT.sp)CAT.sp[k].v=0}
/* a loose spring, for everything that trails behind */
function catSpring(c,k,to,dt,w=9,z=.35){const s=c.sp[k]||(c.sp[k]={x:to,v:0}),h=Math.min(dt,.05)/4;for(let i=0;i<4;i++){s.v+=(w*w*(to-s.x)-2*z*w*s.v)*h;s.x+=s.v*h}return s.x}
/* the joint angles for what the skater is doing. Angles are radians: arms and legs swing forward with -x; arms go up, legs go out, with z.
   arm/leg set both sides, mirrored; L and R then change one side. The kitten's left is the game's +x side */
/* in the model the paws rest against the skirt and a few triangles join them, which stretched into a wedge when an arm was raised: each point now follows either the arm or the rest, and the joins are cut */
function freePaws(body){const g=body.geometry,J=g.attributes.skinIndex,W=g.attributes.skinWeight,I=g.index.array,bones=body.skeleton.bones,low=/^(Left|Right)(ForeArm|Hand)$/,arm=bones.map(b=>/^(Left|Right)(Arm|ForeArm|Hand)$/.test(b.name)),paw=bones.map(b=>low.test(b.name)),cloth=bones.map(b=>/^(Skirt|Hips)/.test(b.name)),kind=new Uint8Array(J.count);
  for(let i=0;i<J.count;i++){let a=0,c=0,w=0,p=0;for(let k=0;k<4;k++){const b=J.array[i*4+k],v=W.array[i*4+k];w+=v;if(arm[b])a+=v;if(paw[b])p+=v;if(cloth[b])c+=v}
    if(a&&c){const off=c>=a?arm:cloth,rest=w-(c>=a?a:c);let sum=0,big=0;for(let k=0;k<4;k++){const q=i*4+k;W.array[q]=off[J.array[q]]?0:Math.round(W.array[q]/rest*255);sum+=W.array[q];if(W.array[q]>W.array[i*4+big])big=k}W.array[i*4+big]+=255-sum}
    kind[i]=c>a?1:p>w*.3?2:0}
  for(let t=0;t<I.length;t+=3){const a=kind[I[t]],b=kind[I[t+1]],c=kind[I[t+2]];if((a===1||b===1||c===1)&&(a===2||b===2||c===2))I[t+1]=I[t+2]=I[t]}
  W.needsUpdate=g.index.needsUpdate=true}
function catPose(S,v,el,p){const o={},arm=(x,y,z,ex=0,ey=0,ez=0)=>{o.LeftArm=[x,y,z];o.RightArm=[x,-y,-z];o.LeftForeArm=[ex,ey,ez];o.RightForeArm=[ex,-ey,-ez]},leg=(x,k=0,z=0)=>{o.LeftUpLeg=[x,0,z];o.RightUpLeg=[x,0,-z];o.LeftLeg=[k,0,0];o.RightLeg=[k,0,0]},
    L=(x,k=0,z=0)=>{o.LeftUpLeg=[x,0,z];o.LeftLeg=[k,0,0]},R=(x,k=0,z=0)=>{o.RightUpLeg=[x,0,-z];o.RightLeg=[k,0,0]},st=S.st,sm=st==='super'?SHOW[S.sn].m:null,ck=st==='counter'?S.ck:null,T0=G.time;
  o.flat=1;o.flare=0;o.push=[0,0];o.Head=[clamp(-p*.85,-.9,.5),0,0];
  /* skating: push off from side to side; coasting holds a low glide */
  {const go=hyp(S.ix,S.iz)>.1,c=Math.min(1,v/6),s=Math.sin(S.stride)*c*(go?1:.12),l=Math.max(0,s),r=Math.max(0,-s),q=.16+.30*c+(S.hus?.14:0);
    o.Hips=[.05+c*.06,s*.14,-s*.10];o.Spine=[.04,-s*.14,s*.05];o.Head[1]=-s*.05;
    L(-q+l*(q+.55),q*1.25-l*.3,l*.34);R(-q+r*(q+.55),q*1.25-r*.3,r*.34);o.push=[l,r];
    o.LeftArm=[-s*.85,0,.12+c*.12];o.RightArm=[s*.85,0,-.12-c*.12];o.LeftForeArm=[-.25,-.25,0];o.RightForeArm=[-.25,.25,0];
    if(v<.6&&!go){o.Head[1]=Math.sin(T0*.7)*.15;o.Spine[0]=Math.sin(T0*2)*.03}}
  /* backwards: facing where it came from, knees bent, carving half circles with each foot, arms out, looking over a shoulder */
  const bk=S.cat.back;if(bk.on&&st==='free'){const c=Math.min(1,v/6),s=Math.sin(S.stride*.85)*c,l=Math.max(0,s),r=Math.max(0,-s),q=.34;
    o.Hips=[.20-p,-s*.20,-s*.12];o.Spine=[.06,s*.12+bk.side*.22,s*.06];o.Head=[-.10,bk.side*(.62+.10*Math.sin(T0*2)),0];
    L(-q-l*.42,q*1.9-l*.45,.06+l*.46);R(-q-r*.42,q*1.9-r*.45,.06+r*.46);o.push=[0,0];arm(.12,0,.42,-.15,-.15);o.LeftArm[2]+=s*.14;o.RightArm[2]+=s*.14}
  if(S.brace>0){arm(-1.2,-.5,.25,-.55,-.65,.25);leg(-.45,.7,.14);o.Head=[.18,-.3,0];o.Spine=[.22,0,0];o.tuck=1}
  if(st==='check'){arm(-.5,-.4,-.1,-1,-.5);L(-.75,.8);R(.55,.25,.1);o.push=[0,1];o.Spine=[.1,.5,0];o.Head=[-.5,-.45,0]}
  if(st==='spin'){arm(-.2,0,.75);L(0,0,1.15);R(-.15,.2);o.push=[1,0];o.flare=.8}
  if(st==='axel'){arm(-.95+S.cat.low,-.5,-.15,-.5,-.9);L(.05,0,-.1);R(-.35,.5,-.1);o.flare=.7;o.flat=0}
  if(st==='land'||st==='wob'&&S.out){arm(0,0,.6);L(-.6,.7);R(.6,.2,.15);o.push=[0,1];o.flare=.3}
  if(st==='sweep'){arm(.3,0,.5);L(-1.45,.05,.15);R(-1.25,2.1,.15);o.Head[0]=.1;o.flare=.35;o.push=[1,0]}
  if(st==='throw'){L(-.7,.6);R(.35,.3,.1);o.push=[0,1];o.LeftArm=[-2.6+Math.min(1,el/.16)*3.2,0,.3];o.RightArm=[-.9,0,-.3];o.Spine=[0,.45-Math.min(1,el/.16)*.9,0]}
  if(st==='use'){o.LeftArm=[-2.5,0,.35];o.Head[0]-=.25}
  if(st==='wob'&&!S.out){const q=T0*15;arm(Math.sin(q)*.9,0,.75);o.RightArm[0]*=-1;leg(-.35,.6,.3);o.Head=[.1,0,Math.sin(q*.8)*.2]}
  if(st==='hit'){arm(-1,0,.7);L(-.7,.3,.15);R(-.3,.5,.1);o.Head=[.55,0,.15];o.flat=0;o.flare=.3}
  if(st==='down'){arm(-.2,0,.75);L(-.55,.5,.35);R(-.2,.15,.4);o.Head=[.25,.2,0];o.Hips=[0,0,0];o.Spine=[.1,0,0];o.flat=0;o.splay=1;o.flare=.35}
  if(st==='coil'){arm(0,0,.3,-.6);o.LeftArm=[.9,0,.45];o.RightArm=[-1.2,.4,-.2];L(-.95,1.25,.1);R(.1,1.0,.15);o.push=[0,1];o.Spine=[.2,-.55,0];o.Head=[-.35,.5,0];o.flare=.15}
  if(st==='grab'){arm(-1.45,-.25,-.1);L(-.7,.6);R(.4,.3,.1);o.push=[0,1];o.Head[0]-=.1}
  if(st==='spiral'){arm(-1.35,-.3,-.1);L(-.9,1,.1);R(-.35,.9,.25);o.Spine=[-.15,0,0];o.flare=.55}
  if(st==='held'){const q=T0*13;arm(-2.5,0,.5);L(-.2+Math.sin(q)*.35,.3,.2);R(-.2-Math.sin(q)*.35,.3,.2);o.Head=[.4,0,0];o.flat=0;o.flare=.5}
  if(S.dog){const q=T0*31;o.LeftArm=[Math.cos(q)*1.3-1.3,0,.6];o.RightArm=[-Math.cos(q)*1.3-1.3,0,-.6];L(Math.sin(q),.3);R(-Math.sin(q),.3);o.Head=[0,0,Math.sin(q*.7)*.4];o.flat=0;o.flare=.6}
  if(ck==='matador'){arm(0,0,1);L(-.3,.3);R(.35,.1,.2);o.flare=.6}
  if(ck==='flipkick'){arm(-2.2,0,.5);L(-.45,.2);R(-1.5,0);o.flat=0;o.flare=.6}
  if(ck==='stomp'){arm(-2.2,0,.6);S.vy>0?leg(-1.3,1.5,.1):leg(-.1,0,.05);o.flat=0;o.flare=.7}
  if(st==='camel'||sm==='camel'){arm(0,0,.6);R(-1.2,.1);L(.35,0,.05);o.push=[1,0];o.Hips=[-.05,0,0];o.Spine=[.05,0,0];o.Head=[-.95,0,0];o.flare=.4}
  if(sm==='whirl'){arm(-.25,0,1.75,0,0,.45);L(0,.1);R(-.95,1.35,.25);o.Head[0]=-.2;o.flare=.9}
  if(sm==='backflip'){arm(-1,-.3,0,-.7);leg(-1.5,1.9,.05);o.Head=[.35,0,0];o.flat=0;o.flare=.6}
  if(sm==='cartwheel'){arm(0,0,1.9);leg(0,0,.95);o.Head=[0,0,0];o.flat=0;o.flare=.8}
  if(sm==='duck'){arm(-1.35,-.2,.1);R(-1.35,2.15,.1);L(-1.5,.05,.05);o.push=[1,0];o.Spine=[.25,0,0];o.flare=.8}
  if(sm==='finale'){arm(0,0,1.15);L(-.85,.1,.1);R(.85,.1,.1);o.Head=[-.1,0,0];o.flat=0;o.flare=.9}
  if(sm==='bow'){const b=S.sT>.15;L(-.1);R(.3,.1,.1);o.push=[0,1];o.LeftArm=b?[-.9,-.7,-.2]:[0,0,1];o.RightArm=[0,0,-1];o.Head=[b?.15:-.3,0,0]}
  return o}
/* how torn up the kitten looks: the share of health lost to hits on its [front, back, left, right]. hitSide() notes where a hit lands
   (dx,dz is the way it pushes), as the kitten is seen to face. Damage from no side in particular goes all round, and healing mends every side */
function hitSide(S,dx,dz,share){const e=CAT.g.matrixWorld.elements,a=hyp(e[0],e[2])>.3?Math.atan2(-e[2],e[0]):S.f,x=-dx*Math.cos(a)+dz*Math.sin(a),z=-dx*Math.sin(a)-dz*Math.cos(a),t=CAT.torn,p=z**4,q=x**4;t[z>0?0:1]+=share*p/(p+q);t[x>0?2:3]+=share*q/(p+q)}
function hurtSides(S){const t=CAT.torn,lost=clamp(1-S.hp/S.K.hp,0,1),sum=t[0]+t[1]+t[2]+t[3];for(let i=0;i<4;i++)t[i]=lost>sum?t[i]+(lost-sum)/4:sum?t[i]*lost/sum:0;return t.map(q=>q*1.12)}
/* now and then, in plain skating with nobody near, the kitten turns round and skates backwards for a second or three, often but not all the time. Only the kitten turns:
   the plain body, aim and hits still face forwards, and any move, hit or block snaps it back. Returns the angle it is turned by */
function backSkate(S,v,dt){const k=S.cat.back;k.idle=hyp(S.ix,S.iz)>.1?0:(k.idle||0)+dt;k.slow=v>2.5?0:(k.slow||0)+dt; // letting go of the stick for a moment, or changing direction, doesn't turn it back
  const plain=S.st==='free'&&S.y<=.02&&!(S.brace>0||S.wantBrace||S.dog||S.item||S.hus)&&k.idle<(k.on?.7:.01)&&(k.on?k.slow<.9:v>3.5),near=G.foes.some(e=>!e.dead&&hyp(e.x-S.x,e.z-S.z)<(k.on?1.6:3));
  if(k.on){k.t-=dt;if(!plain||near||k.t<=0){k.on=false;k.fast=!plain||near;k.to=k.fast||rnd(0,1)<.5?0:k.side*Math.PI*2;k.t=k.fast?rnd(.8,2):rnd(1.4,3.4)}}
  else if(plain&&!near&&(k.t-=dt)<=0){k.on=true;k.fast=false;k.side=rnd(0,1)<.5?-1:1;k.a=0;k.to=k.side*Math.PI;k.t=rnd(1.4,3)}
  if(!k.on&&S.st!=='free'&&Math.abs(k.to)>4){k.a-=k.to;k.to=0;k.fast=true}
  k.a+=(k.to-k.a)*(1-Math.exp(-dt*(k.fast?24:6.5)));if(Math.abs(k.to-k.a)<.01){k.a=k.to;if(!k.on)k.a=k.to=0}return k.a}
const catV=new THREE.Vector3(),catQ=new THREE.Quaternion();
/* called at the end of pose(), once the game has placed the plain body */
function poseCat(S,dt){const c=S.cat,B=c.B,at=c.at,b=S.b,v=S.st==='enter'&&S.wait>0?0:spd(S),turned=backSkate(S,v,dt),p=b.rotation.x*Math.cos(turned),o=catPose(S,v,(S.t0||0)-S.t,p),sm=S.st==='super'?SHOW[S.sn]:null,flip=sm&&sm.vy||S.st==='counter'&&S.ck==='flipkick',air=S.y>.02||flip||S.st==='held'||S.dog;c.t+=dt;
  /* standing foot stays flat on the ice however the body leans; a pushing foot points its toe */
  if(o.flat)[['Left',0],['Right',1]].forEach(([s,i])=>{const q=clamp(-(p+o.Hips[0]+o[s+'UpLeg'][0]+o[s+'Leg'][0]),-.75,.75);o[s+'Foot']=[q*(1-o.push[i])+.35*o.push[i],0,0]});
  const k=1-Math.exp(-dt*(S.st==='throw'||S.st==='check'?30:17)),set=(n,x,y,z)=>{at[n][0]=x;at[n][1]=y;at[n][2]=z};
  /* the fight camera is high: lift the chin, most of all when facing it, or all you see is forehead */
  if(!air&&!['down','camel'].includes(S.st)&&!(sm&&(sm.m==='camel'||sm.m==='bow'))){const l=.28+.22*Math.cos(S.f+S.spin+turned-Math.atan2(cam.position.x-S.x,cam.position.z-S.z));o.Head[0]-=l*.76;o.neck=[-l*.24,0,0]}
  for(const n in at){const g=o[n]||[0,0,0],a=at[n];for(let i=0;i<3;i++)a[i]+=(g[i]-a[i])*k}
  /* skirt, tail, wings and ears trail behind: turning swings them, spinning and jumping throws them out */
  const face=S.f+S.spin+turned,turn=clamp(angD(c.yaw,face)/Math.max(dt,.004),-26,26);c.yaw=face;
  const fl=clamp(catSpring(c,'flare',Math.max(o.flare,Math.min(.85,Math.abs(turn)*.03)),dt,11,.5),-.1,1),sw=clamp(catSpring(c,'sway',clamp(-turn*.05,-.9,.9)-at.Hips[1]*1.2,dt,8),-1.2,1.2),up=clamp(catSpring(c,'up',S.y>.02?clamp(-S.vy*.08,-.5,.7):0,dt,10,.5),-.6,.9),t=c.t;
  const l=at.LeftUpLeg,r=at.RightUpLeg,fw=Math.max(0,-Math.min(l[0],r[0])),bk=Math.max(0,l[0],r[0]),wind=Math.min(.35,v*.025),lift=Math.max(fl*.9,up);
  set('SkirtFront',-Math.max(fw*.62,lift*.9)+wind*.5,0,sw*.06);set('SkirtBack',Math.max(bk*.75,lift*.9,wind),0,sw*.06);set('SkirtLeft',0,0,Math.max(l[2],0)*.8+lift*.85);set('SkirtRight',0,0,Math.min(r[2],0)*.8-lift*.85);
  for(let i=1;i<5;i++)set('Tail'+i,(i===1?.12+wind:-.05+wind*.4)+up*.25+(o.splay?.15:0),sw*.28+Math.sin(t*1.9-i*.7)*.08,Math.sin(t*1.3-i*.6)*.05);
  const flop=c.dmg?clamp((Math.max(c.dmg.sides[1],c.dmg.sides[3])-.37)*8,0,1):0; // badly hurt: a wing tip hangs
  const flap=S.y>.02?Math.sin(t*24)*.4:Math.sin(t*3.2)*.07,w=(o.tuck?.35:0)+wind*.8+fl*.15-(o.splay?.5:0);set('LeftWing',0,w,flap+fl*.15);set('RightWing',0,-w,-flap-fl*.15);set('LeftWingTip',0,w*.5,flap*.8);set('RightWingTip',0,-w*.5,-flap*.8+flop*.95);
  const ear=-wind*.8-fl*.12-up*.2+(S.st==='hit'||S.st==='held'||S.brace>0?-.3:0)+Math.sin(t*2.6)*.03;set('LeftEar',ear,0,0);set('RightEar',ear,0,0);
  for(const n in at)B[n].rotation.set(at[n][0],at[n][1],at[n][2]);
  /* stand on the ice: whatever the pose, the lowest point touches it */
  const g=c.g;g.rotation.y=turned;g.position.set(0,.945*CATK,0);S.g.updateMatrixWorld(true);let low=9;for(const[bone,q]of c.pts)low=Math.min(low,catV.copy(q).applyMatrix4(bone.matrixWorld).y-S.y);
  const need=-low;c.off+=((air?Math.max(0,need):need)-c.off)*(1-Math.exp(-dt*16));c.off=Math.max(c.off,need);
  catV.set(0,c.off/S.K.s,0).applyQuaternion(catQ.copy(b.quaternion).invert());g.position.add(catV);
  /* burning skates: the flames are fixed to the plain legs, so bring those to the kitten's feet */
  if(S.fire>0||S.flames){g.updateMatrixWorld(true);for(const[leg,n]of[[S.LR,'LeftFoot'],[S.LL,'RightFoot']]){catV.copy(c.rest[n]).setY(-.945).sub(c.rest[n]).applyMatrix4(B[n].matrixWorld);b.worldToLocal(catV);leg.position.set(catV.x,catV.y+.79,catV.z);leg.rotation.set(0,0,0)}}
  /* fur streams back with speed */
  const a=-(S.f+b.rotation.y+turned),vx=S.vx*Math.cos(a)+S.vz*Math.sin(a),vz=-S.vx*Math.sin(a)+S.vz*Math.cos(a);catV.set(clamp(-vx*.05,-.6,.6),-.06-clamp(S.y>.02?S.vy*.05:0,-.5,.5),clamp(-vz*.05,-.6,.6));c.fur.bend.lerp(catV,1-Math.exp(-dt*9));c.fur.uniforms.time.value=t;
  if(c.dmg){if(c.t>c.looseT)c.loose=0;for(const w of c.dmg.update(hurtSides(S),dt))if(c.loose<3&&c.dmg.worldOf(w,catV)){if(!c.loose++)c.looseT=c.t+.6;fluff(catV.x,catV.y,catV.z,1,3.5)}} // a rip bursts open: one loose bit each, three at most for a hit
  const hot=S.flash>0?.75:0;c.body.material.emissive.setScalar(hot);c.fur.shell.material.emissive.setScalar(hot)}
/* full fur close up, fewer layers when the kitten is small on screen (no visible difference), fewer still on a slow device */
let furT=0,furN=0;function furPace(d){if(!CAT)return;const n=Math.round(clamp(210/cam.position.distanceTo(G.P.g.position),Math.min(7,CAT.cap),CAT.cap));if(n!==CAT.fur.layers){CAT.fur.layers=n;if(CAT.dmg)CAT.dmg.detail(n/30)}
  if(G.mode!=='play'||d>.25||d<=0)return;furT+=d;if(++furN<60)return;if(furT/furN>1/42&&CAT.cap>4)CAT.cap-=3;furT=furN=0}
