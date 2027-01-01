/* ---------- animals from the crowd items ----------
   Squeaky dog (`callDog`): a giant terrier leaps in from off screen, grabs whoever was aimed at, shakes them and drops them.
   Moth jar (`freeMoths`): a swarm that chases the nearest enemy of whoever threw it and eats their stuffing */
const BITE=30, NIBBLE=4, SWARM=5.5; // damage of a shaking, of one bite from the moths, seconds the moths live
let DOG=null,swarms=[];const puffs=[];
/* loose stuffing: lands on the ice, lies there a while, shrinks away */
{const g=new THREE.IcosahedronGeometry(.26,0),m=mat(0xfffdf5);for(let i=0;i<40;i++){const o=new THREE.Mesh(g,m);o.visible=false;scene.add(o);puffs.push({o,l:0,v:[0,0,0]})}}let pfI=0;
function fluff(x,y,z,n,s=3){for(let i=0;i<n;i++){const p=puffs[pfI=(pfI+1)%40],a=rnd(0,6.28);p.o.position.set(x,y,z);p.l=rnd(2.5,4);p.s=rnd(.7,1.5);p.v=[Math.cos(a)*rnd(.3,1)*s,rnd(1,3),Math.sin(a)*rnd(.3,1)*s];p.o.visible=true}}
const dogG=new THREE.Group(),neck=new THREE.Group(),jaw=new THREE.Group(),tail=new THREE.Group(),mouth=new THREE.Object3D(),legs=[];
{const tan=mat(0xb9824e),dk=mat(0x6f4a2c),wh=mat(0xefe6d6),bk=mat(0x17140f),red=mat(0xc22a2a),pk=mat(0xe58a94);
  const B=(w,h,d,m,x,y,z,p,rx=0,rz=0)=>{const b=box(w,h,d,m,x,y,z,p);b.rotation.set(rx,0,rz);return b};
  B(3.4,3.2,6,tan,0,4.3,-.6,dogG);B(3.5,1.2,3,dk,0,5.5,-1,dogG);B(3,1.3,5.4,wh,0,2.9,-.5,dogG);
  for(let i=0;i<9;i++)B(.7,.9,.7,i%2?tan:wh,(i%3-1)*1.3,2.5,-2.8+(i/3|0)*2.1,dogG,.4,.3*(i%3-1)); // scruffy belly
  for(const[x,z]of[[-1.15,1.6],[1.15,1.6],[-1.15,-2.8],[1.15,-2.8]]){const l=new THREE.Group();l.position.set(x,3.2,z);B(1.05,3,1.1,z>0?wh:tan,0,-1.5,0,l);B(1.3,.6,1.6,wh,0,-2.9,.2,l);dogG.add(l);legs.push(l)}
  tail.position.set(0,5.5,-3.5);B(.7,2.4,.7,tan,0,1,-.2,tail,-.3);B(.55,.8,.55,wh,0,2.4,-.6,tail,-.3);dogG.add(tail);
  neck.position.set(0,5.2,2);dogG.add(neck);B(2.2,2.2,2.6,tan,0,.5,.7,neck);B(2.6,2.5,.5,red,0,.4,.9,neck);B(.8,.8,.2,mat(0xffd23f),0,-1.1,1.2,neck);
  B(3.4,2.9,2.8,tan,0,1.5,2.5,neck);B(1.9,1.1,2.5,wh,0,.95,4.8,neck);B(.9,.7,.5,bk,0,1.5,6.05,neck);
  for(const s of[-1,1]){B(.75,.75,.2,wh,s*.85,2.1,3.95,neck);B(.42,.42,.2,bk,s*.8,2.05,4.08,neck);B(1.1,.45,.5,wh,s*.85,2.75,4,neck,.2,s*.25);B(.5,1.7,1.5,dk,s*1.85,2.3,2.3,neck,0,s*.25);B(.6,.9,.9,wh,s*.95,.3,4.3,neck,.3);
    for(let i=0;i<3;i++)B(.2,.45,.2,mat(0xffffff),s*.72,.3,4.5+i*.6,neck)}
  jaw.position.set(0,.3,3.4);B(1.6,.5,2.4,wh,0,-.25,1.2,jaw);B(1,.16,2.1,pk,0,.08,1.3,jaw);B(1.1,.9,.6,tan,0,-.7,2,jaw,.3);neck.add(jaw);mouth.position.set(0,.2,5.3);neck.add(mouth);
  dogG.visible=false;scene.add(dogG)}
