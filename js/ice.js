/* ---------- cutting the ice ----------
   Flaming skates (`fire`) cut a line wherever the player skates. Any piece of ice cut off from the rest, by a closed
   loop or by a line from board to board, drops into the water, and whoever ends up over water dies.
   Cuts and holes stay for the whole match, so a later pair can finish what an earlier one started.
   The rink is a grid of cells: 0 ice, 1 cut, 2 water. ICE.mask (scene.js) shows the grid to the ice shader */
const FIRE=3, WADE=1.5, MINCUT=38; // seconds of fire, extra seconds to get off the water, smallest piece (cells) that falls
const NC=ICE.nx*ICE.nz,cell=new Uint8Array(NC),inner=new Int32Array(NC),seen=new Int32Array(NC),flood=new Int32Array(NC);
let holes=0,cutT=0,stale=false,trail=[],trailD=0,slabs=[];
const ci=(x,z)=>{const i=Math.floor((x+ICE.w/2)/ICE.c),j=Math.floor((z+ICE.h/2)/ICE.c);return i<1||j<1||i>=ICE.nx-1||j>=ICE.nz-1?-1:j*ICE.nx+i},cx=i=>(i%ICE.nx+.5)*ICE.c-ICE.w/2,cz=i=>(Math.floor(i/ICE.nx)+.5)*ICE.c-ICE.h/2;
const wet=(x,z)=>{const i=ci(x,z);return i>=0&&cell[i]===2};
const water=mat(0x2b7fa8),skirtM=mat(0xa9cfe2,{side:2}),slabM=mat(0xd9e9f2,{side:2});
for(const[g,s]of[[GP,new THREE.CircleGeometry(PR+.3,48)],[GR,new THREE.ShapeGeometry(rinkShape(.3),12)]]){const m=new THREE.Mesh(s,water);m.rotation.x=-Math.PI/2;m.position.y=-.6;m.receiveShadow=true;g.add(m)}
const skirt=new THREE.Mesh(new THREE.BufferGeometry(),skirtM);skirt.visible=false;skirt.frustumCulled=false;scene.add(skirt);
const geo=p=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));g.computeVertexNormals();return g};
function paint(){for(let i=0;i<NC;i++){ICE.data[i*4]=cell[i]===2?255:0;ICE.data[i*4+1]=cell[i]?255:0}ICE.mask.needsUpdate=true}
/* the strip by the boards belongs to whatever ice is next to it: inner holds that cell, or -1 away from the boards */
function mapRim(){for(let i=0;i<NC;i++){const q={x:cx(i),z:cz(i),K:{r:.8}};let t=-1;AR.bound(q,(nx,nz,pen)=>{t=ci(q.x+nx*(pen+.15),q.z+nz*(pen+.15))});inner[i]=t}}
/* fresh ice: a new match or another arena */
function freeze(){cell.fill(0);holes=0;trail=[];trailD=0;stale=false;for(const s of slabs){scene.remove(s);s.geometry.dispose()}slabs=[];skirt.visible=false;paint()}
function cutLine(x0,z0,x1,z1){const n=Math.ceil(hyp(x1-x0,z1-z0)/.08)||1;for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n,z=z0+(z1-z0)*k/n;for(const[a,b]of[[0,0],[.1,0],[-.1,0],[0,.1],[0,-.1]]){const i=ci(x+a,z+b);if(i>=0&&!cell[i]){cell[i]=1;stale=true}}}}
/* find the pieces. The biggest stays, the others fall */
function checkCuts(){stale=false;seen.fill(0);const pcs=[];let big=null;
  for(let s=0;s<NC;s++){if(seen[s]||cell[s]||inner[s]>=0)continue;let n=0,h=0;flood[n++]=s;seen[s]=1;
    while(h<n){const i=flood[h++];for(const j of[i-1,i+1,i-ICE.nx,i+ICE.nx])if(j>=0&&j<NC&&!seen[j]&&!cell[j]&&inner[j]<0){seen[j]=1;flood[n++]=j}}
    const p=flood.slice(0,n);pcs.push(p);if(!big||n>big.length)big=p}
  const out=pcs.filter(p=>p!==big&&p.length>=MINCUT);out.forEach(sinkIce);if(out.length){skirts();paint();clearOver()}}
