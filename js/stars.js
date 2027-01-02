/* ---------- stars ----------
   There are exactly three in a match and they never disappear. Whoever holds all three can do the Showstopper, which then flings them back across the ice.
   Losing SPILL of your health in one chain of hits knocks every star out of you, for anyone to grab */
const STAR_MAX=3, SPILL=.1, CHAIN=2.6, HAPPY=14; // stars in a match, share of health, seconds a chain stays open, mood at which the crowd throws gifts twice as often
let stars=[];
const rivals=S=>S===G.P?G.foes:[G.P];
const starG=(()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.3:.68;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}const g=new THREE.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false});g.translate(0,0,-.1);return g})(),starM=mat(0xffc61a,{emissive:0x9a6200});
const please=n=>{G.mood=Math.min(G.mood+n,HAPPY*2)}; // fades in stepStars
/* a star that flies from a point and lands on solid ice at x,z */
function addStar(x0,y0,z0,x,z,t,not){[x,z]=dryNear(x,z);const g=new THREE.Mesh(starG,starM);g.castShadow=true;scene.add(g);stars.push({g,x:x0,y:y0,z:z0,tx:x,tz:z,vx:(x-x0)/t,vz:(z-z0)/t,vy:(21*t*t/2-y0)/t,down:false,not,nt:1.1})}
/* every match starts with three stars spread around the ice; opponents can take them too */
function startStars(){for(const[x,z]of[[0,-6],[-7.5,2],[7.5,2]]){const[a,b]=AR.clamp(x,z);addStar(a,0,b,a,b,1);const q=stars[stars.length-1];Object.assign(q,{x:q.tx,z:q.tz,y:0,down:true})}}
function spill(S){const n=S.stars+S.owe;if(!n)return;S.stars=S.owe=0;emote(S,'panic',.9);const a0=rnd(0,6.28);for(let i=0;i<n;i++){const a=a0+i*6.28/n+rnd(-.4,.4),d=rnd(2,3.6);addStar(S.x,1.6+Math.max(0,S.y),S.z,S.x+Math.sin(a)*d,S.z+Math.cos(a)*d,rnd(.6,.8),S)}
  if(S===G.P)say('You dropped your stars!',1);else pop(S.x,3.2*S.K.s,S.z,'Stars out!');burst(S.x,1.6,S.z,14,5,0xffc61a);for(const f of[1500,1200,900])snd(f,.25,.13)}
/* after a Showstopper, finished or blocked, the stars burst out and land far apart all over the arena */
function burstStars(S){const n=S.owe,a0=rnd(0,6.28);S.owe=0;for(let i=0;i<n;i++){const a=a0+i*6.28/n+rnd(-.4,.4),d=rnd(6,11),[x,z]=AR.clamp(Math.sin(a)*d,Math.cos(a)*d);addStar(S.x,1.6+Math.max(0,S.y),S.z,x,z,rnd(1.1,1.4),S)}
  burst(S.x,1.6,S.z,24,7,0xffc61a);shock(S.x,S.z,2.5,0xffc61a);for(const f of[900,1200,1500,1900])snd(f,.3,.14)}
/* damage counts towards a spill while hits keep coming within CHAIN seconds of each other */
function tally(v,dmg){if(!(v.chT>0))v.chD=0;v.chT=CHAIN;v.chD+=dmg;if(v.stars&&v.chD>=v.K.hp*SPILL)spill(v)}
function clearStars(){for(const q of stars)scene.remove(q.g);stars=[]}
function stepStars(dt){G.mood*=Math.exp(-dt/6);for(const S of all()){S.chT-=dt;if(S.owe&&S.st!=='super')burstStars(S)}
  stars=stars.filter(q=>{q.nt-=dt;q.g.rotation.y+=dt*3.5;
    if(!q.down){q.x+=q.vx*dt;q.z+=q.vz*dt;q.vy-=21*dt;q.y+=q.vy*dt;if(q.y<=0&&q.vy<0){q.down=true;q.x=q.tx;q.z=q.tz;burst(q.x,.2,q.z,5,3,0xffc61a);snd(1250,.12,.12)}}
    else{q.y=Math.sin(G.time*4+q.tx)*.1;if(wet(q.x,q.z)){const[x,z]=dryNear(q.x,q.z);Object.assign(q,{down:false,tx:x,tz:z,vx:(x-q.x)/.7,vz:(z-q.z)/.7,vy:7.35,y:0})}
      let who=null,bd=9;for(const S of all()){if(S.stars>=STAR_MAX||S.dead||['down','held','enter'].includes(S.st)||S.y>1.6||q.not===S&&q.nt>0||S!==G.P&&G.practice&&!G.spar)continue;const d=hyp(S.x-q.x,S.z-q.z)-S.K.r;if(d<.8&&d<bd){bd=d;who=S}}
      if(who){who.stars++;const me=who===G.P,n=who.stars;emote(who,n===STAR_MAX?'joy':'glad',1.1);pop(who.x,3*who.K.s,who.z,me?'Star '+n+' of '+STAR_MAX:'★');for(let i=0;i<n;i++)snd((me?900:450)*(1+i*.25),.25,.14);burst(who.x,1.5,who.z,8,4,0xffc61a);if(me)rumble(.3,90);else if(n===STAR_MAX)say(who.K.name+' has a showstopper!',1.3);scene.remove(q.g);return false}}
    q.g.position.set(q.x,q.y+.95,q.z);return true})}
/* the closest opponent goes for a loose star nearby, unless the player is closer */
function seekStar(e){if(e.stars>=STAR_MAX||e.item&&e.hunt)return null;let b=null,bd=6;for(const q of stars){const d=hyp(q.tx-e.x,q.tz-e.z);if(d<bd&&d<hyp(q.tx-G.P.x,q.tz-G.P.z)+1&&!wetPath(e,{x:q.tx,z:q.tz})&&G.foes.filter(f=>f!==e&&!f.dead&&f.st==='free'&&f.stars<STAR_MAX&&hyp(q.tx-f.x,q.tz-f.z)<d).length<1){bd=d;b=q}}return b&&{x:b.tx,z:b.tz}}
/* ---------- shockwave: a ring that runs out over the ice from a big landing and staggers whoever it passes under ---------- */
let waves=[];
function shockwave(S,r0,max){waves.push({x:S.x,z:S.z,r:r0,max,by:S,hit:new Set(S.hitS)});shock(S.x,S.z,max,0xffffff);setTimeout(()=>G.mode==='play'&&shock(S.x,S.z,max,0x8fd0ee),70);snd(55,.5,.45)}
function stepWaves(dt){waves=waves.filter(w=>{w.r+=15*dt;for(const e of rivals(w.by)){const dx=e.x-w.x,dz=e.z-w.z,d=hyp(dx,dz)||1;if(d>w.r+e.K.r||d>w.max+e.K.r||w.hit.has(e))continue;w.hit.add(e);
      if(e.dead||e.y>.4||e.inv>0||e.brace>0||['enter','held','down','super','counter'].includes(e.st))continue;
      const big=e.K.mass>1.5;setS(e,'hit',big?.45:.75);e.hunt=false;e.shoved=.9;e.vx=e.vx*.3+dx/d*4/e.K.mass;e.vz=e.vz*.3+dz/d*4/e.K.mass;burst(e.x,.1,e.z,6,3);pop(e.x,2.6*e.K.s,e.z,'Staggered')}
    return w.r<w.max})}