const dogS=()=>W>H?1.35:1.15,REACHD=()=>6.6*dogS(); // bigger on wide screens, to fill about half of either
const fetchable=(v,by)=>v&&!v.dead&&v.st!=='enter'&&v!==by&&!v.sunk;
/* whoever is closest to the direction of the flick */
function aimed(S,a){let b=null,bs=9;for(const e of S===G.P?G.foes:[G.P]){if(!fetchable(e,S))continue;const q=Math.abs(angD(a,Math.atan2(e.x-S.x,e.z-S.z)))+hyp(e.x-S.x,e.z-S.z)*.02;if(q<bs){bs=q;b=e}}return b}
function callDog(S,v){DOG={by:S,v,ph:'in',t:0,turned:false,dir:null,x:0,z:0};snd(2700,.45,.25);snd(3100,.5,.18);G.cheer=1.4;if(S!==G.P)say('They called the dog!',1.2)}
/* where the dog stands: behind or beside its target as the camera sees it, off the player and not too far into the stands */
function dogSpot(v,by){let b=-.4,bs=1e9;const P=G.P;for(const a of W>H?[-.2,-.45,-.7,-2.44,-2.69,-2.94]:[-.8,-1.1,-1.57,-2,-2.34]){const x=v.x+Math.cos(a)*REACHD(),z=v.z+Math.sin(a)*REACHD();let s=Math.max(0,hyp(x,z)-12);if(P!==v)s+=Math.max(0,5-hyp(x-P.x,z-P.z))*2;if(s<bs){bs=s;b=a}}return b}
function grabBy(v){const h=all().find(o=>o.held===v);if(h){h.held=null;setS(h,'free',0)}if(v.item)letGo(v);v.held=null;v.hunt=false;setS(v,'held',9);v.dog=true;v.vx=v.vz=v.vy=0;v.inv=0}
function dogOff(){if(DOG&&DOG.v)DOG.v.dog=false;DOG=null;dogG.visible=false;for(const s of swarms)scene.remove(s.g);swarms=[];for(const p of puffs){p.l=0;p.o.visible=false}}
const bark=()=>{snd(230,.16,.5);snd(700,.14,.35,1)},squeak=()=>{snd(rnd(1700,2100),.11,.22)},mp=new THREE.Vector3();
function stepDog(dt){const D=DOG;if(!D)return;let v=D.v;D.t+=dt;const k=calm?.45:1;
  const go=ph=>{D.ph=ph;D.t=0},place=(x,y,z)=>{dogG.position.set(x,y,z);dogG.rotation.y=Math.atan2(-Math.cos(D.dir),-Math.sin(D.dir))};
  if(D.dir==null)D.dir=dogSpot(v,D.by);
  const near0=()=>{D.x=v.x+Math.cos(D.dir)*REACHD();D.z=v.z+Math.sin(D.dir)*REACHD()},off=34;dogG.scale.setScalar(dogS());
  dogG.visible=true;tail.rotation.z=Math.sin(G.time*22)*.6;let nx=0,ny=0,nz=0,jx=.1,lg=0;
  if(D.ph==='in'){near0();const q=Math.min(1,D.t/.8),r=1-q;place(D.x+Math.cos(D.dir)*off*r,Math.sin(q*Math.PI)*6+r*5,D.z+Math.sin(D.dir)*off*r);lg=.9*r+.3*Math.sin(q*3.1);jx=.75;nx=.15+q*.3;
    if(q>=1){go('bite');G.shake=Math.max(G.shake,1);rumble(.8,200);burst(D.x,.2,D.z,20,7);snd(60,.5,.6);bark()}}
  else if(D.ph==='bite'){const q=Math.min(1,D.t/.22);if(v.st!=='held'||!v.dog)near0();place(D.x,0,D.z);nx=.45+q*.5;jx=.75;
    if(!fetchable(v,null)||v.sunk){go('out')}
    else if(q>=1&&!(v.inv>0)){
      /* a well timed block sends the dog after whoever called it */
      const ok=v===G.P?v.brace>0&&v.win>0:!D.turned&&D.by===G.P&&Math.random()<.1+.02*G.wave;
      if(ok&&!D.turned&&fetchable(D.by,null)){D.turned=true;const w=D.by;D.by=v;D.v=w;v.win=0;D.dir=null;shock(v.x,v.z,2.4,0xffffff);say(v===G.P?'Good dog! Get them!':'The dog turned on you!',1.2);bark();go('turn');D.fx=D.x;D.fz=D.z}
      else if(!(v===G.P&&T.god)){grabBy(v);go('shake');D.n=0;D.sx=v.x;D.sz=v.z;snd(300,.2,.5,1);squeak();rumble(.9,200)}else go('out')}
    else if(D.t>1.6)go('out')}
  else if(D.ph==='turn'){near0();const q=Math.min(1,D.t/.55);place(D.fx+(D.x-D.fx)*q,Math.sin(q*Math.PI)*4,D.fz+(D.z-D.fz)*q);lg=.6;jx=.75;if(q>=1)go('bite')}
  else if(D.ph==='shake'){const w=Math.min(1,D.t/.25),e=Math.min(1,Math.max(0,(1.9-D.t)/.2)),f=D.t*23,s=Math.sin(f)*w*e;place(D.x,Math.abs(Math.cos(f))*.25*w,D.z);nx=.95-w*.85;ny=s*.62*k;nz=Math.cos(f)*.25*w*k;jx=.28;dogG.rotation.z=-s*.07*k;
    const n=Math.floor(f/Math.PI);if(n!==D.n){D.n=n;squeak();fluff(v.x,v.y+1,v.z,3,5);burst(v.x,v.y+1,v.z,4,6);G.shake=Math.max(G.shake,.3);rumble(.5,70)}
    if(D.t>1.9){v.dog=false;setS(v,'free',0);[v.x,v.z]=AR.clamp(v.x,v.z);v.inv=0;const a=Math.atan2(v.x-D.x,v.z-D.z);hurt(v,BITE,Math.sin(a),Math.cos(a),5,{src:D.by,kind:'dog',down:true});v.y=Math.max(.1,v.y);v.vy=2;fluff(v.x,v.y+1,v.z,12,6);bark();go('sit')}}
  else if(D.ph==='sit'){dogG.rotation.z=0;nx=-.1;jx=.3+Math.abs(Math.sin(D.t*12))*.4;if(D.t>.55){bark();go('out')}}
  else{dogG.rotation.z=0;const q=Math.min(1,D.t/.75);place(D.x+Math.cos(D.dir)*off*q*q,Math.sin(Math.min(1,q*1.1)*Math.PI*.6)*9*q,D.z+Math.sin(D.dir)*off*q*q);dogG.rotation.y+=Math.PI*Math.min(1,q*4);lg=.8;if(q>=1){DOG=null;dogG.visible=false;return}}
  neck.rotation.set(nx,ny,nz);jaw.rotation.x=jx;legs.forEach((l,i)=>l.rotation.x=(i<2?-1:1)*lg);
  if(D.v.dog){v=D.v;dogG.updateMatrixWorld(true);mouth.getWorldPosition(mp);v.x=mp.x;v.z=mp.z;v.y=Math.max(0,mp.y-1.25*v.K.s);v.f=dogG.rotation.y+ny+Math.PI/2;v.px=v.x;v.pz=v.z}
  /* the camera leans in on it, as it does for something thrown */
  if(D.ph!=='out'){const u=D.v.dog?{x:D.sx,z:D.sz}:D.v;flown={dog:true,hold:.3,x:(u.x+D.x)/2,z:(u.z+D.z)/2-4.2*dogS()}}}
