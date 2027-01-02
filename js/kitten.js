/* ---------- the kitten: the player's look ----------
   Four models: Zoey, the plush kitten; crochet Zoey; Nub, her partner, a plush corgi; and the first kitten with its seven coats. All have the same joints, so the poses below fit them all.
   Only what you see. The game still moves the player's plain body `S.b` (lean, spin, flips, falls); the kitten rides on it, and
   this file poses its own joints to match the move. Model and skins are base64 scripts in assets/, so index.html works from disk too.
   Until they have loaded, or if they never do, the player keeps the blocky skater */
const KITTEN={glb:'',mask:'',skins:{},more:{}};
/* what differs between the models: points that must not sink into the ice (blades first, then head, seat and paws; the ninth is the nose),
   the frame of the paw for the claws (see PAW in claws.js), how bright the coat is drawn, so that white fur reads as white under the arena lights,
   how much brighter still the fur is (`pale`, for Nub's white face), and how much lower the arms cross in an axel (Zoey's muzzle sticks out further) */
const MODELS={kitten:{tone:1.2,pts:[['LeftFoot',.17,-.945,.33],['LeftFoot',.17,-.945,-.1],['RightFoot',-.17,-.945,.33],['RightFoot',-.17,-.945,-.1],['Head',0,.55,-.25],['Head',0,.9,0],['Head',.4,.5,0],['Head',-.4,.5,0],['Head',0,.35,.46],['Hips',0,-.38,-.2],['LeftHand',.62,-.2,.2],['RightHand',-.62,-.2,.2]]},
  zoey:{tone:1.3,low:.35,pts:[['LeftFoot',.195,-.95,.40],['LeftFoot',.195,-.95,-.01],['RightFoot',-.195,-.95,.40],['RightFoot',-.195,-.95,-.01],['Head',0,.55,-.13],['Head',0,.87,.17],['Head',.34,.5,.17],['Head',-.34,.5,.17],['Head',0,.44,.59],['Hips',0,-.40,-.02],['LeftHand',.60,-.24,.42],['RightHand',-.60,-.24,.42]],
    paw:{z:new THREE.Vector3(.630,-.652,.423).normalize(),y:new THREE.Vector3(.541,.758,.363).normalize(),mid:[-.002,-.003],r:.118}},
  /* crocheted: hardly any fuzz, so a few layers are enough */
  crochet:{tone:1.3,low:.35,yarn:1,layers:10,pts:[['LeftFoot',.198,-.95,.45],['LeftFoot',.198,-.95,-.03],['RightFoot',-.198,-.95,.45],['RightFoot',-.198,-.95,-.03],['Head',0,.54,-.127],['Head',0,.88,.18],['Head',.38,.5,.17],['Head',-.38,.5,.17],['Head',0,.47,.59],['Hips',0,-.40,-.02],['LeftHand',.60,-.25,.42],['RightHand',-.60,-.25,.42]],
    paw:{z:new THREE.Vector3(.578,-.706,.410).normalize(),y:new THREE.Vector3(.585,.708,.394).normalize(),mid:[-.005,.003],r:.122}},
  /* Nub: his coat tails hang on the joints of her skirt, and his wing joints move nothing */
  nub:{tone:1.3,pale:1.3,low:.35,pts:[['LeftFoot',.235,-.95,.39],['LeftFoot',.235,-.95,-.12],['RightFoot',-.235,-.95,.39],['RightFoot',-.235,-.95,-.12],['Head',0,.45,-.24],['Head',0,.78,.10],['Head',.42,.45,.10],['Head',-.42,.45,.10],['Head',0,.38,.60],['Hips',0,-.42,-.25],['LeftHand',.62,-.25,.25],['RightHand',-.62,-.25,.25]],
    paw:{z:new THREE.Vector3(.589,-.703,.399).normalize(),y:new THREE.Vector3(.560,.711,.427).normalize(),mid:[.004,-.003],r:.124}},
  /* the plush wolf, the opponents: the skirt joints move the bottom of his hoodie, the wing joints nothing. The green of his fur mask is the hoodie (`hood`), which each kind has in its own colour.
     `foe`: not in the Skater menu. `chin`: how far the head lifts for the camera, `wide`: how wide the arms are when blocking */
  thug:{foe:1,hood:1,tone:1.3,low:.35,chin:.5,wide:.2,pts:[['LeftFoot',.31,-.95,.28],['LeftFoot',.165,-.95,-.13],['RightFoot',-.31,-.95,.28],['RightFoot',-.165,-.95,-.13],['Head',0,.55,-.21],['Head',0,.87,.09],['Head',.36,.5,.08],['Head',-.36,.5,.08],['Head',0,.45,.62],['Hips',0,-.45,-.17],['LeftHand',.50,-.47,.19],['RightHand',-.50,-.47,.19]],
    paw:{z:new THREE.Vector3(-.185,-.891,.415).normalize(),y:new THREE.Vector3(.943,-.279,-.180).normalize(),mid:[-.002,.003],r:.11}}};
