/* ---------- the opening film, panels 5 to 24 ----------
   Goes on from intro.js, which has the player, the pose helpers and panels 1 to 4. Props are in intro-props.js (F.props), the sets away from the
   arena in intro-places.js (F.places, in its own scene F.away). A shot with `away` is drawn in that scene; `tv` renders the arena into F.rt as well,
   for the television and the viewfinder. Everything here starts from a clean state in `set`, so any shot can be played on its own. */
const SIT={LeftUpLeg:[-1.42,0,.16],RightUpLeg:[-1.42,0,-.16],LeftLeg:[1.30,0,0],RightLeg:[1.30,0,0],LeftFoot:[.1,0,0],RightFoot:[.1,0,0]};
const SOFT=new THREE.Color(0xc4bcc4); // light coming back up off ice and snow, so chins are not in the dark
const ease01=(a,b,x)=>smooth(clamp((x-a)/(b-a),0,1));
/* slow motion: from tc on, w seconds pass at speed k */
const slowed=(t,tc,w,k)=>t<tc?t:t<tc+w?tc+(t-tc)*k:tc+w*k+(t-tc-w);
/* bring actors into a scene and show them; everybody else stays as they are */
function cue(scene,...who){for(const a of who){if(a.g.parent!==scene)scene.add(a.g);a.g.visible=true}}
const place=(a,x,y,z,ry)=>{a.g.position.set(x,y,z);a.g.rotation.y=ry};
/* a point given in an actor's own directions (x to their left, z ahead), in the world */
const near3=(a,x,y,z)=>{const s=Math.sin(a.g.rotation.y),c=Math.cos(a.g.rotation.y),p=a.g.position;return new THREE.Vector3(p.x+x*c+z*s,p.y+y,p.z-x*s+z*c)};
/* arms: folded over the chest, and paws to the face. `out` is how far the face sticks out, in model sizes */
function foldArms(a,w=1){const k=a.k,y=a.m.position.y,e=a.girth||.42;pawTo(a,'Left',near3(a,-.20*k,y+.03*k,e*k),[1,-.6,.3],w);pawTo(a,'Right',near3(a,.20*k,y+.10*k,(e+.05)*k),[-1,-.6,.3],w)}
/* the pair side by side, paw in paw; (x,z) is the middle between them */
function pair(F,t,dt,first,{x,z,ry,p=t*3.4,c=.45,lean=.16,cat:co={},nub:no={},gap=.70}){const{cat,nub}=F,lx=Math.cos(ry),lz=-Math.sin(ry);place(cat,x-lx*gap,0,z-lz*gap,ry+.14);place(nub,x+lx*gap,0,z+lz*gap,ry-.14);
  const o=stride(p,c,lean),q=stride(p,c,lean);o.RightArm=[-.2,0,-.75+.14*Math.sin(p)];o.RightForeArm=[0,0,-.3];q.LeftArm=[-.2,0,.75+.14*Math.sin(p)];q.LeftForeArm=[0,0,.3];
  act3(cat,alive(cat,{...o,wing:.25,flare:.14+.05*Math.sin(p),...co},t),dt,{snap:first});act3(nub,alive(nub,{...q,...no},t+1),dt,{snap:first});
  const fx=Math.sin(ry),fz=Math.cos(ry),m=new THREE.Vector3(x+fx*.40,1.02+.05*Math.sin(p*2),z+fz*.40);pawTo(cat,'Left',m.clone().add(new THREE.Vector3(-lx*.06,0,-lz*.06)));pawTo(nub,'Right',m.clone().add(new THREE.Vector3(lx*.06,0,lz*.06)))}
/* light on faces in the dark arena: a soft warm one from where the camera is */
function faceLight(F,x,y,z,k=.6,key=.9){const{fill,key:q}=F.sets.lights;q.intensity=key;fill.color.set(0xffe2c4);fill.intensity=k;fill.position.set(x,y,z);F.sets.lights.hemi.groundColor.set(0xc4bcc0)}
/* the arena as the television sees it: an own camera, drawn into F.rt before the shot itself */
function onAir(F,pos,look,fov){const c=F.tvCam;c.position.set(...pos);c.lookAt(...look);c.fov=fov;c.aspect=16/9;c.updateProjectionMatrix();F.air=true}
/* eyebrows and eyelids, made for the film: the models' faces don't move. Nothing else is added to a face */
function growBrows(a,{x=.17,y=.655,z=.40,c=0x8a4a1e,w=.078,eye=[.168,.497,.405],lid=0xe79a54}={}){const H=a.B.Head,r=a.rest.Head,G={L:null,R:null,lids:[]},geo=new THREE.SphereGeometry(1,14,8);{const p=geo.attributes.position;for(let i=0;i<p.count;i++){const q=p.getX(i);p.setXYZ(i,q,p.getY(i)*(1-.45*q)-.28*q*q,p.getZ(i))}geo.computeVertexNormals()}
  const m=new THREE.MeshStandardMaterial({color:c,roughness:.95});for(const s of[1,-1]){const b=new THREE.Mesh(geo,m);b.scale.set(w*s,.019,.022);b.position.set(x*s-r.x,y-r.y,z-r.z);b.rotation.y=.35*s;b.visible=false;H.add(b);G[s>0?'L':'R']=b}
  G.y=y-r.y;G.set=(on,l=0,rr=l,up=0,ur=up)=>{G.L.visible=G.R.visible=on;G.L.rotation.z=-l;G.R.rotation.z=rr;G.L.position.y=G.y+up;G.R.position.y=G.y+ur};return G}
/* pose of a flying camel kick, k from wind-up (0) to full stretch (1) */
const kickPose=k=>({Hips:[-.42*k,0,-.10*k],Spine02:[-.05,-.2*k,0],Head:[.34*k,-.1,0],RightUpLeg:[mix(.5,-1.42,k),0,-.05],RightLeg:[mix(1.1,.03,k),0,0],RightFoot:[mix(0,-.15,k),0,0],LeftUpLeg:[mix(-.3,.40,k),0,.04],LeftLeg:[mix(.5,.25,k),0,0],LeftArm:[-.3,0,.95],RightArm:[.5,0,-.85],LeftForeArm:[0,0,.3],RightForeArm:[0,0,-.3],wing:.45,flare:.5});
const CROUCH={Hips:[.35,0,0],LeftUpLeg:[-.8,0,.1],RightUpLeg:[-.8,0,-.1],LeftLeg:[1.0,0,0],RightLeg:[1.0,0,0]};
const REEL={Hips:[-.35,0,0],Spine:[-.1,0,0],Head:[-.2,0,0],LeftArm:[-.6,0,1.1],RightArm:[-.6,0,-1.1],LeftUpLeg:[-.7,0,.2],RightUpLeg:[-.3,0,-.25],LeftLeg:[.5,0,0],RightLeg:[.3,0,0]};
/* a player thrown from (x,z) at time t0 with speed (vx,vz): up, over, and lying on the ice */
function bowled(a,t,t0,x,z,vx,vz,dt,first,{up=4.2,spin=1}={}){const q=Math.max(0,t-t0),G=11,T=2*up/G,f=Math.min(q,T),s=q>T?(1-Math.exp(-(q-T)*2.2))/2.2*.55:0,h=.40*a.k,u=ease01(0,T,f),yaw=Math.atan2(-vx,-vz);
  place(a,x+vx*(f+s),0,z+vz*(f+s),yaw+spin*s*.9);act3(a,{...REEL,Head:[.1,0,0],LeftArm:[-.3,0,.9+Math.sin(t*9)*.2*(q<T)],RightArm:[-.3,0,-.9-Math.sin(t*8)*.2*(q<T)]},dt,{snap:first,lie:mix(.95*a.k,h,u)+up*f-G/2*f*f+(0),turn:[-Math.PI/2*u,0,.12*spin*u]})}
const bears=(F,n=6)=>F.team.slice(0,n).map(b=>(b.noStick=true,b));
/* dizzy stars over the head of somebody lying down */
function dizzy(F,i,a){const s=F.stars[i];if(s.parent!==F.scene)F.scene.add(s);s.visible=true;s.position.setFromMatrixPosition(a.B.Head.matrixWorld);s.position.y+=.62;s.scale.setScalar(1.25)}
const tattered=(F,l=[.15,.07,.11,.10])=>{F.cat.tulle.visible=false;F.hurt=l};
const wearHeadset=(F,a,k=1)=>{const h=a.headset||(a.headset=F.props.headset());if(h.parent!==a.B.Head){a.B.Head.add(h);h.scale.setScalar(.62*k);h.position.set(0,(a.headY||.56)-a.rest.Head.y,a.headZ||0)}h.visible=true};

