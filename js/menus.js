/* ---------- menus ---------- */
/* id (null = fixed), name, keyboard, touch (null = controller only), why */
const MV=[[null,'Skate','WASD','Left thumb','Long arcs keep speed, sharp turns scrub it.'],['hustle','Hustle','Hold Shift','Pull past the ring','Faster, but you turn wider.'],['check','Body check','K','Check','Damage comes from closing speed.'],['grab','Death spiral','J up close','Grab, up close','Grab and swing them into the others. Hold a direction to aim the throw. Any move lets go early.'],['brace','Block','Hold L','Block','Keep skating with your guard up, just slower. Start it a split second before a hit lands to counter, with a different move for each attack. You cannot attack until you let go.'],['spin','Blade spin','U','Spin','Hits all around you. Good in a crowd.'],['axel','Axel slam','I or Space','Axel','Jump over checks, land a shockwave. Top speed makes it a triple, the biggest hit.'],['sweep','Leg sweep','O','Sweep','Goes under a block. Always trips.'],['camel','Flying camel','Y','Camel','Long leaping kick, clears leg sweeps. Miss and you wobble.'],['item','Crowd items','E','Item button','Skate over what the crowd throws. Most things work straight away; while you carry something to throw, the flick throws it instead of body checking.'],['super','Showstopper','H or Enter','Showstopper button','An out of control run of flips and spins that ends in a huge slam. You can nudge it. Hold all three stars to use it. They burst back across the ice afterwards.']];
const BTN=[['A','B','X','Y','LB','RB','LT','RT','View','Menu','L3 click','R3 click','D-pad up','D-pad down','D-pad left','D-pad right'],['Cross','Circle','Square','Triangle','L1','R1','L2','R2','Create','Options','L3 click','R3 click','D-pad up','D-pad down','D-pad left','D-pad right']];
const btnN=n=>BTN[pad.ps?1:0][n],bindN=k=>BIND[k].map(btnN).join(' or ');
function padN(k){const b=k&&bindN(k);
  return k===null?'Left stick':k==='check'?'Flick right stick at them'+(b?', or '+b:''):k==='item'?'Flick right stick while carrying one'+(b?', or '+b:''):k==='super'?b+' with 3 stars':k==='hustle'||k==='brace'?'Hold '+b:k==='grab'?b+' up close':b}
/* remapping popup: pollPad hands the next button press to gotBind */
let binding=null;const moveN=k=>MV.find(m=>m[0]===k)[1];
function openBind(k){binding=k;$('bindT').textContent=moveN(k);$('bindP').textContent='Press the controller button you want to use for this.';$('bind').hidden=false;$('bindX').focus();ui()}
function closeBind(){const k=binding;binding=null;$('bind').hidden=true;ui();if(dev!=='pad')$('mv-'+k)?.focus()}
function gotBind(n){const k=binding,o=rebind(k,n);$('bindN').textContent=moveN(k)+' is now '+btnN(n)+'.'+(o?' '+moveN(o)+(BIND[o].length?' is now '+bindN(o)+'.':' has no extra button now.'):'')+' Saved on this device.';closeBind()}
$('bindX').onclick=closeBind;
$('mv').onclick=e=>{const b=e.target.closest('button');if(!b)return;focI=Math.max(0,foc().indexOf(b));openBind(b.dataset.k)};
function ui(){$('touch').hidden=!(dev==='touch'&&G.mode==='play');const onPad=dev==='pad',act=document.activeElement?.id;
  $('mv').innerHTML=MV.map(([k,n,key,tch,why])=>{const own=dev==='touch'?tch:key,keys=onPad||!own?padN(k):own+(pad.on?' (controller: '+padN(k)+')':'');
    const inn=`<b>${n}</b><span><span class="keys">${keys}</span>${why}</span>`;return k?`<button class="mv" id="mv-${k}" data-k="${k}">${inn}</button>`:`<div class="mv">${inn}</div>`}).join('');
  if(act?.startsWith('mv-'))$(act)?.focus();
  $('bindS').textContent=pad.on?(binding?'Now: '+padN(binding)+'. ':'')+btnN(9)+' cancels.':'No controller found yet. Press any button on it to wake it up.';
  $('padS').textContent=pad.on?(pad.gp.mapping==='standard'?(pad.ps?'PlayStation-style':'Xbox-style')+' controller connected. ':'Controller connected, but the browser does not recognise its layout, so buttons may be swapped. ')+'Left stick skates, right stick hits.':pad.err||'No controller yet. Pair or plug one in, then press any button on it.';
  $('pauseB').style.visibility=G.mode==='play'?'':'hidden';$('hud').style.visibility=G.mode==='menu'?'hidden':'';mvSel()}
