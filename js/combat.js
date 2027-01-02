/* ---------- combat ---------- */
const fwd=S=>[Math.sin(S.f),Math.cos(S.f)], spd=S=>hyp(S.vx,S.vz);
const LABEL={check:'Body check',spin:'Blade spin',axel:'Axel slam',spiral:'Death spiral',camel:'Flying camel',sweep:'Leg sweep',super:'Showstopper',board:'Board slam',bowl:'Pile-up',counter:'Counter',item:'Crowd gift',ice:'Ice bath',dog:'Squeaky dog'};
function credit(k){if(k==='super'&&G.chain[G.chain.length-1]===k){G.chainT=2.6;return}
  G.chain.push(k);if(G.chain.length>12)G.chain.shift();G.chainT=2.6;
  const last=G.chain.slice(-4,-1);const fresh=!last.includes(k);if(k!=='super')please((fresh?13:4)*G.P.K.hype);return fresh}
function hurt(v,dmg,dx,dz,kb,o={}){
  if(v.dead||v.inv>0&&(o.kind!=='super'||v.st==='enter'||v===G.P)||v.st==='held'||(v.st==='down'&&!o.ground)||(o.low&&v.y>.3))return false;
  const l=hyp(dx,dz)||1;dx/=l;dz/=l;const isP=v===G.P;
  if(isP&&v.brace>0&&v.win>0&&o.kind!=='item'&&o.kind!=='dog'&&o.src&&o.src!==v&&o.src.st!=='free'){startCounter(v,o.src,o.kind);return false}
  if(v.brace>0&&!o.low&&(isP||!o.src?.supering)){
    dmg*=.25;kb*=.3;o.down=false;o.light=true}
  if(o.src){if(!isP||o.kind!=='item')dmg*=o.src.K.dmg||1;kb*=o.src.K.kb||1}
  const stg=v.K.stagger||1;kb*=stg;dmg=Math.round(dmg*(v===G.P?1:T.hit));if(isP&&T.god)dmg=0;
  if(dmg>0)hitSide(v,dx,dz,dmg/v.K.hp);
  v.hp-=dmg;v.flash=.12;jolt(v,dx,dz,dmg);if(dmg>0||T.god)feelHit(v,o.src,o.light?Math.min(dmg,6):dmg||10,o.down,v.hp<=0);kb/=v.K.mass;v.vx=v.vx*.3+dx*kb;v.vz=v.vz*.3+dz*kb;v.lastBy=o.src;v.lastKind=o.kind;v.shoved=1.2;
  if(v.item&&!o.light)letGo(v);if(o.src&&o.src!==v&&dmg>0){tally(v,dmg);if(isP&&o.kind!=='super')please(6)}
  pop(v.x,2.3*v.K.s,v.z,dmg);burst(v.x,1,v.z,(6+dmg*.3)*(v.cat?.5:1)|0,4+kb*.25);
  if(o.src===G.P)credit(o.kind);
  feel(dmg+kb*.3);
  if(isP||o.src===G.P){const big=clamp((dmg-9)/17,0,1)+(o.kind==='board'?.25:o.kind==='bowl'?.15:0);if(big>.5)cine(Math.min(.85,big),v,1.1)}
  if(v.hp<=0){ko(v);return true}
  if(o.down){setS(v,'down',(v.K.mass>1.5?.9:1.25)*stg);v.slam=true}
  else if(v.st==='wind'&&v.K.mass>1.5){} // heavies shrug off light hits while winding up
  else if(!o.light||v.K.mass<1.5&&!v.brace){setS(v,'hit',(.28+kb*.02)*stg);v.slam=kb>7}
  return true}
function ko(v){spill(v);cine(1,v,v===G.P?1.9:G.foes.some(f=>f!==v&&!f.dead)?1.1:1.8);v.hp=0;v.dead=true;setS(v,'down',9);v.slam=false;v.fade=1.6;G.shake=.7;G.cheer=1.5;snd(480,1.1,.16,1);snd(900,.8,.08,1);
  if(v===G.P){G.mode='over';G.slow=0;finalHit(v,v.sunk?'Through the ice':'Knocked out',false,()=>{if(G.mode==='over')openMenu(v.sunk?'Through the ice':'Knocked out','You reached round '+(G.wave||1)+' of '+WAVES.length+'. '+(v.sunk?'Stay clear of the holes, and get off the water before your skates burn out.':'Keep your speed up and block checks just before they land to counter them.'),true)})}
  else{G.kos++;if(!G.foes.some(f=>!f.dead)){G.slow=.7;if(G.practice)G.next=1.5;else if(G.wave>=WAVES.length){G.mode='won';finalHit(v,'Rink cleared',false,()=>{if(G.mode==='won')openMenu('Rink cleared','You knocked out all '+G.kos+' skaters. Try turning up enemy aggression.',true)})}else{finalHit(v,'Round cleared',true);G.P.hp=Math.min(G.P.K.hp,G.P.hp+50)}}}}
