/* ---------- showstopper ----------
   A run of tricks the skater really performs on the ice, flung from one opponent to the next and bouncing off the boards.
   Anyone with three stars can do it; an opponent's is shorter (whirl, backflip, finale). The player can only nudge it. Ground tricks last `t` seconds, jumps (`vy`) last until they land */
const SHOW=[
 {m:'whirl',t:.45,spin:30,r:2.2,dmg:8,kb:1},
 {m:'backflip',vy:7.5,flip:-1,land:2.8,dmg:11,say:'Backflip!'},
 {m:'camel',t:.55,spin:19,r:2.7,dmg:9,kb:7,say:'Flying camel!'},
 {m:'cartwheel',vy:5.5,roll:1,spin:4,land:2.6,dmg:10,say:'Cartwheel!'},
 {m:'duck',t:.5,spin:24,r:2.3,dmg:9,kb:6,down:true,say:'Sit spin!'},
 {m:'finale',vy:11,flip:2,spin:20,land:5,dmg:24,say:'Grand finale!'},
 {m:'bow',t:.45}];
const AIR=q=>2*q.vy/21;
function showNext(S,n){const q=SHOW[n],live=rivals(S).filter(f=>!f.dead&&f.st!=='enter');S.sn=n;S.sT=0;S.flip=S.roll=0;S.hitS.clear();
  if(q.m==='bow'){S.spin=0;S.vx*=.3;S.vz*=.3;G.cheer=1.6;return}
  /* fling at someone new each time, a little wildly; with nobody left, head for the middle */
  const pick=live.filter(f=>f!==S.mark),e=(pick.length?pick:live)[Math.random()*(pick.length||live.length)|0];S.mark=e||null;
  const dx=(e?e.x:0)-S.x,dz=(e?e.z:0)-S.z,d=hyp(dx,dz),a=Math.atan2(dx,dz)+(q.vy?rnd(-.12,.12):rnd(-.3,.3)),p=n?q.vy?clamp(d/AIR(q),3,13):clamp(d/.35,8,13):2;
  if(n||S!==G.P)S.f=a;S.vx=Math.sin(a)*p;S.vz=Math.cos(a)*p;if(q.vy){S.vy=q.vy;S.y=.01}
  if(q.say&&S===G.P)say(q.say,.8);EV.side*=-1;burst(S.x,.1,S.z,10,5,n%2?ORANGE:0xffffff);snd(500+n*130,.35,.18);snd(1800,.3,.14,1)}
function showstopper(S,dt){const q=SHOW[S.sn];S.sT+=dt;S.t=1;S.inv=1;G.cheer=Math.max(G.cheer,1.1);if(q.spin)S.spin+=q.spin*dt*(S.sn?1:Math.min(1.3,(S.sT/.3)**2)); // the whirl winds up, so the close-up gets a look at the face
  const u=q.vy?Math.min(1,S.sT/AIR(q)):0;S.flip=(q.flip||0)*u*2*Math.PI;S.roll=(q.roll||0)*u*2*Math.PI;
  /* the opening whirl drags everyone in, the rest keeps them from drifting off */
  if(q.m!=='bow')for(const e of rivals(S)){if(e.dead||e.st==='enter')continue;const dx=S.x-e.x,dz=S.z-e.z,d=hyp(dx,dz);if(d<9&&d>1.3){const p=(S.sn?9:34)*dt/e.K.mass/d;e.vx+=dx*p;e.vz+=dz*p}}
  if(Math.random()<.5)burst(S.x,S.y+.1,S.z,1,4,Math.random()<.4?ORANGE:0xffffff);
  if(q.r)strike(S,q.r,9,(e,dx,dz)=>hurt(e,q.dmg,dx,dz,q.kb,{src:S,kind:'super',down:q.down,ground:true}));
  const landed=q.vy&&S.y<=0&&S.sT>.1;
  if(landed){const end=q.m==='finale';shock(S.x,S.z,q.land,ORANGE);if(end){shock(S.x,S.z,q.land*.66,0xffffff);shock(S.x,S.z,q.land*.33,ORANGE)}
    strike(S,q.land,9,(e,dx,dz)=>hurt(e,q.dmg,dx,dz,end?18:5,{src:S,kind:'super',down:end,ground:true}));
    burst(S.x,.1,S.z,end?40:14,end?9:5);G.shake=Math.max(G.shake,end?1:.4);snd(end?60:95,end?.6:.25,.5);rumble(end?1:.6,end?380:140)}
  if(landed||q.t&&S.sT>=q.t){if(S.sn===SHOW.length-1){S.inv=.5;S.t=0}
    else showNext(S,!rivals(S).some(f=>!f.dead)&&S.sn<SHOW.length-2?SHOW.length-2:S!==G.P&&S.sn===1?5:S.sn+1)}} // nobody left standing: straight to the finale