/* name, fur length, strand thickness, shagginess (how much the length varies), and the model if it is not the first kitten */
const CATS={zoey:['Zoey',1/1.75,1,.12,'zoey'],crochet:['Crochet Zoey',1/1.75,1,0,'crochet'],nub:['Nub',1/1.75,1,.05,'nub'],thug:['Wolf',1/1.75,1,.05,'thug'],persian:['Orange',1,.95,.85],tortie:['Persian',1.55,.88,1],calico:['Calico',1.45,.9,1],original:['Original',1.25,1,1],siamese:['Siamese',.62,.95,.5],'maine-coon':['Maine Coon',1.35,.9,1],bengal:['Bengal',.5,.95,.5],'british-shorthair':['British Shorthair',.8,1.12,.6]};
const HAIR=1.75; // hair length for every cat: the preview page's slider, where 1 is 100%
let CAT=null,catK='zoey';try{const k=localStorage.getItem('icebrawl-cat');if(CATS[k])catK=k}catch(e){}
const addJs=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(Error('could not load '+src));document.head.append(s)});
const catTex=src=>new Promise((ok,no)=>new THREE.TextureLoader().load(src,t=>{t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;ok(t)},undefined,no));
/* wear a cat, loading its model and coat the first time */
const catM={},modelOf=k=>CATS[k]&&CATS[k][4]||'kitten';
async function catSkin(k){catK=k;const m=modelOf(k);if(!CAT&&!catM[m])return;
  const c=await getCat(m);
  if(!c.maps[k]){if(!KITTEN.skins[k])await addJs('assets/cat-'+k+'.js');c.maps[k]=await catTex(KITTEN.skins[k])}
  if(catK!==k)return;if(CAT!==c){CAT=c;wearCat(G.P)}CAT.body.material.map=CAT.fur.shell.material.map=CAT.maps[k];CAT.fur.uniforms.furLength.value=CATS[k][1]*HAIR;CAT.fur.uniforms.thick.value=CATS[k][2];CAT.fur.uniforms.shag.value=CATS[k][3];if(CAT.tufts)CAT.tufts.visible=k==='maine-coon';faceTone(CAT)}
const getCat=m=>catM[m]||(catM[m]=loadCat(m).catch(e=>{delete catM[m];throw e})),SMALL_SCREEN=matchMedia('(pointer:coarse)').matches;
/* read a model. Textures come as plain images, which every host allows: the loader looks for createImageBitmap once, right at the start, so it is put back before
   anything else can run, even with several models loading at once */
function readGlb(bytes){return new Promise((ok,no)=>{const was=window.createImageBitmap;window.createImageBitmap=undefined;try{new THREE.GLTFLoader().parse(bytes.buffer,'',ok,no)}finally{window.createImageBitmap=was}})}
async function loadCat(model){const M=MODELS[model];
  await addJs('assets/'+model+'.js');const src=KITTEN.more[model]||KITTEN,bytes=Uint8Array.from(atob(src.glb),c=>c.charCodeAt(0));src.glb='';
  const gl=await readGlb(bytes),c=catOf(gl.scene,model);c.maps={};
  c.body.material.map.encoding=THREE.LinearEncoding;c.maps[model==='kitten'?'original':model]=c.body.material.map; // the game draws colours as they are
  freePaws(c.body);c.bare=gl.scene.clone(true); // nothing added yet: what twinCat copies
  c.mask=await catTex(src.mask);
  let d=null;try{await addJs(model==='kitten'?'assets/cat-damage.js':'assets/'+model+'-damage.js');d=src.damage;d={map:await catTex(d.map),color:await catTex(d.color),side:await catTex(d.side),wounds:d.wounds};src.damage=null}catch(e){d=null;console.warn('Kitten will not show damage.',e.message)}
  dressCat(c,d);if(SMALL_SCREEN)c.cap=16;
  if(c.dmg)for(const p of puffs)if(!p.o.children.length){p.o.geometry=new THREE.BufferGeometry();const q=new THREE.Mesh(c.dmg.scrap,c.dmg.cotton);q.scale.set(rnd(.13,.22),rnd(.10,.15),rnd(.07,.11));q.rotation.set(-1.57+rnd(-.3,.3),0,rnd(0,6));p.o.add(q)}
  growClaws(c,M.paw);return c}
