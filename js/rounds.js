/* ---------- the final hit ----------
   When a hit ends a round or the match, for either side, the game cuts back to just before it and plays the whole attack in slow motion:
   the wind-up, the impact, the carry-through. About a second of action takes FINAL seconds. The wind-up comes from a recording that always runs
   (remember); from the impact on it is the real fight, slowed down. The camera goes round the two fighters with three angles, then pulls back out
   as the speed returns. A banner names the next round, and only then do the next opponents come out of the gates.
   G.round counts down from FINAL to 0 in real seconds; RC holds who hit whom */
const FINAL=3,PRE=.55,HIT=1.4,CUT1=.85,CUT2=1.95,OUT=2.35,RC={a:null,v:null,next:false,side:1,ax:0,an:91,hi:-.15};
const sm01=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},roundT=()=>FINAL-G.round,still=()=>calm||G.practice; // still: no slow motion, no shots
/* called by ko() when that knockout ends the round. next: another round follows; if not, menu opens the end screen when the shots are over */
function finalHit(v,text,next,menu){if(v!==G.P&&G.P.dead&&G.mode!=='won')return; // the player went down first: that result and its menu stand
  if(G.round>0)wipeTape();const a=v.lastBy,near=a&&a!==v&&!a.dead&&hyp(a.x-v.x,a.z-v.z)<6.3;
  Object.assign(RC,{a:near?a:null,v,text,next,menu,ax:near?Math.atan2(v.x-a.x,v.z-a.z):v.f});RC.an=91;RC.hi=-.15;RC.ut=-1;{const s=angD(RC.ax,camYaw)<0?-1:1,o=RC.a||v,w=q=>blocked(o.x,o.z,v.x,v.z,Math.max(o.K.s,v.K.s),q,91,-.15);RC.side=w(s)>w(-s)+.3?-s:s}
  FX.on=false;FX.want=true;G.round=still()||TAPE.some(k=>k.t>0&&k.t<tapeT-.1)?FINAL:FINAL-HIT+.001;v.flash=0;msgT=0;if(still())say(text,1.6);if(next)$('roundB').textContent=G.wave+1===WAVES.length?'Final round':'Round '+(G.wave+1);snd(1100,.5,.25,1)}
/* next opponents. A Showstopper is allowed to finish first */
function nextRound(){if(G.practice){spawn(['grunt','rush','big','grunt']);return}if(G.P.st==='super'){G.next=.01;return}
  spawn(WAVES[G.wave]);G.wave++;if(G.wave===1)say('Round 1')}
/* how long the fight runs for each second of real time: stopped during the recording, all but stopped on the contact, then back up to speed */
const roundPace=()=>{if(!(G.round>0)||still())return 1;const t=roundT();return t<HIT?0:.025+.875*sm01((t-HIT-.3)/(FINAL-HIT-.3))};

/* ---------- the recording: where every moving part was, for the last PRE seconds ---------- */
const TAPE=Array.from({length:110},()=>({t:-1,nodes:[],d:new Float32Array(4096),n:0,s:0,worn:[],dmg:[],mien:[],ex:[]})),LIVE={nodes:[],back:[],d:new Float32Array(4096),n:0,s:0,worn:[],dmg:[],mien:[],ex:[],on:false};let tapeI=0,tapeT=0;
const loose=()=>[...items,...stars,...shots].map(q=>q.g).concat(items.map(q=>q.ring).filter(Boolean),swarms.map(s=>s.g),all().filter(S=>S.item).map(S=>S.item.g));
/* the real scene keeps its angles as they are, not as a quaternion: code that sets only rotation.y needs x and z to come back as 0, not as half turns */
function snap(k){let n=0;const put=o=>{if((n+1)*11>k.d.length){const d=new Float32Array(k.d.length*2);d.set(k.d);k.d=d}const d=k.d,p=o.position,q=k===LIVE?o.rotation:o.quaternion,s=o.scale;let i=n*11;k.nodes[n++]=o;d[i++]=p.x;d[i++]=p.y;d[i++]=p.z;d[i++]=q.x;d[i++]=q.y;d[i++]=q.z;d[i++]=q.w||0;d[i++]=s.x;d[i++]=s.y;d[i++]=s.z;d[i]=o.visible?1:0};
  for(const S of all())S.g.traverse(put);k.s=n;for(const o of loose())o.traverse(put);for(const c of chips)put(c.m);for(const p of puffs)put(p.o);for(const r of rings)put(r.m);if(DOG||k===LIVE)dogG.traverse(put);
  k.nodes.length=k.n=n;k.worn.length=0;for(const S of all())if(S.cat&&S.cat.dmg)S.cat.dmg.uniforms.dmgSide.value.toArray(k.dmg,k.worn.push(S.cat.dmg)*4-4);
  k.mien.length=0;for(const S of all())if(S.cat&&S.cat.face){const i=k.mien.push(S.cat.face)-1;(k.ex[i]||(k.ex[i]=new Float32Array(16))).set(S.cat.face.ex)}} // how torn each skater was
