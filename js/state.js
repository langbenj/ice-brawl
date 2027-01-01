function setArena(k){AR=ARENAS[ARk=k];for(const q in ARENAS)ARENAS[q].g.visible=q===k;scene.background.setHex(AR.bg);hemi.color.setHex(AR.hemi[0]);hemi.groundColor.setHex(AR.hemi[1]);hemi.intensity=AR.hemi[2];sun.color.setHex(AR.sun[0]);sun.intensity=AR.sun[1];mk.material.color.setHex(AR.mark);mapRim();freeze();mkP.fill(0);mkG.attributes.position.needsUpdate=true;try{localStorage.setItem('icebrawl-arena',k)}catch(e){}}
/* ---------- game state ---------- */
const G={mode:'menu',wave:0,foes:[],P:make('player',0,4),hype:0,chain:[],chainT:0,stop:0,slow:0,shake:0,next:0,practice:false,time:0,kos:0,intro:1,cheer:0,show:0};
const all=()=>[G.P,...G.foes];
let msgT=0;const say=(s,t=1.4)=>{$('msg').textContent=s;$('msg').style.opacity=1;msgT=t};
const nums=[];function pop(x,y,z,s){let n=nums.find(n=>n.l<=0);if(!n){if(nums.length>14)return;const e=document.createElement('div');e.className='num';$('tags').append(e);n={e};nums.push(n)}n.e.textContent=s;n.p=new THREE.Vector3(x,y,z);n.l=.8}

/* sound */
let AC=null;const audio=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){}};
function snd(f,d,v,noise){if(!AC||AC.state!=='running')return;const t=AC.currentTime,g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);g.connect(AC.destination);
  if(noise){const b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;const s=AC.createBufferSource(),q=AC.createBiquadFilter();q.type='bandpass';q.frequency.value=f;s.buffer=b;s.connect(q);q.connect(g);s.start()}
  else{const o=AC.createOscillator();o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.3,t+d);o.connect(g);o.start();o.stop(t+d)}}
/* camera moments: something worth a look happened to `who`. p is 0 to 1 (how far to move in and tilt), t is seconds.
   They are rationed: one plays out, then a rest, and only a near-knockout can cut in */
const EV={p:0,t:-9,who:null,side:1};let camYaw=0;
function cine(p,who,t){if(G.P.st==='super'&&who!==G.P&&G.P.sn<5)return; // the showstopper keeps the spotlight until its finale
  if(EV.t>-1.8&&(p<.9||EV.t>0&&EV.p>=.9))return;EV.p=Math.min(1,p);EV.t=Math.max(t,1);EV.who=who;const dx=who.x-G.P.x;EV.side=Math.abs(dx)>.5?Math.sign(dx):-EV.side}
function feel(p){G.cheer=Math.min(1.3,G.cheer+p*.014);G.stop=Math.max(G.stop,clamp(p*.006,.03,.13));G.shake=Math.max(G.shake,clamp(p*.02,.1,.8));rumble(clamp(p/28,.2,1),90+p*7);snd(170-Math.min(p,30)*3,.18+p*.006,clamp(.15+p*.02,0,.6));snd(900,.08,.2,1)}

function reset(practice){G.foes.forEach(drop);G.foes=[];EV.t=-9;freeze();clearItems();drop(G.P);G.P=make('player',0,4);Object.assign(G,{wave:0,hype:0,chain:[],chainT:0,practice:!!practice,next:ARk==='pit'&&!calm?1.9:.6,slow:0,stop:0,kos:0,show:0,mode:'play',intro:ARk==='pit'&&!calm?1:0,cheer:1});
  layItem('flame',4,1); // a pair to start with, for easy testing
  if(practice)G.next=.3;say(practice?'Practice':'Get moving',1.2)}
function spawn(list){list.forEach((k,i)=>{let[x,z,vx,vz,wait]=AR.spot(i,list.length);if(wait==null)[x,z]=dryNear(x,z);const e=make(k,x,z);e.vx=vx;e.vz=vz;e.f=Math.atan2(-x,-z);e.inv=.6;G.foes.push(e);
  if(wait!=null){setS(e,'enter',9);e.wait=wait;e.inv=9;G.show=Math.max(G.show,wait+.9);G.cheer=1.2;snd(90,.6,.3,1)}});snd(260,.4,.18)}
