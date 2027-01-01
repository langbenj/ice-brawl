/* ---------- simulation ---------- */
/* death spiral: grab a skater, pivot and swing them through the others, then let go */
const SWING=2.4, FACE=Math.PI/2; // swing radius; a thrown skater leaves a quarter turn ahead of the swing
function tryGrab(S){let b=null,bd=9;for(const e of(S===G.P?G.foes:[G.P])){if(e.dead||e.inv>0||e.y>.5||['down','held','check','spin','camel'].includes(e.st))continue;
    const dx=e.x-S.x,dz=e.z-S.z,d=hyp(dx,dz);if(d<1.25+e.K.r&&d<bd&&Math.abs(angD(S.f,Math.atan2(dx,dz)))<1.3){b=e;bd=d}}
  if(!b)return;const m=b.K.mass,w=(5+S.pow*.3)*Math.max(1.17/Math.pow(m,.6)/(b.K.s*b.K.s),.92/Math.sqrt(m)); // small ones whip round, big ones are a heave
  setS(S,'spiral',1.1+6.4/w);S.held=b;S.swA=Math.atan2(b.x-S.x,b.z-S.z);S.swW=w;S.swR=bd;S.let=false;S.aim=null;
  setS(b,'held',9);b.hunt=false;b.vx=b.vz=0;S.hitS.add(b);snd(380,.25,.2);if(S===G.P){rumble(.5,120);cine(.6,S,1.9)}}
function swing(S,dt){const e=S.held,el=S.t0-S.t;S.swA+=S.swW*dt;S.swR+=(SWING+e.K.r-.5-S.swR)*Math.min(1,dt*9);S.f=S.swA;e.f=S.swA;
  e.x=S.x+Math.sin(S.swA)*S.swR;e.z=S.z+Math.cos(S.swA)*S.swR;
  /* near a wall or post, both slide inwards together */
  const push=(nx,nz,pen)=>{e.x+=nx*pen;e.z+=nz*pen;S.x+=nx*pen;S.z+=nz*pen};AR.bound(e,push);
  for(const p of AR.posts){const dx=e.x-p[0],dz=e.z-p[1],d=hyp(dx,dz);if(d<p[2]+e.K.r&&d>.01)push(dx/d,dz/d,p[2]+e.K.r-d)}
  const h=S.swA+FACE,tx=Math.sin(h),tz=Math.cos(h);if(Math.random()<.5)burst(e.x,.05,e.z,1,3);
  for(const f of S===G.P?G.foes:[]){if(f===e||f.dead||f.y>.9||S.hitS.has(f))continue;const dx=f.x-e.x,dz=f.z-e.z;if(hyp(dx,dz)>f.K.r+e.K.r+.45)continue;
    if(hurt(f,8+S.pow*.5,dx+tx,dz+tz,9+S.pow*.3,{src:S,kind:'bowl',down:true})){S.hitS.add(f);pop(f.x,3,f.z,'Pile-up!')}}
  /* let go on a button or after about a turn, waiting for the swing to line up with the aim */
  if(el>1.1)S.let=true;const aim=S.aim!=null?S.aim:hyp(S.ix,S.iz)>.3?Math.atan2(S.ix,S.iz):null;
  if(S.let&&(aim==null||Math.abs(angD(h,aim))<.14)||S.t<=.03){S.held=null;const sp=(10+S.pow*.6)/Math.pow(e.K.mass,.35)*(S.K.kb||1);setS(S,'free',0);setS(e,'free',0);
    hurt(e,6+S.pow*.4,tx,tz,1,{src:S,kind:'spiral',down:true});e.vx=tx*sp;e.vz=tz*sp;if(EV.t>0&&EV.who===S){EV.who=e;EV.t=1.1} // follow the throw
    snd(300,.3,.25)}}