/* put everything where snapshot a had it, or f of the way on to snapshot b */
const tq=new THREE.Quaternion();
function show(a,b,f){for(let n=0;n<a.n;n++){const o=a.nodes[n],d=a.d,i=n*11;o.position.set(d[i],d[i+1],d[i+2]);if(a===LIVE)o.rotation.set(d[i+3],d[i+4],d[i+5]);else o.quaternion.set(d[i+3],d[i+4],d[i+5],d[i+6]);o.scale.set(d[i+7],d[i+8],d[i+9]);o.visible=d[i+10]>0;
    if(b&&b.nodes[n]===o&&d[i+10]&&b.d[i+10]){const e=b.d;o.position.x+=(e[i]-d[i])*f;o.position.y+=(e[i+1]-d[i+1])*f;o.position.z+=(e[i+2]-d[i+2])*f;o.quaternion.slerp(tq.set(e[i+3],e[i+4],e[i+5],e[i+6]),f);for(const[x,j]of[['x',7],['y',8],['z',9]])o.scale[x]+=(e[i+j]-d[i+j])*f}}
  a.mien.forEach((f,i)=>f.ex.set(a.ex[i]));a.worn.forEach((D,i)=>D.uniforms.dmgSide.value.fromArray(a.dmg,i*4))}
function remember(dt){if(G.mode!=='play'||still()||G.round>0||dt<=0)return;tapeT+=dt;
  for(const S of all()){if(S.tx!=null&&!S.dog&&hyp(S.x-S.tx,S.z-S.tz)>2.5)wipeTape();S.tx=S.x;S.tz=S.z} // someone was put somewhere else: don't replay across the jump
  const k=TAPE[tapeI=(tapeI+1)%TAPE.length];k.t=tapeT;snap(k)}
const wipeTape=()=>{for(const k of TAPE)k.t=-1;LIVE.on=false};
/* each frame of the replay: show the recording over the real scene, and put the real scene back before the next frame */
function replayOff(){if(LIVE.on){LIVE.on=false;for(const o of LIVE.back)scene.remove(o);LIVE.back.length=0;show(LIVE)}}
function replayOn(){const t=roundT();if(!(G.round>0)||still())return;if(t>=HIT){if(holding(t-HIT)){snap(LIVE);LIVE.on=true;holdFinish(t-HIT)}return}
  let first=tapeT;for(const k of TAPE)if(k.t>0)first=Math.min(first,k.t);
  if(FX.want)prepFinish();const s=1-(1-clamp(t/HIT,0,1))**1.7,at=tapeT-Math.min(PRE,tapeT-first)*(1-s);let a=null,b=null; // quick into the wind-up, slowing right down for the impact
  for(const k of TAPE)if(k.t>0){if(k.t<=at&&(!a||k.t>a.t))a=k;if(k.t>at&&(!b||k.t<b.t))b=k}
  if(!a){a=b;b=null}if(!a)return;snap(LIVE);LIVE.on=true;for(const o of loose())o.visible=false;dogG.visible=false;
  for(let n=a.s;n<a.n;n++){const o=a.nodes[n];if(!o.parent){scene.add(o);LIVE.back.push(o)}} // used up by the hit, like a firecracker
  show(a,b,b?(at-a.t)/(b.t-a.t):0);poseFinish(s)}

