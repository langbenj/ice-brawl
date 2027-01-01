/* ---------- things the crowd throws ----------
   An excited crowd lobs something onto the ice. Skate over it to carry it, then flick to throw it (`fly`) or use it (`use`).
   G.cheer feeds G.buzz; when that is full, something comes over the boards */
const ITEMS={
 boot:{name:'Boot',verb:'throw',fly:true,make:g=>{box(.34,.5,.34,mat(0x6b4226),0,.35,-.1,g);box(.36,.26,.7,mat(0x6b4226),0,.13,.1,g);box(.4,.08,.76,mat(0x1f1a16),0,.02,.1,g)}},
 fish:{name:'Frozen fish',verb:'slide',fly:true,make:g=>{box(.3,.34,.95,mat(0x6fa3b8),0,.2,0,g);box(.08,.5,.3,mat(0x4b7f96),0,.22,-.6,g);box(.32,.07,.07,mat(0x16181a),0,.28,.36,g)}},
 cracker:{name:'Firecracker',verb:'throw',fly:true,make:g=>{box(.34,.8,.34,mat(0xd02a2a),0,.42,0,g);box(.36,.14,.36,mat(0xffd23f),0,.62,0,g);box(.06,.25,.06,mat(0xeeeeee),0,.93,0,g)}},
 cocoa:{name:'Hot cocoa',verb:'drink',make:g=>{box(.48,.5,.48,mat(0xf0e6d8),0,.28,0,g);box(.38,.06,.38,mat(0x5a3420),0,.53,0,g);box(.1,.3,.16,mat(0xf0e6d8),.3,.28,0,g)}},
 wax:{name:'Skate wax',verb:'use',make:g=>{box(.7,.26,.42,mat(0x49c26b),0,.15,0,g);box(.5,.06,.24,mat(0xffffff),0,.3,0,g)}},
 bell:{name:'Cowbell',verb:'ring',make:g=>{box(.5,.45,.32,mat(0xd9a521),0,.25,0,g);box(.34,.16,.24,mat(0xd9a521),0,.54,0,g);box(.1,.14,.1,mat(0x3d4145),0,.02,0,g)}},
 /* `now` items start on pickup and leave the hands free */
 flame:{name:'Flaming skates',now:true,make:g=>{for(const s of[-.22,.22]){box(.24,.42,.28,mat(0x26282b),s,.42,-.1,g);box(.24,.2,.52,mat(0x26282b),s,.28,.02,g);box(.06,.12,.66,mat(0xe3e6e8),s,.1,0,g);const f=new THREE.Mesh(new THREE.ConeGeometry(.17,.6,5),new THREE.MeshBasicMaterial({color:0xff7a14}));f.position.set(s,.85,-.1);g.add(f);const y=new THREE.Mesh(new THREE.ConeGeometry(.1,.38,5),new THREE.MeshBasicMaterial({color:0xffd23f}));y.position.set(s,.78,.06);g.add(y)}}}};
const MAX_ITEMS=3,LIE=15;let items=[],shots=[],buzzAt=9,
  flown=null; // the last thing thrown: camera() follows it, and lingers a moment (`hold`) where it ends up
const model=k=>{const g=new THREE.Group();ITEMS[k].make(g);g.scale.setScalar(1.7);scene.add(g);return g};
function clearItems(){for(const q of[...items,...shots]){scene.remove(q.g);q.ring&&scene.remove(q.ring)}items=[];shots=[];flown=null;if(G.P.item)scene.remove(G.P.item.g);G.P.item=null;G.buzz=0}
/* lob one in from the stands to somewhere near the player */
function tossItem(k,x,z){const ks=Object.keys(ITEMS);k=k||ks[Math.random()*ks.length|0];if(x==null){const a=rnd(0,6.28),d=rnd(3,8);[x,z]=AR.clamp(G.P.x+Math.sin(a)*d,G.P.z+Math.cos(a)*d);for(const p of AR.posts)if(hyp(x-p[0],z-p[1])<p[2]+1)x+=3;[x,z]=dryNear(x,z)}
  const a=Math.atan2(x,z)+rnd(-.5,.5),t=1.2,sx=Math.sin(a)*21,sz=Math.cos(a)*21,ring=new THREE.Mesh(new THREE.RingGeometry(.62,.78,28),new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.9}));
  ring.rotation.x=-Math.PI/2;ring.position.set(x,.05,z);scene.add(ring);items.push({k,g:model(k),ring,x:sx,y:4.5,z:sz,vx:(x-sx)/t,vz:(z-sz)/t,vy:(21*t*t/2-4.5)/t,l:LIE,down:false});snd(620,.35,.14)}
