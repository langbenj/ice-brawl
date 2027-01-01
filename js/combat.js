/* ---------- combat ---------- */
const fwd=S=>[Math.sin(S.f),Math.cos(S.f)], spd=S=>hyp(S.vx,S.vz);
const LABEL={check:'Body check',spin:'Blade spin',axel:'Axel slam',spiral:'Death spiral',camel:'Flying camel',sweep:'Leg sweep',super:'Showstopper',board:'Board slam',bowl:'Pile-up',counter:'Counter'};
function credit(k){G.chain.push(k);if(G.chain.length>12)G.chain.shift();G.chainT=2.6;
  const last=G.chain.slice(-4,-1);const fresh=!last.includes(k);if(k!=='super')G.hype=clamp(G.hype+(fresh?13:4),0,100);return fresh}
function hurt(v,dmg,dx,dz,kb,o={}){
  if(v.dead||v.inv>0||v.st==='held'||(v.st==='down'&&!o.ground)||(o.low&&v.y>.3))return false;
  const l=hyp(dx,dz)||1;dx/=l;dz/=l;const isP=v===G.P;
  if(v.brace>0&&!o.low&&!o.src?.supering){ // hockey stop absorbs; fresh stop counters
    if(v.brace<.28&&o.src&&o.src!==v&&o.src.st!=='free'){const s=o.src;v.brace=.5;setS(s,'hit',.9);s.vx=dx*-6;s.vz=dz*-6;pop(v.x,2.6,v.z,'Counter!');if(isP){credit('counter');G.hype=clamp(G.hype+12,0,100)}feel(14);cine(.65,s,.7);burst(v.x,1,v.z,10,5);return false}
    dmg*=.25;kb*=.3;o.down=false;o.light=true}
  dmg=Math.round(dmg*(v===G.P?1:T.hit));if(isP&&T.god)dmg=0;
  v.hp-=dmg;v.flash=.12;kb/=v.K.mass;v.vx=v.vx*.3+dx*kb;v.vz=v.vz*.3+dz*kb;v.lastBy=o.src;
  pop(v.x,2.3*v.K.s,v.z,dmg);burst(v.x,1,v.z,6+dmg*.3|0,4+kb*.25);
  if(o.src===G.P)credit(o.kind);
  feel(dmg+kb*.3);
  if(isP||o.src===G.P){const big=clamp((dmg-9)/17,0,1)+(o.kind==='board'?.25:o.kind==='bowl'?.15:0);if(big>.25)cine(big,v,.4+Math.min(1,big)*.5);if(dmg>=24&&v.hp>0)G.slow=Math.max(G.slow,.22)}
  if(v.hp<=0){ko(v);return true}
  if(o.down){setS(v,'down',v.K.mass>1.5?.9:1.25);v.slam=true}
  else if(v.st==='wind'&&v.K.mass>1.5){} // heavies shrug off light hits while winding up
  else if(!o.light||v.K.mass<1.5&&!v.brace){setS(v,'hit',.28+kb*.02);v.slam=kb>7}
  return true}
function ko(v){cine(1,v,v===G.P?1.8:G.foes.some(f=>f!==v&&!f.dead)?.85:1.5);v.hp=0;v.dead=true;setS(v,'down',9);v.slam=false;v.fade=1.6;G.shake=.7;G.cheer=1.5;snd(480,1.1,.16,1);snd(900,.8,.08,1);
  if(v===G.P){G.mode='over';G.slow=1;say('Knocked out',2);setTimeout(()=>{if(G.mode==='over')openMenu('Knocked out','You reached wave '+(G.wave||1)+' of '+WAVES.length+'. Keep your speed up and brake into checks to counter them.',true)},1800)}
  else{G.kos++;if(!G.foes.some(f=>!f.dead)){G.slow=.7;if(G.practice)G.next=1.5;else if(G.wave>=WAVES.length){say('Rink cleared',3);G.mode='won';setTimeout(()=>{if(G.mode==='won')openMenu('Rink cleared','You knocked out all '+G.kos+' skaters. Try turning up enemy aggression.',true)},2600)}else{say('Wave cleared');G.next=2.2;G.P.hp=Math.min(100,G.P.hp+35)}}}}
