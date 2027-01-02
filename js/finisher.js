/* ---------- the blow itself ----------
   In the fight a hit counts anywhere inside a circle, so the skate rarely touches anyone. For the slow-motion final hit (rounds.js) the attacker is
   posed again: a wind-up, then the move, timed so that at the impact the blade (the shoulder, for a check) is right on the other skater's body.
   prepFinish solves that moment: it poses the attacker at full stretch, turns them so the limb points along the hit, and stands the victim where it ends.
   poseFinish plays it over the recording. The attacker's path across the ice stays as it was skated.
   st: pose, leg: [kitten's bone, plain leg] that hits, at: height to aim for (share of the victim's size), up: how far off the ice they may be, from: pose before the strike */
const FIN={camel:{st:'camel',leg:['LeftFoot','LR'],at:1.05,up:1.3},spin:{st:'spin',leg:['LeftFoot','LR'],at:.85,up:.5},sweep:{st:'sweep',leg:['LeftFoot','LR'],at:.3,up:0},
  axel:{st:'spin',leg:['LeftFoot','LR'],at:1.05,up:1.1,from:'axel',high:1.5,turns:1,then:'land'},counter:{st:'counter',leg:['RightFoot','LL'],at:1.05,up:1,then:'land'},check:{st:'check',at:1,up:0},super:{st:'camel',leg:['LeftFoot','LR'],at:1.05,up:1.3,then:'super'}};
const FX={want:false,on:false,a:null,v:null,nodes:[],coil:[],hit:[],p:new THREE.Vector3(),off:[0,0],end:[0,0],yaw:0,turn:0,s:0},fxV=new THREE.Vector3(),fxR=new THREE.Raycaster();
const fxKey=a=>{const k=[];a.g.traverse(o=>{if(o!==a.g)k.push(o.position.clone(),o.quaternion.clone())});return k};
/* the far end of the blade on the leg that hits */
function bladeAt(a,f,to){let best=-1;a.g.updateMatrixWorld(true);const q=new THREE.Vector3(),pts=a.cat?a.cat.c0||(a.cat.c0=a.cat.pts.filter(p=>/Foot/.test(p[0].name))):null,
  list=pts?pts.filter(p=>p[0].name===f.leg[0]).map(p=>[p[0],p[1]]):[[a[f.leg[1]],new THREE.Vector3(0,-.85,.36)],[a[f.leg[1]],new THREE.Vector3(0,-.85,-.26)]];
  for(const[o,p]of list){q.copy(p).applyMatrix4(o.matrixWorld);const r=hyp(q.x-a.g.position.x,q.z-a.g.position.z);if(r>best){best=r;to.copy(q)}}return to}
/* how far the victim's front is from their middle, at height y, seen from the attacker (dx,dz: way of the hit) */
function frontOf(v,y,dx,dz){if(v.cat){const s=v.K.s;y/=s;return(y<.5?.3:y<1.25?.44:.62)*s}v.g.updateMatrixWorld(true);let front=.16*v.K.s;
  for(const up of[-.16,0,.16])for(const w of[-.12,0,.12]){fxR.set(fxV.set(v.g.position.x-dx*4+dz*w,Math.max(.1,y+up),v.g.position.z-dz*4-dx*w),new THREE.Vector3(dx,0,dz)); // a few rays: one alone can slip between the legs and the jacket
    const h=fxR.intersectObject(v.b,true).filter(q=>q.distance>2)[0];if(h)front=Math.max(front,4-h.distance)}
  return Math.min(front,.5*v.K.s)}
/* stand the camera where nothing hides the contact: try both sides and a few angles and heights, and see how much body is in the way.
   Bodies are taken as balls round their joints; the leg that hits doesn't count */