/* joints, springs and contact points of a model or of a copy */
function catOf(root,model){const M=MODELS[model],c={model,low:M.low||0,chin:M.chin||1,wide:M.wide||0,loose:0,looseT:0,g:new THREE.Group(),B:{},at:{},sp:{},rest:{},torn:[0,0,0,0],off:0,yaw:0,t:0,cap:30,back:{on:false,a:0,to:0,side:1,t:5,fast:false}};
  root.traverse(o=>{if(o.isBone)c.B[o.name]=o;if(o.name==='EarTufts')c.tufts=o;if(o.isMesh){o.castShadow=true;o.frustumCulled=false;if(o.geometry.attributes._fur)c.body=o}});
  c.body.skeleton.bones.forEach((b,i)=>{c.rest[b.name]=new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(c.body.skeleton.boneInverses[i]).invert());c.at[b.name]=[0,0,0]});
  c.pts=M.pts.map(([n,x,y,z])=>[c.B[n],new THREE.Vector3(x,y,z).sub(c.rest[n])]);
  c.g.add(root);c.g.scale.setScalar(CATK);return c}
/* fur, damage and dye. kin: another copy of the same model, whose buffers are shared */
function dressCat(c,d,kin){const M=MODELS[c.model];c.tint=new THREE.Color(.17,.17,.18);
  c.fur=growFur(c.body,c.mask,{layers:M.layers||30,kin:kin&&kin.fur});c.fur.uniforms.yarn.value=M.yarn||0;
  c.body.material.color.setScalar(M.tone);c.fur.shell.material.color.setScalar(M.tone*(M.pale||1));
  if(d)c.dmg=growDamage(c.body,c.fur.shell,d,kin&&kin.dmg);if(M.hood)dyeBody(c.body.material,c.mask,c.tint);growFace(c)}
const catReady=(async()=>{const m=modelOf(catK);CAT=await getCat(m);await catSkin(catK).catch(()=>catSkin(m==='kitten'?'original':m));wearCat(G.P);ren.compile(scene,cam);return true})().catch(e=>{console.warn('Kitten not loaded, keeping the blocky skater.',e.message);return false});
const CATK=1.11; // model size to game size
/* put the look on a skater: the player's own, or for an opponent a copy from the pool */
function wearCat(S){const me=S.kind==='player',c=me?CAT:S.cat||foeCat();if(!c)return;if(S.cat)S.b.remove(S.cat.g);if(c.g.parent)c.g.parent.remove(c.g);S.b.traverse(o=>{if(o.isMesh&&!(S.flames||[]).includes(o))o.visible=false});S.b.add(c.g);S.cat=c;if(c.dmg)c.dmg.reset();c.torn=S.torn;Object.assign(c.back,{on:false,a:0,to:0,t:5});c.off=0;c.yaw=S.f;c.loose=0;faceOff(c);for(const k in c.sp)c.sp[k].v=0;
  if(!me){for(const n in c.at)c.at[n].fill(0);c.t=rnd(0,9);c.g.visible=true;c.tint.setRGB(...S.K.coat);wipeTape()}} // a used copy is still in the recording, on someone else

/* ---------- the opponents' look ----------
   Every opponent wears a copy of one model, loaded once after the player's. Copies share its buffers and textures; each has its own joints, springs, fur settings,
   damage and hoodie colour (`coat` in KIND). They are made ahead, go back to the pool when an opponent leaves the ice, and are used again,
   so a long match never needs more memory than its fullest moment. Until they are ready, or if they never are, opponents stay blocky */
const FOE='thug'; // the opponents' model, a key of CATS and MODELS
const FOES={src:null,free:[],all:[],made:0,top:-1,cap:SMALL_SCREEN?5:30,furry:SMALL_SCREEN?1:9,most:9}; // furry: how many may have fur at once, the nearest first
function twinCat(a){const r=a.bare.clone(true),b={};r.traverse(o=>{if(o.isBone)b[o.name]=o});
  r.traverse(o=>{if(o.isMesh)o.material=o.material.clone();if(o.isSkinnedMesh)o.bind(new THREE.Skeleton(o.skeleton.bones.map(q=>b[q.name]),o.skeleton.boneInverses),o.bindMatrix)});
  const c=catOf(r,a.model),k=CATS[FOE];c.mask=a.mask;c.body.material.map=a.maps[FOE]||a.body.material.map;
  /* the first copy has cotton of its own, which the others share: how finely it is drawn must not depend on how close the player is */
  dressCat(c,a.dmg&&a.dmg.data,{fur:a.fur,dmg:FOES.cotton||a.dmg});if(c.dmg&&!FOES.cotton){FOES.cotton=c.dmg;c.dmg.twin=true;FOES.small=[1,2,3].map(q=>{const g=cottonGeo(q,true);g.instanceCount=2;return g})}
  const u=c.fur.uniforms;u.furLength.value=k[1]*HAIR;u.thick.value=k[2];u.shag.value=k[3];if(c.tufts)c.tufts.visible=false;faceTone(c);
  FOES.all.push(c);return c}