function setS(S,st,t){S.st=st;S.t=t;S.t0=t;S.hitS.clear();S.slam=false;S.supering=false;S.spin=0;if(st!=='free')S.brace=0}
function near(S,range,cone,dir){let best=null,bs=1e9;for(const e of(S===G.P?G.foes:[G.P])){if(e.dead||e.st==='down'||e.st==='enter')continue;const d=hyp(e.x-S.x,e.z-S.z);if(d>range)continue;const a=Math.abs(angD(dir,Math.atan2(e.x-S.x,e.z-S.z)));if(a>cone)continue;const s=d+a*3;if(s<bs){bs=s;best=e}}return best}
/* may act: free, or cancelling a move that already connected into a different one */
const canAct=(S,k)=>S.st==='free'||(['check','spin','sweep','camel'].includes(S.st)&&S.hitS.size>0&&S.t<S.t0*.65&&S.y<=0&&S.st!==k);
/* axel: takeoff speed, as a share of top speed, decides single, double or triple */
const AXEL=[null,{n:'Single axel!',turns:1.5,r:2.1,m:.85},{n:'Double axel!',turns:2.5,r:2.9,m:1},{n:'Triple axel!',turns:3.5,r:3.8,m:1.25}];
const axelLevel=S=>{const q=spd(S)/(T.speed*S.K.spd);return q>=.85?3:q>=.45?2:1};
function act(S,k,dir){ // dir: world angle or null
  if(S.st==='spiral'){if(S.t0-S.t<.2)return false;S.let=true;S.aim=dir;return true} // any move lets go of the swing
  if(S.wantBrace)return false; // no attacking while blocking
  if(!canAct(S,k)||S.y>0)return false;
  const isP=S===G.P;let a=dir!=null?dir:(hyp(S.ix,S.iz)>.3?Math.atan2(S.ix,S.iz):S.f);const v=spd(S);
  if(k==='check'&&S.cd>0)return false;
  if(k==='super'&&S.stars<STAR_MAX)return false;
  const tgt=isP?near(S,k==='grab'?4.1:9,k==='grab'?1.9:.25+T.assist*.6,a):G.P;
  if(tgt&&(k==='grab'||k==='check'||k==='axel'||k==='sweep'||k==='camel')){const ld=k==='grab'?0:.18,ta=Math.atan2(tgt.x+tgt.vx*ld-S.x,tgt.z+tgt.vz*ld-S.z);a=isP?a+angD(a,ta)*(k==='grab'?1:T.assist):ta}
  if(k==='item'){if(!S.item)return false;useItem(S,a);return true}
  const sx=Math.sin(a),cz=Math.cos(a);
  if(k==='grab'){setS(S,'grab',.34);S.pow=v;S.f=a;const p=tgt?4:2;S.vx=S.vx*.7+sx*p;S.vz=S.vz*.7+cz*p;snd(700,.07,.08,1)}
  if(k==='camel'){setS(S,'camel',.74);S.pow=v;S.f=a;const p=Math.max(v*.9,5)+3;S.vx=sx*p;S.vz=cz*p;S.vy=6.5;S.y=.01;snd(2100,.5,.16,1);burst(S.x,.1,S.z,6,3)}
  if(k==='check'){setS(S,'check',.42);S.cd=.75;S.f=a;const p=Math.max(v*.85,1)+6;S.vx=sx*p;S.vz=cz*p;snd(1500,.2,.16,1);burst(S.x-sx*.5,.1,S.z-cz*.5,6,3)}
  if(k==='spin'){setS(S,'spin',.62);S.pow=v;snd(2400,.45,.14,1)}
  if(k==='sweep'){setS(S,'sweep',.6);S.pow=v;S.f=a;const p=Math.max(v,5)+2.5;S.vx=sx*p;S.vz=cz*p;snd(1900,.45,.16,1)}
  if(k==='axel'){setS(S,'axel',1.4);S.pow=v;S.lv=axelLevel(S);S.f=a;let p=Math.max(v*.95,4);if(tgt&&isP){const d=hyp(tgt.x-S.x,tgt.z-S.z);p=p+(clamp(d/.72,2,16)-p)*T.assist}S.vx=sx*p;S.vz=cz*p;S.vy=7.6;S.y=.01;snd(420,.2,.14);burst(S.x,.1,S.z,6,3)}
  if(k==='super'){setS(S,'super',1);S.supering=true;S.mark=null;S.owe=S.stars;S.stars=0;cine(isP?.3:.5,S,4);if(isP&&!calm&&T.cine>0){S.f=camYaw;G.slow=Math.max(G.slow,1.25)}say(isP?'Showstopper':S.K.name+' showstopper! Block it',1.2);snd(300,1,.25);showNext(S,0)}
  return true}

function strike(S,r,arc,cb){let n=0;for(const e of(S===G.P?G.foes:[G.P])){if(e.dead||e.y>.9||S.hitS.has(e))continue;const dx=e.x-S.x,dz=e.z-S.z,d=hyp(dx,dz);if(d>r+e.K.r)continue;if(arc<3.1&&d>.9&&Math.abs(angD(S.f,Math.atan2(dx,dz)))>arc)continue;S.hitS.add(e);if(cb(e,dx,dz)!==false)n++}return n}