function freeMoths(x,z,by){const g=new THREE.Group(),m=[];for(let i=0;i<16;i++){const o=new THREE.Group();for(const s of[-1,1]){const w=new THREE.Mesh(mothW,mothM[i%2]);w.scale.x=s;o.add(w)}o.add(new THREE.Mesh(mothB,mothD));g.add(o);m.push({o,a:rnd(0,6.28),r:rnd(.5,1.5),h:rnd(.5,2.4),s:rnd(3,6)*(i%2?1:-1)})}
  scene.add(g);swarms.push({g,m,x,z,by,v:null,l:SWARM,t:.35,k:0});say('Moths!',.9);snd(2300,.3,.35,1);snd(3200,.25,.2);burst(x,.8,z,16,5,0xcfe8f2)}
const mothW=new THREE.BufferGeometry(),mothB=new THREE.BoxGeometry(.1,.1,.42),mothM=[mat(0xd8c08a,{side:2}),mat(0xa98a58,{side:2})],mothD=mat(0x4a3a26);mothW.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,-.2,.5,0,-.34,.38,0,.16,0,0,-.2,.38,0,.16,0,0,.2]),3));mothW.computeVertexNormals();
/* lost health without a stagger: the moths only nibble */
function nibble(v,d,by){if(v.dead||v.sunk||v===G.P&&T.god)return;v.hp-=d;v.flash=.08;pop(v.x+rnd(-.5,.5),2.3*v.K.s,v.z,d);fluff(v.x,1.2,v.z,2,2);snd(rnd(900,1300),.07,.12,1);tally(v,d);if(by===G.P)please(2*by.K.hype);if(v===G.P)rumble(.25,80);if(v.hp<=0)ko(v)}
function stepMoths(dt){swarms=swarms.filter(s=>{s.l-=dt;s.k=Math.min(1,s.k+dt*3);
    /* whoever is nearest, and then they stay with them */
    if(!s.v||s.v.dead||s.v.sunk){s.v=null;let bd=9;for(const e of s.by===G.P?G.foes:[G.P]){const d=hyp(e.x-s.x,e.z-s.z);if(!e.dead&&!e.sunk&&e.st!=='enter'&&d<bd){bd=d;s.v=e}}}
    const v=s.v;if(v){const dx=v.x-s.x,dz=v.z-s.z,d=hyp(dx,dz)||1,q=Math.min(d,9*dt);s.x+=dx/d*q;s.z+=dz/d*q;if(d<1.5&&s.l>.3&&!v.dog&&(s.t-=dt)<=0){s.t=.75;nibble(v,NIBBLE,s.by)}}
    const end=clamp(s.l*1.6,0,1);for(const m of s.m){m.a+=m.s*dt;const r=m.r*s.k*(1+(1-end)*4);m.o.position.set(s.x+Math.cos(m.a)*r,m.h+Math.sin(m.a*2.3)*.3+(1-end)*5,s.z+Math.sin(m.a)*r);m.o.rotation.y=-m.a+(m.s>0?0:Math.PI);const f=Math.sin(G.time*38+m.h*9)*.9;m.o.children[0].rotation.z=-f;m.o.children[1].rotation.z=f;m.o.scale.setScalar(.35+end*.75)}
    if(s.l<=0){scene.remove(s.g);return false}return true});
  for(const p of puffs)if(p.l>0){p.l-=dt;const o=p.o.position;if(o.y>.12){p.v[1]-=7*dt;o.x+=p.v[0]*dt;o.y=Math.max(.12,o.y+p.v[1]*dt);o.z+=p.v[2]*dt;if(wet(o.x,o.z)&&o.y<=.12)p.l=0}p.o.scale.setScalar(p.s*clamp(p.l*2,.01,1));if(p.l<=0)p.o.visible=false}}