function openMenu(t,p,end){if(!end)G.mode='pause';else G.mode='end';$('mT').textContent=t;$('mP').textContent=p;$('bindN').textContent='';$('goB').textContent=end?'Play again':'Resume';$('reB').hidden=!!end;$('arB').hidden=!end;$('menu').hidden=false;$('menu').scrollTop=0;focI=0;ui()}
const pause=()=>{if(G.mode==='play')openMenu('Paused',G.practice?'Practice dummies respawn and do not fight back.':'Round '+G.wave+' of '+WAVES.length)};
function resume(){G.mode='play';$('menu').hidden=true;document.activeElement?.blur();ui()}
$('goB').onclick=()=>{audio();if(G.mode!=='pause')reset();resume()};$('reB').onclick=()=>{audio();reset(G.practice);resume()};$('prB').onclick=()=>{audio();reset(true);resume()};$('pauseB').onclick=pause;
const arT=()=>{$('arB').textContent='Arena: '+AR.name};$('arB').onclick=()=>{const k=Object.keys(ARENAS);setArena(k[(k.indexOf(ARk)+1)%k.length]);arT()};setArena(ARk);arT();
const catT=()=>$('catB').textContent='Skater: '+CATS[catK][0];$('catB').onclick=()=>{const k=Object.keys(CATS).filter(q=>!MODELS[modelOf(q)].foe),n=k[(k.indexOf(catK)+1)%k.length],was=catK;catSkin(n).then(()=>{try{localStorage.setItem('icebrawl-cat',catK)}catch(e){}}).catch(()=>{$('catB').textContent='That skater did not load. Try again.';catK=was});catT()};catT();
/* stats: same sliders as tuning, held to the points budget */
$('stats').innerHTML=STATS.map(([k,n,why])=>`<label class="row stat"><span><b>${n}</b><output id="o-${k}"></output><small>${why} <em id="e-${k}"></em></small></span><input type="range" id="s-${k}" min="1" max="${STAT_MAX}" step="1"></label>`).join('');
let statMsg='';function showStats(){const left=STAT_POINTS-spent();STATS.forEach(([k,,,fx])=>{$('s-'+k).value=ST[k];$('o-'+k).textContent=ST[k];$('e-'+k).textContent=ST[k]===5?'':fx(statK(k))+'.'});
  $('statL').textContent=statMsg||(left?left+(left===1?' point':' points')+' left to spend.':'All '+STAT_POINTS+' points used. Lower one stat to raise another.')}
function applyStats(){const P=G.P,h=P.hp/P.K.hp;P.K=withStats(KIND.player);P.hp=P.dead?0:P.K.hp*h;saveStats();showStats()}
STATS.forEach(([k,n])=>$('s-'+k).oninput=e=>{const want=+e.target.value,can=ST[k]+STAT_POINTS-spent();statMsg=want>can?'No points left for '+n.toLowerCase()+'. Lower another stat first.':'';ST[k]=Math.min(want,can);applyStats()});
$('evB').onclick=()=>{evenStats();statMsg='';applyStats()};showStats();
$('tune').innerHTML=TUNE.map(t=>`<label class="row"><span>${t[1]}<output id="o-${t[0]}"></output></span><input type="range" id="t-${t[0]}" min="${t[2]}" max="${t[3]}" step="${t[4]}"></label>`).join('')+'<label class="row"><span>Show hit ranges</span><input type="checkbox" id="t-boxes"></label><label class="row"><span>No damage to you</span><input type="checkbox" id="t-god"></label>';
const showT=()=>{TUNE.forEach(t=>{$('t-'+t[0]).value=T[t[0]];$('o-'+t[0]).textContent=T[t[0]]});$('t-boxes').checked=T.boxes;$('t-god').checked=T.god};
TUNE.forEach(t=>$('t-'+t[0]).oninput=e=>{T[t[0]]=+e.target.value;$('o-'+t[0]).textContent=T[t[0]];saveT()});
for(const k of['boxes','god'])$('t-'+k).onchange=e=>{T[k]=e.target.checked;saveT()};
$('rbB').onclick=()=>{resetBind();saveBind();$('bindN').textContent='Controller buttons are back to the defaults.';ui()};
$('rsB').onclick=()=>{TUNE.forEach(t=>T[t[0]]=t[5]);T.boxes=T.god=false;showT();saveT()};showT();
