/* ---------- simulation ---------- */
function stepS(S,dt){
  const isP=S===G.P;S.t-=dt;S.cT-=dt;S.cd-=dt;S.inv-=dt;S.flash-=dt;
  const v=spd(S),top=T.speed*S.K.spd*(S.hus?1.3:1);
  let ix=S.ix,iz=S.iz,im=Math.min(1,hyp(ix,iz)),glide=T.glide,grip=T.grip*(S.hus?.55:1);
  const free=S.st==='free';
  if(free||S.st==='punch'){
    if(S.wantBrace&&free){S.brace+=dt;glide=3.4;grip=5;if(v>3){burst(S.x,.05,S.z,1,2.4);if(Math.random()<.2)snd(3000,.1,.06,1)}}
    else{S.brace=0;if(im>.05){
      const a=Math.atan2(ix,iz),d=angD(S.f,a),turn=(free?11:3)/(1+v*.055);S.f+=clamp(d,-turn*dt,turn*dt);S.lean+=(clamp(d,-1,1)*Math.min(v/top,1)*-.45-S.lean)*Math.min(1,dt*8);
      const al=Math.max(.18,Math.cos(d)),[fx,fz]=fwd(S),p=T.push*(isP?1:.75)*(S.hus?1.15:1)*im*al*(free?1:.3)*clamp(1.25-v/top,0,1);
      S.vx+=(fx*.75+ix/hyp(ix,iz)*.25)*p*dt;S.vz+=(fz*.75+iz/hyp(ix,iz)*.25)*p*dt;
      if(Math.cos(d)<-.3&&v>2)glide+=2.2}
    else{S.lean*=1-dt*6}}
    /* edges: sideways slip bleeds off and most of it carves into forward speed */
    const [fx,fz]=fwd(S);let fo=S.vx*fx+S.vz*fz,la=S.vx*fz-S.vz*fx;const c=la*(1-Math.exp(-grip*dt));la-=c;
    if(!S.brace&&im>.05)fo+=Math.sign(fo||1)*(hyp(fo,la+c)-hyp(fo,la))*.75;
    const k=Math.exp(-glide*dt);S.vx=(fx*fo+fz*la)*k;S.vz=(fz*fo-fx*la)*k;
    const nv=spd(S);if(nv>top){const q=Math.exp(-1.6*dt*(nv/top));S.vx*=q;S.vz*=q}
  }else{const k=Math.exp(-({hit:1.3,down:.9,check:.5,sweep:.7,axel:0,spin:.5,super:2,wind:2.2,wob:1.8}[S.st]||.5)*dt);S.vx*=k;S.vz*=k;
    if((S.st==='spin'||S.st==='super')&&im>.05){const p=(S.st==='super'?34:16)*im;S.vx+=ix*p*dt;S.vz+=iz*p*dt}}

  /* moves */
  const el=S.t0-S.t,pow=S.pow||0;
  if(S.st==='punch'&&el>.07&&el<.2){const big=S.combo===2;strike(S,1.55*S.K.s,1.1,(e,dx,dz)=>hurt(e,(big?13:7)+v*.25,dx,dz,big?11:3.5,{src:S,kind:'punch',down:big&&v>9}))}
  if(S.st==='spin'){S.spin+=dt*26;if(el>.06){strike(S,2+(S.K.s-1),9,(e,dx,dz)=>hurt(e,9+pow*.7,dx,dz,8+pow*.5,{src:S,kind:'spin',down:pow>10}))}if(Math.random()<.5)burst(S.x,.1,S.z,1,4)}
  if(S.st==='sweep'&&el>.05)strike(S,1.35*S.K.s,1.5,(e,dx,dz)=>hurt(e,7+pow*.6,S.vx*.6+dx,S.vz*.6+dz,5+pow*.3,{src:S,kind:'sweep',down:true,low:true}));
  if(S.st==='axel'){S.spin+=dt*17;if(S.y<=0&&el>.1){const r=2.3+pow*.07;strike(S,r,9,(e,dx,dz)=>hurt(e,13+pow*.85,dx,dz,9+pow*.5,{src:S,kind:'axel',down:true}));shock(S.x,S.z,r,isP?ORANGE:0xd01f2e);burst(S.x,.1,S.z,16,6);G.shake=Math.max(G.shake,.35);snd(90,.3,.5);if(isP)rumble(.7,160);S.spin=0;S.t0=.34;S.t=S.hitS.size?.2:.34;S.st=S.hitS.size?'sweep0':'wob'}}
  if(S.st==='super'){S.spin+=dt*34;S.tick-=dt;for(const e of G.foes){if(e.dead)continue;const dx=S.x-e.x,dz=S.z-e.z,d=hyp(dx,dz);if(d<8&&d>1.2&&S.t>.2){e.vx+=dx/d*30*dt/e.K.mass;e.vz+=dz/d*30*dt/e.K.mass}}
    if(S.tick<=0&&S.t>.15){S.tick=.24;S.hitS.clear();shock(S.x,S.z,3,ORANGE);strike(S,2.6,9,(e,dx,dz)=>{const f=S.t<.45;return hurt(e,f?22:8,dx,dz,f?20:2,{src:S,kind:'super',down:f,ground:true})})}}

  /* end of state */
  if(S.t<=0&&S.st!=='free'&&!(S.st==='axel'&&S.y>0)){const st=S.st,miss=!S.hitS.size;S.spin=0;
    if(st==='wind'){const k=S.plan;setS(S,'free',0);act(S,k);S.atkT=rnd(1,2.5)/T.aggro}
    else if(st==='down'&&!S.dead){S.inv=isP?.9:.3;setS(S,'free',0);S.brace=0}
    else if(['spin','sweep','check'].includes(st)&&miss&&(isP?st!=='check':true))setS(S,'wob',isP?.16:.55);
    else setS(S,'free',0)}

  /* vertical */
  if(S.y>0||S.vy>0){S.y+=S.vy*dt;S.vy-=21*dt;if(S.y<=0){S.y=0;S.vy=0}}
  S.x+=S.vx*dt;S.z+=S.vz*dt;

  /* boards + posts */
  const bump=(nx,nz,pen)=>{S.x+=nx*pen;S.z+=nz*pen;const vn=S.vx*nx+S.vz*nz;if(vn>=0)return;const kn=S.st==='hit'||S.st==='down',e=kn?.55:S.st==='free'?.1:.45;S.vx-=nx*vn*(1+e);S.vz-=nz*vn*(1+e);
    if(-vn>5)snd(120,.15,.2);
    if(S.slam&&-vn>5.5&&!S.dead){S.slam=false;const by=S.lastBy;S.inv=0;const keep=S.st==='down';if(keep)S.st='hit';const[bm,bn]=ARk==='pit'?BOARD[boardAt(S.x,S.z)]:[1,'Boards!'];if(hurt(S,(6-vn*.9)*bm,nx,nz,3,{src:by,kind:'board',down:true}))pop(S.x,3.2,S.z,bn)}
    else if(S.st==='sweep'&&-vn>7)setS(S,'wob',.35)};
  const R=S.K.r;AR.bound(S,bump);
  for(const p of AR.posts){const dx=S.x-p[0],dz=S.z-p[1],d=hyp(dx,dz);if(d<p[2]+R&&d>.01&&S.y<1.4)bump(dx/d,dz/d,p[2]+R-d)}
  if(S.y<=0&&S.st!=='down'&&hyp(S.x-S.px,S.z-S.pz)>.25){const [fx,fz]=fwd(S);for(const s of[-.17,.17])mark(S.px+fz*s,S.pz-fx*s,S.x+fz*s,S.z-fx*s);S.px=S.x;S.pz=S.z}else if(S.y>0){S.px=S.x;S.pz=S.z}
}
function pairs(){const A=all();for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];if(a.dead&&b.dead||Math.abs(a.y-b.y)>.9)continue;const dx=b.x-a.x,dz=b.z-a.z,d=hyp(dx,dz)||.01,m=a.K.r+b.K.r+(a.st==='check'||b.st==='check'?.25:0);if(d>m)continue;
  const nx=dx/d,nz=dz/d,cl=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;
  const chk=(s,t,x,z)=>{if(s.st!=='check'||s.hitS.has(t)||t.dead||cl<2)return false;if(s!==G.P&&t!==G.P)return false;s.hitS.add(t);const c=cl*Math.sqrt(s.K.mass);hurt(t,1+c*1.3,x+s.vx*.05,z+s.vz*.05,6+c*.75,{src:s,kind:'check',down:c>12});s.vx*=.45;s.vz*=.45;return true};
  const fa=a.st==='check'&&(b.st!=='check'||spd(a)>=spd(b));if(fa?chk(a,b,nx,nz):chk(b,a,-nx,-nz))continue;
  /* knocked skaters bowl over their friends */
  const bowl=(s,t,x,z)=>{if((s.st==='hit'||s.st==='down')&&s!==G.P&&t!==G.P&&!t.dead&&t.st!=='down'&&spd(s)>6&&!s.hitS.has(t)){s.hitS.add(t);hurt(t,spd(s)*.9,x,z,spd(s)*.8,{src:s.lastBy,kind:'bowl',down:true});pop(t.x,3,t.z,'Pile-up!');s.vx*=.5;s.vz*=.5;return true}};
  if(bowl(a,b,nx,nz)||bowl(b,a,-nx,-nz))continue;
  if(a.st==='down'||b.st==='down'||a.dead||b.dead)continue;
  const ma=a.K.mass,mb=b.K.mass,o=a.K.r+b.K.r-d;if(o>0){a.x-=nx*o*mb/(ma+mb);a.z-=nz*o*mb/(ma+mb);b.x+=nx*o*ma/(ma+mb);b.z+=nz*o*ma/(ma+mb)}
  if(cl>0){const J=1.3*cl/(1/ma+1/mb);a.vx-=J/ma*nx;a.vz-=J/ma*nz;b.vx+=J/mb*nx;b.vz+=J/mb*nz}}}

