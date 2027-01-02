/* ---------- frame ---------- */
function step(dt){G.time+=dt;if(G.mode==='play')readPlayer(dt);else{G.P.ix=G.P.iz=0;G.P.wantBrace=false}
  if(G.next>0&&G.mode==='play'){G.next-=dt;if(G.next<=0)nextRound()}
  for(const e of G.foes)ai(e,dt);all().forEach(s=>stepS(s,dt));pairs();stepItems(dt);stepDog(dt);stepMoths(dt);stepStars(dt);stepWaves(dt);stepIce(dt);
  G.chainT-=dt;if(G.chainT<=0)G.chain.length=0;
  for(const f of G.foes)if(f.dead)f.fade-=dt;
  G.foes=G.foes.filter(f=>{if(f.dead&&f.fade<=0){drop(f);return false}return true})}
/* Only the look, here: where the sim turns or moves someone in a single frame, what is drawn catches up quickly instead.
   S.tw: how far the drawn body still is from S.f, after a spinning move ends or when grabbed. A spin runs on the way it was going */
const TURNS=['camel','spin','super','counter','check','sweep','axel','throw','coil'];
function easeTurn(S,to,dt){const d=S.spin-(S.sp0||0);if(Math.abs(d)>.001&&Math.abs(d)<3)S.sdir=Math.sign(d);S.sp0=S.spin;
  if(S.yaw!=null&&S.st!==S.st0||S.turnEnd){S.turnEnd=false;if(TURNS.includes(S.st))S.tw=0;else{S.tw=angD(to,S.yaw);if(['camel','spin','super','counter'].includes(S.st0)&&S.tw*S.sdir>.6)S.tw-=S.sdir*2*Math.PI}}
  S.st0=S.st;if(S.tw)S.tw=Math.sign(S.tw)*Math.max(0,Math.abs(S.tw)-Math.min(18,Math.abs(S.tw)*12+.4)*dt);S.yaw=to+(S.tw||0)}
/* whoever lies by the boards or a post is drawn further in, so that no part of them goes through. S.in is that shift */
const upV=new THREE.Vector3();
function keepIn(S,w){const s=S.K.s,g=S.g,b=S.b;S.in=null;if(w<.02)return;const c=Math.cos(g.rotation.y),n=Math.sin(g.rotation.y),lx=b.position.x*s,lz=b.position.z*s,x0=S.x+lx*c+lz*n,z0=S.z-lx*n+lz*c,q={x:x0,z:z0,K:{r:0}};
  const push=(x,z,pen)=>{q.x+=x*pen;q.z+=z*pen},free=(u,r)=>{upV.set(0,u,0).applyEuler(b.rotation);const ax=(upV.x*c+upV.z*n)*s,az=(-upV.x*n+upV.z*c)*s;q.x+=ax;q.z+=az;q.K.r=r*s;AR.bound(q,push);for(const p of AR.posts){const dx=q.x-p[0],dz=q.z-p[1],d=hyp(dx,dz)||1;if(d<p[2]+q.K.r)push(dx/d,dz/d,p[2]+q.K.r-d)}q.x-=ax;q.z-=az};
  free(1.95,.5);free(1,.55);free(0,.4);free(1.95,.5);const ox=(q.x-x0)*w,oz=(q.z-z0)*w;S.in=[ox,oz];b.position.x+=(ox*c-oz*n)/s;b.position.z+=(ox*n+oz*c)/s}