function setS(S,st,t){S.st=st;S.t=t;S.t0=t;S.hitS.clear();S.slam=false;S.supering=false;S.spin=0;if(st!=='free')S.brace=0}
function near(S,range,cone,dir){let best=null,bs=1e9;for(const e of(S===G.P?G.foes:[G.P])){if(e.dead||e.st==='down'||e.st==='enter')continue;const d=hyp(e.x-S.x,e.z-S.z);if(d>range)continue;const a=Math.abs(angD(dir,Math.atan2(e.x-S.x,e.z-S.z)));if(a>cone)continue;const s=d+a*3;if(s<bs){bs=s;best=e}}return best}
/* may act: free, or cancelling a move that already connected into a different one */
const canAct=(S,k)=>S.st==='free'||(['check','spin','sweep','camel'].includes(S.st)&&S.hitS.size>0&&S.t<S.t0*.65&&S.y<=0&&S.st!==k);
/* axel: takeoff speed, as a share of top speed, decides single, double or triple */
const AXEL=[null,{n:'Single axel!',turns:1.5,r:2.1,m:.85},{n:'Double axel!',turns:2.5,r:2.9,m:1},{n:'Triple axel!',turns:3.5,r:3.8,m:1.25}];
const axelLevel=v=>v>=T.speed*.85?3:v>=T.speed*.45?2:1;
function act(S,k,dir){ // dir: world angle or null
  if(S.st==='spiral'){if(S.t0-S.t<.2)return false;S.let=true;S.aim=dir;return true} // any move lets go of the swing
  if(!canAct(S,k)||S.y>0)return false;
  const isP=S===G.P;let a=dir!=null?dir:(hyp(S.ix,S.iz)>.3?Math.atan2(S.ix,S.iz):S.f);const v=spd(S);
  if(k==='check'&&S.cd>0)return false;
  if(k==='super'&&(G.hype<100||!isP))return false;
  const tgt=isP?near(S,k==='grab'?3.4:9,k==='grab'?1.9:.25+T.assist*.6,a):G.P;
  if(tgt&&(k==='grab'||k==='check'||k==='axel'||k==='sweep'||k==='camel')){const ld=k==='grab'?0:.18,ta=Math.atan2(tgt.x+tgt.vx*ld-S.x,tgt.z+tgt.vz*ld-S.z);a=isP?a+angD(a,ta)*(k==='grab'?1:T.assist):ta}
  const sx=Math.sin(a),cz=Math.cos(a);
  if(k==='grab'){setS(S,'grab',.34);S.pow=v;S.f=a;const p=tgt?4:2;S.vx=S.vx*.7+sx*p;S.vz=S.vz*.7+cz*p;snd(700,.07,.08,1)}
  if(k==='camel'){setS(S,'camel',.74);S.pow=v;S.f=a;const p=Math.max(v*.9,5)+3;S.vx=sx*p;S.vz=cz*p;S.vy=6.5;S.y=.01;snd(2100,.5,.16,1);burst(S.x,.1,S.z,6,3)}
  if(k==='check'){setS(S,'check',.42);S.cd=.75;S.f=a;const p=Math.max(v*.85,1)+6;S.vx=sx*p;S.vz=cz*p;snd(1500,.2,.16,1);burst(S.x-sx*.5,.1,S.z-cz*.5,6,3)}
  if(k==='spin'){setS(S,'spin',.62);S.pow=v;snd(2400,.45,.14,1)}
  if(k==='sweep'){setS(S,'sweep',.6);S.pow=v;S.f=a;const p=Math.max(v,5)+2.5;S.vx=sx*p;S.vz=cz*p;snd(1900,.45,.16,1)}
  if(k==='axel'){setS(S,'axel',1.4);S.pow=v;S.lv=axelLevel(v);S.f=a;let p=Math.max(v*.95,4);if(tgt&&isP){const d=hyp(tgt.x-S.x,tgt.z-S.z);p=p+(clamp(d/.72,2,16)-p)*T.assist}S.vx=sx*p;S.vz=cz*p;S.vy=7.6;S.y=.01;snd(420,.2,.14);burst(S.x,.1,S.z,6,3)}
  if(k==='super'){setS(S,'super',1.7);S.supering=true;S.tick=0;G.hype=0;cine(.6,S,1.6);say('Showstopper',1);S.inv=1.9;snd(300,1,.25)}
  return true}

function strike(S,r,arc,cb){let n=0;for(const e of(S===G.P?G.foes:[G.P])){if(e.dead||e.y>.9||S.hitS.has(e))continue;const dx=e.x-S.x,dz=e.z-S.z,d=hyp(dx,dz);if(d>r+e.K.r)continue;if(arc<3.1&&d>.9&&Math.abs(angD(S.f,Math.atan2(dx,dz)))>arc)continue;S.hitS.add(e);if(cb(e,dx,dz)!==false)n++}return n}