/* pickups between the camera and the fighters are hidden during the shots: anything nearer than d */
const clearLens=d=>{for(const q of[...items,...stars])if(!d||hyp(q.g.position.x-cam.position.x,q.g.position.z-cam.position.z)<d)q.g.visible=!d};
function stepRound(dt){const e=$('round'),run=['play','over','won'].includes(G.mode);
  if(G.round>0&&run){const was=roundT();G.round-=dt;const t=roundT();if(!still()&&was<HIT&&t>=HIT){if(FX.on){burst(FX.p.x,FX.p.y,FX.p.z,14,6);burst(FX.p.x,FX.p.y,FX.p.z,8,4,0xffd23f)}say(RC.text,RC.next?.9:2.2);snd(60,1.1,.6);snd(170,.3,.5);snd(900,.1,.25,1);rumble(1,220);G.cheer=1.5}
    if(G.round<=0){clearLens(0);wipeTape();if(RC.next&&G.mode==='play')G.next=.01;if(RC.menu)setTimeout(RC.menu,500)}}
  $('msg').classList.toggle('high',G.round>0&&!still());
  const t=roundT()-(calm?0:FINAL-1),show=G.round>0&&G.mode==='play'&&RC.next&&t>=0;if(e.hidden===show)e.hidden=!show;if(!show)return;
  const i=clamp(t/.18,0,1),o=clamp(1-G.round/.2,0,1);if(!calm)e.style.transform=`translateX(${(-105*(1-i)**3+(t-.5)*1.5+105*o**3).toFixed(2)}%)`}
/* replaces the fight camera for the shots. Angles are measured from the line of the hit and stay on one side of it, so left and right never swap */
const hv=new THREE.Vector3();
/* [angle from the line of the hit, height above the middle, distance] t seconds in: the wind-up from behind the attacker, the impact side-on, the carry-through low from the far end */
const shotAt=(t,an,hi)=>{const s1=t/CUT1,s2=(t-CUT1)/(CUT2-CUT1),s3=(t-CUT2)/(FINAL-CUT2);return t<CUT1?[158-38*s1,.9-.4*s1,1.1-.1*s1]:t<CUT2?[an-20+40*s2,hi-.1+.2*s2,1.15-.22*s2]:[42+40*s3,-.2+.4*s3,1.15-.2*s3]};
/* what stands at x,z that could hide the fighters: the crowd and gates of the pit, the posts of the rink */
function tallAt(x,z){let h=0;if(ARk==='pit'){const d=hyp(x,z);if(d>17.6)h=d<18.6?3.1*(d-17.6):3.1+(d-18.6)*.62;if(d>15.9){const a=Math.atan2(x,-z);for(const g of GATE)h=Math.max(h,3.7*clamp((.2-Math.abs(angD(a,g.a)))/.05,0,1)*clamp((d-15.9)/.3,0,1))}}
  for(const p of AR.posts)h=Math.max(h,1.75*clamp((p[2]+.45-hyp(x-p[0],z-p[1]))/.35,0,1));return h}
/* how high a camera at x,z has to be to see over all that to a point at height my */
function seeOver(x,z,mx,my,mz){let y=0;for(let i=3;i<=24;i++){const u=i/24,h=tallAt(mx+(x-mx)*u,mz+(z-mz)*u);if(h>0)y=Math.max(y,my+(h-my)/u)}return Math.min(y,my+hyp(x-mx,z-mz)*.9)}
/* how much is in the way over the three shots, from this side: the height still missing, and a little for being outside the boards at all */
function blocked(ax,az,vx,vz,sc,side,an,hi){const w=Math.atan2(vx-ax,vz-az),sep=hyp(vx-ax,vz-az),line=sep>.01?w:RC.ax,mx=(ax+vx)/2,mz=(az+vz)/2,my=.95*sc;let c=0;
  for(const t of[.4,1.1,1.4,1.7,2.3]){const[a,h,d]=shotAt(t,an,hi),q=line+side*a*Math.PI/180,D=(2.5*sc+Math.min(sep,6)*.9)*d,x=mx+Math.sin(q)*D,z=mz+Math.cos(q)*D,[ix,iz]=AR.clamp(x,z),out=hyp(x-ix,z-iz),y=Math.max(.45,my+h*sc)+Math.min(2.4,out*.9);
    c+=Math.max(0,seeOver(x,z,ax,my,az)-y)+Math.max(0,seeOver(x,z,vx,my,vz)-y)+out*.1}return c/5}