function sinkIce(p){for(const i of p)cell[i]=2;const all=new Set(p);
  for(let i=0;i<NC;i++)if(inner[i]>=0&&cell[i]!==2&&all.has(inner[i])){cell[i]=2;all.add(i)}
  for(let k=0;k<2;k++){const add=[];for(const i of all)for(const d of[-1,1,-ICE.nx,ICE.nx])if(cell[i+d]===1)add.push(i+d);for(const i of add){cell[i]=2;all.add(i)}}
  holes+=all.size;
  let x=0,z=0;for(const i of p){x+=cx(i);z+=cz(i)}x/=p.length;z/=p.length;
  /* the slab that drops: a flat top and a side wall along its edge */
  const c=ICE.c,h=c/2,v=[],quad=(a,b,d,e)=>v.push(...a,...b,...d,...a,...d,...e);
  for(const i of p){const X=cx(i)-x,Z=cz(i)-z;quad([X-h,0,Z-h],[X-h,0,Z+h],[X+h,0,Z+h],[X+h,0,Z-h]);
    for(const[d,ax,az,bx,bz]of[[-1,-h,-h,-h,h],[1,h,-h,h,h],[-ICE.nx,-h,-h,h,-h],[ICE.nx,-h,h,h,h]])if(!all.has(i+d)||cell[i+d]!==2)quad([X+ax,0,Z+az],[X+bx,0,Z+bz],[X+bx,-.35,Z+bz],[X+ax,-.35,Z+az])}
  const m=new THREE.Mesh(geo(v),slabM);m.position.set(x,-.02,z);m.userData={v:0,t:0,rx:rnd(-.12,.12),rz:rnd(-.12,.12)};scene.add(m);slabs.push(m);
  for(let k=0;k<22;k++){const i=p[Math.random()*p.length|0];burst(cx(i),.1,cz(i),1,5,k%2?0xffffff:0x8fd0ee)}
  const r=Math.sqrt(p.length*c*c/Math.PI);shock(x,z,r+1,0x8fd0ee);G.shake=Math.max(G.shake,.8);G.cheer=1.4;say('Ice out!',1);rumble(.9,300);snd(65,.8,.6);snd(500,.7,.35,1);cine(.7,{x,z},1.2)}
/* walls round the holes, following the same smooth outline the shader draws */
function skirts(){const v=[],w=i=>cell[i]===2?1:0,N=ICE.nx,T=[,[[3,0]],[[0,1]],[[3,1]],[[1,2]],[[3,2],[0,1]],[[0,2]],[[3,2]],[[2,3]],[[2,0]],[[0,3],[1,2]],[[2,1]],[[1,3]],[[1,0]],[[0,3]]];
  for(let j=0;j<ICE.nz-1;j++)for(let i=0;i<N-1;i++){const a=j*N+i,k=w(a)|w(a+1)<<1|w(a+N+1)<<2|w(a+N)<<3;if(!k||k===15)continue;const X=cx(a),Z=cz(a),c=ICE.c,e=[[X+c/2,Z],[X+c,Z+c/2],[X+c/2,Z+c],[X,Z+c/2]];
    for(const[s,t]of T[k]){const[p,q]=[e[s],e[t]];v.push(p[0],0,p[1],q[0],0,q[1],q[0],-.6,q[1],p[0],0,p[1],q[0],-.6,q[1],p[0],-.6,p[1])}}
  skirt.geometry.dispose();skirt.geometry=geo(v);skirt.visible=true}