/* put one straight on the ice; it stays until someone takes it */
function layItem(k,x,z){tossItem(k,x,z);Object.assign(items[items.length-1],{x,z,y:0,vx:0,vz:0,vy:0,down:true,l:1e9})}
function stepItems(dt){const P=G.P;
  if(G.mode==='play'){G.buzz=(G.buzz||0)+G.cheer*dt*(1+G.hype/100);if(G.buzz>buzzAt&&items.length<MAX_ITEMS&&G.foes.some(f=>!f.dead)){G.buzz=0;buzzAt=rnd(11,20);tossItem()}}
  items=items.filter(q=>{if(!q.down){q.x+=q.vx*dt;q.z+=q.vz*dt;q.vy-=21*dt;q.y+=q.vy*dt;q.g.rotation.x+=dt*7;if(q.y<=0&&q.vy<0){q.y=0;q.down=true;q.g.rotation.x=0;burst(q.x,.1,q.z,8,3);snd(200,.12,.2)}}
    else{q.l-=dt;q.g.rotation.y+=dt*1.6;q.y=.12+Math.sin(G.time*4)*.08;const on=q.l>3||Math.sin(G.time*18)>0;q.g.visible=q.ring.visible=on;
      if((!P.item||ITEMS[q.k].now)&&!P.dead&&P.st!=='down'&&P.y<1&&hyp(P.x-q.x,P.z-q.z)<P.K.r+.75){if(ITEMS[q.k].now){scene.remove(q.g);scene.remove(q.ring);ignite(P);return false}P.item={k:q.k,g:q.g};q.g.visible=true;scene.remove(q.ring);pop(P.x,3,P.z,ITEMS[q.k].name+'!');snd(700,.15,.2);snd(1050,.2,.18);return false}}
    q.g.position.set(q.x,q.y,q.z);if(q.l<=0){scene.remove(q.g);scene.remove(q.ring);return false}return true});
  if(P.item)P.item.g.position.set(P.x,2.55+P.y+Math.sin(G.time*5)*.06,P.z),P.item.g.rotation.y+=dt*2;
  if(P.wax>0){P.wax-=dt;if(Math.random()<.4)burst(P.x,.05,P.z,1,2,0x49c26b)}
  if(flown&&!shots.includes(flown)&&(flown.hold-=dt)<=0)flown=null;
  shots=shots.filter(q=>stepShot(q,dt)||(scene.remove(q.g),false))}