function roundCam(){if(still())return;const{a,v,side,ax}=RC,t=roundT(),k=a||v,air=sm01(Math.max(k.b.position.y*k.K.s,v.b.position.y*v.K.s)/.6),p=k.g.position,q=v.g.position,sc=Math.max(k.K.s,v.K.s),sep=hyp(p.x-q.x,p.z-q.z),mx=(p.x+q.x)/2,mz=(p.z+q.z)/2,my=(Math.max(0,k.b.position.y*k.K.s)+Math.max(0,v.b.position.y*v.K.s))/2+.95*sc+.25*sc*air;
  const base=2.5*sc+Math.min(sep,6)*.9+(DOG?6:0);
  const[an,hi,di]=shotAt(t,RC.an,RC.hi);
  const wide1=(sep/2*Math.abs(Math.sin(an*Math.PI/180))+.95*sc)/(.4*cam.aspect); // near enough, but with both of them in the picture
  /* and their heads: each is h across from the middle and e nearer the camera. Height only matters once someone is in the air, and after the impact the camera doesn't chase whoever goes flying */
  const lo=W<=H?.25:RC.next&&t>FINAL-1?.3:0,ca=ax+side*an*Math.PI/180,cs=Math.sin(ca),cc=Math.cos(ca),fit0=Math.max(base*di,wide1);let fit=fit0;
  for(const S of a?[a,v]:[v]){const m=S.g.position,u=hv.set(0,S.cat?2.4:2.1,0).applyQuaternion(S.b.quaternion),top=(S.b.position.y+Math.max(.5,u.y))*S.K.s,lean=S===v?0:Math.min(1,hyp(u.x,u.z)*.9)*air;u.applyQuaternion(S.g.quaternion).multiplyScalar(S===v?S.K.s:0).add(m); // the attacker may be spinning: go by the middle of them, with room for the head to swing round (lean)
    const X=u.x-mx,Z=u.z-mz,e=X*cs+Z*cc,h=Math.abs(X*cc-Z*cs);fit=Math.max(fit,e+(h+(.45+lean)*S.K.s)/(.4*cam.aspect),(e+(top-my+lo)/.35)*air)}
  const fx=cam.position.x-mx,fz=cam.position.z-mz,fa=Math.atan2(fx,fz),fd=hyp(fx,fz),z=1-sm01((t-OUT)/(FINAL-OUT)),sa=ca;
  const az=fa+angD(fa,sa)*z,d=fd+(fit+(fit0-fit)*sm01((t-HIT)/(CUT2-HIT))-fd)*z,x=mx+Math.sin(az)*d,zz=mz+Math.cos(az)*d,[ix,iz]=AR.clamp(x,zz),out=hyp(x-ix,zz-iz),lift=(Math.min(2.4,out*.9)+Math.max(0,out-5.5)*.7)*z; // over the boards: rise above them and the rows behind
  /* and over a post or a row that is still in the way: gliding up and down, never jumping, except at a cut */
  const y0=Math.max(.45,my+hi*sc)+lift,over=Math.max(0,seeOver(x,zz,p.x,.8*k.K.s,p.z)-y0,seeOver(x,zz,q.x,.8*v.K.s,q.z)-y0),cut=RC.ut<0||RC.ut<CUT1&&t>=CUT1||RC.ut<CUT2&&t>=CUT2;
  if(cut)RC.over=sp(over);else ease(RC.over,over,7,Math.max(0,t-RC.ut));RC.ut=t;
  cam.position.set(x,cam.position.y+(y0+RC.over.x-cam.position.y)*z,zz);lk.set(lk.x+(mx-lk.x)*z,lk.y+(my-lo-lk.y)*z,lk.z+(mz-lk.z)*z);ringL.visible=false;clearLens(z>.3?d+1.8:0)}
