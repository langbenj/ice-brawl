/* ---------- frame ---------- */
function step(dt){G.time+=dt;if(G.mode==='play')readPlayer(dt);else{G.P.ix=G.P.iz=0;G.P.wantBrace=false}
  if(G.next>0&&G.mode==='play'){G.next-=dt;if(G.next<=0){G.foes.filter(f=>f.dead).forEach(drop);G.foes=G.foes.filter(f=>!f.dead);if(G.practice)spawn(['grunt','rush','big','grunt']);else{spawn(WAVES[G.wave]);G.wave++;say(G.wave===WAVES.length?'Final wave':'Wave '+G.wave)}}}
  for(const e of G.foes)ai(e,dt);all().forEach(s=>stepS(s,dt));pairs();
  G.chainT-=dt;if(G.chainT<=0)G.chain.length=0;
  for(const f of G.foes)if(f.dead)f.fade-=dt;
  G.foes=G.foes.filter(f=>{if(f.dead&&f.fade<=0){drop(f);return false}return true})}
function pose(S,dt){const v=S.st==='enter'&&S.wait>0?0:spd(S),st=S.st,el=(S.t0||0)-S.t,g=S.g,b=S.b;g.position.set(S.x,0,S.z);g.rotation.y=S.f;b.position.y=S.y/S.K.s;
  S.stride+=dt*(3+v*.5)*(hyp(S.ix,S.iz)>.1?1:.0);const k=st==='free'||st==='enter'?Math.sin(S.stride)*Math.min(1,v/5)*(hyp(S.ix,S.iz)>.1?1:.1):0;
  let p=.12+Math.min(v*.018,.25)+(S.hus?.18:0),r=S.lean,lx=k*.55,rx=-k*.55,lz=-Math.max(0,k)*.35,rz=Math.max(0,-k)*.35,al=-k*.8,ar=k*.8,azl=-.12,azr=.12,hy=0;
  if(S.brace>0){p=-.25;r=.1;azl=-.2;azr=.2;al=ar=-1.7;b.rotation.y+=(1.2-b.rotation.y)*.3}else b.rotation.y=S.spin;
  if(st==='check'){p=.65;r=.35;al=ar=.5}
  if(st==='spin'||st==='super'){azl=-1.5;azr=1.5;al=ar=0;p=.05;if(st==='spin'){rz=1.1}}
  if(st==='axel'){azl=azr=0;al=ar=-1.9;p=0;rx=-.5}
  if(st==='sweep'){hy=-.45;p=-.35;rx=-1.5;lx=.5;azl=-1;azr=1;b.rotation.y=Math.sin(el*9)*.7}
  if(st==='wind'){p=-.25;const s=Math.sin(G.time*50)*.05;r=s;al=ar=1}
  if(st==='wob'){r=Math.sin(G.time*22)*.3;azl=-1.2;azr=1.2}
  if(st==='hit'){p=-.5;al=ar=-.8}
  let tp=0;if(st==='down'){tp=1;if(!S.dead&&S.t<.3)tp=S.t/.3;p=-1.5*tp;hy=.1*tp;r=0}
  if(st==='grab'){p=.45;al=ar=-1.6}
  if(st==='spiral'){p=-.3;hy=-.12;lx=-.5;rx=.3;al=ar=-1.3}
  if(st==='held'){p=-1.3;al=ar=-2.9;hy=.12;lx=.15;rx=-.15}
  if(st==='camel'){p=1.3;lx=-1.3;rx=.1;azl=-1.3;azr=1.3;al=ar=0}
  const q=Math.min(1,dt*18);b.rotation.x+=(p-b.rotation.x)*q;b.rotation.z+=(r-b.rotation.z)*q;b.position.y+=hy;
  /* camel: tip over at the hip and turn about the standing leg */
  const cm=st==='camel',hip=cm?.85*Math.sin(b.rotation.x):0;b.rotation.order=cm?'YXZ':'XYZ';b.position.x=-Math.sin(S.spin)*hip;b.position.z=-Math.cos(S.spin)*hip;if(cm)b.position.y+=.85*(1-Math.cos(b.rotation.x));
  const L=(o,x,z)=>{o.rotation.x+=(x-o.rotation.x)*q;o.rotation.z+=(z-o.rotation.z)*q};L(S.LL,lx,lz);L(S.LR,rx,rz);L(S.AL,al,azl);L(S.AR,ar,azr);
  S.m.color.setHex(S.flash>0?0xffffff:S.K.col);if(S.dead)g.scale.setScalar(S.K.s*clamp(S.fade*2,.01,1));
  b.visible=!(S.inv>0&&st!=='super'&&S===G.P&&Math.sin(G.time*40)>.4);
  if(S!==G.P){S.warn.visible=st==='wind';if(st==='wind')S.warn.scale.setScalar(.8+S.t/S.t0*1.1)}
  const rr={grab:1.75,camel:2.5*S.K.s,spin:2+S.K.s-1,sweep:1.35*S.K.s,axel:AXEL[S.lv||1].r,super:2.6}[st]||S.K.r;S.dbg.visible=T.boxes;S.dbg.position.set(S.x,.05,S.z);S.dbg.scale.setScalar(rr)}