function pose(S,dt){const v=S.st==='enter'&&S.wait>0?0:spd(S),st=S.st,el=(S.t0||0)-S.t,g=S.g,b=S.b;g.position.set(S.x,0,S.z);g.rotation.y=S.f;b.position.y=S.y/S.K.s;
  S.stride+=dt*(3+v*.5)*(hyp(S.ix,S.iz)>.1?1:.0);const k=st==='free'||st==='enter'?Math.sin(S.stride)*Math.min(1,v/5)*(hyp(S.ix,S.iz)>.1?1:.1):0;
  let p=.12+Math.min(v*.018,.25)+(S.hus?.18:0),r=S.lean,lx=k*.55,rx=-k*.55,lz=-Math.max(0,k)*.35,rz=Math.max(0,-k)*.35,al=-k*.8,ar=k*.8,azl=-.12,azr=.12,hy=0;
  if(S.brace>0){p=-.25;r=.1;azl=-.2;azr=.2;al=ar=-1.7;b.rotation.y+=(.5-b.rotation.y)*.3;S.braced=true}else{b.rotation.y=S.spin;if(S.braced){S.braced=false;S.turnEnd=true}}
  if(st==='check'){p=.65;r=.35;al=ar=.5}
  if(st==='spin'){azl=-1.5;azr=1.5;al=ar=0;p=.05;rz=1.1}
  const sm=st==='super'?SHOW[S.sn].m:null; // showstopper tricks
  if(sm==='whirl'){al=ar=-2.9;azl=.15;azr=-.15;p=0;lz=rz=0}
  if(sm==='backflip'){lx=rx=-1.3;al=ar=-1.2;p=0}
  if(sm==='cartwheel'){lz=-.75;rz=.75;azl=-2.5;azr=2.5;al=ar=0;p=0}
  if(sm==='duck'){hy=-.45;p=.1;rx=-1.5;lx=.4;al=ar=-1.4}
  if(sm==='finale'){lx=.35;rx=-.5;azl=-1.6;azr=1.6;al=ar=0;p=0}
  if(sm==='bow'){const t=S.sT;p=t>.15?.7:-.2;azl=-1.7;azr=1.7;al=ar=0}
  if(st==='axel'){azl=azr=0;al=ar=-1.9;p=0;rx=-.5}
  if(st==='sweep'){hy=-.45;p=-.35;rx=-1.5;lx=.5;azl=-1;azr=1;b.rotation.y=Math.sin(el*9)*.7}
  if(st==='throw'){p=.45;ar=-2.6+Math.min(1,el/.16)*3.2;al=.4}
  if(st==='use'){p=-.1;ar=-2.8;azr=.1}
  if(st==='wind'){p=-.25;const s=Math.sin(G.time*50)*.05;r=s;al=ar=1}
  if(st==='wob'){r=Math.sin(G.time*22)*.3;azl=-1.2;azr=1.2}
  if(st==='hit'){p=-.5;al=ar=-.8}
  /* how far they lie, 0 to 1: it goes on from how they were, so someone hit or thrown while lying down stays down. In the water they go under upright */
  if(st==='down'){if(S.sunk)S.lay*=Math.exp(-dt*9);else{S.lay=Math.max(S.lay||0,Math.min(1,el/.2));if(!S.dead&&S.t<.3)S.lay=Math.min(S.lay,S.t/.3)}p=-1.5*S.lay;hy=.1*S.lay;r=0}else S.lay=clamp(-angD(0,b.rotation.x)/1.5,0,1);
  if(st==='coil'){p=.34;hy=-.2;lx=-.75;rx=.65;al=.9;ar=-1.3;azl=-.5;azr=.3} // winding up for the final hit
  if(st==='grab'){p=.45;al=ar=-1.6}
  if(st==='spiral'){p=-.3;hy=-.12;lx=-.5;rx=.3;al=ar=-1.3}
  if(st==='held'){p=-1.3;al=ar=-2.9;hy=.12;lx=.15;rx=-.15}
  if(S.dog){const f=G.time*31;p=-1.2;lx=Math.sin(f)*1.1;rx=-lx;al=Math.cos(f)*1.3-1.5;ar=-Math.cos(f)*1.3-1.5;r=Math.sin(f*.7)*.5}
  const ck=st==='counter'?S.ck:null;
  if(ck==='matador'){p=-.15;azl=-1.6;azr=1.6;al=ar=0}
  if(ck==='flipkick'){p=0;lx=-1.5;rx=-.5;al=ar=-2.7}
  if(ck==='stomp'){p=.1;lx=rx=S.vy>0?-1.4:-.1;al=ar=-2.7}
  if(st==='camel'||sm==='camel'){p=1.3;lx=-1.3;rx=.1;azl=-1.3;azr=1.3;al=ar=0}
  for(const a of['x','z'])b.rotation[a]=angD(0,b.rotation[a]); // a finished flip is a whole turn: don't unwind it
  const q=Math.min(1,dt*18);b.rotation.x+=(p-b.rotation.x)*q;b.rotation.z+=(r-b.rotation.z)*q;
  if(ck==='flipkick')b.rotation.x=S.flip;
  if(sm&&SHOW[S.sn].vy){b.rotation.x=S.flip;b.rotation.z=S.roll}b.position.y+=hy;
  /* camel, flips and cartwheels turn about the hips or waist instead of the feet */
  const piv=st==='camel'||sm==='camel'?.85:sm&&SHOW[S.sn].vy||ck==='flipkick'?1.05:0;b.rotation.order=piv?'YXZ':'XYZ';
  if(piv){S.pw=1;S.pv=piv}else S.pw=S.pw>.01?S.pw*Math.exp(-dt*12):0; // and back to the feet, not at once
  if(S.pw){pv.set(0,S.pv,0).applyEuler(b.rotation);b.position.x=-pv.x*S.pw;b.position.z=-pv.z*S.pw;b.position.y+=(S.pv-pv.y)*S.pw}else b.position.x=b.position.z=0;
  easeTurn(S,S.f+b.rotation.y,dt);g.rotation.y=S.f+(S.tw||0);
  /* in a death spiral: far enough out for their paws to end up in the player's */
  {const P=G.P,on=st==='held'&&P.held===S&&S.cat;S.far=on?S.far+(GRIP*P.K.s+1.75*S.K.s-hyp(S.x-P.x,S.z-P.z)-S.far)*(1-Math.exp(-dt*16)):(S.far||0)*Math.exp(-dt*9);b.position.z+=S.far/S.K.s}
  keepIn(S,st==='held'?1:st==='down'?S.lay:0);
  const L=(o,x,z)=>{o.rotation.x+=(x-o.rotation.x)*q;o.rotation.z+=(z-o.rotation.z)*q};L(S.LL,lx,lz);L(S.LR,rx,rz);L(S.AL,al,azl);L(S.AR,ar,azr);
  S.m.color.setHex(S.flash>0?0xffffff:S.K.col);if(S.dead)g.scale.setScalar(S.K.s*clamp(S.fade*2,.01,1));
  b.visible=!(S.inv>0&&st!=='super'&&st!=='counter'&&S===G.P&&Math.sin(G.time*40)>.4);
  if(S!==G.P){S.warn.visible=st==='wind';if(st==='wind')S.warn.scale.setScalar(.8+S.t/S.t0*1.1)}
  const rr={grab:1.25+(S.K.s-1)*.6,camel:CAMEL,spin:2+S.K.s-1,sweep:1.35*S.K.s,axel:AXEL[S.lv||1].r,super:2.6}[st]||S.K.r;S.dbg.visible=T.boxes;S.dbg.position.set(S.x,.05,S.z);S.dbg.scale.setScalar(rr);if(S.cat)poseCat(S,dt)}