const foeCat=()=>FOES.src&&(FOES.free.pop()||twinCat(FOES.src));
/* an opponent leaves: the copy goes back */
function shedCat(S){const c=S.cat;if(!c||S.kind==='player')return;S.b.remove(c.g);S.cat=null;FOES.free.push(c)}
const foeReady=(async()=>{await catReady;const rest=()=>new Promise(ok=>setTimeout(ok,30)),src=await getCat(FOE);await rest();
  for(let i=0;i<5;i++){FOES.free.push(twinCat(src));await rest()} // in small steps, as the first round may be on already
  /* draw one, into nothing, so that its shaders and textures are on the graphics card before the first opponent needs them */
  const c=FOES.free[0],t=new THREE.WebGLRenderTarget(8,8);for(const m of[c.body.material.map,c.body.material.normalMap,c.body.material.roughnessMap,c.mask,...(c.dmg?[c.dmg.data.map,c.dmg.data.color,c.dmg.data.side]:[])])if(m){ren.initTexture(m);await rest()}
  /* without the error check the driver builds the shaders in the background; asking at once would hold the game up */
  const ask=ren.debug.checkShaderErrors;ren.debug.checkShaderErrors=false;scene.add(c.g);ren.compile(scene,cam);scene.remove(c.g);ren.debug.checkShaderErrors=ask;await new Promise(ok=>setTimeout(ok,900));
  scene.add(c.g);if(c.dmg)c.dmg.tufts.forEach(q=>{q.o.visible=true});ren.setRenderTarget(t);ren.render(scene,cam);ren.setRenderTarget(null);scene.remove(c.g);if(c.dmg)c.dmg.reset();t.dispose();
  while(G.round>0)await rest(); // never in the middle of the slow-motion final hit, whose recording shows who was there
  FOES.src=src;G.foes.forEach(wearCat);return true})().catch(e=>{console.warn('Opponents stay blocky.',e.message);return false});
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
  if(S.kind!=='player'){
    /* opponents: chest out and arms wide, sure of themselves; one arm up under whatever they carry */
    if(st==='free'){o.LeftArm[2]+=.14;o.RightArm[2]-=.14;o.Spine[0]-=.06;o.Head[2]=.07*Math.sin(T0*.9+S.orb)}
    if(S.item)o.LeftArm=[-2.75,0,.12];
    /* jumping the water at their gate */
    if(st==='enter'&&S.y>0){arm(-.5,0,.95);L(-1.15,1.1,.1);R(.45,.7,.12);o.Head[0]-=.1;o.flat=0;o.flare=.4}}
  /* winding up, the warning that an attack is coming: each one is drawn back a different way */
  if(st==='wind'){const k=S.plan;
    if(k==='spin'){L(-.75,1.3,.3);R(-.55,1.1,.35);o.LeftArm=[-.9,-.9,.55];o.RightArm=[.9,0,-1.0];o.LeftForeArm=[-.5,-.6,0];o.Spine=[.14,-1.05,0];o.Head=[-.15,.95,0]} // twisted right round, arms wide
    else if(k==='sweep'){arm(.9,0,1.2);L(-1.7,2.5,.25);R(-1.35,.1,.8);o.Hips=[.35,0,0];o.Spine=[1,-.35,0];o.Head=[-.75,.3,0]} // right down on one heel, the other leg out, arms low and flat
    else if(k==='camel'){arm(-.25,0,2.15);L(-.1,.15,.05);R(.5,.9,.1);o.push=[0,1];o.Spine=[-.2,0,0];o.Head=[.05,0,0]} // up tall with both arms high, ready to leap
    else{L(-1.1,1.5,.15);R(.35,1.1,.2);o.push=[0,1];o.LeftArm=[-1.25,-.35,.15];o.LeftForeArm=[-.9,-.4,0];o.RightArm=[1.35,0,-.75];o.RightForeArm=[-1.1,.2,0];o.Spine=[.48,-.6,0];o.Head=[-.42,.55,0]}} // shoulder first, fist drawn back
  const bk=S.cat.back;if(bk.on&&st==='free'){const c=Math.min(1,v/6),s=Math.sin(S.stride*.85)*c,l=Math.max(0,s),r=Math.max(0,-s),q=.34;
    o.Hips=[.20-p,-s*.20,-s*.12];o.Spine=[.06,s*.12+bk.side*.22,s*.06];o.Head=[-.10,bk.side*(.62+.10*Math.sin(T0*2)),0];
    L(-q-l*.42,q*1.9-l*.45,.06+l*.46);R(-q-r*.42,q*1.9-r*.45,.06+r*.46);o.push=[0,0];arm(.12,0,.42,-.15,-.15);o.LeftArm[2]+=s*.14;o.RightArm[2]+=s*.14}
  if(S.brace>0){if(S.kind==='player'&&!S.cat.wide)arm(-1.2,-.5,.25,-.55,-.65,.25);else arm(-.7,-.4,.05,-1.3,-.85,0);leg(-.45,.7,.14);o.Head=[.18,-.3,0];o.Spine=[.22,0,0];o.tuck=1}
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
  if(S.sunk){const q=T0*11;arm(-2.7+Math.sin(q)*.25,0,.35);leg(-.3,.5,.2);o.Head=[-.35,0,0];o.splay=0}
  if(st==='coil'){arm(0,0,.3,-.6);o.LeftArm=[.9,0,.45];o.RightArm=[-1.2,.4,-.2];L(-.95,1.25,.1);R(.1,1.0,.15);o.push=[0,1];o.Spine=[.2,-.55,0];o.Head=[-.35,.5,0];o.flare=.15}
  if(st==='grab'){arm(-1.45,-.25,-.1);L(-.7,.6);R(.4,.3,.1);o.push=[0,1];o.Head[0]-=.1}
  if(st==='spiral'){arm(-1.35,-.3,-.1);L(-.9,1,.1);R(-.35,.9,.25);o.Spine=[.5,0,0];o.Head[0]-=.35;o.flare=.55}
  if(st==='held'){const q=T0*13;arm(-1.5+Math.sin(q*.7)*.3,0,1.05);L(-.2+Math.sin(q)*.35,.3,.2);R(-.2-Math.sin(q)*.35,.3,.2);o.Head=[.4,0,0];o.flat=0;o.flare=.5}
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
   (dx,dz is the way it pushes), as the kitten is seen to face, even before the model is there to show it. Damage from no side in particular goes all round, and healing mends every side */