/* skate marks and items that were on the lost ice */
function clearOver(){for(let i=0;i<MK;i++){const o=i*6;if(wet((mkP[o]+mkP[o+3])/2,(mkP[o+2]+mkP[o+5])/2))mkP.fill(0,o,o+6)}mkG.attributes.position.needsUpdate=true}
function ignite(S){S.fire=FIRE;S.lit=(S.lit||0)+1;S.wade=WADE;S.cutX=null;S.cutD=(S.cutD||0)+9;say(S===G.P?'Flaming skates! Cut out the ice':'They have fire boots! Keep moving',1.6);G.cheer=1.3;shock(S.x,S.z,2,ORANGE);burst(S.x,.3,S.z,16,5,0xff8a1e);snd(220,.7,.3,1);snd(900,.5,.2,1);rumble(.6,250);
  if(!S.flames){S.flames=[];for(const L of[S.LL,S.LR])for(const[dx,dz,h,c]of[[0,-.3,.75,0xff5a0a],[0,0,.55,0xff8a1e],[0,.25,.45,0xffd23f],[.13,-.12,.5,0xffb32e],[-.13,-.12,.5,0xffb32e]]){const f=new THREE.Mesh(new THREE.ConeGeometry(.13,h,5),new THREE.MeshBasicMaterial({color:c}));f.position.set(dx,-.62,dz);L.add(f);S.flames.push(f)}}}
function burn(S,dt){const over=wet(S.x,S.z);S.fire-=dt;
  /* never let the fire die over the water straight away: a moment to skate off it */
  if(S.fire<=0&&over&&S.wade>0){S.wade-=dt;S.fire=.01}
  if(S.y>0||S.st==='down'||S.st==='held')S.cutX=null;
  else{if(S.cutX!=null){const d=hyp(S.x-S.cutX,S.z-S.cutZ);if(d>.1){cutLine(S.cutX,S.cutZ,S.x,S.z);trailD+=d;S.cutD+=d;S.cutX=S.x;S.cutZ=S.z;if(!(S.cutD-S.cutP<.3)){S.cutP=S.cutD;trail.push([S.x,S.z,S.cutD,S])}
        /* close the loop for them when they come near an earlier part of it, or a line from an earlier pair */
        let b=null,bd=1.3;for(const t of trail){if(t[3]===S&&S.cutD-t[2]<5)continue;const q=hyp(t[0]-S.x,t[1]-S.z);if(q<bd){bd=q;b=t}}if(b)cutLine(S.x,S.z,b[0],b[1])}}
    else{S.cutX=S.x;S.cutZ=S.z}
    AR.bound({x:S.x,z:S.z,K:{r:S.K.r+.15}},(nx,nz)=>cutLine(S.x,S.z,S.x-nx*(S.K.r+.1),S.z-nz*(S.K.r+.1)))} // right at the boards, however big the skater: cut all the way to them
  if(Math.random()<.5)burst(S.x,.15,S.z,1,2.5,Math.random()<.5?0xff8a1e:0xffd23f);if(Math.random()<.12)snd(rnd(700,1400),.12,.07,1);
  cutT-=dt;if(stale&&(cutT<=0||S.fire<=0)){cutT=.05;paint();checkCuts()}}
/* somewhere solid to stand, as near as possible to x,z */
const solid=(x,z)=>{for(let k=0;k<8;k++)if(wet(x+Math.sin(k*.785),z+Math.cos(k*.785)))return false;return!wet(x,z)&&!AR.posts.some(p=>hyp(x-p[0],z-p[1])<p[2]+1)};
function dryNear(x,z){for(let r=0;r<32;r+=.7)for(let k=0;k<(r?16:1);k++){const[a,b]=AR.clamp(x+Math.sin(k*.3927)*r,z+Math.cos(k*.3927)*r);if(solid(a,b))return[a,b]}return[x,z]}
/* coming out of a gate with water in front of it: leap to solid ice */
function leapIn(S){const d=hyp(S.x,S.z),ux=S.x/d,uz=S.z/d;let w=false;for(let r=PR-.5;r>PR-5;r-=.5)w=w||wet(ux*r,uz*r);if(!w&&solid(ux*(PR-3.6),uz*(PR-3.6)))return;
  const[x,z]=dryNear(ux*(PR-3.6),uz*(PR-3.6)),t=clamp(hyp(x-S.x,z-S.z)/10,.6,1.6);S.leap=true;S.vx=(x-S.x)/t;S.vz=(z-S.z)/t;S.vy=21*t/2;S.y=.01;S.f=Math.atan2(S.vx,S.vz);snd(420,.25,.16)}