const BLOCK=.55; // share of top speed while blocking
function stepS(S,dt){
  const isP=S===G.P;S.t-=dt;S.cd-=dt;S.inv-=dt;S.win-=dt;S.relock-=dt;S.flash-=dt;
  if(S.st==='enter'){S.g.visible=S.wait<=.3;S.wait-=dt;if(S.wait<=0){S.x+=S.vx*dt;S.z+=S.vz*dt; // skating out of the tunnel: no walls, can't be hit
      if(S.leap){S.y+=S.vy*dt;S.vy-=21*dt;if(S.y<=0){S.y=S.vy=0;S.leap=false;S.vx*=.4;S.vz*=.4;S.inv=.3;setS(S,'free',0);burst(S.x,.1,S.z,8,4)}}
      else if(hyp(S.x,S.z)<PR+.3&&!S.landed){S.landed=true;if(holes)leapIn(S)}
      else if(hyp(S.x,S.z)<PR-2.6){S.inv=.3;setS(S,'free',0)}}S.px=S.x;S.pz=S.z;return}
  if(S.st==='held'){if(S.dog)return;const h=all().find(o=>o.held===S);if(h&&h.st==='spiral'){S.px=S.x;S.pz=S.z;return}setS(S,'hit',.3)} // holder was knocked loose
  if(S.held&&S.st!=='spiral')S.held=null;
  const v=spd(S),top=T.speed*S.K.spd*(S.wax>0?1.25:1)*(S.wantBrace&&S.st==='free'?BLOCK:S.hus?1.3:1);
  let ix=S.ix,iz=S.iz,im=Math.min(1,hyp(ix,iz)),glide=T.glide,grip=T.grip*(S.K.turn||1)*(S.hus?.55:1)*(S.fire>0?2.6:1);
  const free=S.st==='free';
  if(free){
    /* blocking: keep skating with the guard up, just slower */
    if(S.wantBrace){S.brace+=dt;if(v>top*1.1)burst(S.x,.05,S.z,1,2.4)}else S.brace=0;
    if(im>.05){
      const a=Math.atan2(ix,iz),d=angD(S.f,a),turn=11*(S.K.turn||1)*(S.fire>0?1.6:1)/(1+v*.055);S.f+=clamp(d,-turn*dt,turn*dt);S.lean+=(clamp(d,-1,1)*Math.min(v/top,1)*-.45-S.lean)*Math.min(1,dt*8);
      const al=Math.max(.18,Math.cos(d)),[fx,fz]=fwd(S),p=T.push*(S.K.push||.75)*(S.wax>0?1.4:1)*(S.hus?1.15:1)*im*al*clamp(1.25-v/top,0,1);
      S.vx+=(fx*.75+ix/hyp(ix,iz)*.25)*p*dt;S.vz+=(fz*.75+iz/hyp(ix,iz)*.25)*p*dt;
      if(Math.cos(d)<-.3&&v>2)glide+=2.2}
    else{S.lean*=1-dt*6}
    /* edges: sideways slip bleeds off and most of it carves into forward speed */
    const [fx,fz]=fwd(S);let fo=S.vx*fx+S.vz*fz,la=S.vx*fz-S.vz*fx;const c=la*(1-Math.exp(-grip*dt));la-=c;
    if(im>.05)fo+=Math.sign(fo||1)*(hyp(fo,la+c)-hyp(fo,la))*.75;
    const k=Math.exp(-glide*dt);S.vx=(fx*fo+fz*la)*k;S.vz=(fz*fo-fx*la)*k;
    const nv=spd(S);if(nv>top){const q=Math.exp(-1.6*dt*(nv/top));S.vx*=q;S.vz*=q}
  }else{const k=Math.exp(-({hit:1.3,down:.9,check:.5,sweep:.7,axel:0,grab:1,spiral:3,camel:.3,spin:.5,super:.4,counter:3,wind:2.2,wob:1.8}[S.st]||.5)*dt);S.vx*=k;S.vz*=k;
    if((S.st==='spin'||S.st==='super')&&im>.05){const p=(S.st==='super'?15:16)*im;S.vx+=ix*p*dt;S.vz+=iz*p*dt}}

  /* moves */
  const el=S.t0-S.t,pow=S.pow||0;
  if(S.st==='grab'&&el>.03)tryGrab(S);
  if(S.st==='camel'){S.spin+=dt*15;if(el>.08)strike(S,2.5*S.K.s,9,(e,dx,dz)=>hurt(e,9+pow*.65,dx+S.vx*.08,dz+S.vz*.08,10+pow*.5,{src:S,kind:'camel',down:pow>9}));if(S.y<=0&&Math.random()<.4)burst(S.x,.1,S.z,1,4)}
  if(S.st==='spin'){S.spin+=dt*26;if(el>.06){strike(S,2+(S.K.s-1),9,(e,dx,dz)=>hurt(e,9+pow*.7,dx,dz,8+pow*.5,{src:S,kind:'spin',down:pow>10}))}if(Math.random()<.5)burst(S.x,.1,S.z,1,4)}
  if(S.st==='sweep'&&el>.05)strike(S,1.35*S.K.s,1.5,(e,dx,dz)=>hurt(e,7+pow*.6,S.vx*.6+dx,S.vz*.6+dz,5+pow*.3,{src:S,kind:'sweep',down:true,low:true}));
  if(S.st==='axel'){const A=AXEL[S.lv||1];S.spin=A.turns*2*Math.PI*Math.min(1,el/.72);if(S.y<=0&&el>.1){const r=A.r;strike(S,r,9,(e,dx,dz)=>hurt(e,(13+pow*.85)*A.m,dx,dz,9+pow*.5,{src:S,kind:'axel',down:true}));shock(S.x,S.z,r,isP?ORANGE:0xd01f2e);if(S.lv>=2)shockwave(S,r,S.lv===3?7:5.8);if(isP){pop(S.x,3.4,S.z,A.n)};burst(S.x,.1,S.z,8+S.lv*6,4+S.lv);G.shake=Math.max(G.shake,.35);snd(90,.3,.5);if(isP)rumble(.7,160);S.t=S.t0=S.hitS.size?.2:.34;S.st=S.hitS.size?'land':'wob';S.out=true}}
  else if(S.out){if(S.st==='land'||S.st==='wob')S.spin=Math.PI*clamp(S.t/S.t0,0,1);if(S.st!=='land'&&S.st!=='wob'||S.t<=0)S.out=false} // lands backwards, then turns out of it
  if(S.st==='super')showstopper(S,dt);
  if(S.st==='counter')counterStep(S);

  /* end of state */
  if(S.t<=0&&S.st!=='free'&&!(S.st==='axel'&&S.y>0)){const st=S.st,miss=!S.hitS.size;S.spin=0;
    if(st==='wind'){const k=S.plan;setS(S,'free',0);act(S,k);S.atkT=rnd(1,2.5)/T.aggro}
    else if(st==='down'&&!S.dead){S.inv=isP?.9:.3;setS(S,'free',0);S.brace=0}
    else if(['spin','sweep','check','grab','camel'].includes(st)&&miss&&(isP?st!=='check':true))setS(S,'wob',st==='camel'?.5:isP?.16:.55);
    else setS(S,'free',0)}

  /* vertical */
  if(S.y>0||S.vy>0){S.y+=S.vy*dt;S.vy-=21*dt;if(S.y<=0){S.y=0;S.vy=0}}
  S.x+=S.vx*dt;S.z+=S.vz*dt;

  /* boards + posts */
  const bump=(nx,nz,pen)=>{S.x+=nx*pen;S.z+=nz*pen;const vn=S.vx*nx+S.vz*nz;if(vn>=0)return;const kn=S.st==='hit'||S.st==='down',e=kn?.55:S.st==='free'?.1:S.st==='super'?.9:.45;S.vx-=nx*vn*(1+e);S.vz-=nz*vn*(1+e);
    if(-vn>5)snd(120,.15,.2);
    if(S.slam&&-vn>5.5&&!S.dead){S.slam=false;const by=S.lastBy;S.inv=0;const keep=S.st==='down';if(keep)S.st='hit';const[bm,bn]=ARk==='pit'?BOARD[boardAt(S.x,S.z)]:[1,'Boards!'];if(hurt(S,(6-vn*.9)*bm,nx,nz,3,{src:by,kind:'board',down:true}))pop(S.x,3.2,S.z,bn)}
    else if(S.st==='sweep'&&-vn>7)setS(S,'wob',.35)};
  const R=S.K.r;AR.bound(S,bump);
  for(const p of AR.posts){const dx=S.x-p[0],dz=S.z-p[1],d=hyp(dx,dz);if(d<p[2]+R&&d>.01&&S.y<1.4)bump(dx/d,dz/d,p[2]+R-d)}
  if(S.st==='spiral'&&S.held)swing(S,dt);
  if(S.y<=0&&S.st!=='down'&&hyp(S.x-S.px,S.z-S.pz)>.25){const [fx,fz]=fwd(S);if(!wet(S.x,S.z))for(const s of[-.17,.17])mark(S.px+fz*s,S.pz-fx*s,S.x+fz*s,S.z-fx*s);S.px=S.x;S.pz=S.z}else if(S.y>0){S.px=S.x;S.pz=S.z}
}
function pairs(){const A=all();for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];if(a.dead&&b.dead||a.st==='enter'||b.st==='enter'||a.st==='counter'||b.st==='counter'||a.st==='held'||b.st==='held'||Math.abs(a.y-b.y)>.9)continue;const dx=b.x-a.x,dz=b.z-a.z,d=hyp(dx,dz)||.01,m=a.K.r+b.K.r+(a.st==='check'||b.st==='check'?.25:0);if(d>m)continue;
  const nx=dx/d,nz=dz/d,cl=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;
  const chk=(s,t,x,z)=>{if(s.st!=='check'||s.hitS.has(t)||t.dead||cl<2)return false;if(s!==G.P&&t!==G.P)return false;s.hitS.add(t);const c=cl*Math.sqrt(s.K.mass);hurt(t,1+c*1.3,x+s.vx*.05,z+s.vz*.05,6+c*.75,{src:s,kind:'check',down:c>12});s.vx*=.45;s.vz*=.45;return true};
  const fa=a.st==='check'&&(b.st!=='check'||spd(a)>=spd(b));if(fa?chk(a,b,nx,nz):chk(b,a,-nx,-nz))continue;
  /* knocked skaters bowl over their friends */
  const bowl=(s,t,x,z)=>{if((s.st==='hit'||s.st==='down')&&s!==G.P&&t!==G.P&&!t.dead&&t.st!=='down'&&spd(s)>6&&!s.hitS.has(t)){s.hitS.add(t);hurt(t,spd(s)*.9,x,z,spd(s)*.8,{src:s.lastBy,kind:'bowl',down:true});pop(t.x,3,t.z,'Pile-up!');s.vx*=.5;s.vz*=.5;return true}};
  if(bowl(a,b,nx,nz)||bowl(b,a,-nx,-nz))continue;
  if(a.st==='down'||b.st==='down'||a.dead||b.dead)continue;
  const ma=a.K.mass,mb=b.K.mass,o=a.K.r+b.K.r-d;if(o>0){a.x-=nx*o*mb/(ma+mb);a.z-=nz*o*mb/(ma+mb);b.x+=nx*o*ma/(ma+mb);b.z+=nz*o*ma/(ma+mb)}
  if(cl>1.5&&(a===G.P||b===G.P))a.shoved=b.shoved=.9;
  if(cl>0){const J=1.3*cl/(1/ma+1/mb);a.vx-=J/ma*nx;a.vz-=J/ma*nz;b.vx+=J/mb*nx;b.vz+=J/mb*nz}}}