const FXR={Head:.5,Hips:.36,Spine:.34,Spine01:.34,Spine02:.34,Tail1:.16,Tail2:.17,Tail3:.17,Tail4:.17,LeftWing:.28,RightWing:.28,LeftWingTip:.24,RightWingTip:.24,SkirtBack:.24,SkirtFront:.24,SkirtLeft:.24,SkirtRight:.24,LeftForeArm:.16,RightForeArm:.16,LeftLeg:.17,RightLeg:.17,LeftFoot:.17,RightFoot:.17};
function pickSide(a,v,f,yaw,X,Z){const balls=[],sk=a.K.s,add=(x,y,z,r)=>balls.push([x,y,z,r]),c=Math.cos(yaw),s=Math.sin(yaw),mine=f.leg?f.leg[0].replace('Foot',''):'-',p=new THREE.Vector3();a.g.updateMatrixWorld(true);
  const turned=(o,r)=>{p.setFromMatrixPosition(o.matrixWorld);const x=p.x-a.x,z=p.z-a.z;add(a.x+x*c+z*s,p.y,a.z-x*s+z*c,r)};
  if(a.cat)a.g.traverse(o=>{if(o.isBone&&FXR[o.name]&&!(f.leg&&(o.name===mine+'Leg'||o.name===mine+'Foot')))turned(o,FXR[o.name]*sk)});
  else a.g.traverse(o=>{if(!o.isMesh)return;for(let q=o;q&&f.leg;q=q.parent)if(q===a[f.leg[1]])return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();turned(o,o.geometry.boundingSphere.radius*.8*sk)});
  for(const y of[.35,.8,1.25,1.7])add(X,y*v.K.s,Z,.3*v.K.s);
  const mx=(a.x+X)/2,mz=(a.z+Z)/2,D=3.2*Math.max(sk,v.K.s),my=.95*Math.max(sk,v.K.s);let best=-1e9;const was=RC.side;
  for(const side of[was,-was])for(const an of[90,105,75,120,60,135])for(const hi of[-.15,.3,.8]){const w=RC.ax+side*an*Math.PI/180,sc=Math.max(sk,v.K.s);
    const ex=mx+Math.sin(w)*D-FX.p.x,ey=my+hi*sc-FX.p.y,ez=mz+Math.cos(w)*D-FX.p.z,l=Math.hypot(ex,ey,ez);let hid=0;
    for(const[x,y,z,r]of balls){const qx=x-FX.p.x,qy=y-FX.p.y,qz=z-FX.p.z,k=(qx*ex+qy*ey+qz*ez)/l;if(k<.05)continue;hid+=Math.max(0,r+.1-Math.sqrt(Math.max(0,qx*qx+qy*qy+qz*qz-k*k)))}
    const score=-hid*10-Math.abs(an-90)/90*(an<90?3:1)-Math.abs(hi+.15)*.4+(side===was?.15:0)-blocked(a.x,a.z,X,Z,sc,side,an,hi)*3;if(score>best){best=score;RC.side=side;RC.an=an;RC.hi=hi}}}
/* a check has no leg: how far forward (they face z) the leaning body reaches, below height top */
function leadOf(a,top){let far=0;a.g.updateMatrixWorld(true);const p=new THREE.Vector3();
  if(a.cat)a.g.traverse(o=>{if(o.isBone&&/^(Spine|Spine02|neck|LeftArm|RightArm)$/.test(o.name)){p.setFromMatrixPosition(o.matrixWorld);far=Math.max(far,p.z-a.z+.24*a.K.s)}});
  else for(let y=.3;y<top;y+=.15)for(const x of[-.3,0,.3]){fxR.set(p.set(a.x+x*a.K.s,y,a.z+5),new THREE.Vector3(0,0,-1));const h=fxR.intersectObject(a.b,true)[0];if(h)far=Math.max(far,5-h.distance)}
  return Math.min(far,1.5*a.K.s)}