function hitSide(S,dx,dz,share){const e=S.cat&&S.cat.g.matrixWorld.elements,a=e&&hyp(e[0],e[2])>.3?Math.atan2(-e[2],e[0]):S.f,x=-dx*Math.cos(a)+dz*Math.sin(a),z=-dx*Math.sin(a)-dz*Math.cos(a),t=S.torn,p=z**4,q=x**4;t[z>0?0:1]+=share*p/(p+q);t[x>0?2:3]+=share*q/(p+q)}
function hurtSides(S){const t=S.torn;if(S.sunk)return t.map(q=>q*1.12);const lost=clamp(1-S.hp/S.K.hp,0,1),sum=t[0]+t[1]+t[2]+t[3];for(let i=0;i<4;i++)t[i]=lost>sum?t[i]+(lost-sum)/4:sum?t[i]*lost/sum:0;return t.map(q=>q*1.12)}
/* now and then, in plain skating with nobody near, the kitten turns round and skates backwards for a second or three, often but not all the time. Only the kitten turns:
   the plain body, aim and hits still face forwards, and any move, hit or block snaps it back. Returns the angle it is turned by */
function backSkate(S,v,dt){const k=S.cat.back;k.idle=hyp(S.ix,S.iz)>.1?0:(k.idle||0)+dt;k.slow=v>2.5?0:(k.slow||0)+dt; // letting go of the stick for a moment, or changing direction, doesn't turn it back
  const plain=S.st==='free'&&S.y<=.02&&!(S.brace>0||S.wantBrace||S.dog||S.item||S.hus)&&k.idle<(k.on?.7:.01)&&(k.on?k.slow<.9:v>3.5),near=G.foes.some(e=>!e.dead&&hyp(e.x-S.x,e.z-S.z)<(k.on?2.4:4));
  if(k.on){k.t-=dt;if(!plain||near||k.t<=0){k.on=false;k.fast=!plain||near;k.to=k.fast||rnd(0,1)<.5?0:k.side*Math.PI*2;k.t=k.fast?rnd(.8,2):rnd(1.4,3.4)}}
  else if(plain&&!near&&(k.t-=dt)<=0){k.on=true;k.fast=false;k.side=rnd(0,1)<.5?-1:1;k.a=0;k.to=k.side*Math.PI;k.t=rnd(1.4,3)}
  if(!k.on&&S.st!=='free'&&Math.abs(k.to)>4){k.a-=k.to;k.to=0;k.fast=true}
  k.a+=(k.to-k.a)*(1-Math.exp(-dt*(k.fast?24:6.5)));if(Math.abs(k.to-k.a)<.01){k.a=k.to;if(!k.on)k.a=k.to=0}return k.a}
