/* ---------- player stats ----------
   Each stat runs 1 to 10 and 5 is neutral. The budget is fixed, so raising one means lowering another.
   STATS: id, name, what it does, and a line showing the effect at level k (-.8 to 1, 0 is neutral) */
const pct=x=>(x>0?'+':'')+Math.round(x*100)+'%';
const STATS=[
 ['str','Strength','Hit harder, knock people further.',k=>pct(k*.3)+' damage, '+pct(k*.2)+' knockback'],
 ['spd','Speed','Higher top speed. Fast hits hurt more.',k=>pct(k*.18)+' top speed'],
 ['agi','Agility','Quicker on the ice: speeds up sooner and turns tighter.',k=>pct(k*.3)+' acceleration, '+pct(k*.35)+' turning'],
 ['tgh','Toughness','More health. Harder to knock about, quicker to get up.',k=>pct(k*.25)+' health, '+pct(-k*.2)+' time knocked down'],
 ['sho','Showmanship','You please the crowd more, so it throws gifts sooner.',k=>pct(k*.5)+' crowd approval']];
const STAT_MAX=10,STAT_POINTS=25,ST={},evenStats=()=>STATS.forEach(s=>ST[s[0]]=5),spent=()=>STATS.reduce((n,s)=>n+ST[s[0]],0);evenStats();
try{const s=JSON.parse(localStorage.getItem('icebrawl-stats')||'null');if(s&&STATS.every(([k])=>Number.isInteger(s[k])&&s[k]>=1&&s[k]<=STAT_MAX)&&STATS.reduce((n,[k])=>n+s[k],0)<=STAT_POINTS)STATS.forEach(([k])=>ST[k]=s[k])}catch(e){}
const saveStats=()=>{try{localStorage.setItem('icebrawl-stats',JSON.stringify(ST))}catch(e){}};
const statK=k=>(ST[k]-5)/5;
/* a skater's numbers with the stats applied. Opponents have only dmg, set in KIND; the other extra fields count as 1 */
function withStats(K){const a=statK('str'),b=statK('spd'),c=statK('agi'),d=statK('tgh'),e=statK('sho');
  return{...K,hp:Math.round(K.hp*(1+d*.25)),spd:K.spd*(1+b*.18),dmg:1+a*.3,kb:1+a*.2,push:(1+b*.1)*(1+c*.3),turn:1+c*.35,stagger:1-d*.2,hype:1+e*.5}}