function prepFinish(){FX.want=false;FX.on=false;const{a,v}=RC,f=a&&FIN[v.lastKind];if(!f||v.sunk||v.lastKind==='counter'&&a.ck==='matador')return;
  const ax=RC.ax,dx=Math.sin(ax),dz=Math.cos(ax),keep=Object.assign({},a),settle=(st,y)=>{Object.assign(a,{st,y,t:.3,t0:.6,spin:0,f:0,vx:0,vz:0,vy:0,ix:0,iz:0,lean:0,brace:0,flip:-.45,sn:0,tw:0,pw:0,lay:0,far:0,yaw:null});if(st==='counter')a.ck='flipkick';for(let i=0;i<24;i++)pose(a,1/30)};
  Object.assign(FX,{a,v,nodes:[]});a.g.traverse(o=>{if(o!==a.g)FX.nodes.push(o)});
  settle(f.from||'coil',f.high||0);FX.coil=fxKey(a);
  /* the strike: first how high the blade gets, then how high they have to be for it to meet the body */
  const aim=f.at*v.K.s*(v.cat?.95:1);let y=f.up?.4:0,hit,reach=.52*a.K.s,turn0=0;settle(f.st,y);
  if(f.leg){bladeAt(a,f,FX.p);if(f.up){y=clamp(y+aim-FX.p.y,.03,f.up*Math.max(1,a.K.s*.8));settle(f.st,y);bladeAt(a,f,FX.p)}
    /* still too high, like a boss against the kitten: let the leg hang lower */
    if(a!==G.P&&FX.p.y>aim+.15){const L=a.cat?a.cat.B[f.leg[0].replace('Foot','UpLeg')]:a[f.leg[1]];for(let i=0;i<14&&FX.p.y>aim+.1;i++){for(const[k,s]of[['x',.06],['x',-.06],['z',.06],['z',-.06]]){const was=FX.p.y;L.rotation[k]+=s;bladeAt(a,f,FX.p);if(FX.p.y<was-.01)break;L.rotation[k]-=s;bladeAt(a,f,FX.p)}}}
    reach=hyp(FX.p.x-a.x,FX.p.z-a.z);turn0=Math.atan2(FX.p.x-a.x,FX.p.z-a.z);hit=FX.p.y}else{hit=aim;reach=Math.max(reach,leadOf(a,v.K.s*(v.cat?1.9:2.05)))}
  FX.hit=fxKey(a);const yaw=ax-turn0,k=v.g.position,d=Math.max(reach+frontOf(v,hit,dx,dz)-(f.leg?.03:.07),.5),X=a.x+dx*d,Z=a.z+dz*d;FX.p.set(a.x+dx*reach,hit,a.z+dz*reach);
  pickSide(a,v,f,yaw,X,Z);
  /* where the recording ends, against where they really are: made up on the way */
  let last=null;for(const q of TAPE)if(q.t>0&&(!last||q.t>last.t))last=q;const at=S=>{const i=last.nodes.indexOf(S.g);return i<0?[S.x,S.z]:[last.d[i*11],last.d[i*11+2]]},ea=at(a),ev=at(v);
  FX.end=[a.x-ea[0],a.z-ea[1]];FX.off=[X-ev[0],Z-ev[1]];FX.yaw=yaw;
  /* turn into it from facing the other skater, at least most of half a turn when a leg swings round */
  let turn=angD(ax,yaw);if(f.leg&&f.st!=='sweep'&&f.st!=='counter'){if(Math.abs(turn)<2.3)turn-=Math.sign(turn||1)*2*Math.PI;turn+=Math.sign(turn)*2*Math.PI*(f.turns||0)}else if(f.st==='sweep')turn=angD(ax,yaw)+(angD(ax,yaw)<0?-1:1)*.9;FX.turn=turn;
  /* and the real fight goes on from there */
  Object.assign(a,keep,{f:yaw,spin:0,y,vy:y>.02?1:0,flip:0,tw:0,far:0,yaw:null,braced:false});if(f.then!=='super'){a.st=f.then||f.st;a.t0=f.then?.35:.7;a.t=f.then?.35:.42;a.out=false}if(a.cat)Object.assign(a.cat,{yaw});
  v.x=v.px=X;v.z=v.pz=Z;k.x=X;k.z=Z;a.g.position.set(a.x,0,a.z);a.g.rotation.y=yaw;for(const c of chips){c.l=0;c.m.visible=false}FX.on=true}
/* s: 0 at the start of the recording, 1 at the impact. Wind up by COIL, hold for a moment, then strike */
const COIL=.34,GO=.46;
/* the recording sets a quaternion, and its rotation.y can then come out as half a turn off */
const yawOf=g=>{fxV.set(0,0,1).applyQuaternion(g.quaternion);return Math.atan2(fxV.x,fxV.z)};
/* after the impact the pose holds for a moment, then eases into the real fight: t seconds since the impact */
const HOLD=.3,BLEND=.75,holding=t=>FX.on&&t<HOLD+BLEND;
function holdFinish(t){const k=1-sm01((t-HOLD)/BLEND);FX.nodes.forEach((o,i)=>{o.position.lerp(FX.hit[i*2],k);o.quaternion.slerp(FX.hit[i*2+1],k)})}
function poseFinish(s){if(!FX.on)return;const{a,v}=FX,g=a.g,w=sm01(s/COIL),u=clamp((s-GO)/(1-GO),0,1),h=sm01(Math.min(1,u*1.12)),q=new THREE.Quaternion(),f0=yawOf(g),dir=Math.sign(FX.turn)||1;
  FX.nodes.forEach((o,i)=>{const p0=FX.coil[i*2],q0=FX.coil[i*2+1],p1=FX.hit[i*2],q1=FX.hit[i*2+1];
    if(u>0){o.position.lerpVectors(p0,p1,h);o.quaternion.copy(q0).slerp(q1,h)}else{o.position.lerp(p0,w);o.quaternion.slerp(q0,w)}});
  const from=FX.yaw-FX.turn,back=-dir*.55,yaw0=f0+angD(f0,from+back)*w;g.rotation.set(0,u>0?from+back+(FX.turn-back)*Math.pow(u,1.25):yaw0,0);
  g.position.x+=FX.end[0]*s;g.position.z+=FX.end[1]*s;g.position.y=0;v.g.position.x+=FX.off[0];v.g.position.z+=FX.off[1];for(const p of puffs)p.o.visible=false}
