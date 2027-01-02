/* ---------- input ---------- */
const keys={},hold={},buf={k:null,t:0,dir:null};let dev=matchMedia('(pointer:coarse)').matches?'touch':'key';
const press=(k,dir=null)=>{buf.k=k;buf.t=.2;buf.dir=dir};
const KEY={KeyJ:'grab',KeyK:'check',KeyY:'camel',KeyU:'spin',KeyI:'axel',Space:'axel',KeyO:'sweep',KeyE:'item',KeyH:'super',Enter:'super'};
addEventListener('keydown',e=>{if(e.target.type==='range')return;setDev('key');if(binding){if(e.code==='Escape'){e.preventDefault();closeBind()}return}if(G.mode==='play'&&/Arrow|Space|Enter/.test(e.code))e.preventDefault();if(e.repeat)return;keys[e.code]=1;
  if(G.mode==='play'){if(KEY[e.code])press(KEY[e.code]);if(e.code==='Escape'||e.code==='KeyP')pause()}else if(G.mode==='pause'&&(e.code==='Escape'||e.code==='KeyP'))resume()});
addEventListener('keyup',e=>{keys[e.code]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;if(G.mode==='play')pause()});
function setDev(d){if(d===dev)return;dev=d;ui()}

/* touch */
const ts={id:null,x:0,y:0,ox:0,oy:0};const Z=$('stickZ');
Z.addEventListener('pointerdown',e=>{setDev('touch');audio();try{Z.setPointerCapture(e.pointerId)}catch(_){}const r=Z.getBoundingClientRect();ts.id=e.pointerId;ts.ox=clamp(e.clientX,64,r.right);ts.oy=Math.min(e.clientY,innerHeight-64);$('ring').style.cssText=`left:${ts.ox-r.left}px;top:${ts.oy-r.top}px;bottom:auto;opacity:.85`;mv(e)});
function mv(e){if(e.pointerId!==ts.id)return;const x=(e.clientX-ts.ox)/52,y=(e.clientY-ts.oy)/52,l=hyp(x,y);ts.hus=l>1.45;const c=l>1?l:1;ts.x=x/c;ts.y=y/c;$('nub').style.transform=`translate(${ts.x*46}px,${ts.y*46}px)`;$('nub').style.background=ts.hus?'#ff6a13':''}
Z.addEventListener('pointermove',mv);
const up=e=>{if(e.pointerId!==ts.id)return;ts.id=null;ts.x=ts.y=0;ts.hus=false;$('ring').style.cssText='';$('nub').style.cssText=''};
Z.addEventListener('pointerup',up);Z.addEventListener('pointercancel',up);
document.querySelectorAll('#btns button').forEach(b=>{const k=b.dataset.b;b.addEventListener('pointerdown',e=>{e.preventDefault();setDev('touch');audio();b.classList.add('on');if(k==='brace')hold.brace=1;else press(k)});for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,()=>{b.classList.remove('on');if(k==='brace')hold.brace=0})});
addEventListener('contextmenu',e=>e.preventDefault());

/* gamepad: hockey layout. BIND maps each action to standard button numbers and is saved on this device.
   Start always pauses. */
const BIND0={hustle:[7,10],brace:[6],check:[],grab:[2],camel:[5],spin:[3],axel:[0],sweep:[1],item:[],super:[4]};
const BIND={},resetBind=()=>{for(const k in BIND0)BIND[k]=[...BIND0[k]]};resetBind();
try{const s=JSON.parse(localStorage.getItem('icebrawl-pad')||'null');if(s?.mod&&!s.super?.length)s.super=s.mod; // older saves had a trick stick button, which was half of the showstopper
  if(s&&!s.item)s.item=[];
  const n=s?Object.keys(BIND0).flatMap(k=>s[k]):[];
  if(s&&n.every(i=>Number.isInteger(i)&&i>=0&&i<16&&i!==9)&&new Set(n).size===n.length&&Object.keys(BIND0).every(k=>Array.isArray(s[k])&&(s[k].length||!BIND0[k].length)))for(const k in BIND0)BIND[k]=s[k]}catch(e){}
const saveBind=()=>{try{localStorage.setItem('icebrawl-pad',JSON.stringify(BIND))}catch(e){}};
/* give button n to an action; whoever had it takes the old button, or a free one. Returns the action that moved, if any */
function rebind(k,n){if(BIND[k].includes(n)){BIND[k]=[n];saveBind();return null}
  const old=BIND[k][0],o=Object.keys(BIND).find(q=>BIND[q].includes(n));BIND[k]=[n];
  if(o){BIND[o]=BIND[o].filter(i=>i!==n);if(!BIND[o].length&&(BIND0[o].length||old!=null)){const used=Object.values(BIND).flat();BIND[o]=[old??[11,5,4,3,2,1,0,7,6,10,13,12,14,15,8].find(i=>!used.includes(i))]}}
  saveBind();return o||null}