const catV=new THREE.Vector3(),catQ=new THREE.Quaternion();
/* called at the end of pose(), once the game has placed the plain body */
function poseCat(S,dt){const c=S.cat,B=c.B,at=c.at,b=S.b,v=S.st==='enter'&&S.wait>0?0:spd(S),turned=S.kind==='player'?backSkate(S,v,dt):0,p=b.rotation.x*Math.cos(turned),o=catPose(S,v,(S.t0||0)-S.t,p),sm=S.st==='super'?SHOW[S.sn]:null,flip=sm&&sm.vy||S.st==='counter'&&S.ck==='flipkick',air=S.y>.02||flip||S.st==='held'||S.dog;c.t+=dt;
  /* standing foot stays flat on the ice however the body leans; a pushing foot points its toe */
  if(o.flat)[['Left',0],['Right',1]].forEach(([s,i])=>{const q=clamp(-(p+o.Hips[0]+o[s+'UpLeg'][0]+o[s+'Leg'][0]),-.75,.75);o[s+'Foot']=[q*(1-o.push[i])+.35*o.push[i],0,0]});
  const k=1-Math.exp(-dt*(S.st==='throw'||S.st==='check'?30:17)),set=(n,x,y,z)=>{at[n][0]=x;at[n][1]=y;at[n][2]=z};
  /* the fight camera is high: lift the chin, most of all when facing it, or all you see is forehead */
  if(!air&&!['down','camel'].includes(S.st)&&!(sm&&(sm.m==='camel'||sm.m==='bow'))){const l=(.28+.22*Math.cos(S.f+(S.tw||0)+S.spin+turned-Math.atan2(cam.position.x-S.x,cam.position.z-S.z)))*c.chin;o.Head[0]-=l*.76;o.neck=[-l*.24,0,0]}
  turnHead(S,o,S.f+(S.tw||0)+S.spin+turned+b.rotation.y-S.spin,dt);
  for(const n in at){const g=o[n]||[0,0,0],a=at[n];for(let i=0;i<3;i++)a[i]+=(g[i]-a[i])*k}
  /* skirt, tail, wings and ears trail behind: turning swings them, spinning and jumping throws them out */
  const face=S.f+(S.tw||0)+S.spin+turned,turn=clamp(angD(c.yaw,face)/Math.max(dt,.004),-26,26);c.yaw=face;
  const fl=clamp(catSpring(c,'flare',Math.max(o.flare,Math.min(.85,Math.abs(turn)*.03)),dt,11,.5),-.1,1),sw=clamp(catSpring(c,'sway',clamp(-turn*.05,-.9,.9)-at.Hips[1]*1.2,dt,8),-1.2,1.2),up=clamp(catSpring(c,'up',S.y>.02?clamp(-S.vy*.08,-.5,.7):0,dt,10,.5),-.6,.9),t=c.t;
  const l=at.LeftUpLeg,r=at.RightUpLeg,fw=Math.max(0,-Math.min(l[0],r[0])),bk=Math.max(0,l[0],r[0]),wind=Math.min(.35,v*.025),lift=Math.max(fl*.9,up);
  set('SkirtFront',-Math.max(fw*.62,lift*.9)+wind*.5,0,sw*.06);set('SkirtBack',Math.max(bk*.75,lift*.9,wind),0,sw*.06);set('SkirtLeft',0,0,Math.max(l[2],0)*.8+lift*.85);set('SkirtRight',0,0,Math.min(r[2],0)*.8-lift*.85);
  for(let i=1;i<5;i++)set('Tail'+i,(i===1?.12+wind:-.05+wind*.4)+up*.25+(o.splay?.15:0),sw*.28+Math.sin(t*1.9-i*.7)*.08,Math.sin(t*1.3-i*.6)*.05);
  const flop=c.dmg?clamp((Math.max(c.dmg.sides[1],c.dmg.sides[3])-.37)*8,0,1):0; // badly hurt: a wing tip hangs
  const flap=S.y>.02?Math.sin(t*24)*.4:Math.sin(t*3.2)*.07,w=(o.tuck?.35:0)+wind*.8+fl*.15-(o.splay?.5:0);set('LeftWing',0,w,flap+fl*.15);set('RightWing',0,-w,-flap-fl*.15);set('LeftWingTip',0,w*.5,flap*.8);set('RightWingTip',0,-w*.5,-flap*.8+flop*.95);
  const ear=-wind*.8-fl*.12-up*.2+(S.st==='hit'||S.st==='held'||S.brace>0?-.3:0)+Math.sin(t*2.6)*.03;set('LeftEar',ear,0,0);set('RightEar',ear,0,0);
  for(const n in at)B[n].rotation.set(at[n][0],at[n][1],at[n][2]);
  B.Head.rotation.x+=clamp(catSpring(c,'headX',0,dt,15,.28),-.7,.7);B.Head.rotation.z+=clamp(catSpring(c,'headZ',0,dt,15,.28),-.6,.6);
  /* stand on the ice: whatever the pose, the lowest point touches it */
  const g=c.g;g.rotation.y=turned;g.position.set(0,.945*CATK,0);S.g.updateMatrixWorld(true);let low=9;for(const[bone,q]of c.pts)low=Math.min(low,catV.copy(q).applyMatrix4(bone.matrixWorld).y-S.y);
  const need=-low;c.off+=((air?Math.max(0,need):need)-c.off)*(1-Math.exp(-dt*16));c.off=Math.max(c.off,need);
  catV.set(0,c.off/S.K.s,0).applyQuaternion(catQ.copy(b.quaternion).invert());g.position.add(catV);
  /* burning skates: the flames are fixed to the plain legs, so bring those to the kitten's feet */
  if(S.fire>0||S.flames){g.updateMatrixWorld(true);for(const[leg,n]of[[S.LR,'LeftFoot'],[S.LL,'RightFoot']]){catV.copy(c.rest[n]).setY(-.945).sub(c.rest[n]).applyMatrix4(B[n].matrixWorld);b.worldToLocal(catV);leg.position.set(catV.x,catV.y+.79,catV.z);leg.rotation.set(0,0,0)}}
  /* fur streams back with speed */
  const a=-(S.f+(S.tw||0)+b.rotation.y+turned),vx=S.vx*Math.cos(a)+S.vz*Math.sin(a),vz=-S.vx*Math.sin(a)+S.vz*Math.cos(a);catV.set(clamp(-vx*.05,-.6,.6),-.06-clamp(S.y>.02?S.vy*.05:0,-.5,.5),clamp(-vz*.05,-.6,.6));c.fur.bend.lerp(catV,1-Math.exp(-dt*9));c.fur.uniforms.time.value=t;
  if(c.dmg){if(c.t>c.looseT)c.loose=0;for(const w of c.dmg.update(hurtSides(S),dt))if(c.loose<3&&c.dmg.worldOf(w,catV)){if(!c.loose++)c.looseT=c.t+.6;fluff(catV.x,catV.y,catV.z,1,3.5)}} // a rip bursts open: one loose bit each, three at most for a hit
  /* the white flash of a hit, on the stuffing too. Opponents go a little whiter: a wine red hoodie would be pink otherwise */
  const hot=S.flash>0?S===G.P?.75:.86:0;c.body.material.emissive.setScalar(hot);c.fur.shell.material.emissive.setScalar(hot);if(c.dmg)c.dmg.lit(hot>0);
  if(S.item&&S!==G.P)holdItem(S)}