function ai(e,dt){const P=G.P,dx=P.x-e.x,dz=P.z-e.z,d=hyp(dx,dz)||1;e.ix=e.iz=0;e.hus=false;e.wantBrace=false;if(e.dead)return;
  if(e.st==='wind'){e.f+=angD(e.f,Math.atan2(dx,dz))*Math.min(1,dt*(e.t>.15?9:0));return}
  if(e.st!=='free')return;
  if(G.practice&&!G.spar||P.dead||P.st==='down'){e.orb+=dt*.25*e.dir;if(G.practice)return}
  e.atkT-=dt;const busy=G.foes.filter(f=>f!==e&&!f.dead&&(f.hunt||f.st==='wind')).length;
  if(e.atkT<=0&&!e.hunt&&busy<(G.wave>2?3:2)&&!P.dead){e.hunt=true;const A=e.K.atk;e.plan=A[Math.random()*A.length|0];e.huntT=4}
  let tx,tz;
  if(e.hunt){e.huntT-=dt;const ld=clamp(d/12,0,.6);tx=P.x+P.vx*ld;tz=P.z+P.vz*ld;
    const far=e.plan==='check'||e.plan==='sweep',ok=far?d<8&&d>2.5:d<1.9*e.K.s+.3;
    if(ok){e.hunt=false;setS(e,'wind',(far?.62:e.plan==='spin'?.55:.42)/Math.sqrt(clamp(T.aggro,.6,1.8)));snd(far?520:640,.15,.12);return}
    if(far&&d<2.5){tx=e.x-dx;tz=e.z-dz}
    if(e.huntT<0){e.hunt=false;e.atkT=rnd(.5,1.5)}}
  else{e.orb+=dt*.55*e.dir;const r=6+e.K.mass;tx=P.x+Math.cos(e.orb)*r;tz=P.z+Math.sin(e.orb)*r;[tx,tz]=AR.clamp(tx,tz)}
  let ax=tx-e.x,az=tz-e.z,l=hyp(ax,az)||1,m=clamp(l/2.5,0,1);ax=ax/l*m;az=az/l*m;
  for(const f of G.foes)if(f!==e&&!f.dead){const qx=e.x-f.x,qz=e.z-f.z,q=hyp(qx,qz);if(q<2.6&&q>.01){ax+=qx/q*(2.6-q)*.5;az+=qz/q*(2.6-q)*.5}}
  for(const p of AR.posts){const qx=e.x-p[0],qz=e.z-p[1],q=hyp(qx,qz);if(q<2.8){ax+=qx/q*.9;az+=qz/q*.9}}
  l=hyp(ax,az);if(l>1){ax/=l;az/=l}e.ix=ax;e.iz=az}