const cp=new THREE.Vector3(0,0,4),pv=new THREE.Vector3(),lk=new THREE.Vector3(),rp=new THREE.Vector3(),rl=new THREE.Vector3(0,.5,-2);let W=0,H=0,showK=0,evK=0,evX=0,evZ=4,wideK=.5;
function size(){W=innerWidth;H=innerHeight;ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
function camera(dt){const P=G.P,CA=calm?0:T.cine;let tx=P.x+P.vx*.22,tz=P.z+P.vz*.22;const live=G.foes.filter(f=>!f.dead);if(live.length){let mx=0,mz=0,w=0;live.forEach(f=>{const q=(f.st==='wind'?2.5:1)/(3+hyp(f.x-P.x,f.z-P.z));mx+=(f.x-P.x)*q;mz+=(f.z-P.z)*q;w+=q});const k=(W>H?.25:.15)*(1+CA*.5);tx+=mx/w*k;tz+=mz/w*k}
  const q=1-Math.exp(-dt*5);cp.x+=(tx-cp.x)*q;cp.z+=(tz-cp.z)*q;let D=W>H?21:clamp(13/cam.aspect,23,29),cx=cp.x,cz=cp.z,hi=.8,bk=.62;const D0=D;
  /* breathe: closer when fighting slowly at close quarters, wider at speed or when rivals are far off */
  const nd=live.length?Math.min(...live.map(f=>hyp(f.x-P.x,f.z-P.z))):6;
  wideK+=(clamp(spd(P)/T.speed*.6+(nd-3)/16,0,1)-wideK)*(1-Math.exp(-dt*1.8));D*=1+CA*(wideK*.26-.14);
  /* moments: snap in, pan to whoever it happened to, then ease back out */
  EV.t-=dt;const want=EV.t>0&&EV.who?EV.p*CA:0;evK+=(want-evK)*(1-Math.exp(-dt*(want>evK?12:3)));
  if(want>0){const r=evK<.1?1:1-Math.exp(-dt*10);evX+=(EV.who.x-evX)*r;evZ+=(EV.who.z-evZ)*r}
  if(evK>.002){const e=Math.min(1,evK*.9);cx+=(evX-cx)*e;cz+=(evZ-cz)*e;D*=1-.4*Math.min(1.2,evK);hi-=.14*Math.min(1,evK);bk+=.1*Math.min(1,evK)}
  /* never lose the player: zoom back out first, then slide the frame over */
  {const mx=.3*cam.aspect,my=W>H?.3:.2,dx=P.x-cx,dz=P.z-cz;D=Math.max(D,Math.min(D0*1.1,Math.max(Math.abs(dx)/mx,Math.abs(dz)/my)));cx+=dx-clamp(dx,-mx*D,mx*D);cz+=dz-clamp(dz,-my*D,my*D)}
  /* opponents arriving: pull back until both gates and the player are in frame */
  G.show-=dt;showK+=((G.show>0&&!calm?1:0)-showK)*(1-Math.exp(-dt*5));
  if(showK>.002){const z0=-PR-3,z1=Math.max(P.z+2.5,-2),d=clamp(Math.max((z1-z0)*1.2,Math.max(29,Math.abs(P.x)*2+5)/(.8*cam.aspect)),24,72);D+=(d-D)*showK;hi+=(.8-hi)*showK;bk+=(.62-bk)*showK;cx+=(P.x*.15-cx)*showK;cz+=((z0+z1)/2+(z1-z0)*.05-cz)*showK}G.shake*=Math.exp(-dt*9);const s=G.shake*T.shake*.6;
  const lo=W>H?0:1.5; // on tall screens, lift the action above the thumbs
  cam.position.set(cx+rnd(-s,s),D*hi+rnd(-s,s),cz+D*bk+lo);lk.set(cx+rnd(-s,s)*.3,.6,cz+lo);
  /* wide establishing shot of the pit, then drop to the fight camera; steering skips it */
  const wide=ARk==='pit'&&!calm;if(G.mode==='play')G.intro=Math.max(0,G.intro-dt*(hyp(P.ix,P.iz)>.3?1.6:.5));else if(G.mode==='menu')G.intro=1;
  const k0=wide?clamp(G.intro*1.35,0,1):0,k=k0*k0*(3-2*k0);if(k>0){const f=clamp(1.6/cam.aspect,1,1.9);rp.set(Math.sin(G.time*.12)*3,15.5*f,29*f);cam.position.lerp(rp,k);lk.lerp(rl,k)}ringL.visible=k>.45;cam.lookAt(lk)}
function arenaFx(dt){G.cheer=Math.max(0,G.cheer-dt*.7);if(ARk!=='pit')return;if(!calm)crowd.forEach((m,i)=>{m.position.y=Math.abs(Math.sin(G.time*(5+i*.7)+i*1.9))*(.05+G.cheer*.34)});
  for(const g of GATE){g.o-=dt;for(const[d,s]of g.d)d.rotation.y+=((g.o>0?s*-1.5:0)-d.rotation.y)*Math.min(1,dt*7)}}
function overlay(dt){for(const f of G.foes){pv.set(f.x,2.5*f.K.s+f.y,f.z).project(cam);const x=(pv.x+1)/2*W,y=(1-pv.y)/2*H,on=x>10&&x<W-10&&y>10&&y<H-10;const up=!f.dead&&f.g.visible;f.tag.style.display=on&&up?'':'none';f.arr.style.display=!on&&up?'':'none';
    if(on){f.tag.style.transform=`translate(${x-27}px,${y}px)`;f.tag.firstChild.style.width=clamp(f.hp/f.K.hp*100,0,100)+'%'}else{const a=Math.atan2(y-H/2,x-W/2);f.arr.style.transform=`translate(${clamp(x,18,W-18)}px,${clamp(y,18,H-18)}px) rotate(${a}rad)`;f.arr.style.borderLeftColor=f.st==='wind'?'#ff3b3b':'#fff'}}
  for(const n of nums){if(n.l<=0)continue;n.l-=dt;n.p.y+=dt*1.6;pv.copy(n.p).project(cam);n.e.style.transform=`translate(${(pv.x+1)/2*W-12}px,${(1-pv.y)/2*H-20}px)`;n.e.style.opacity=n.l>0?clamp(n.l*3,0,1):0}
  $('hpI').style.width=clamp(G.P.hp,0,100)+'%';$('hyI').style.width=G.hype+'%';const full=G.hype>=100;$('hyI').style.background=full?'#ff6a13':'';
  $('hypeT').textContent=full?(dev==='pad'?bindN('super')+': Showstopper':dev==='key'?'H: Showstopper':'Showstopper ready'):'Hype';$('superB').hidden=!full;
  $('waveT').textContent=G.practice?'Practice':'Wave '+(G.wave||1)+' of '+WAVES.length;const n=G.foes.filter(f=>!f.dead).length;$('leftT').textContent=n?n+' left':'';
  $('combo').textContent=G.chain.length>1?G.chain.length+' chain: '+G.chain.slice(-3).map(k=>LABEL[k]).join(', '):'';
  document.querySelector('[data-b=check]').classList.toggle('cd',G.P.cd>0);
  msgT-=dt;if(msgT<=0)$('msg').style.opacity=0}
function frame(rd,draw=true){pollPad();let dt=Math.min(rd,.05);const run=['play','over','won','menu','end'].includes(G.mode);let sd=dt;
  if(G.stop>0){G.stop-=dt;sd=0}if(G.slow>0){G.slow-=dt;sd*=.35}
  if(run){let n=Math.max(1,Math.ceil(sd/.0085));if(sd>0)for(let i=0;i<n;i++)step(sd/n);all().forEach(s=>pose(s,Math.max(sd,.001)))}
  for(const c of chips)if(c.l>0&&run){c.l-=sd;c.v[1]-=14*sd;c.m.position.x+=c.v[0]*sd;c.m.position.y=Math.max(.08,c.m.position.y+c.v[1]*sd);c.m.position.z+=c.v[2]*sd;if(c.l<=0)c.m.visible=false}
  for(const r of rings)if(r.l>0){r.l-=dt;const k=1-r.l/.35;r.m.scale.setScalar(r.r*k+.1);r.m.material.opacity=1-k;if(r.l<=0)r.m.visible=false}
  if(draw){arenaFx(G.mode==='pause'?0:sd);camera(G.mode==='pause'?0:dt);overlay(G.mode==='pause'?0:dt);ren.render(scene,cam)}}
let lt=0;const loop=t=>{requestAnimationFrame(loop);const d=(t-lt)/1000;lt=t;if(!window.__manual)frame(d)};requestAnimationFrame(loop);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.__game={setArena,G,T,act,step,frame,press,spawn,pad,BIND};
/* keep the wave across a republish */
window.claude?.hot?.snapshot?.(()=>({wave:G.wave,practice:G.practice,playing:G.mode==='play'||G.mode==='pause'}));
const boot=d=>{if(d?.playing){reset(d.practice);G.wave=Math.max(0,(d.wave||1)-1);openMenu('Paused','The page was updated. Resume to restart this wave.')}else ui()};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);ui();