/* an opponent carries an item on the raised paw */
function holdItem(S){const c=S.cat,g=S.item.g;c.g.updateMatrixWorld(true);catV.setFromMatrixPosition(c.B.LeftHand.matrixWorld);const e=c.B.LeftForeArm.matrixWorld.elements;lk2.set(catV.x-e[12],0,catV.z-e[14]);g.position.copy(catV).addScaledVector(lk2,.3);g.position.y+=.22*S.K.s}
const lk2=new THREE.Vector3();
/* death spiral: the player has whoever is held by the ears: paws are too short to meet over such big heads. The angles go into c.at, so the arms ease on from there */
function gripCat(P){const a=P.cat,h=P.held.cat;if(!a||!h||typeof pawTo==='undefined')return;P.held.g.updateMatrixWorld(true);P.g.updateMatrixWorld(true);P.gw=Math.min(1,(P.t0-P.t)/.2);
  for(const s of['Left','Right']){const to=new THREE.Vector3(),e=h.B[s+'Ear'];to.setFromMatrixPosition(e.matrixWorld).lerp(lk2.setFromMatrixPosition(h.B.Head.matrixWorld),-.12);pawTo(a,s,to,[s==='Left'?.6:-.6,-.5,-.3],P.gw);for(const n of[s+'Arm',s+'ForeArm']){const r=a.B[n].rotation;a.at[n][0]=r.x;a.at[n][1]=r.y;a.at[n][2]=r.z}}}