SHOTS.push(
 {cap:'The best pair in the world',len:5.2,
  set(F){F.sets.light('show');F.sets.spotAt(0,0);F.sets.gate(0);onStage(F,F.cat,F.nub);faceLight(F,-8,5,14,.50,.70);F.sets.lights.hemi.intensity=.5;F.sets.lights.rim.intensity=.3;F.mist([[0,.5,-5,26,4,0x8f78ff,.22]]);snd(880,2,.05,1)},
  run(F,u,t,dt,first){const{cat,nub}=F,a=-.75+t*.30,R=9,x=Math.sin(a)*R-1,z=Math.cos(a)*R-7,ry=a+Math.PI/2,g=Math.sin(t*1.9);
   place(nub,x,0,z,ry);const o=stride(t*2.2,.25,.05);o.Head=[-.28,.15+g*.05,0];act3(nub,alive(nub,o,t+1),dt,{snap:first});
   /* she lies across his raised paws, wings out, one skate behind her */
   const c=near3(nub,0,0,.16),h=2.66+.05*g;place(cat,c.x,0,c.z,ry);
   act3(cat,alive(cat,{Head:[-.80,.30+.12*g,0],Spine:[-.18,0,0],LeftArm:[-.35,0,.55+.12*g],RightArm:[-.35,0,-.55-.12*g],LeftForeArm:[0,0,.18],RightForeArm:[0,0,-.18],LeftUpLeg:[.28,0,.05],LeftLeg:[.12,0,0],RightUpLeg:[.05,0,-.05],RightLeg:[1.0+.1*g,0,0],LeftFoot:[.5,0,0],RightFoot:[.4,0,0],wing:.62+.22*Math.sin(t*3.1),flare:.10},t),dt,{snap:first,lie:h,turn:[1.02+.03*g,0,.05*g]});
   for(const s of['Left','Right'])pawTo(nub,s,near3(nub,s==='Left'?.27:-.27,h-.36,.20),[s==='Left'?1:-1,.2,-.4]);
   if(Math.random()<dt*26)F.props.bits.puff(x-Math.sin(ry)*.3,.05,z-Math.cos(ry)*.3,5,-Math.sin(ry)*.8,-Math.cos(ry)*.8);
   /* four coloured beams behind them, crossing like in the concept art; they stay behind the pair as the camera goes round */
   const ca=near3(nub,4.3,0,6.0),vx=(x-ca.x)/7.4,vz=(z-ca.z)/7.4,B=(a,b,y,far)=>[x+vx*far-vz*a,y,z+vz*far+vx*a];F.beams([[0xffb41e,B(-9.5,0,10.5,8),B(-1.0,0,-.5,6),2.6,1.15],[0x1f8fff,B(-3.6,0,11,9),B(-3.4,0,-.5,6),2.3,1.0],[0x2fb4ff,B(3.2,0,11,9),B(1.6,0,-.5,6),2.3,1.0],[0xff22b0,B(9.5,0,10.5,8),B(3.4,0,-.5,6),2.6,1.2]]);
   const e=near3(nub,4.3-1.0*u,0,6.0-1.0*u),f=F.sets.lights.fill;f.position.set(e.x-x,2.5,e.z-z);shoot(F,[e.x,.9,e.z,x,1.95,z,38],[e.x,.95,e.z,x,1.95,z,37],u)}},

 {cap:'Live on television',len:4.8,tv:true,
  set(F){F.sets.light('spot');F.sets.spotAt(8.6,-1.5);onStage(F,F.cat,F.nub);const c=F.cam1,d=F.cam2,a=F.cast.father,b=F.cast.mother;F.props.env(.45);cue(F.scene,a,b);for(const o of[c,d,F.crane]){F.scene.add(o);o.visible=true}
   c.position.set(10.4,0,8.6);c.rotation.y=-2.66;d.position.set(11.6,0,3.4);d.rotation.y=-2.55;F.crane.position.set(14.0,0,-4.6);F.crane.rotation.y=-1.15;c.userData.screen.material.map=F.rt.texture;wearHeadset(F,a,1.0);wearHeadset(F,b);
   faceLight(F,16,6,10,.42,1.0);F.sets.lights.hemi.intensity=.5},
  run(F,u,t,dt,first){const a=t*.8,x=8.5+Math.sin(a)*.5,z=-1.5+Math.cos(a)*.5,ry=.3+Math.sin(t*.6)*.3,f=F.cast.father,m=F.cast.mother;pair(F,t,dt,first,{x,z,ry,c:.35});
   F.crane.userData.arm.rotation.set(-.42+.05*Math.sin(t*.7),.25*Math.sin(t*.4),0);
   const c=F.cam1;place(f,10.25,0,10.35,-2.52);act3(f,{Head:[.05,-.16+.04*Math.sin(t*1.3),0],Spine:[.06,0,0],LeftArm:[-.7,0,.1],RightArm:[-.9,0,-.1]},dt,{snap:first});pawTo(f,'Right',new THREE.Vector3(10.95,1.62,9.25));pawTo(f,'Left',new THREE.Vector3(10.35,1.50,9.55));
   place(m,12.45,0,4.65,-2.55);act3(m,{Head:[.02,.1+.05*Math.sin(t),0],LeftArm:[-.9,0,.1],RightArm:[-.9,0,-.1]},dt,{snap:first});
   onAir(F,[x-.6,1.7,z+6.2],[x,1.18,z],27);shoot(F,[12.7,3.0,12.9,5.6,1.75,1.0,44],[12.4,2.95,12.4,5.5,1.75,.8,42],smooth(u))}},

 {cap:'Everyone is watching',len:5,away:'home',tv:true,
  set(F){F.sets.light('show');F.sets.spotAt(0,0);onStage(F);cue(F.scene,F.cat,F.nub);faceLight(F,3,5,14,.6,.95);F.home(false)},
  run(F,u,t,dt,first){F.watch(t,dt,first,false);pair(F,t,dt,first,{x:Math.sin(t*.9)*1.1,z:0,ry:Math.sin(t*.9+1.2)*.5,c:.4});onAir(F,[0,1.75,6.2],[Math.sin(t*.9)*.9,1.35,0],32);
   const c=F.places.home.userData.cam.wide;shoot(F,c,[c[0]+.25,c[1]-.1,c[2]-.9,...c.slice(3)],smooth(u))}},

 {cap:'More! More! More!',len:4,
  set(F){F.sets.light('game');F.sets.gate(0);F.sets.clock('0:05','HALFTIME');onStage(F,...F.fans);F.hang(0,10.9,-2,.55);F.fans.forEach(a=>{if(a.sign){F.scene.add(a.sign);a.sign.visible=true}});const{fill,key}=F.sets.lights;fill.color.set(0xd8e8ff);fill.intensity=.5;fill.position.set(4,7,26);key.intensity=.55;F.tick=5;snd(150,2.4,.2);snd(75,2.4,.2)},
  run(F,u,t,dt,first){const n=5-Math.floor(t/.95);if(n!==F.tick&&n>0){F.tick=n;F.sets.clock('0:0'+n,'HALFTIME');snd(660,.08,.05)}
   F.fans.forEach((a,i)=>{const[x,z,y]=F.fanAt[i],b=t*7.4+(i%3)*.25,j=Math.abs(Math.sin(b)),L=i%2?1:-1;place(a,x,y+j*.16,z,(5-x)*.02-.05);
    const o={Spine:[-.05,0,.04*Math.sin(b)],Head:[-.22-.12*j,.08*Math.sin(t+i),0],LeftArm:[-.5,0,1.0+.25*j],RightArm:[-.5,0,-1.0-.25*j],LeftForeArm:[0,0,.5],RightForeArm:[0,0,-.5]};act3(a,o,dt,{snap:first,rate:20});
    if(a.sign){const s=i%2?'Left':'Right',h=near3(a,(s==='Left'?.62:-.62)*a.k,a.m.position.y-a.g.position.y+(.72+.10*j)*a.k,.28*a.k);pawTo(a,s,h);handAt(a,s,a.sign.position);a.sign.position.z+=.10;a.sign.rotation.set(-.08,a.g.rotation.y,L*.10+.07*Math.sin(b))}});
   shoot(F,[.2,1.9,19.2,0,4.35,8,46],[0,2.05,18.3,0,4.35,8,45],smooth(u),.01)}},

 {cap:"Halftime is over. They aren't",len:5,
  set(F){F.sets.light('spot');F.sets.spotAt(.6,6);F.sets.clock('-0:47','HALFTIME');onStage(F,F.cat,F.nub);const m=F.cast.mother;cue(F.scene,m);wearHeadset(F,m);for(const o of[F.watchProp,F.board]){o.visible=true}F.hang(.3,9.2,-4,.55);m.B.LeftHand.add(F.watchProp);F.watchProp.position.set(-.05,.03,.02);F.watchProp.rotation.set(-.3,0,-.5);F.watchProp.scale.setScalar(.95);F.scene.add(F.board);faceLight(F,-3,5,24,.55,1);F.sets.lights.hemi.intensity=.5;F.sec=47;F.blink=1},
  run(F,u,t,dt,first){const n=47+Math.floor(t);if(n!==F.sec){F.sec=n;F.sets.clock('-0:'+n,'HALFTIME')}
   const s=Math.sin(t*1.3),look=ease01(1.2,2,t);pair(F,t,dt,first,{x:.9+s*.5,z:6.4,ry:.25+Math.cos(t*1.3)*.4,c:.38,cat:{Head:[-.22,.25*s,.12]},nub:{Head:[-.45*look,-.25*look+.1*s,0]}});
   const m=F.cast.mother,w=Math.sin(t*9);place(m,-2.15,0,8.9,.75);act3(m,{Head:[-.05,.1,0],Spine:[.05,.05*w,0],RightArm:[-.4,0,-1.05-.25*w],RightForeArm:[0,0,-.5-.3*w]},dt,{snap:first,rate:18});
   pawTo(m,'Left',near3(m,.34,1.50,.66),[1,-.5,0]);F.board.visible=false;
   shoot(F,[-.35,1.35,13.9,.05,3.0,2,50],[-.25,1.45,13.3,.1,3.05,2,49],smooth(u))}},

 {cap:'The team has waited long enough',len:4.6,
  set(F){F.sets.light('spot');F.sets.spotAt(5.6,-14);F.hang(4.4,8.0,-21,.46,-.17);F.sets.clock('-1:30','HALFTIME');F.sets.gate(1);F.sets.goals[0].visible=false;onStage(F,F.cat,F.nub,...bears(F));F.mist([[0,2.0,-28,15,8,0xbcd8ff,.75],[-1,.8,-23,15,3.4,0xa8c8f0,.45],[3,.4,-17,22,2.2,0x88a8e0,.25]]);faceLight(F,-4,7,14,.28,.70);F.sets.lights.hemi.intensity=.62;snd(240,.5,.3);snd(300,.5,.25)},
  run(F,u,t,dt,first){const a=t*2.1;pair(F,t,dt,first,{x:5.6,z:-14,ry:a,c:.25,p:t*4});
   bears(F).forEach((b,i)=>{const[ox,oz]=[[0,0],[-1.9,-1.7],[2.0,-2.3],[.3,-4.0],[-2.1,-5.6],[1.9,-6.3]][i].map((v,j)=>j?v*.8:v*.9-.5),p=t*8+i*1.9,z=-24.5+t*1.75+oz;place(b,ox*clamp((z+33)/8,.35,1),0,z,.05*Math.sin(t*2+i));const o=stride(p,1,.26),w=Math.sin(t*8+i);
    o.Head=[-.25,(i%2?1:-1)*(.55+.2*Math.sin(t*1.4+i)),0];if(i%2){o.LeftArm=[-.3,0,1.15+.3*w];o.LeftForeArm=[0,0,.45+.3*w]}else{o.RightArm=[-.3,0,-1.15-.3*w];o.RightForeArm=[0,0,-.45-.3*w]}act3(b,o,dt,{snap:first})});
   shoot(F,[1.3,1.9,-6.2,4.0,3.1,-18,50],[1.5,1.8,-6.9,4.1,3.0,-18,50],smooth(u))}},

 {cap:'Nobody can stop in time',len:4.2,
  set(F){F.sets.light('spot');F.sets.spotAt(0,0);F.sets.gate(0);onStage(F,F.cat,F.nub,...bears(F));faceLight(F,3,5,16,.6,1);F.sets.lights.hemi.intensity=.6;F.mist([[0,1.2,-3,16,5,0x9cbcf0,.25]]);F.hit=false;F.hats.forEach(h=>{h.visible=false;F.props.drop(h)})},
  run(F,u,t0,dt,first){const tc=.42,t=slowed(t0,tc,1.7,.42),{cat,nub}=F,q=Math.max(0,t-tc);
   if(t>=tc&&!F.hit){F.hit=true;tattered(F,[.05,.02,.04,.04]);F.cat.tulle.visible=true;const b=F.props.bits;b.puff(0,.2,-.2,90,0,1.2);b.puff(-1,.1,0,40,-1.5,.8);b.puff(1,.1,0,40,1.5,.8);b.cotton(.7,1.3,.1,9);snd(90,.35,.5);snd(420,.5,.25,1);F.hats.forEach((h,i)=>{F.scene.add(h);h.visible=true;h.position.set([-.8,.7,.1][i],2.7,-.8);F.props.fling(h,[-2.2,2.0,.4][i],[6.6,7.2,8][i],[.6,.4,1][i],7)})}
   if(!q){pair(F,t,dt,first,{x:0,z:0,ry:t*2.1+.3,c:.25,p:t*4})}
   else{const s=1-Math.exp(-q*1.5),h=Math.max(.62,1.25+3.6*q-6*q*q);/* she goes heels over head to the right */
    place(cat,.7+s*2.0,0,.2+s*1.2,.55);act3(cat,alive(cat,{Head:[-.1,-.4,0],LeftArm:[-.4,0,.9+.2*Math.sin(t*11)],RightArm:[-.4,0,-.9+.2*Math.sin(t*10)],LeftUpLeg:[-.9,0,.25],RightUpLeg:[.2,0,-.3],LeftLeg:[.5,0,0],RightLeg:[.6,0,0],wing:.7,flare:.7},t),dt,{snap:first,rate:26,lie:h,turn:[-.30-.25*ease01(0,.9,q),0,-.60*Math.sin(Math.min(q*2,2.4))]});
    /* Nub slides off on his bottom */
    place(nub,-.7-s*2.7,0,.2+s*1.9,.25+q*1.1);act3(nub,alive(nub,{Head:[-.15,.3,0],Hips:[-.35,0,0],LeftUpLeg:[-1.75,0,.35],RightUpLeg:[-1.55,0,-.4],LeftLeg:[.25,0,0],RightLeg:[.35,0,0],LeftArm:[-.5,0,1.0+.2*Math.sin(t*12)],RightArm:[-.5,0,-1.0+.2*Math.sin(t*11)]},t),dt,{snap:first,rate:26,sit:Math.max(0,1.6*q-5*q*q)})}
   bears(F).forEach((b,i)=>{const[x,z,vx,vz]=[[0,-1.2,.3,-.2],[-1.7,-2.2,-.7,1.1],[1.8,-2.5,1.0,.7],[-3.3,-3.2,-1.4,.5],[3.3,-3.4,1.4,.4],[.4,-4.4,.1,.6]][i],go=6;
    if(t<tc+i*.05){place(b,x,0,z-(tc-t)*go,0);const o=stride(t*9+i,1,.3);o.LeftArm=[-1,0,.9];o.RightArm=[-1,0,-.9];act3(b,o,dt,{snap:first})}
    else if(i===0||i===5){place(b,x,0,z+.5*Math.min(q,.5),.1*i);act3(b,{...REEL,Hips:[-.25+.15*Math.sin(t*9),0,.15*Math.sin(t*7+i)],LeftArm:[-.4,0,1+.5*Math.sin(t*10)],RightArm:[-.4,0,-1-.5*Math.sin(t*11)]},dt,{rate:16})}
    else bowled(b,t,tc+i*.05,x,z,vx*1.7,vz*1.5,dt,first,{up:3.4,spin:i%2?1:-1})});
   shoot(F,[.5,1.15,8.6,0,1.45,0,42],[.2,1.3,7.5,0,1.35,.3,42],smooth(u),F.hit&&t0<1.1?.05:.004)}},

 {cap:'Now she is annoyed',len:4,
  set(F){F.sets.light('spot');F.sets.spotAt(0,0);onStage(F,F.cat,...bears(F,5));tattered(F);faceLight(F,2,4,14,.62,.95);F.sets.lights.hemi.intensity=.5;F.props.bits.clear();F.cotton=false},
  run(F,u,t,dt,first){const{cat}=F,r=ease01(.1,1.3,t),b=ease01(1.7,2.0,t);if(!F.cotton&&t>.3){F.cotton=true;F.props.bits.cotton(.45,1.6,.3,5)}
   place(cat,0,-.95*(1-r),0,-.10);act3(cat,alive(cat,{Spine:[.10*(1-r),0,0],Head:[.42*(1-r)+.10,-.12+.14*b,.10*b],LeftArm:[.15,0,-.10],RightArm:[.15,0,.10],LeftForeArm:[-.5,0,0],RightForeArm:[-.5,0,0],wing:-.1+.25*b,flare:.05},t*.8),dt,{snap:first});
   cat.brows.set(true,-.42,-.30+.30*b,-.012,.05*b);
   bears(F,5).forEach((a,i)=>{const[x,z,ry]=[[-1.75,-1.1,2.2],[1.85,-1.3,-2.0],[-.5,-2.9,1.3],[2.9,-3.1,-1.2],[-3.2,-3.0,.6]][i];place(a,x,0,z,ry);act3(a,{Head:[-.25,.1*Math.sin(t*1.7+i*2),.12*Math.sin(t*2+i)],LeftArm:[-.2,0,.6],RightArm:[-.3,0,-.5],LeftUpLeg:[-.35,0,.25],RightUpLeg:[-.1,0,-.2]},dt,{snap:first,lie:.42*a.k,turn:[-Math.PI/2+.25,0,.15*(i%2?1:-1)]})});
   shoot(F,[.18,1.45,4.4,.02,1.42,0,32],[.06,1.58,3.35,.02,1.55,0,30],smooth(clamp(t/2.6,0,1)))}},

 {cap:'Flying camel',len:4.2,
  set(F){F.sets.light('spot');F.sets.spotAt(.6,0);F.sets.lights.hemi.intensity=.62;F.sets.lights.hemi.groundColor.copy(SOFT);F.mist([[1,.8,-4,20,4,0x8fb0e8,.3]]);onStage(F,F.cat,...bears(F,4));tattered(F);const{fill,key}=F.sets.lights;fill.color.set(0xffeedd);fill.intensity=.62;fill.position.set(-2,4,14);key.intensity=.95;F.props.bits.clear();F.hit=false;snd(300,.8,.2,1)},
  run(F,u,t0,dt,first){const tc=.95,t=slowed(t0,tc-.06,1.25,.16),{cat}=F,b=F.team[0],q=Math.max(0,t-tc),w=clamp(t/tc,0,1),k=ease01(.55,1,w),up=w<.45?0:Math.sin(clamp((t-.45*tc)/(tc*1.25),0,1)*Math.PI)*.95;
   cat.brows.set(true,-.35,-.35,-.012);
   /* one turn on the ice, then the leap */
   place(cat,mix(-4.6,-.62,w)+Math.min(q,.5)*1.2,0,0,Math.PI/2-.42*k+(1-ease01(0,.62,w))*Math.PI*2);act3(cat,alive(cat,kickPose(k*(1-.6*ease01(.35,.8,q))),t),dt,{snap:first,rate:40,up:up+.001});
   if(!q){place(b,1.62,0,0,-Math.PI/2);act3(b,{Hips:[.05,0,0],Head:[-.1+.2*w,0,0],LeftArm:[-1.2,0,.6],RightArm:[-1.6,0,-.7],LeftUpLeg:[-.3,0,.12],RightUpLeg:[.2,0,-.12],LeftLeg:[.4,0,0],RightLeg:[.2,0,0]},dt,{snap:first})}
   else{bowled(b,t,tc,1.62,0,4.6,-.3,dt,first,{up:3.6});if(!F.hit){F.hit=true;const p=new THREE.Vector3().setFromMatrixPosition(cat.B.RightFoot.matrixWorld);F.props.bits.cotton(p.x+.2,p.y+.1,p.z+.1,8);F.props.bits.puff(1.2,.05,0,30,1.5,0);snd(70,.5,.55);snd(1400,.3,.1,1)}}
   F.team.slice(1,4).forEach((a,i)=>{const[x,z]=[[5.2,-3.4],[-2.6,-5.2],[2.4,-6]][i];place(a,x,0,z,Math.atan2(cat.g.position.x-x,-z));act3(a,{...CROUCH,Head:[-.1,0,0],LeftArm:[-.9,0,.5+.2*Math.sin(t*3+i)],RightArm:[-.9,0,-.5]},dt,{snap:first})});
   shoot(F,[-1.2,.75,6.3,-.2,1.55,0,42],[.3,.70,5.5,.45,1.75,0,40],smooth(u),F.hit&&q<.12?.03:0)}},

 {cap:'Death spiral',len:4.4,
  set(F){F.sets.light('game');onStage(F,F.cat,...bears(F));tattered(F);const{fill,key}=F.sets.lights;fill.color.set(0xffeedd);fill.intensity=.42;fill.position.set(2,9,8);key.intensity=.62;F.props.bits.clear();F.down=[];snd(220,2.5,.15,1)},
  run(F,u,t,dt,first){const{cat}=F,b=F.team[0],th=-(t*3.2+.55*t*t),c=Math.cos,s=Math.sin,rx=s(th),rz=c(th),H=new THREE.Vector3(rx*1.02,1.02,rz*1.02);
   cat.brows.set(true,-.3,-.3,-.012);place(cat,-rx*.12,0,-rz*.12,th);act3(cat,alive(cat,{Hips:[-.42,0,0],Spine:[-.08,0,0],Head:[.30,0,0],LeftUpLeg:[-.55,0,.14],RightUpLeg:[-.95,0,-.10],LeftLeg:[.75,0,0],RightLeg:[.9,0,0],LeftFoot:[.1,0,0],wing:.55,flare:.55},t),dt,{snap:first,rate:30});
   /* he lies on his back, head towards her, and sweeps round */
   place(b,rx*2.85,0,rz*2.85,th+.16);act3(b,{Head:[-.2,0,.1*s(t*9)],LeftArm:[-.4,0,1.35],RightArm:[-.3,0,-.6+.3*s(t*8)],LeftUpLeg:[-.25,0,.28+.15*s(t*9)],RightUpLeg:[-.45,0,-.3],LeftLeg:[.35,0,0],RightLeg:[.5,0,0]},dt,{snap:first,rate:30,lie:.66*b.k*.95,turn:[-Math.PI/2+.34,0,0]});
   pawTo(b,'Left',H);pawTo(cat,'Left',H);pawTo(cat,'Right',H.clone().add(new THREE.Vector3(c(th)*-.10,.05,s(th)*.10)));
   if(Math.random()<dt*30){const f=4.3;F.props.bits.puff(rx*f,.05,rz*f,6,-c(th)*1.6,s(th)*1.6)}
   F.team.slice(1).forEach((a,i)=>{const g=[1.1,2.5,3.7,4.7,5.75][i],x=s(-g)*4.75,z=c(-g)*4.75;let d=F.down[i];if(d===undefined&&-th>=g+(i>1?Math.PI*2:0)-.1&&t>.3)d=F.down[i]=t;
    if(d===undefined){place(a,x,0,z,-g+Math.PI);act3(a,{...CROUCH,Head:[-.15,.2*s(t*5+i),0],LeftArm:[-1.1,0,.6+.3*s(t*9+i)],RightArm:[-1.1,0,-.6-.3*s(t*8+i)]},dt,{snap:first})}
    else{if(!a.fell){a.fell=true;F.props.bits.puff(x,.1,z,26,s(-g)*1.6,c(-g)*1.6);snd(100,.25,.35)}bowled(a,t,d,x,z,s(-g)*3.4-c(-g)*2,c(-g)*3.4+s(-g)*2,dt,false,{up:4,spin:i%2?1:-1})}});if(first)F.team.forEach(a=>a.fell=false);
   shoot(F,[2.2,5.0,6.9,0,.75,.2,42],[-1.5,4.2,6.5,0,.85,.2,40],smooth(u),.006)}},

 {cap:'Nub wants no part of it',len:4.4,
  set(F){F.sets.light('spot');F.sets.spotAt(1.4,-3);onStage(F,F.nub,F.cat,...bears(F));tattered(F);F.scene.add(F.wall);F.wall.visible=true;F.wall.position.set(0,0,9);faceLight(F,-1,3.5,17,.72,1);F.sets.lights.hemi.intensity=.6;F.props.bits.clear();F.hit=0;F.hats.forEach(h=>{h.visible=false;F.props.drop(h)})},
  run(F,u,t,dt,first){const{cat,nub}=F,duck=ease01(1.5,1.65,t)*(1-ease01(2.1,2.6,t)),s=Math.sin;place(nub,-.80,-.20*duck,9.95,.14);
   act3(nub,alive(nub,{Spine:[.06,0,0],Head:[.06+.10*duck,.05*s(t*1.1),.03*s(t*23)*(1-duck)]},t),dt,{snap:first});
   for(const q of['Left','Right'])pawTo(nub,q,near3(nub,q==='Left'?.11:-.11,nub.m.position.y-nub.g.position.y+.42,.66),[q==='Left'?1:-1,-.6,.2]);nub.brows.set(true,.38,.38,.01);
   place(cat,1.5+s(t*1.1)*.5,0,-2.6,t*11);act3(cat,alive(cat,{Spine:[-.05,0,0],LeftArm:[-.2,0,.72],RightArm:[-.2,0,-.72],RightUpLeg:[-1.0,0,-.15],RightLeg:[.5,0,0],wing:.6,flare:.9},t),dt,{snap:first,up:.10+.1*s(t*4)});
   F.team.forEach((b,i)=>{const at=[.25,.8,1.35,1.95,2.5,3.05][i],g=[-1.35,1.25,2.3,-2.1,1.7,3.0][i],x=1.5+s(g)*2.1,z=-2.6+Math.cos(g)*1.7;if(t<at){const d=Math.min(2.2,(at-t)*3.6);place(b,x+s(g)*d,0,z+Math.cos(g)*d*.8,g+Math.PI);const o=stride(t*9+i,1,.25);o.LeftArm=[-1.3,0,.4];o.RightArm=[-1.3,0,-.4];act3(b,o,dt,{snap:first})}
    else{if(F.hit<=i){F.hit=i+1;F.props.bits.puff(x,.5,z,24,s(g)*1.5,Math.cos(g));F.props.bits.cotton(x,1.5,z,3);snd(95,.25,.32);if(i%2===0){const h=F.hats[i/2];F.scene.add(h);h.visible=true;h.position.set(x,2.8,z);F.props.fling(h,s(g)*2.5,6.5,Math.cos(g)*2,8)}}bowled(b,t,at,x,z,s(g)*3.6,Math.cos(g)*2.8,dt,false,{up:4.6,spin:i%2?1:-1})}});
   shoot(F,[.10,1.75,14.0,.30,1.50,8,34],[.0,1.70,13.5,.24,1.48,8,33],smooth(u))}},

 {cap:'Straight through the broadcast',len:4.4,
  set(F){F.sets.light('game');const{fox,walrus}=F.cast;onStage(F,F.team[0]);F.team[0].noStick=true;cue(F.scene,fox,walrus);const d=F.desk,c=F.cam1;F.scene.add(d,c);d.visible=c.visible=true;d.position.set(0,0,0);d.userData.reset();c.position.set(3.7,0,2.3);c.rotation.y=-2.35;c.userData.screen.material.map=F.rt.texture;F.props.env(1);const{fill,key}=F.sets.lights;fill.color.set(0xffeedd);fill.intensity=.5;fill.position.set(-3,5,14);key.intensity=.62;F.props.bits.clear();F.hit=false},
  run(F,u,t0,dt,first){const tc=.72,t=slowed(t0,tc,2.0,.36),b=F.team[0],{fox,walrus}=F.cast,q=Math.max(0,t-tc),s=Math.sin,z=q?-1.5+5.2*(1-Math.exp(-q*1.25)):-1.5-(tc-t)*11;
   F.slow=q>0&&t0<tc+2?.36:1;place(b,.0,0,z,.05*s(t*3));act3(b,{Head:[-.75,.1*s(t*8),0],LeftArm:[-.3,0,1.25],RightArm:[-.3,0,-1.25],LeftForeArm:[0,0,.25],RightForeArm:[0,0,-.25],LeftUpLeg:[.1+.2*s(t*12),0,.2],RightUpLeg:[.1-.2*s(t*12),0,-.2],LeftLeg:[.4,0,0],RightLeg:[.5,0,0]},dt,{snap:first,lie:.40*b.k,turn:[Math.PI/2-.08,0,.06*s(t*9)]});
   if(q&&!F.hit){F.hit=true;F.desk.userData.burst(0,1.5);F.props.bits.puff(0,.1,.3,110,0,2.2);snd(60,.6,.6);snd(900,.7,.25,1)}
   if(Math.random()<dt*24&&z<3)F.props.bits.puff(s(t*40)*.5,.05,z+.8,6,s(t*40)*1.4,1);
   for(const[a,d]of[[fox,-1],[walrus,1]]){const e=ease01(-.28,-.02,t-tc),f=Math.max(0,t-tc+.10),T=.95,g=Math.min(f,T);place(a,d*(1.15+g*2.3),0,-1.05-g*.6,d*(.15+.5*e));
    const on=f>0&&f<T;act3(a,on?{Spine:[-.1,0,0],Head:[-.1,-d*.4,0],LeftArm:[-.5,0,1.1+.3*s(t*16)],RightArm:[-.5,0,-1.1+.3*s(t*15)],LeftUpLeg:[-.9,0,.4],RightUpLeg:[-.5,0,-.45],LeftLeg:[.9,0,0],RightLeg:[.7,0,0]}:f>=T?{...CROUCH,LeftArm:[-1,0,.5],RightArm:[-1,0,-.5],Head:[-.2,-d*.6,0]}:{Head:[0,d*.1+.1*s(t*3),0],LeftArm:[-.8,0,.1],RightArm:[-.8,0,-.1],LeftForeArm:[-.5,0,0],RightForeArm:[-.5,0,0]},dt,{snap:first,rate:24,up:on?.001+4.3*g-4.53*g*g:0})}
   shoot(F,[1.0,1.05,8.6,0,1.35,0,44],[-.6,.85,7.7,0,1.25,.4,44],smooth(u),q>0&&q<.3?.06:.004)}},

 {cap:'Still live in every living room',len:4.6,away:'home',tv:true,
  set(F){F.sets.light('spot');F.sets.spotAt(.6,0);F.sets.lights.hemi.intensity=.62;F.sets.lights.hemi.groundColor.copy(SOFT);onStage(F);cue(F.scene,F.cat,F.team[0]);F.team[0].noStick=true;tattered(F);const{fill,key}=F.sets.lights;fill.color.set(0xffeedd);fill.intensity=.5;fill.position.set(-4,4,14);key.intensity=.62;F.home(true)},
  run(F,u,t,dt,first){F.watch(t,dt,first,true);/* on the air: the same kick, over and over in slow motion */
   const{cat}=F,b=F.team[0],r=(t*.55+.45)%1.5,w=clamp(r/.6,0,1),q=Math.max(0,r-.6);place(cat,mix(-2.6,-.62,w),0,0,Math.PI/2);act3(cat,alive(cat,kickPose(ease01(.35,1,w)),t),dt,{snap:first||r<.05,rate:30,up:.001+.9*Math.sin(w*Math.PI*.8)});cat.brows.set(true,-.35,-.35,-.012);
   if(!q){place(b,1.62,0,0,-Math.PI/2);act3(b,{LeftArm:[-1.2,0,.6],RightArm:[-1.6,0,-.7]},dt,{snap:first||r<.05})}else bowled(b,q,0,1.62,0,4,-.3,dt,false,{up:3.4});
   onAir(F,[.2,1.0,6.6],[.5,1.5,0],38);const c=F.places.home.userData.cam.shock;shoot(F,[c[0],c[1]+.15,c[2]+.5,...c.slice(3)],c,smooth(clamp(t/1.2,0,1)),t<.5?.02:0)}},

 {cap:'The crowd has never been louder',len:5,
  set(F){F.sets.light('show');F.sets.spotAt(0,0);onStage(F,F.cat,...bears(F));tattered(F);faceLight(F,2,5,16,.6,1);F.sets.lights.hemi.intensity=.55;F.props.bits.clear();F.props.roses.clear();F.beams([[0xffe2c0,[0,24,-6],[0,0,-7],5,.40],[0xff8ac0,[-14,21,-14],[-4,0,-8],3.5,.30],[0xa98cff,[14,21,-14],[4,0,-8],3.5,.30]]);F.threw=0;snd(700,2.6,.10,1);snd(180,2.4,.14)},
  run(F,u,t,dt,first){const{cat}=F,s=Math.sin;if(t>F.threw*.55&&F.threw<6){F.threw++;F.props.roses.throw(7,0,1.2)}
   const d=ease01(.5,1.5,t)*(1-ease01(3.2,4.2,t)),back=ease01(3.3,4.3,t);place(cat,0,0,0,0);
   act3(cat,alive(cat,{Hips:[.22*d,0,0],Spine:[.16*d,0,0],Head:[.34*d-.16*back,.18*s(t*.9)*back,0],LeftArm:[-.15,0,.30+.35*d+.5*back],RightArm:[-.15,0,-.30-.35*d-.5*back],LeftForeArm:[0,0,.25],RightForeArm:[0,0,-.25],LeftUpLeg:[-.75*d,0,.10],LeftLeg:[.95*d,0,0],LeftFoot:[-.42*d,0,0],RightUpLeg:[.28*d,0,-.10-.2*d],RightLeg:[.75*d,0,0],RightFoot:[.5*d,0,0],wing:.2+.35*d,flare:.25+.35*d},t),dt,{snap:first});
   F.team.forEach((a,i)=>{const[x,z,ry,on]=[[-3.5,.3,1.2,1],[3.6,.1,-1.4,1],[-2.6,-3.6,2.4,-1],[2.9,-3.9,-2.3,1],[-5.9,-2.2,.9,-1],[6.1,-2.6,-.8,1]][i];place(a,x,0,z,ry);act3(a,{Head:[-.2,.25*s(t*2.2+i*2),.2*s(t*1.8+i)],LeftArm:[-.3,0,.7+.1*s(t+i)],RightArm:[-.2,0,-.8],LeftUpLeg:[-.5-.1*s(t*1.5+i),0,.25],LeftLeg:[.6,0,0],RightUpLeg:[-.1,0,-.3]},dt,{snap:first,lie:.40*a.k,turn:[-Math.PI/2+.1,0,.1*on]});if(i<4)dizzy(F,i,a)});
   shoot(F,[.3,3.0,10.6,0,1.55,-.6,40],[0,2.0,8.3,0,1.6,-.4,37],smooth(u))}},

 {cap:'The skating federation saw it too',len:4,away:'desk',
  set(F){/* the photo on the desk is taken in the arena: her scowling, him shocked */
   F.sets.light('show');F.sets.spotAt(0,0);onStage(F);cue(F.scene,F.cat,F.nub);tattered(F,[.12,.05,.1,.1]);faceLight(F,2,4,14,1,1);F.sets.lights.hemi.intensity=.7;const{cat,nub}=F;place(cat,-.66,0,0,.16);place(nub,.62,0,0,-.12);act3(cat,alive(cat,{Head:[.14,.05,-.05],LeftArm:[0,0,-.1],RightArm:[0,0,.1],wing:.3},1),.1,{snap:true});foldArms(cat);act3(nub,alive(nub,{Head:[-.05,0,.08]},2),.1,{snap:true});
   for(const q of['Left','Right'])pawTo(nub,q,near3(nub,q==='Left'?.34:-.34,nub.m.position.y+.38,.50));cat.brows.set(true,-.5,-.5,-.02);nub.brows.set(true,.45,.45,.03);F.hurtNow();onAir(F,[0,1.75,5.2],[0,1.50,0],26);F.tvCam.aspect=1.5/1.1;F.tvCam.updateProjectionMatrix();F.snapshot(F.photo);F.air=false;
   cue(F.away,F.cast.owl);F.cast.owl.g.scale.setScalar(1.5);const P=F.places;P.show('desk');P.photo.material.map=F.photo.texture;P.photo.material.needsUpdate=true;P.mark.visible=false;F.hit=false},
  run(F,u,t,dt,first){const P=F.places,a=F.cast.owl,A=P.desk.userData.at,tc=1.15,up=A.stampUp,dn=A.stampDown,lift=t<tc?ease01(.1,.8,t):0,hit=t<tc?ease01(tc-.14,tc,t):1,off=ease01(tc+.55,tc+1.1,t),h=t<tc?mix(mix(.35,1.0,lift),0,hit):off;
   if(t>=tc&&!F.hit){F.hit=true;P.mark.visible=true;snd(55,.4,.7);snd(160,.15,.4)}
   P.stamp.position.set(mix(dn[0],up[0],h),mix(dn[1],up[1]+.1,h),mix(dn[2],up[2],h));P.stamp.rotation.set(-.25*h,dn[3],.12*h);P.stamp.scale.setScalar(.72);
   const thud=t>tc?Math.exp(-(t-tc)*9)*Math.sin((t-tc)*50)*.03:0;place(a,A.owl[0]-.22,A.owl[1]-1.02,A.owl[2]+.34,0);act3(a,{Spine:[.14+.16*hit*(1-off),0,0],Head:[.14+.06*hit,.10*Math.sin(t*.9),-.06]},dt,{snap:first,rate:16});
   pawTo(a,'Left',new THREE.Vector3().copy(P.stamp.position).add(new THREE.Vector3(-.03,.42,-.08)),[1,.3,-.3]);pawTo(a,'Right',new THREE.Vector3(-.78,1.27,-.25),[-1,.3,0]);
   const c=P.desk.userData.cam.stamp;shoot(F,[c[0],c[1]+.05,c[2]+.15,c[3],c[4]-.02,c[5],42],[c[0],c[1]+thud,c[2]-.15,c[3],c[4]-.06+thud,c[5],41],smooth(clamp(t/1.1,0,1)))}},

 {cap:'Both of them, out the back door',len:5,away:'alley',
  set(F){onStage(F);const{cat,nub}=F,g=F.cast.guard;cue(F.away,cat,nub,g);tattered(F,[.13,.08,.11,.11]);F.places.show('alley',{door:1});F.places.lights.hemi.groundColor.lerp(SOFT,.6);F.warm(1.66,1.40,1.20);F.places.suitcase.visible=false;F.places.poster.visible=false;F.hit=0;F.away.add(F.props.bits);F.props.bits.clear();F.props.bits.tone(.62);snd(80,.4,.4)},
  run(F,u,t,dt,first){const{cat,nub}=F,g=F.cast.guard,A=F.places.alley.userData.at,G=A.guard,N=[.95,0,.85],C=[-1.0,0,.95],s=Math.sin,T=.62;
   /* they fly out of the door and land in the snow */
   const fly=(a,to,t1,turn)=>{const f=clamp((t-t1)/T,0,1);place(a,mix(1.9,to[0],f),0,mix(-1.7,to[2],f),turn);return f};const fc=fly(cat,C,0,.22),fn=fly(nub,N,.18,-.72),arc=f=>f<1?1.5*4*f*(1-f)*.6+(1-f)*.7:0;
   if(fc>=1&&F.hit<1){F.hit=1;F.props.bits.puff(C[0],.1,C[2]+.2,50,-.5,.6);snd(110,.25,.35)}if(fn>=1&&F.hit<2){F.hit=2;F.props.bits.puff(N[0],.1,N[2]+.2,50,-.3,.7);F.props.bits.cotton(N[0],1,N[2],3);snd(100,.25,.35)}
   const c1=ease01(1.1,1.5,t),n1=ease01(1.3,1.7,t),rant=s(t*7)*.10*n1;
   act3(cat,alive(cat,{...SIT,LeftLeg:[.5,0,0],RightLeg:[.75,0,0],Spine:[.02,0,0],Head:[fc<1?-.2:.05,-.55*c1,.04],LeftArm:[-.4,0,.9*(1-c1)],RightArm:[-.4,0,-.9*(1-c1)],wing:.1,flare:.1},t),dt,{snap:first,sit:.16+arc(fc)});if(c1>.01)foldArms(cat,c1);cat.brows.set(true,-.45*c1,-.45*c1,-.015*c1);
   act3(nub,alive(nub,{...SIT,LeftLeg:[.45,0,0],RightLeg:[.6,0,0],Spine:[.06+.05*s(t*7)*n1,0,0],Head:[.06,-.35*n1+.05*s(t*7),.06*s(t*3.5)],LeftArm:[-.75-rant,0,.62],RightArm:[-.75+rant,0,-.62],LeftForeArm:[-.2,0,.5+rant],RightForeArm:[-.2,0,-.5-rant]},t),dt,{snap:first,rate:18,sit:.16+arc(fn)});nub.brows.set(true,-.45*n1,-.45*n1,-.01);
   place(g,G[0],G[1],G[2],G[3]-.25);act3(g,{Head:[.12,.12*s(t*.8)-.1,0],Spine:[0,0,.02*s(t)]},dt,{snap:first});foldArms(g,ease01(.5,1.1,t));
   const c=F.places.alley.userData.cam.door;shoot(F,c,[c[0]+.1,c[1]-.25,c[2]-1.3,c[3],c[4]-.25,c[5],c[6]-2],smooth(u))}},

 {cap:'An offer for one',len:5.4,away:'alley',
  set(F){onStage(F);const{cat}=F,w=F.cast.wolf;cue(F.away,cat,w);tattered(F,[.13,.08,.11,.11]);F.places.show('alley',{door:0});F.places.lights.hemi.groundColor.lerp(SOFT,.6);F.warm(1.95,1.58,1.36);F.places.suitcase.visible=F.places.poster.visible=true;snd(220,3,.04)},
  run(F,u,t,dt,first){const{cat}=F,w=F.cast.wolf,A=F.places.alley.userData.at,P=F.places.poster,K=A.kitten,s=Math.sin,g=ease01(.7,1.9,t),k=ease01(2.3,3.0,t),ry=1.15;
   place(cat,K[0],0,K[2],ry);act3(cat,alive(cat,{...SIT,LeftLeg:[1.15,0,0],RightLeg:[1.25,0,0],Spine:[.08-.06*k,0,0],Head:[mix(.34,-.20,ease01(.5,1.3,t))+.16*k,mix(0,.34,ease01(.5,1.3,t)),0],LeftArm:[-.45,0,-.05],RightArm:[-.45,0,.05],LeftForeArm:[-.4,0,0],RightForeArm:[-.4,0,0],wing:-.15+.3*k},t*.8),dt,{snap:first,sit:K[1]});cat.brows.set(true,-.12-.14*k,-.12-.02*k,0,.03*k);
   place(w,-.15,0,-.55,-.92);act3(w,{Hips:[.06*g,0,0],Spine:[.05*g,0,0],Head:[.12*g,.05*s(t*.9),0],RightArm:[.1,0,.12],LeftArm:[-.3,0,.1]},dt,{snap:first});
   const p=new THREE.Vector3(mix(-.55,-1.22,g),mix(.9,1.42,g)+.012*s(t*2.2),mix(.15,.42,g));P.position.copy(p);P.rotation.set(-.06,1.15+.05*s(t*1.7),.06);P.scale.setScalar(1.12);
   pawTo(w,'Left',p.clone().add(new THREE.Vector3(.10,.30,-.30)),[.6,-1,0]);if(k>0)pawTo(cat,'Left',p.clone().add(new THREE.Vector3(-.05,-.30,.28)),[.3,-1,0],k);
   shoot(F,[1.85,1.55,5.1,-.95,1.25,.15,38],[1.45,1.5,4.0,-1.0,1.3,.2,36],smooth(u))}},

 {cap:'That night, deep in a cave',len:5.2,away:'cave',
  set(F){onStage(F);cue(F.away,F.cat);tattered(F,[.13,.08,.11,.11]);F.places.show('cave');{const l=F.places.lights;l.hemi.intensity*=.30;l.dir.intensity*=.45}F.mist([[-.5,.4,-1.5,8,2.2,0x6a4a3a,.5],[1.8,2.0,-1.6,3,3,0x8a6048,.45]],F.away);F.beat=-1;F.places.hot.visible=true},
  run(F,u,t,dt,first){const{cat}=F,P=F.places,A=P.cave.userData.at,S=A.smith,V=A.anvil,per=.86,b=t/per,n=Math.floor(b),f=b-n,up=f<.55?ease01(0,.55,f):f<.72?1-ease01(.58,.72,f):0,hit=f>=.72;
   if(hit&&F.beat<n){F.beat=n;P.sparks(V[0],V[1]+.08,V[2],70);snd(1250,.35,.16);snd(2300,.22,.08)}
   place(cat,S[0],S[1],S[2],S[3]+.35);act3(cat,alive(cat,{Hips:[.10+.10*(1-up),0,0],Spine:[.05,.15*up,0],Head:[.22,0,0],LeftUpLeg:[-.25,0,.12],RightUpLeg:[.12,0,-.12],LeftLeg:[.3,0,0],RightLeg:[.15,0,0],wing:.35+.12*up,flare:.15},t),dt,{snap:first,rate:24});
   const h=new THREE.Vector3(mix(V[0]-.52,V[0]-.78,up),mix(V[1]+.18,V[1]+1.18,up),V[2]+mix(.12,.20,up));pawTo(cat,'Right',h,[-.5,-1,-.3]);pawTo(cat,'Left',new THREE.Vector3(V[0]-.48,V[1]+.06,V[2]-.20),[.5,-1,0]);
   const H=P.hammer;handAt(cat,'Right',H.position);H.rotation.set(0,0,mix(-1.50,.25,up));
   const c=P.cave.userData.cam.wide;shoot(F,c,[c[0]+.1,c[1]-.05,c[2]-1.3,...c.slice(3)],smooth(u))}},

 {cap:'She makes herself a little something',len:4.6,away:'cave',
  set(F){onStage(F);cue(F.away,F.cat);tattered(F,[.13,.08,.11,.11]);F.claws(true);F.places.show('cave',{light:.42});F.warm(2.2,1.9,1.6);snd(1900,.9,.06,1)},
  run(F,u,t,dt,first){const{cat}=F,c=F.places.cave.userData.cam.paw,s=Math.sin,C=new THREE.Vector3(c[0],c[1],c[2]),d=new THREE.Vector3(c[3],c[4],c[5]).sub(C).normalize(),right=new THREE.Vector3(-d.z,0,d.x).normalize(),top=new THREE.Vector3().crossVectors(right,d);
   /* only her arm comes up into the picture, the back of the paw towards us: she lies on her side out of sight below it */
   const p=C.clone().addScaledVector(d,1.35).addScaledVector(top,-.21+.012*s(t*1.6)).addScaledVector(right,-.03);F.pawAt=p;place(cat,p.x,0,p.z,Math.atan2(d.x,d.z)+Math.PI);
   act3(cat,alive(cat,{LeftArm:[0,0,.55]},t),dt,{snap:first,lie:p.y-.92,turn:[0,0,Math.PI/2]});F.tipHeat=Math.max(.35,1-t*.12);
   const e=handAt(cat,'Left'),q=p.clone().sub(e);cat.g.position.x+=q.x;cat.g.position.z+=q.z;cat.m.position.y+=q.y;cat.g.updateMatrixWorld(true);
   const a=.12+.14*s(t*.8),up=top.clone().applyAxisAngle(d,a),back=d.clone().negate().applyAxisAngle(up,.62+.22*s(t*1.05)).applyAxisAngle(right,.12),X=new THREE.Vector3().crossVectors(back,up).normalize();back.crossVectors(up,X).normalize();
   const x=new THREE.Vector3().crossVectors(PAW.y,PAW.z).normalize(),m1=new THREE.Matrix4().makeBasis(X,back,up),m2=new THREE.Matrix4().makeBasis(x,PAW.y,PAW.z).transpose(),H=cat.B.LeftHand,w=new THREE.Quaternion();H.parent.getWorldQuaternion(w);H.quaternion.setFromRotationMatrix(m1.multiply(m2)).premultiply(w.invert());cat.g.updateMatrixWorld(true);
   shoot(F,[...c.slice(0,6),37],[c[0],c[1],c[2],c[3],c[4],c[5],34],smooth(u));if(Math.random()<dt*4)F.places.sparks(p.x+(Math.random()-.5)*1.2,p.y-.7,p.z-1.2,6)}},

 {cap:'The best kept secret in town',len:6.4,away:'shack',
  set(F){onStage(F);cue(F.away,F.cat);tattered(F,[.13,.08,.11,.11]);F.claws(true);F.places.show('shack',{door:.08});F.places.lights.hemi.groundColor.lerp(SOFT,.6);F.warm(1.62,1.34,1.14)},
  run(F,u,t,dt,first){const{cat}=F,A=F.places.shack.userData.at,pa=A.path,w=clamp(t/5.2,0,1),q=w<.6?w/.6:(w-.6)/.4,a=w<.6?pa[0]:pa[1],b=w<.6?pa[1]:pa[2],p=t*6.2,s=Math.sin(p),go=1-ease01(5.0,5.3,t);
   place(cat,mix(a[0],b[0],q),0,mix(mix(a[2],b[2],q),b[2],0),Math.PI+(w<.6?.12:-.25));
   act3(cat,alive(cat,{Hips:[.05,s*.08*go,0],Spine:[0,-s*.12*go,0],Head:[-.12,0,0],LeftUpLeg:[-s*.5*go,0,.05],RightUpLeg:[s*.5*go,0,-.05],LeftLeg:[(.25+.45*Math.max(0,-Math.cos(p)))*go,0,0],RightLeg:[(.25+.45*Math.max(0,Math.cos(p)))*go,0,0],LeftArm:[s*.45*go,0,-.15],RightArm:[-s*.45*go,0,.15],LeftForeArm:[-.3,0,0],RightForeArm:[-.3,0,0],wing:.05+.05*s},t),dt,{snap:first});
   F.places.shackDoor(.08+.92*ease01(4.3,5.6,t));if(t>4.3&&!F.creak){F.creak=true;snd(140,1.2,.10);snd(75,1.6,.2)}
   const c=F.places.shack.userData.cam;shoot(F,c.wide,c.near,smooth(u))}},
);

