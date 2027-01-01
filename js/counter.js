/* ---------- counters ----------
   A block started within WINDOW seconds of being hit becomes a counter. Which one depends on the attack:
   matador (body check): spin aside and send them on into the boards; stomp (leg sweep): hop over it and land on them;
   flipkick (anything else): backflip and kick them away. Blocking again within RELOCK seconds gives no window, so mashing fails */
const WINDOW=.25,RELOCK=.5,COUNTER={check:'matador',sweep:'stomp'};
function blockPressed(S){if(!(S.relock>0))S.win=WINDOW;S.relock=RELOCK}
function startCounter(S,e,kind){const c=COUNTER[kind]||'flipkick',dx=e.x-S.x,dz=e.z-S.z,d=hyp(dx,dz),v=spd(e);
  setS(S,'counter',c==='stomp'?.8:.62);Object.assign(S,{ck:c,cv:e,hit1:false,cp:v,inv:1,win:0,relock:0,flip:0});
  S.ca=c==='matador'&&v>1?Math.atan2(e.vx,e.vz):Math.atan2(c==='matador'?-dx:dx,c==='matador'?-dz:dz);
  setS(e,'hit',1.1);e.hunt=false;e.vx=e.vz=0;
  if(c==='matador'){const px=Math.cos(S.ca),pz=-Math.sin(S.ca),k=S.x*px+S.z*pz>0?-1:1;S.vx=px*k*7;S.vz=pz*k*7;S.f=S.ca+Math.PI} // step towards the middle, never into a wall
  else{S.f=S.ca;S.vy=c==='stomp'?6.2:4.7;S.y=.01;const p=c==='stomp'?d/.59:0;S.vx=Math.sin(S.ca)*p;S.vz=Math.cos(S.ca)*p}
  G.hype=clamp(G.hype+12*S.K.hype,0,100);say('Counter!',.9);feel(16);G.slow=Math.max(G.slow,.3);cine(.9,S,1.2);shock(S.x,S.z,2.4,0xffffff);burst(S.x,1,S.z,12,5);snd(1250,.4,.25);snd(1900,.3,.18)}
function counterStep(S){const e=S.cv,el=S.t0-S.t,c=S.ck;S.inv=.4;
  if(c==='matador'){S.spin=2*Math.PI*Math.min(1,el/.42);if(!S.hit1){e.vx=Math.sin(S.ca)*6;e.vz=Math.cos(S.ca)*6}}
  if(c==='flipkick')S.flip=-2*Math.PI*Math.min(1,el/.45);
  if(S.hit1||!(c==='stomp'?el>.1&&S.y<=0:el>(c==='matador'?.24:.15)))return;
  S.hit1=true;if(e.dead)return;e.inv=0;
  hurt(e,c==='matador'?14+S.cp*.6:c==='stomp'?20:18,Math.sin(S.ca),Math.cos(S.ca),c==='stomp'?5:16,{src:S,kind:'counter',down:true,ground:true});
  if(c==='stomp'){S.vx=S.vz=0;shock(S.x,S.z,2.6,ORANGE);snd(85,.3,.5)}}