const overWater=S=>{const r=S.K.r*.4;return wet(S.x,S.z)&&wet(S.x+r,S.z)&&wet(S.x-r,S.z)&&wet(S.x,S.z+r)&&wet(S.x,S.z-r)};
function plunge(S){S.sunk=true;S.held=null;if(S!==G.P){pop(S.x,2.6,S.z,'Splash!');if(!G.foes.some(f=>f.fire>0))credit('ice')}ko(S);S.warn.visible=false;S.vx*=.15;S.vz*=.15;S.y=-.01;burst(S.x,.1,S.z,20,6,0x8fd0ee);shock(S.x,S.z,2.2,0x8fd0ee);snd(300,.7,.5,1);snd(110,.5,.4)}
/* an opponent skating under their own power digs in at the edge. Hits, bumps and their own lunges can still carry them over */
function edge(S,dt){if(S.fire>0)return;if(S.shoved>0){S.shoved-=dt;return}if(!['free','wind','wob'].includes(S.st))return;let x=0,z=0;const r=S.K.r+.15+spd(S)*.06;
  for(let k=0;k<12;k++){const s=Math.sin(k*Math.PI/6),c=Math.cos(k*Math.PI/6);if(wet(S.x+s*r,S.z+c*r)){x+=s;z+=c}}const l=hyp(x,z);if(l<.1)return;x/=l;z/=l;
  const vn=S.vx*x+S.vz*z;if(vn>-1.5){S.vx-=(vn+1.5)*x;S.vz-=(vn+1.5)*z}}
function stepIce(dt){const P=G.P;
  let lit=false;for(const S of all()){if(S.fire>0&&!S.dead){burn(S,dt);lit=true}
    if(S.flames)for(const f of S.flames){f.visible=S.fire>0&&!S.dead;f.scale.set(1,S.fire<1&&Math.sin(G.time*30)>0?.3:rnd(.7,1.35),1)}}
  ICE.u.heat.value=lit?1:Math.max(0,ICE.u.heat.value-dt*.5);
  for(const s of slabs){const u=s.userData;u.t+=dt;u.v+=5*dt;s.position.y-=u.v*dt;s.rotation.x+=u.rx*dt;s.rotation.z+=u.rz*dt}
  slabs=slabs.filter(s=>s.userData.t<1.6||(scene.remove(s),s.geometry.dispose(),false));
  if(holes){for(const S of all()){if(S.sunk){S.y-=4.5*dt;continue}if(S!==P&&!S.dead)edge(S,dt);
      if(S.dead||S.y>.15||S.st==='enter'||S.st==='held'||S.st==='super'||S.st==='counter'||S.fire>0||S===P&&T.god||!overWater(S))continue;plunge(S)}
    items=items.filter(q=>{if(!q.down||!wet(q.x,q.z))return true;burst(q.x,.1,q.z,8,4,0x8fd0ee);scene.remove(q.g);scene.remove(q.ring);return false})}}
/* opponents look where they are going: turn away from water and brake if they are sliding at it */
function avoidWater(e,ax,az){const v=spd(e);if(v>1&&(wet(e.x+e.vx*.3,e.z+e.vz*.3)||wet(e.x+e.vx*.6,e.z+e.vz*.6)))return[-e.vx/v,-e.vz/v];
  for(let k=0;k<12;k++){const a=k*Math.PI/6,s=Math.sin(a),c=Math.cos(a);for(const[d,w]of[[1,.8],[2,.45],[3,.2]])if(wet(e.x+s*d,e.z+c*d)){ax-=s*w-c*w*.5*e.dir;az-=c*w+s*w*.5*e.dir}}return[ax,az]}