const pad={on:false,ps:false,b:[],lx:0,ly:0,armed:true,err:'',gp:null,nav:0};
const dz=(x,y)=>{const l=hyp(x,y);if(l<.16)return[0,0];const m=Math.min(1,(l-.16)/.78);const c=Math.pow(m,1.15);return[x/l*c,y/l*c]};
function rumble(s,ms){if(dev!=='pad'||!pad.gp||T.rumble<=0)return;const v=pad.gp.vibrationActuator;try{v&&v.playEffect('dual-rumble',{duration:Math.min(ms,400),strongMagnitude:clamp(s*T.rumble,0,1),weakMagnitude:clamp(s*.7*T.rumble,0,1)}).catch(()=>{})}catch(e){}}
function pollPad(){let list=[];try{list=navigator.getGamepads?[...navigator.getGamepads()]:[];if(!navigator.getGamepads)pad.err='This browser has no controller support.'}catch(e){pad.err='This view blocks controllers. Open the page in its own browser tab.'}
  const g=list.filter(Boolean).filter(g=>g.connected).sort((a,b)=>(b.mapping==='standard')-(a.mapping==='standard')||b.timestamp-a.timestamp)[0];
  const was=pad.on;pad.on=!!g;pad.gp=g||null;
  if(!g){if(was){pad.b=[];pad.lx=pad.ly=pad.rt=0;pad.brace=false;if(dev==='pad'&&G.mode==='play')pause();ui()}return}
  if(!was){pad.ps=/054c|dualsense|dualshock|playstation|wireless controller/i.test(g.id);ui()}
  const B=g.buttons.map(b=>b.pressed||b.value>.45),hit=i=>B[i]&&!pad.b[i],[lx,ly]=dz(g.axes[0]||0,g.axes[1]||0),rx=g.axes[2]||0,ry=g.axes[3]||0,rl=hyp(rx,ry);
  if(B.some(Boolean)||hyp(lx,ly)>.3||rl>.5)setDev('pad');
  pad.lx=lx;pad.ly=ly;const on=k=>BIND[k].some(i=>B[i]),tap=k=>BIND[k].some(hit);pad.rt=on('hustle');pad.brace=on('brace');
  if(binding){const n=B.findIndex((v,i)=>v&&i<16&&!pad.b[i]);pad.b=B;if(n===9)closeBind();else if(n>=0)gotBind(n);return}
  if(typeof FILM!=='undefined'&&(FILM.on||FILM.busy)){const go=hit(0)||hit(1)||hit(9);pad.b=B;if(go)endFilm();return}
  if(G.mode==='play'){
    if(rl<.35)pad.armed=true;
    if(rl>.62&&pad.armed){pad.armed=false; // right stick flick
      press(G.P.item&&G.P.st!=='spiral'?'item':'check',Math.atan2(rx,ry)+camYaw)}
    for(const k of['axel','sweep','spin','grab','camel','check','item','super'])if(tap(k))press(k);
    if(hit(9))pause();
  }else{const f=foc();pad.nav-=1/60;const dy=(B[13]||ly>.6)?1:(B[12]||ly<-.6)?-1:0,dx=(B[15]||lx>.7)?1:(B[14]||lx<-.7)?-1:0;
    if(!dy&&!dx)pad.nav=0;else if(pad.nav<=0){pad.nav=pad.held?.11:.3;if(dy||cur().type!=='range')focI=(focI+(dy||dx)+f.length)%f.length;else if(dx){dx>0?cur().stepUp():cur().stepDown();cur().dispatchEvent(new Event('input'))}mvSel()}
    pad.held=!!(dy||dx);
    if(hit(0)){audio();cur().click()}if(hit(9)||hit(1)&&G.mode==='pause'){if(G.mode==='pause')resume();else $('goB').click()}}
  pad.b=B}
let focI=0;const foc=()=>[...document.querySelectorAll('#menu button,#menu input')].filter(e=>!e.hidden),cur=()=>foc()[focI]||foc()[0];
function mvSel(){document.querySelectorAll('.sel').forEach(e=>e.classList.remove('sel'));if(dev==='pad'){const c=cur();c.classList.add('sel');c.scrollIntoView({block:'nearest'})}}

function readPlayer(dt){const P=G.P;let x=0,y=0,h=false,b=false;
  if(dev==='pad'){x=pad.lx;y=pad.ly;h=pad.rt;b=pad.brace}
  else if(dev==='touch'){x=ts.x;y=ts.y;h=ts.hus;b=hold.brace}
  else{x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);y=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);const l=hyp(x,y)||1;x/=l;y/=l;h=keys.ShiftLeft||keys.ShiftRight;b=keys.KeyL}
  const sy=Math.sin(camYaw),cy=Math.cos(camYaw);P.ix=x*cy+y*sy;P.iz=y*cy-x*sy; // up on the stick is always up on screen
  P.hus=!!h;if(b&&!P.wantBrace)blockPressed(P);P.wantBrace=!!b;
  buf.t-=dt;if(buf.k&&buf.t>0){if(act(P,buf.k,buf.dir))buf.k=null}else buf.k=null}