/* something in flight. Returns false when it is finished */
function stepShot(q,dt){q.l-=dt;q.x+=q.vx*dt;q.z+=q.vz*dt;q.g.rotation.y+=dt*(q.k==='fish'?9:16);if(q.k!=='fish')q.g.rotation.x+=dt*11;let wall=false;
  const b=(nx,nz,pen)=>{q.x+=nx*pen;q.z+=nz*pen;const vn=q.vx*nx+q.vz*nz;if(vn<0){q.vx-=1.8*vn*nx;q.vz-=1.8*vn*nz;wall=true}};
  AR.bound(q,b);for(const p of AR.posts){const dx=q.x-p[0],dz=q.z-p[1],d=hyp(dx,dz);if(d<p[2]+q.K.r&&d>.01)b(dx/d,dz/d,p[2]+q.K.r-d)}
  if(wall){snd(230,.12,.25);burst(q.x,.5,q.z,5,3);q.hits.clear();q.left--}
  q.g.position.set(q.x,q.k==='fish'?.05:1,q.z);if(q.k==='cracker'&&Math.random()<.7)burst(q.x,1.2,q.z,1,2,0xffd23f);
  let boom=q.k==='cracker'&&(wall||q.l<=0);
  for(const e of G.foes){if(e.dead||e.inv>0||e.st==='enter'||e.st==='held'||q.hits.has(e)||hyp(e.x-q.x,e.z-q.z)>e.K.r+.5)continue;q.hits.add(e);
    if(q.k==='cracker'){boom=true;break}
    const s=hyp(q.vx,q.vz)||1;
    if(q.k==='fish')hurt(e,10,q.vx,q.vz,6,{src:G.P,kind:'item',down:true,low:true}); // skids on through everyone
    else if(hurt(e,16,q.vx,q.vz,10,{src:G.P,kind:'item'})){q.left--; // boot: on to the next nearest
      const n=G.foes.filter(f=>!f.dead&&f!==e&&f.st!=='enter').sort((a,c)=>hyp(a.x-q.x,a.z-q.z)-hyp(c.x-q.x,c.z-q.z))[0],a=n?Math.atan2(n.x-q.x,n.z-q.z):rnd(0,6.28);q.vx=Math.sin(a)*s;q.vz=Math.cos(a)*s}}
  if(boom){const R=3.4;for(const e of G.foes){const dx=e.x-q.x,dz=e.z-q.z;if(!e.dead&&e.st!=='enter'&&e.st!=='held'&&hyp(dx,dz)<R+e.K.r)hurt(e,20,dx,dz,14,{src:G.P,kind:'item',down:true,ground:true})}
    shock(q.x,q.z,R,0xffd23f);shock(q.x,q.z,R*.6,ORANGE);burst(q.x,.8,q.z,34,8,0xffa53a);G.shake=Math.max(G.shake,.9);snd(70,.5,.6);snd(1200,.4,.3,1);rumble(.9,260);return false}
  const s=Math.exp(-.35*dt);q.vx*=s;q.vz*=s;return q.l>0&&q.left>0}
/* from act(): throw or use what the player is carrying. a is the aim */
function useItem(S,a){const q=S.item,it=ITEMS[q.k];S.item=null;
  if(it.fly){const e=near(S,14,.45,a);if(e){const t=hyp(e.x-S.x,e.z-S.z)/22;a+=angD(a,Math.atan2(e.x+e.vx*t-S.x,e.z+e.vz*t-S.z))*T.assist}
    setS(S,'throw',.3);S.f=a;flown={hold:.5,k:q.k,g:q.g,x:S.x+Math.sin(a)*.5,z:S.z+Math.cos(a)*.5,vx:Math.sin(a)*22,vz:Math.cos(a)*22,l:q.k==='cracker'?1.1:2.4,left:4,K:{r:.25},hits:new Set()};shots.push(flown);q.g.rotation.set(0,a,0);snd(900,.18,.16,1);return}
  scene.remove(q.g);setS(S,'use',.4);say(it.name+'!',.9);
  if(q.k==='cocoa'){const n=Math.min(Math.round(S.K.hp*.35),Math.ceil(S.K.hp-S.hp));S.hp+=n;pop(S.x,3,S.z,'+'+n);shock(S.x,S.z,1.6,0x49c26b);snd(520,.3,.2);snd(780,.4,.18)}
  if(q.k==='wax'){S.wax=8;shock(S.x,S.z,1.8,0x49c26b);snd(600,.5,.2);snd(2400,.3,.1,1)}
  if(q.k==='bell'){G.hype=clamp(G.hype+20,0,100);G.cheer=1.5;shock(S.x,S.z,9,0xffd23f);for(const f of[1040,1560,2100])snd(f,.9,.2);rumble(.6,300);G.shake=Math.max(G.shake,.4);
    for(const e of G.foes)if(!e.dead&&e.st!=='enter'&&e.st!=='down'&&hyp(e.x-S.x,e.z-S.z)<9){setS(e,'hit',1.8);e.hunt=false;e.vx*=.2;e.vz*=.2;pop(e.x,2.6*e.K.s,e.z,'Dazed')}}}