const wetPath=(a,b)=>{for(let k=1;k<10;k++)if(wet(a.x+(b.x-a.x)*k/10,a.z+(b.z-a.z)*k/10))return true;return false};
/* ---------- opponents with fire boots ----------
   First choice: if there is time to skate up to the player and right round them, lock them in. If not, or if the player gets away early on,
   cut the biggest ring the fire still allows: uneven, through where they are now, round as much solid ice as possible.
   e.cut: path (points of the ring, or null when going round the player), arc (the path runs from board to board), i (next point), R, swept (angle covered so far), from (where the loop began) */
const TRAP=2.8,cutSpeed=e=>Math.max(spd(e),T.speed*e.K.spd*.92),reach=e=>cutSpeed(e)*Math.max(0,e.fire-.25);
/* keep a point of the route on the ice: off the boards (by r) and round the posts */
function onIce(e,x,z,r=e.K.r+.15){const q={x,z,K:{r}};AR.bound(q,(nx,nz,pen)=>{q.x+=nx*pen;q.z+=nz*pen});for(const p of AR.posts){const dx=q.x-p[0],dz=q.z-p[1],d=hyp(dx,dz)||1,m=p[2]+e.K.r+.3;if(d<m){q.x=p[0]+dx/d*m;q.z=p[1]+dz/d*m}}return[q.x,q.z]}
/* the player is up against the boards, with no room to pass behind: an arc from the boards on one side of them to the boards on the other */
function boardArc(e){const P=G.P,x=P.x+P.vx*.3,z=P.z+P.vz*.3,q={x,z,K:{r:e.K.r*2+1.4}};let w=null;AR.bound(q,(nx,nz,pen)=>{if(!w||pen>w[2])w=[nx,nz,pen]});if(!w)return null;
  const[nx,nz,pen]=w,d=q.K.r-pen,bx=x-nx*d,bz=z-nz*d,R=Math.max(2.3,d+e.K.r+.9),tx=-nz,tz=nx,side=(spd(P)>3?P.vx*tx+P.vz*tz:(e.x-bx)*tx+(e.z-bz)*tz)<0?-1:1,pts=[];
  for(let k=0;k<=8;k++){const a=k/8*Math.PI,c=Math.cos(a)*side*R,h=Math.sin(a)*R;pts.push(onIce(e,bx+tx*c+nx*h,bz+tz*c+nz*h,e.K.r+.05))}
  return hyp(pts[0][0]-e.x,pts[0][1]-e.z)+Math.PI*R<reach(e)*.95?pts:null}
function trapSize(e,any){const P=G.P;if(P.dead||P.dog)return 0;if(any)return 1;const d=hyp(P.x+P.vx*.4-e.x,P.z+P.vz*.4-e.z),R=(reach(e)*.95-d)/(2*Math.PI-1);return R<2.1?0:Math.min(TRAP,R)}
function bigRing(e){const len=reach(e)*.91,N=26,top=T.speed*e.K.spd,a1=rnd(0,6.28),a2=rnd(0,6.28);if(len<9)return null;let best=null,bs=-1e9;
  for(let c=0;c<32;c++){const to=(c>>1)*Math.PI/8,dir=c&1?1:-1,r=k=>1+.13*Math.sin(2*k+a1)+.08*Math.sin(3*k+a2);let pts=[],L=0;
    for(let k=0;k<N;k++){const a=to+Math.PI+dir*k/N*2*Math.PI;pts.push([Math.sin(a)*r(a),Math.cos(a)*r(a)])}
    for(let k=0;k<N;k++){const p=pts[k],q=pts[(k+1)%N];L+=hyp(p[0]-q[0],p[1]-q[1])}
    const s=len/L,[ox,oz]=pts[0];pts=pts.map(p=>onIce(e,e.x+(p[0]-ox)*s,e.z+(p[1]-oz)*s));
    const inside=(x,z)=>{let h=false;for(let k=0,j=N-1;k<N;j=k++){const[x1,z1]=pts[k],[x2,z2]=pts[j];if(z1>z!==z2>z&&x<(x2-x1)*(z-z1)/(z2-z1)+x1)h=!h}return h};
    let score=0;const m=len/2;for(let x=-m;x<m;x+=.9)for(let z=-m;z<m;z+=.9)if(inside(e.x+x,e.z+z)){const i=ci(e.x+x,e.z+z);if(i>=0&&!cell[i])score++}
    if(inside(G.P.x,G.P.z))score+=6;for(const f of G.foes)if(f!==e&&!f.dead&&inside(f.x,f.z))score-=4; // better with the player on it, and not their own side
    score-=Math.abs(angD(Math.atan2(e.vx,e.vz),Math.atan2(pts[2][0]-e.x,pts[2][1]-e.z)))*4*Math.min(1,spd(e)/top);
    if(score>bs){bs=score;best=pts}}
  return best}