/* ---------- what these shots need, made once ---------- */
async function loadCast(F){const k={father:1.62,mother:1.22,cub:.80,owl:1.12,guard:1.78,fox:1.25,walrus:1.45,wolf:1.45},C=F.cast;
  for(const n in k)C[n]=await loadActor(n,k[n]);C.cub2=twin(C.cub);C.cub2.g.scale.setScalar(1);
  F.fans=[C.father,C.walrus,C.fox,C.guard,twin(C.father),twin(C.mother),twin(C.fox),twin(C.walrus),twin(C.guard),twin(C.cub),twin(C.cub),twin(C.mother)];
  F.fanAt=[[.1,12.6,.0],[-2.3,12.3,.0],[2.5,12.5,.1],[-1.1,10.3,.5],[1.5,10.1,.55],[-3.5,10.7,.5],[4.0,10.4,.5],[3.0,8.3,1.0],[-2.7,8.2,1.0],[-1.25,13.4,.25],[1.35,13.5,.25],[.3,8.2,1.15]];
  F.away=new THREE.Scene();F.places=introPlaces(F.away,ren);const P=F.props=introProps();F.scene.add(P.bits,P.roses);
  F.fans.forEach((a,i)=>{if([1,2,4,8].includes(i))a.sign=P.sign('MORE!')});F.stars=[0,1,2,3].map(()=>P.stars());F.hats=[0,1,2].map(()=>{const h=P.helmet();h.scale.setScalar(.62);return h});F.cam1=P.camera();F.cam2=P.camera();F.crane=P.crane();F.desk=P.desk();F.wall=P.blockBoards();F.watchProp=P.watch();F.board=P.clipboard();
  C.father.headY=C.father.rest.Head.y+.20;C.mother.headY=C.mother.rest.Head.y+.22;
  F.cast2=[...Object.values(C),...F.fans.filter(a=>!Object.values(C).includes(a))];for(const a of F.cast2)F.scene.add(a.g);
  const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,stencilBuffer:false};F.rt=new THREE.WebGLRenderTarget(SMALL?512:960,SMALL?288:540,o);F.photo=new THREE.WebGLRenderTarget(900,660,o);F.tvCam=new THREE.PerspectiveCamera(30,16/9,.1,300);
  /* the family on the sofa, calm or horrified */
  F.home=shock=>{const{father,mother,cub,cub2,owl}=C;cue(F.away,father,mother,cub,cub2,owl);F.places.show('home');F.places.screen.material.map=F.rt.texture;F.places.screen.material.needsUpdate=true;const c=F.places.corn;c.visible=shock;F.bowl0=F.bowl0||F.places.bowl.position.clone();F.corn=Array.from({length:60},(_,i)=>({x:Math.sin(i*2.4)*.3,y:.4,z:Math.cos(i*2.4)*.3,v:[Math.sin(i*7.1)*1.5,3.2+2.6*Math.abs(Math.sin(i*3.7)),Math.cos(i*5.3)*1.1+.5]}))};
  const mx=new THREE.Matrix4();
  F.watch=(t,dt,first,shock)=>{const{father,mother,cub,cub2,owl}=C,A=F.places.home.userData.at,s=Math.sin,[a,b,c,d,e]=A.seats,B=F.places.bowl,T=.35,q=shock?Math.max(0,t-T):0,j=shock?ease01(T-.1,T+.15,t):0,sit=(x,p,o,ry=0)=>{place(x,p[0],0,p[2],p[3]+ry);act3(x,{...SIT,...o},dt,{snap:first,rate:16,sit:p[1]})};
    const look=-.55; // towards the television
    sit(father,a,{Head:[.02-.22*j,look*.7+.04*s(t*.7),0],Spine:[-.1*j,0,0],LeftArm:[-.6,0,.2+1.0*j],RightArm:[-.6,0,-.2-1.0*j],LeftForeArm:[0,0,.4*j],RightForeArm:[0,0,-.4*j]});
    const h=Math.min(1,q*3.2),bp=F.bowl0.clone();bp.y+=1.45*ease01(0,1,h)-.02*(1-j);bp.x-=.55*h;bp.z-=.1*h;B.position.copy(bp);B.rotation.set(0,0,.85*h);
    if(!shock){pawTo(father,'Left',bp.clone().add(new THREE.Vector3(.40,.22,0)));const r=Math.max(0,s(t*1.9));pawTo(father,'Right',bp.clone().add(new THREE.Vector3(-.16-.1*r,.45+.55*r,.05)))}else pawTo(father,'Right',bp.clone().add(new THREE.Vector3(-.10,.16,.28)),[-1,0,0],ease01(0,.3,j));
    sit(mother,b,{Head:[.02-.1*j,look*.8,.06*s(t*.8)],LeftArm:[-.5,0,-.05],RightArm:[-.5,0,.05],LeftForeArm:[-.7,0,0],RightForeArm:[-.7,0,0]});if(j)pawTo(mother,'Left',near3(mother,-.12,mother.m.position.y+.33*mother.k,.50*mother.k),[1,-.7,0],j);
    sit(cub,c,{Head:[-.05,look*.7,.10*s(t*2.2)],LeftArm:[-.6,0,.35+.3*Math.max(0,s(t*4))*(1-j)],RightArm:[-.6,0,-.2],RightLeg:[1.1+.25*s(t*4),0,0],LeftLeg:[1.1-.25*s(t*4),0,0]});
    sit(cub2,d,{Head:[-.05+.2*j,look*.9,-.08*s(t*1.9)],LeftArm:[-.6,0,.2],RightArm:[-.6,0,-.3],RightLeg:[1.1-.25*s(t*3.6),0,0],LeftLeg:[1.1+.25*s(t*3.6),0,0]});if(j)for(const x of[cub2])for(const q of['Left','Right'])pawTo(x,q,near3(x,(q==='Left'?.15:-.15)*x.k,x.m.position.y+.47*x.k,.50*x.k),[q==='Left'?1:-1,-.5,0],j);
    sit(owl,e,{Head:[.03,look*.9+.25*j*s(t*9)*Math.exp(-q),0],Spine:[-.06*j,0,0],LeftArm:[-.3,0,-.15+1.15*j+.12*j*s(t*14)],RightArm:[-.3,0,.15-1.15*j-.12*j*s(t*14)]});
    if(shock){const o=B.position,M=F.places.corn;F.corn.forEach((p,i)=>{const f=Math.max(0,q-.12-i*.006),y=Math.max(.06,o.y+p.y+p.v[1]*f-4.9*f*f);mx.makeRotationY(i+f*6*(y>.06)).setPosition(f?F.bowl0.x-.4+p.x+p.v[0]*Math.min(f,1.1):0,f?y:-50,f?F.bowl0.z+p.z+p.v[2]*Math.min(f,1.1):0);M.setMatrixAt(i,mx)});M.instanceMatrix.needsUpdate=true}};
  /* hang the scoreboard where the shot wants it, one face to the camera */
  F.hang=(x=0,y=15.6,z=0,k=1,ry=0)=>{const b=F.sets.board;b.position.set(x,y,z);b.scale.setScalar(k);b.rotation.y=k===1?0:Math.PI/4+ry};
  /* draw the arena as the television sees it */
  F.snapshot=(to=F.rt)=>{const v=F.sets.arena.visible,was=F.sets.stadium.visible;const scr=F.cam1.userData.screen;scr.visible=false;F.sets.arena.visible=true;F.sets.stadium.visible=false;for(const a of[F.cat,F.nub])if(a.hair&&a.g.visible)a.hair.fit(F.tvCam,to.height);ren.setRenderTarget(to);ren.clear();ren.render(F.scene,F.tvCam);ren.setRenderTarget(null);scr.visible=true;F.sets.arena.visible=v;F.sets.stadium.visible=was};
}