const GRIP=.56;

const pv=new THREE.Vector3(),lk=new THREE.Vector3(),rp=new THREE.Vector3(),rl=new THREE.Vector3(0,.5,-2);let W=0,H=0,evK=0;
/* everything the camera does runs through soft springs: no value ever jumps. w is stiffness, higher is quicker */
const sp=x=>({x,v:0}),ease=(s,to,w,dt)=>{const d=s.x-to,t=(s.v+w*d)*dt,e=Math.exp(-w*dt);s.v=(s.v-w*t)*e;return s.x=to+(d+t)*e};
/* the camera is on ice too: a loose spring with momentum, so it slides on for a moment when the player turns, then catches up and settles */
const slide=(s,to,w,z,dt)=>{const n=Math.ceil(dt/.006)||1,h=dt/n;for(let i=0;i<n;i++){s.v+=(w*w*(to-s.x)-2*z*w*s.v)*h;s.x+=s.v*h}return s.x};
const soft=(x,m)=>m*Math.tanh(x/m); // a limit you ease up to instead of hitting
const DEG=Math.PI/180,C={lx:sp(0),lz:sp(0),x:sp(0),z:sp(4),d:sp(21),tilt:sp(52),yaw:sp(0),ev:sp(0),ex:sp(0),ez:sp(4),side:sp(1),up:sp(0),fw:sp(0),fx:sp(0),fz:sp(0),fd:sp(21),fm:sp(.5),su:sp(0)};
function size(){W=innerWidth;H=innerHeight;ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
function camera(dt){const P=G.P,CA=calm?0:T.cine,wide0=W>H,base=wide0?21:clamp(13/cam.aspect,23,29),v=spd(P);
  const ld=CA?wide0?.55:.4:.3,lw=CA?2.6:12;
  /* looking ahead is slow to change its mind, which is what makes a sudden turn run past the camera */
  let tx=P.x+ease(C.lx,P.vx*ld,lw,dt),tz=P.z+ease(C.lz,P.vz*ld,lw,dt),near=6;const live=G.foes.filter(f=>!f.dead);
  if(live.length){let mx=0,mz=0,w=0;near=99;live.forEach(f=>{const d=hyp(f.x-P.x,f.z-P.z),q=(f.st==='wind'?1.6:1)/(3+d);near=Math.min(near,d);mx+=(f.x-P.x)*q;mz+=(f.z-P.z)*q;w+=q});const k=wide0?.3:.18;tx+=mx/w*k;tz+=mz/w*k}
  /* slow changes of angle: swing round as the player crosses the ice, tip lower at speed, look down more in a scrum */
  let d=base*(1+CA*(clamp(v/T.speed*.5+(near-3)/20,0,1)*.1-.03)),tilt=52+CA*(near<4?3:0)-CA*Math.min(v/T.speed,1.2)*7,yaw=CA*clamp(P.x/14,-1,1)*9;
  /* opponents arriving: pull back until both gates and the player are in frame */
  G.show-=dt;const show=G.show>0&&!calm;if(show){const z0=-PR-3,z1=Math.max(P.z+2.5,-2);d=clamp(Math.max((z1-z0)*1.2,Math.max(29,Math.abs(P.x)*2+5)/(.8*cam.aspect)),24,72);tx=P.x*.15;tz=(z0+z1)/2+(z1-z0)*.05;tilt=52;yaw=0}
  const ice=CA&&!show,cx0=ice?slide(C.x,tx,4.6,.72,dt):ease(C.x,tx,show?4.5:7,dt),cz0=ice?slide(C.z,tz,4.6,.72,dt):ease(C.z,tz,show?4.5:7,dt);let D=ease(C.d,d,show?4.5:1.6,dt);ease(C.tilt,tilt,show?4.5:1.5,dt);ease(C.yaw,yaw,show?4.5:1.3,dt);
  /* moments: glide in and lean round to one side of whoever it happened to, then drift back */
  EV.t-=dt;const fly=flown&&!show,on=EV.t>0&&EV.who&&!show&&!fly;evK=ease(C.ev,on?EV.p*CA:0,on?4.5:1.9,dt);
  if(on){if(evK<.05){C.ex=sp(EV.who.x);C.ez=sp(EV.who.z);C.side=sp(EV.side)}ease(C.ex,EV.who.x,5,dt);ease(C.ez,EV.who.z,5,dt);ease(C.side,EV.side,2,dt)}
  let cx=cx0+(C.ex.x-cx0)*.45*Math.min(1,evK),cz=cz0+(C.ez.x-cz0)*.45*Math.min(1,evK);
  /* a big hit goes in much closer than a small one, but no closer than keeps the player and whoever was hit in view */
  {const k=Math.min(evK,1.6),gx=C.ex.x-P.x,gz=C.ez.x-P.z;D=Math.max(D*(1-.13*k-.14*k*k),Math.min(D*(1-.15*k),Math.max(Math.abs(gx)/(.6*cam.aspect),Math.abs(gz)/(wide0?.55:.5))))}
  /* a thrown item: drift to the middle of player and item and close in a little, but never so close that either leaves the frame */
  if(fly&&C.fw.x<.03){C.fx=sp(P.x);C.fz=sp(P.z);C.fd=sp(D)}const fk=Math.min(1,ease(C.fw,fly?Math.min(1,CA):0,fly?5:2.2,dt));
  if(fk>.001){const q=flown||{x:C.fx.x,z:C.fz.x},ld=flown&&flown.hold>=.5?.16:0; // aim a little ahead of it, as the spring trails behind
    ease(C.fx,q.x+(q.vx||0)*ld,6.5,dt);ease(C.fz,q.z+(q.vz||0)*ld,6.5,dt);
    const gx=q.x-P.x,gz=q.z-P.z,fit=Math.max(Math.abs(gx)/(.6*cam.aspect),Math.abs(gz)/(wide0?.55:.5));ease(C.fd,clamp(fit,flown&&flown.dog?base*(wide0?1.05:1.25):d*.84,base*(wide0?1.25:1.6)),5,dt);
    const mw=ease(C.fm,flown&&flown.dog?.85:.5,4,dt);cx+=(P.x+(C.fx.x-P.x)*mw-cx)*fk;cz+=(P.z+(C.fz.x-P.z)*mw-cz)*fk;D+=(C.fd.x-D)*fk}
  /* the showstopper opens on a close-up of the player, then pulls back out for the tricks */
  const open=CA&&!show&&P.st==='super'&&P.sn===0,sk=clamp(ease(C.su,open?Math.min(1,CA):0,open?8:4.6,dt),0,1);cx+=(P.x-cx)*sk;cz+=(P.z-cz)*sk;D+=((wide0?4.6:6.8)*P.K.s-D)*sk;
  /* stay high enough near the front boards to see over the crowd */
  const pt0=Math.max(C.tilt.x-11*evK,36+Math.max(0,P.z-5)*1.2),pit=(pt0+(24+Math.max(0,P.z-7)*4-pt0)*sk)*DEG,yw=(C.yaw.x+C.side.x*10*evK)*DEG,sy=Math.sin(yw),cy=Math.cos(yw);camYaw=yw;
  /* keep the player in frame, measured along the turned view */
  if(!show){const mx=(.33+.07*fk)*cam.aspect*D,my=(wide0?.32:.22)*D,dx=P.x-cx,dz=P.z-cz,r=dx*cy-dz*sy,f=dx*sy+dz*cy,r1=r-soft(r,mx),f1=f-soft(f,my);cx+=r1*cy+f1*sy;cz+=f1*cy-r1*sy}
  /* shake is a quick smooth wobble, not random jumps */
  G.shake*=Math.exp(-dt*7);const s=G.shake*T.shake*.28,q=G.time*38,jx=Math.sin(q)*s,jy=Math.sin(q*1.27+1)*s;
  const lo=(wide0?0:1.5)*(1-sk),R=D*1.012,h=R*Math.cos(pit); // on tall screens, lift the action above the thumbs
  cam.position.set(cx+sy*h+jx,R*Math.sin(pit)+jy,cz+cy*h+lo);lk.set(cx+jx*.5,.6*P.K.s+.85*P.K.s*sk+ease(C.up,P.st==='super'?P.y*.5:0,5,dt),cz+lo);
  /* wide establishing shot of the pit, then drop to the fight camera; steering skips it */
  const wide=ARk==='pit'&&!calm;if(G.mode==='play')G.intro=Math.max(0,G.intro-dt*(hyp(P.ix,P.iz)>.3?1.6:.5));else if(G.mode==='menu')G.intro=1;
  const k0=wide?clamp(G.intro*1.35,0,1):0,k=k0*k0*(3-2*k0);if(k>0){const f=clamp(1.6/cam.aspect,1,1.9);rp.set(Math.sin(G.time*.12)*3,15.5*f,29*f);cam.position.lerp(rp,k);lk.lerp(rl,k)}ringL.visible=k>.45;if(G.round>0)roundCam();cam.lookAt(lk)}
function arenaFx(dt){G.cheer=Math.max(0,G.cheer-dt*.7);if(ARk!=='pit')return;if(!calm)crowd.forEach((m,i)=>{m.position.y=Math.abs(Math.sin(G.time*(5+i*.7)+i*1.9))*(.05+G.cheer*.34)});
  for(const g of GATE){g.o-=dt;for(const[d,s]of g.d)d.rotation.y+=((g.o>0?s*-1.5:0)-d.rotation.y)*Math.min(1,dt*7)}}
/* big prompt when the player has three stars; it names whichever button the player has set */
function readyPrompt(on){const e=$('ready');e.classList.toggle('tap',dev==='touch');if(on){const t=dev==='pad'?'Press '+bindN('super'):dev==='touch'?'Tap Showstopper':'Press H';if($('readyK').textContent!==t)$('readyK').textContent=t}
  if(e.hidden===!on)return;e.hidden=!on;if(on){G.cheer=Math.max(G.cheer,1);[440,660,990].forEach((f,i)=>setTimeout(()=>snd(f,.35,.2),i*90))}}
const tagAt=(S,x,y)=>{S.tag.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`;const t='★'.repeat(S.stars);if(S.tagS.textContent!==t)S.tagS.textContent=t};
function overlay(dt){for(const f of G.foes){pv.set(f.x+(f.in?f.in[0]:0),2.5*f.K.s+f.y+(f.item?.5+.75*f.K.s:0),f.z+(f.in?f.in[1]:0)).project(cam);const x=(pv.x+1)/2*W,y=(1-pv.y)/2*H,on=x>10&&x<W-10&&y>10&&y<H-10;const up=!f.dead&&f.g.visible;f.tag.style.display=on&&up?'':'none';f.arr.style.display=!on&&up?'':'none';
    if(on){tagAt(f,x,y);f.tagH.style.width=clamp(f.hp/f.K.hp*100,0,100)+'%'}else{const a=Math.atan2(y-H/2,x-W/2);f.arr.style.transform=`translate(${clamp(x,18,W-18)}px,${clamp(y,18,H-18)}px) rotate(${a}rad)`;f.arr.style.borderLeftColor=f.st==='wind'?'#ff3b3b':'#fff'}}
  $('tags').style.opacity=G.round>0?0:1;
  for(const n of nums){if(n.l<=0)continue;n.l-=dt;n.p.y+=dt*1.6;pv.copy(n.p).project(cam);n.e.style.transform=`translate(${(pv.x+1)/2*W-12}px,${(1-pv.y)/2*H-20}px)`;n.e.style.opacity=n.l>0?clamp(n.l*3,0,1):0}
  $('hpI').style.width=clamp(G.P.hp/G.P.K.hp*100,0,100)+'%';const full=G.P.stars>=STAR_MAX;if($('starH').dataset.n!=G.P.stars){$('starH').dataset.n=G.P.stars;$('starH').innerHTML='★'.repeat(G.P.stars)+'<i>'+'★'.repeat(STAR_MAX-G.P.stars)+'</i>';$('starH').setAttribute('aria-label',G.P.stars+' of '+STAR_MAX+' stars')}
  {const P=G.P;pv.set(P.x,(P.item?3.9:2.5)*P.K.s+P.y,P.z).project(cam);P.tag.style.display=P.dead||G.mode==='menu'||G.intro>.3?'none':'';tagAt(P,(pv.x+1)/2*W,(1-pv.y)/2*H)}
  readyPrompt(full&&G.mode==='play'&&!G.P.dead&&G.P.st!=='super');$('superB').hidden=!full;
  $('waveT').textContent=G.practice?'Practice':'Round '+(G.wave||1)+' of '+WAVES.length;const n=G.foes.filter(f=>!f.dead).length;$('leftT').textContent=n?n+' left':'';
  $('combo').textContent=G.chain.length>1?G.chain.length+' chain: '+G.chain.slice(-3).map(k=>LABEL[k]).join(', '):'';
  const it=G.P.item&&ITEMS[G.P.item.k],iT=G.P.fire>0?G.P.fire<.1?'Get off the water!':'Flaming skates: '+Math.ceil(G.P.fire)+'s':!it?G.P.wax>0?'Waxed: '+Math.ceil(G.P.wax)+'s':'':it.name+(dev==='touch'?'':dev==='pad'?': flick right stick to '+it.verb:': E to '+it.verb);if($('itemT').textContent!==iT)$('itemT').textContent=iT;
  $('itemB').hidden=!it;if(it){const t=it.verb[0].toUpperCase()+it.verb.slice(1)+' '+it.name.toLowerCase();if($('itemB').textContent!==t)$('itemB').textContent=t}
  document.querySelector('[data-b=check]').classList.toggle('cd',G.P.cd>0);
  msgT-=dt;if(msgT<=0)$('msg').style.opacity=0}
function frame(rd,draw=true){pollPad();if(typeof FILM!=='undefined'&&FILM.on)return filmFrame(rd,draw);replayOff();let dt=Math.min(rd,.05);const run=['play','over','won','menu','end'].includes(G.mode);let sd=dt;
  if(G.stop>0){G.stop-=dt;sd=0}if(G.slow>0){G.slow-=dt;sd*=.35}sd*=roundPace();stepRound(dt);
  if(run){let n=Math.max(1,Math.ceil(sd/.0085));if(sd>0)for(let i=0;i<n;i++)step(sd/n);all().forEach(s=>pose(s,Math.max(sd,.001)));if(G.P.held&&G.P.st==='spiral')gripCat(G.P);all().forEach(s=>faceStep(s,dt))}
  for(const c of chips)if(c.l>0&&run){c.l-=sd;c.v[1]-=14*sd;c.m.position.x+=c.v[0]*sd;c.m.position.y=Math.max(.08,c.m.position.y+c.v[1]*sd);c.m.position.z+=c.v[2]*sd;if(c.l<=0)c.m.visible=false}
  for(const r of rings)if(r.l>0){r.l-=G.round>0?sd:dt;const k=1-r.l/.35;r.m.scale.setScalar(r.r*k+.1);r.m.material.opacity=1-k;if(r.l<=0)r.m.visible=false}
  remember(sd);replayOn();
  if(draw){arenaFx(G.mode==='pause'?0:sd);camera(G.mode==='pause'?0:dt);furPace(rd);overlay(G.mode==='pause'?0:dt);ren.render(scene,cam)}}
let lt=0;const loop=t=>{requestAnimationFrame(loop);const d=(t-lt)/1000;lt=t;if(!window.__manual)frame(d)};requestAnimationFrame(loop);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.__game={setArena,G,T,act,step,frame,press,spawn,pad,BIND,ST};
/* keep the wave across a republish */
window.claude?.hot?.snapshot?.(()=>({wave:G.wave,practice:G.practice,playing:G.mode==='play'||G.mode==='pause'}));
const boot=d=>{if(d?.playing){reset(d.practice);G.wave=Math.max(0,(d.wave||1)-1);openMenu('Paused','The page was updated. Resume to restart this round.')}else ui()};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);ui();