function planCut(e){const P=G.P,arc=trapSize(e,1)&&boardArc(e),R=arc?0:trapSize(e);e.cut={R,arc:!!arc,path:arc||(R?null:bigRing(e)),i:arc?0:2,swept:0,a:null,from:null,holes};
  if(R&&spd(P)>3)e.dir=Math.sign(angD(Math.atan2(e.x-P.x,e.z-P.z),Math.atan2(P.vx,P.vz)))||e.dir} // go round the front, to cut them off
function cutIce(e){const P=G.P;let c=e.cut;e.hunt=false;
  if(!c||c.lit!==e.lit||G.time-c.last>.15){planCut(e);c=e.cut;c.lit=e.lit} // just lit, or knocked off course
  else if(holes>c.holes){planCut(e);c=e.cut;c.lit=e.lit} // that one fell: start another if there is fire left
  c.last=G.time;let tx=null,tz;
  if(c.R){const X=P.x+P.vx*.2,Z=P.z+P.vz*.2,d=hyp(e.x-X,e.z-Z),a=Math.atan2(e.x-X,e.z-Z);
    if(!c.from&&d<c.R*1.35)c.from=[e.x,e.z];if(c.from&&c.a!=null)c.swept+=angD(c.a,a)*e.dir;c.a=a;
    if(c.swept<2&&Math.max(0,d-c.R)+(2*Math.PI-Math.max(0,c.swept))*c.R>reach(e)*1.12&&reach(e)>11){c.R=0;c.path=bigRing(e);c.i=2} // they are getting away
    else if(c.swept>4.6)[tx,tz]=c.from;
    else{const b=a+e.dir*.75,r=c.R*(1+.1*Math.sin(2*b+e.orb));[tx,tz]=onIce(e,X+Math.sin(b)*r,Z+Math.cos(b)*r)}}
  if(c.arc){const p=c.path;while(c.i<8&&hyp(p[c.i][0]-e.x,p[c.i][1]-e.z)<(c.i?1:.45))c.i++;[tx,tz]=p[c.i]}
  else if(c.path&&!c.R){const N=c.path.length;if(c.i>N*.55&&c.i<N&&hyp(c.path[0][0]-e.x,c.path[0][1]-e.z)>reach(e)*.9-1)c.i=N; // the fire is running out: straight back to the start
    while(c.i<N+3&&hyp(c.path[c.i%N][0]-e.x,c.path[c.i%N][1]-e.z)<1.3)c.i++;if(c.i<N+3)[tx,tz]=c.path[c.i%N]}
  if(tx==null||e.fire<.4&&wet(e.x,e.z))[tx,tz]=dryNear(e.x,e.z); // nothing left to cut: get off the water
  const l=hyp(tx-e.x,tz-e.z)||1,m=Math.min(1,l/.5);e.ix=(tx-e.x)/l*m;e.iz=(tz-e.z)/l*m}