function ai(e,dt){if(e.st==='enter'){const s=e.wait<=0?1/7:0;e.ix=e.vx*s;e.iz=e.vz*s;return}
  const P=G.P,dx=P.x-e.x,dz=P.z-e.z,d=hyp(dx,dz)||1;e.ix=e.iz=0;e.hus=false;e.wantBrace=false;if(e.dead)return;
  if(e.st==='wind'){e.f+=angD(e.f,Math.atan2(dx,dz))*Math.min(1,dt*(e.t>.15?9:0));return}
  if(e.st!=='free')return;
  if(G.practice&&!G.spar||P.dead||P.st==='down'||P.dog){e.orb+=dt*.25*e.dir;if(G.practice)return}
  /* fire boots: cut a ring round the player, who can simply skate out of it */
  if(e.fire>0){const R=2.8,q=d>7?Math.atan2(dx,dz):null,a=Math.atan2(-dx,-dz)+e.dir*.8,tx=P.x+Math.sin(a)*R-e.x,tz=P.z+Math.cos(a)*R-e.z,l=hyp(tx,tz)||1;e.hunt=false;e.ix=q!=null?Math.sin(q):tx/l;e.iz=q!=null?Math.cos(q):tz/l;return}
  if(shots.length)guard(e);if(e.guard>0){e.guard-=dt;e.wantBrace=true;return}
  if(e.stars>=STAR_MAX&&d<7&&P.st!=='super'&&!P.dog){e.hunt=false;if(act(e,'super'))return}
  if(e.item&&armed(e,d,dt))return;
  e.atkT-=dt;const busy=G.foes.filter(f=>f!==e&&!f.dead&&(f.hunt||f.st==='wind')).length;
  if(e.atkT<=0&&!e.hunt&&busy<(G.wave>2?3:2)&&!P.dead){e.hunt=true;const A=e.K.atk;e.plan=A[Math.random()*A.length|0];e.huntT=4}
  let tx,tz;const it=stars.length&&seekStar(e)||(items.length?fetch1(e):null);
  if(it){tx=it.x+(it.x-e.x);tz=it.z+(it.z-e.z)}
  else if(e.hunt){e.huntT-=dt;const ld=clamp(d/12,0,.6);tx=P.x+P.vx*ld;tz=P.z+P.vz*ld;
    const far=e.plan!=='spin',ok=far?d<8&&d>2.5:d<1.9*e.K.s+.3;if(holes&&far&&ok&&wetPath(e,P)){e.hunt=false;e.atkT=.5;return}
    if(ok){e.hunt=false;setS(e,'wind',(far?.62:.55)/Math.sqrt(clamp(T.aggro,.6,1.8)));snd(far?520:640,.15,.12);return}
    if(far&&d<2.5){tx=e.x-dx;tz=e.z-dz}
    if(e.huntT<0){e.hunt=false;e.atkT=rnd(.5,1.5)}}
  else{e.orb+=dt*.55*e.dir;const r=6+e.K.mass;tx=P.x+Math.cos(e.orb)*r;tz=P.z+Math.sin(e.orb)*r;[tx,tz]=AR.clamp(tx,tz)}
  let ax=tx-e.x,az=tz-e.z,l=hyp(ax,az)||1,m=clamp(l/2.5,0,1);ax=ax/l*m;az=az/l*m;
  for(const f of G.foes)if(f!==e&&!f.dead){const qx=e.x-f.x,qz=e.z-f.z,q=hyp(qx,qz);if(q<2.6&&q>.01){ax+=qx/q*(2.6-q)*.5;az+=qz/q*(2.6-q)*.5}}
  for(const p of AR.posts){const qx=e.x-p[0],qz=e.z-p[1],q=hyp(qx,qz);if(q<2.8){ax+=qx/q*.9;az+=qz/q*.9}}
  if(holes)[ax,az]=avoidWater(e,ax,az);
  l=hyp(ax,az);if(l>1){ax/=l;az/=l}e.ix=ax;e.iz=az}