/* full fur close up, fewer layers when a skater is small on screen (no visible difference), fewer still when many opponents are in view or the device is slow.
   Opponents out of view are not drawn at all. A slow device first loses their fur, in steps, then some of the player's. A small screen starts with fur on the nearest
   opponent only, and more of them get theirs while frames stay fast. On a small or slow device the close-ups of the final hit keep fur for the two fighters */
let furT=0,furN=0,furLong=0,furSlow=0,furFast=0;const eyes=new THREE.Frustum(),eyeM=new THREE.Matrix4(),ball=new THREE.Sphere();
function furPace(d){const far=p=>210/Math.max(.5,cam.position.distanceTo(p));
  if(CAT){const n=Math.round(clamp(far(G.P.g.position)*G.P.K.s,Math.min(7,CAT.cap),CAT.cap));if(n!==CAT.fur.layers){CAT.fur.layers=n;if(CAT.dmg)CAT.dmg.detail(n/30)}}
  if(FOES.src){cam.updateMatrixWorld();eyes.setFromProjectionMatrix(eyeM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));let top=0;const seen=[];
    for(const S of G.foes)if(S.cat){const s=S.K.s;ball.center.copy(S.g.position);ball.center.y+=S.b.position.y*s+s;ball.radius=2.2*s;if(S.cat.g.visible=S.g.visible&&eyes.intersectsSphere(ball))seen.push(S)}
    const many=seen.length>2,final=many&&FOES.cap<30&&G.round>0&&!still();let may=seen;
    if(final)may=seen.filter(S=>S===RC.a||S===RC.v);else if(seen.length>FOES.furry){const near=S=>far(S.g.position)*S.K.s*(S.cat.furry?1.3:1);may=seen.slice().sort((a,b)=>near(b)-near(a)).slice(0,FOES.furry)} // whoever has fur keeps it until another is clearly nearer
    for(const S of seen){const f=S.cat.fur,on=S.cat.furry=may.includes(S),n=on?Math.round(clamp(far(S.g.position)*S.K.s*(many&&!final?.75:1),Math.min(6,FOES.cap),FOES.cap)):0;f.shell.visible=n>0;if(n&&n!==f.layers)f.layers=n;top=Math.max(top,n)}
    /* the same for their stuffing: simple lumps from afar, and its loose fibres only show close up. Set every frame, as the replay of the final hit puts back what it recorded */
    if(FOES.cotton){const on=top>=14&&!SMALL_SCREEN;if(SMALL_SCREEN)for(const g of FOES.small)g.instanceCount=G.round>0?2:1;if(top!==FOES.top||FOES.made!==FOES.all.length){FOES.top=top;FOES.made=FOES.all.length;FOES.cotton.detail(top/30);for(const c of FOES.all)if(c.dmg)c.dmg.tufts.forEach((t,i)=>{t.o.geometry=top<14?FOES.small[i%3]:FOES.cotton.geo[i%3].lumps})}
      for(const S of seen)if(S.cat.dmg)for(const t of S.cat.dmg.tufts)t.o.children[0].visible=on}}
  /* how fast the device is, a second or so at a time. It takes two slow spells in a row to lose anything, and a few long frames (something loading, another tab) don't count unless they go on */
  if(G.mode!=='play'||d<=0)return;if(d>.1){if(++furLong<6)return}else furLong=0;furT+=Math.min(d,1);if(++furN<60&&furT<3)return;const mid=furT/furN;furT=furN=0;
  if(mid>1/42){furFast=0;if(++furSlow<2)return;if(FOES.src&&FOES.furry>1&&SMALL_SCREEN)FOES.most=--FOES.furry;else if(FOES.src&&FOES.cap>4)FOES.cap=Math.max(4,Math.min(12,FOES.cap)-4);else if(CAT&&CAT.cap>4)CAT.cap-=3;else FOES.cap=0;return}
  furSlow=0;furFast=mid<1/52?furFast+1:0;if(furFast>2&&SMALL_SCREEN&&FOES.src&&G.foes.length>FOES.furry&&FOES.furry<FOES.most){FOES.furry++;furFast=0}}
