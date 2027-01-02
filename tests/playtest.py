"""Simulated-controller play-test. Needs: pip install playwright && playwright install chromium
Prints what each move did and the bot runs, and saves screenshots in tests/shots. Page errors (`ERR`), failed checks (`FAIL`)
and skaters outside the arena (`ESCAPE`) are listed again at the end, and then the exit code is 1."""
from playwright.sync_api import Error,sync_playwright
from pathlib import Path
import sys
ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'tests'/'shots';OUT.mkdir(exist_ok=True)
PAD="""window.hush=f=>{const r=ren.render;ren.render=()=>{};try{f()}finally{ren.render=r}__game.frame(.001)};window.__p={connected:true,id:'Xbox (STANDARD GAMEPAD)',mapping:'standard',timestamp:1,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>window.__padOn?[window.__p]:[];"""
fails={} # each problem, and how many times it came up
def fail(s):
    if s not in fails:print(s)
    fails[s]=fails.get(s,0)+1
def run(name,g,js,checks,arg=None):
    """Runs js in the page, prints what it returns, then tries each check (what should be true: test of the result)."""
    try:o=g.evaluate(js,arg)
    except Error as e:return fail(f'FAIL {name}: stopped by {e}')
    print(name,o)
    for what,ok in checks.items():
        try:good=ok(o)
        except Exception as e:good=False;what+=f' ({type(e).__name__}: {e})'
        if not good:fail(f'FAIL {name}: {what}')
    return o
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    def page(w,h,touch=False):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch)
        g=c.new_page();g.on('pageerror',lambda e:fail(f'ERR {e}'));g.on('console',lambda m:fail(f'ERR {m.text[:400]}') if m.type=='error' and 'ERR_FAILED' not in m.text else None);g.add_init_script(PAD)
        g.route('**/fonts.g*/**',lambda r:r.abort())
        g.goto((ROOT/'index.html').as_uri());g.evaluate('window.__manual=true');return g
    g=page(1280,720)
    run('moves',g,"""()=>{const o={},X=__game,G=X.G,f=n=>{for(let i=0;i<n;i++)X.frame(1/60,false)},P=__p;
    const btn=(i,v)=>{P.buttons[i]={pressed:v,value:+v}};
    __padOn=true;f(2);o.status=document.getElementById('padS').textContent;
    btn(0,true);f(1);btn(0,false);f(1);o.startMode=G.mode;f(130);o.foes=G.foes.length;o.entrance=G.foes.map(e=>[e.st,Math.round(Math.hypot(e.x,e.z))]);f(75);o.entered=G.foes.map(e=>[e.st,Math.round(Math.hypot(e.x,e.z))]);
    P.axes[0]=1;f(60);o.speed1s=Math.hypot(G.P.vx,G.P.vz);P.axes[0]=0;f(60);o.glideAfter1s=Math.hypot(G.P.vx,G.P.vz);
    // each move on a dummy, from practice
    X.T.god=true;
    const test=(name,input,sp,dist)=>{/* no gifts from the crowd: a whistle would send the dog after the dummy */clearItems();G.buzz=0;G.foes.forEach(e=>{e.x=-15;e.z=8});const e=G.foes.find(e=>!e.dead&&e.kind==='grunt');if(!e)return 'none';Object.assign(e,{x:0,z:0,vx:0,vz:0,hp:55,st:'free',t:0,inv:0,brace:0,atkT:99,hunt:false});Object.assign(G.P,{x:-dist,z:0,y:0,vx:sp,vz:0,vy:0,st:'free',t:0,cd:0,f:Math.PI/2,inv:0});input(1);f(2);input(0);let s=[];for(let i=0;i<100;i++){f(1);if(e.hp<55&&!s.length)s=[i,55-e.hp,e.st]}f(20);return s};
    __game.T.aggro=.2;
    const S=(x,y)=>v=>{P.axes[2]=v*x;P.axes[3]=v*y};const B=i=>v=>btn(i,!!v);
    G.practice=true;
    o.checkFast=test('c',S(1,0),11,5);o.checkSlow=test('c',S(1,0),2,2.5);o.grab=test('g',B(2),4,1.8);o.camel=test('k',B(5),8,4);o.axelSlow=test('a1',B(0),2,1.5);o.axelFast=test('a3',B(0),11.5,7);o.spin=test('s',B(3),8,2.5);o.axel=test('a',B(0),9,6);o.sweep=test('w',B(1),9,4);o.stars=G.P.stars;G.P.stars=3;
    o.super=test('x',B(4),3,2);o.starsAfter=G.P.stars;
    btn(9,true);f(1);btn(9,false);f(1);o.pause=G.mode;btn(13,true);f(1);btn(13,false);f(1);o.sel=document.querySelector('.sel').id;btn(1,true);f(1);btn(1,false);f(1);o.resumed=G.mode;__padOn=false;f(1);o.disc=G.mode;return o}""",{
     'the match starts, with two opponents coming through the gates':lambda o:o['startMode']=='play' and [e[0] for e in o['entrance']]==['enter']*2 and [e[0] for e in o['entered']]==['free']*2,
     'skates, then glides to a stop':lambda o:o['speed1s']>8 and o['glideAfter1s']<3,
     'every move hits':lambda o:all(len(o[k])==3 and o[k][1]>0 for k in ['checkFast','checkSlow','grab','camel','axelSlow','axel','axelFast','spin','sweep','super']),
     'damage grows with speed':lambda o:o['checkFast'][1]>o['checkSlow'][1] and o['axelFast'][1]>o['axel'][1]>o['axelSlow'][1],
     'pausing, resuming and unplugging':lambda o:[o['pause'],o['sel'],o['resumed'],o['disc']]==['pause','reB','play','pause']})
    # bot playthroughs in every arena, for stability + balance. Each row: no damage taken, result, round, time, health, knockouts
    bot="""a=>{setArena(a);/* metres past the boards, by the arena's own shape */const past=e=>{let d=0;AR.bound({x:e.x,z:e.z,K:{r:0}},(nx,nz,pen)=>{d=Math.max(d,pen)});return d},out=e=>!isFinite(e.x)||!isFinite(e.z)||e.st!=='enter'&&!e.dog&&past(e)>.1;
     const X=__game,G=X.G,P=__p;__padOn=true;X.T.aggro=1;const r=[];for(const god of [true,false,false,false]){X.T.god=god;if(G.mode!=='play'){document.getElementById('goB').click()}document.getElementById('reB').click();G.practice=false;G.wave=0;let i=0;const K=['check','axel','camel','grab','spin'];
     for(;i<60*400&&G.mode==='play';i++){const t=G.foes.filter(e=>!e.dead).sort((a,b)=>Math.hypot(a.x-G.P.x,a.z-G.P.z)-Math.hypot(b.x-G.P.x,b.z-G.P.z))[0];P.axes[0]=P.axes[1]=0;P.buttons[7]={pressed:true,value:1};P.buttons[6]={pressed:false,value:0};if(t){const dx=t.x-G.P.x,dz=t.z-G.P.z,d=Math.hypot(dx,dz);P.axes[0]=dx/d;P.axes[1]=dz/d;if(i%25==0&&d<5)X.press(G.P.stars>=3?'super':d<2?K[3+(i/25%3|0)]:K[i/25%3|0])}X.frame(1/60,false);const e=[G.P,...G.foes].find(out);if(e)return `ESCAPE in ${a}: ${e.K.name||'player'} (${e.st}) at ${e.x.toFixed(1)}, ${e.z.toFixed(1)} after ${i} frames`}r.push([god,G.mode,G.wave,Math.round(i/60)+'s',G.P.hp,G.kos])}return r}"""
    arenas=g.evaluate('Object.keys(ARENAS)')
    for a in arenas:
        o=run(f'bot {a}',g,bot,{'four matches are played to the end':lambda o:type(o) is str or len(o)==4 and all(m[1] in ('won','over') for m in o),
         'the match without damage is won':lambda o:type(o) is str or o[0][1]=='won'},a)
        if type(o) is str:fail(o)
    g.evaluate("setArena('pit')")
    run('camera',g,"""()=>{const X=__game,G=X.G,v=new THREE.Vector3(),K=['check','axel','grab','camel','spin','sweep'];X.T.aggro=1;X.T.god=true;if(G.mode!=='play')document.getElementById('goB').click();document.getElementById('reB').click();G.practice=false;G.wave=0;let n=0,lost=0,zoom=0,ev=0,was=0;
     for(let i=0;i<60*90&&G.mode==='play';i++){const P=G.P,t=G.foes.filter(e=>!e.dead)[0];__p.axes[0]=__p.axes[1]=0;if(t){const d=Math.hypot(t.x-P.x,t.z-P.z)||1;__p.axes[0]=(t.x-P.x)/d;__p.axes[1]=(t.z-P.z)/d;if(i%30===0&&d<6)X.press(K[i/30%6])}
      X.frame(1/60,false);camera(1/60);cam.updateMatrixWorld();v.set(P.x,.8,P.z).project(cam);if(G.intro<=0&&!(G.round>0)){n++;if(Math.abs(v.x)>.96||Math.abs(v.y)>.96)lost++;if(evK>.25)zoom++;if(EV.t>0&&was<=0)ev++;was=EV.t}}
     return {playerOffScreen:lost,zoomedShare:+(zoom/n).toFixed(2),momentsPerMin:+(ev/n*3600).toFixed(1)}}""",{
     'the player stays in view':lambda o:o['playerOffScreen']==0,'some moments are worth a zoom':lambda o:0<o['zoomedShare']<.8})
    g.close()
    # stats: the budget holds, each one changes the fight, and they survive a reload
    g=page(1280,720)
    run('block',g,"""()=>{const X=__game,G=X.G,P=()=>G.P,f=n=>{for(let i=0;i<n;i++)X.frame(1/60,false)},k=(c,d)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c})),sp=()=>+Math.hypot(P().vx,P().vz).toFixed(1);
     const put=v=>{G.foes.forEach((e,i)=>Object.assign(e,{x:0,z:10+i,vx:0,vz:0,st:'free'}));G.stop=0;Object.assign(P(),{x:-13,z:0,y:0,vx:v,vz:0,st:'free',t:0,cd:0,inv:0,f:Math.PI/2})};
     document.getElementById('prB').click();f(200);const o={};k('KeyD',1);k('KeyL',1);put(0);f(90);o.fromRest=sp();put(12);f(30);o.fromFullAfterHalfSec=sp();f(40);o.settles=sp();k('KeyD',0);put(6);f(60);o.coastsAfter1s=sp();
     put(6);f(30);const h=P().hp;hurt(P(),20,1,0,8,{src:G.foes[0],kind:'check'});o.blockedHitOf20=h-P().hp;o.quarter=Math.round(20*.25*(G.foes[0].K.dmg||1));o.attacksWhileBlocking=['check','grab','camel','spin','axel','sweep','super'].filter(m=>{put(6);f(5);G.P.stars=3;X.press(m);f(20);return P().st!=='free'});G.P.stars=0;k('KeyL',0);f(2);put(6);X.press('check');f(2);o.afterLettingGo=P().st;return o}""",{
     'skates at the block speed':lambda o:all(5.5<o[k]<7.5 for k in ['fromRest','fromFullAfterHalfSec','settles']),'keeps gliding':lambda o:o['coastsAfter1s']>2,
     'takes a quarter of the damage':lambda o:o['blockedHitOf20']==o['quarter']>0,'no attack starts until it is let go':lambda o:o['attacksWhileBlocking']==[] and o['afterLettingGo']=='check'})
    run('counter',g,"""()=>{const X=__game,G=X.G,P=G.P,f=n=>{for(let i=0;i<n;i++)X.frame(1/60,false)},k=d=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:'KeyL'}));
     document.getElementById('prB').click();f(200);const go=(kind,held,taps=0)=>{const P=G.P,e=G.foes.find(q=>!q.dead);k(0);f(60);G.stop=G.slow=0;G.foes.forEach((q,i)=>Object.assign(q,{x:-9,z:9+i,vx:0,vz:0,inv:0,hp:q.K.hp}));Object.assign(P,{x:0,z:0,y:0,vy:0,vx:0,vz:0,st:'free',t:0,inv:0,hp:100});Object.assign(e,{x:1.4,z:0,vx:-10,vz:0});
      for(let i=0;i<taps;i++){k(1);f(3);k(0);f(3)}k(1);for(let i=0;i<held;i++){Object.assign(e,{x:1.4,z:0,vx:-10,vz:0});f(1)}setS(e,'check',.4);hurt(P,20,-1,0,8,{src:e,kind,low:kind==='sweep'});const c=P.st==='counter'?P.ck:P.st;G.stop=0;f(90);k(0);return c+' took '+(100-P.hp)+' dealt '+(e.K.hp-Math.max(0,e.hp))};
     return {check:go('check',6),spin:go('spin',6),sweep:go('sweep',6),tooEarly:go('check',24),mashing:go('check',2,4)}}""",{
     'each attack has its counter':lambda o:all(o[k].startswith(c+' took 0 ') and not o[k].endswith('dealt 0') for k,c in {'check':'matador','spin':'flipkick','sweep':'stomp'}.items()),
     'no counter when too early or mashing':lambda o:all(o[k].startswith('free') and o[k].endswith('dealt 0') for k in ['tooEarly','mashing'])})
    run('items',g,"""()=>{const X=__game,G=X.G,f=n=>{for(let i=0;i<n;i++)X.frame(1/60,false)},o={};document.getElementById('prB').click();f(200);
     const go=(k,after)=>{const P=G.P;clearItems();f(60);G.stop=G.slow=0;G.foes=G.foes.filter(e=>!e.dead);G.foes.forEach((e,i)=>{setS(e,'free',0);Object.assign(e,{x:5+i*1.6,z:i%2?.5:-.5,vx:0,vz:0,inv:0,hp:e.K.hp})});Object.assign(P,{x:-6,z:0,y:0,vy:0,vx:0,vz:0,inv:0,f:Math.PI/2});setS(P,'free',0);tossItem(k,-4,0);P.hp=40;f(80);if(!ITEMS[k].fly)Object.assign(items[0],{x:1.5,y:0,z:0,vx:0,vz:0,vy:0,down:true}),P.x=0,f(k==='bell'?1:0);P.vx=6;f(30);const got=ITEMS[k].fly?P.item?.k:items.length||P.item?'':k;P.x=0;P.z=0;X.press('item',Math.PI/2);f(1);P.vx=0;f(k==='bell'?10:70);const s=after(P);return got===k?s:'not picked up'};
     const dmg=()=>G.foes.map(e=>e.K.hp-Math.max(0,e.hp));
     for(const k of ['boot','fish','cracker'])o[k]=go(k,dmg);o.cocoa=go('cocoa',P=>P.hp);o.cocoaFull=(()=>{clearItems();G.P.hp=G.P.K.hp;layItem('cocoa',G.P.x,G.P.z);f(3);return items.length===1})();o.wax=go('wax',P=>P.wax>0);o.bell=go('bell',()=>G.foes.filter(e=>e.st==='hit').length);
     clearItems();G.P.wantBrace=false;o.emptyHand=X.act(G.P,'item');return o}""",{
     'thrown items hurt':lambda o:all(sum(o[k])>0 for k in ['boot','fish','cracker']),'cocoa heals, and stays put at full health':lambda o:o['cocoa']>40 and o['cocoaFull'],
     'wax and bell work':lambda o:o['wax'] is True and o['bell']>0,'an empty hand throws nothing':lambda o:o['emptyHand'] is False})
    run('follow throw',g,"""()=>{const X=__game,G=X.G,v=new THREE.Vector3(),o={n:0,playerOff:0,itemOff:0,zoom:[]};document.getElementById('prB').click();G.show=G.intro=0;for(let i=0;i<400;i++){X.frame(1/60,false);G.show=0;camera(1/60)}const see=(x,y,z)=>{v.set(x,y,z).project(cam);return Math.abs(v.x)<1&&Math.abs(v.y)<1};
     for(const k of ['boot','fish','cracker'])for(let a=0;a<6.2;a+=.8){const P=G.P;clearItems();G.show=G.intro=0;G.foes=G.foes.filter(e=>!e.dead);G.foes.forEach((e,i)=>{setS(e,'free',0);Object.assign(e,{x:-3+i*2,z:-9,vx:0,vz:0,inv:9})});Object.assign(P,{x:0,z:2,vx:0,vz:0,inv:9});setS(P,'free',0);EV.t=-9;P.item={k,g:model(k)};
       for(let i=0;i<90;i++){P.x=0;P.z=2;X.frame(1/60,false);camera(1/60)}const d0=cam.position.distanceTo(lk);let m=d0;X.press('item',a);
       for(let i=0;i<100;i++){X.frame(1/60,false);camera(1/60);cam.updateMatrixWorld();if(!shots.length)break;o.n++;if(!see(P.x,.8,P.z))o.playerOff++;if(!see(shots[0].x,.5,shots[0].z))o.itemOff++;m=Math.min(m,cam.position.distanceTo(lk))}o.zoom.push(m/d0)}
     clearItems();o.closest=+Math.min(...o.zoom).toFixed(2);delete o.zoom;return o}""",{
     'the player stays in view':lambda o:o['n']>0 and o['playerOff']==0,'the item is mostly in view':lambda o:o['itemOff']<o['n']*.15,'the zoom is slight':lambda o:o['closest']>.7})
    run('ice',g,"""()=>{const X=__game,G=X.G,o={},f=n=>{for(let i=0;i<n;i++)X.frame(1/60,false)};X.T.god=false;
 const prep=(a,px,pz)=>{X.setArena(a);document.getElementById('prB').click();G.show=G.intro=0;f(200);clearItems();freeze();G.stop=G.slow=0;X.T.god=false;G.practice=true;G.P.hp=100;setS(G.P,'free',0);Object.assign(G.P,{x:px,z:pz,vx:0,vz:0,y:0,vy:0,fire:0})};
 const put=(e,x,z)=>{setS(e,'free',0);Object.assign(e,{x,z,vx:0,vz:0,inv:0,y:0,vy:0,hp:e.K.hp})};
 const key=(x,z)=>{for(const k of ['KeyW','KeyA','KeyS','KeyD'])dispatchEvent(new KeyboardEvent('keyup',{code:k}));if(x>.38)dispatchEvent(new KeyboardEvent('keydown',{code:'KeyD'}));if(x<-.38)dispatchEvent(new KeyboardEvent('keydown',{code:'KeyA'}));if(z>.38)dispatchEvent(new KeyboardEvent('keydown',{code:'KeyS'}));if(z<-.38)dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}))};
 const hold=(g,e)=>{const[x,z]=g;e.x=x;e.z=z;e.vx=e.vz=0};
 /* skate a circle from a standing start with the keyboard, two opponents inside it and two outside */
 const circle=(a,R=2.1,v=0)=>{prep(a,R,2);const P=G.P,F=G.foes;[[0,2],[.8,1.2],[-9,-6],[-9,7]].forEach((q,i)=>put(F[i],...q));const fs=[...F];tossItem('flame',R,2);for(let i=0;i<90&&!(P.fire>0);i++)f(1);P.f=0;P.vz=v;const lit=P.fire>2.5;let t=0,ang=0;
   for(;t<330&&!holes&&P.fire>0;t++){ang=Math.atan2(P.x,P.z-2);const q=ang+.75;key((Math.sin(q)*R-P.x)/(R*.63),(2+Math.cos(q)*R-P.z)/(R*.63));if(t<200)[[0,2],[.8,1.2],[-9,-6],[-9,7]].forEach((q,i)=>!fs[i].dead&&hold(q,fs[i]));f(1)}
   const r={lit,closedAfter:+(t/60).toFixed(1),area:+(holes*.04).toFixed(0)};f(3);r.dead=fs.map(e=>e.dead);for(let i=0;i<60;i++){key(R+5-P.x,0);f(1)}key(0,0);r.playerAlive=!P.dead;return r};
 o.pit=circle('pit');o.rink=circle('rink');o.fastSmall=circle('pit',2.1,11);o.fastLarge=circle('pit',4.5,11);
 /* a straight line drops nothing; from board to board it drops the smaller side */
 const run=(x0,x1,z)=>{prep('pit',x0,z);G.foes.forEach((e,i)=>put(e,i*2-3,6));ignite(G.P);for(let x=x0;x<x1;x+=.2){G.P.x=x;G.P.z=z;G.P.vx=G.P.vz=0;G.foes.forEach((e,i)=>hold([i*2-3,6],e));f(1)}const h=holes;G.P.fire=.005;f(1);return +(h*.04).toFixed(0)};
 o.shortLine=run(-5,5,-6);o.boardToBoard=run(-15.4,15.4,-5);o.edgeSlice=run(-6.2,6.2,-14.2);
 /* two pairs of boots: the second finishes the circle the first one started, minutes later */
 prep('pit',3,0);const arc=(a0,a1)=>{ignite(G.P);G.P.cutX=null;for(let a=a0;a<a1;a+=.05){Object.assign(G.P,{x:Math.cos(a)*3,z:Math.sin(a)*3,vx:0,vz:0});G.foes.forEach((e,i)=>hold([i*2-3,10],e));f(1)}G.P.fire=.005;f(2)};arc(0,3.3);const half=holes;for(let i=0;i<1800;i++){hold([9,0],G.P);f(1)}arc(3.4,6.2);o.twoPairs=[half,+(holes*.04).toFixed(0)];o.iceIs=+(Math.PI*256).toFixed(0);
 /* a hole, and who falls in it */
 const hole=(x,z,r)=>{for(let a=0;a<6.4;a+=.05)cutLine(x+Math.sin(a)*r,z+Math.cos(a)*r,x+Math.sin(a+.05)*r,z+Math.cos(a+.05)*r);checkCuts()};
 const shove=(move,i)=>{prep('pit',-7,0);const e=G.foes[i];hole(1,0,3);G.foes.forEach((q,j)=>put(q,-4+j*3,12));put(e,-3.2,0);G.foes.forEach(q=>q.atkT=99);G.P.vx=10;G.P.f=Math.PI/2;G.P.x=-6;X.press(move,Math.PI/2);for(let n=0;n<150&&!e.dead;n++)f(1);return[e.dead,!!e.sunk,e.kind]};
 o.shoveIn={check:shove('check',0),camel:shove('camel',1),boss:(()=>{prep('pit',-9,0);const e=make('boss',0,0);G.foes.push(e);hole(0,0,3);f(2);return[e.dead,e.kind]})()};
 prep('pit',-8,0);hole(0,0,3);G.P.f=Math.PI/2;G.P.vx=12;G.foes.forEach(e=>{put(e,0,12);e.atkT=99});key(1,0);f(90);key(0,0);o.playerSkatesIn=[G.P.dead,G.mode];
 /* do opponents walk in by themselves? 3 holes, a minute of chasing a player who keeps moving */
 let self=0,n=0;for(const[a,hs]of [['pit',[[0,0,3],[8,4,2.5],[-7,-5,2.5]]],['rink',[[0,0,3],[6,6,2.5],[-6,-6,2.5]]]]){prep(a,0,9);X.T.god=true;G.practice=false;G.wave=1;G.next=0;G.foes.forEach((e,i)=>{setS(e,'free',0);Object.assign(e,{x:-11+i*1.5,z:5,vx:0,vz:0})});hs.forEach(h=>hole(...h));const fs=[...G.foes];for(let i=0;i<1800;i++){const t=i/60*.5;G.P.x=Math.sin(t)*11*(a==='rink'?1.2:1);G.P.z=Math.cos(t)*11;G.P.vx=G.P.vz=0;G.P.inv=9;clearItems();G.mode='play';f(1)}n+=fs.length;self+=fs.filter(e=>e.sunk).length}o.fellInAlone=self+' of '+n+' in 30 s';
 /* holes last all match: water across both gates, then three waves skate in */
 X.T.god=true;for(const ar of ['pit','rink']){prep(ar,0,11);X.T.god=true;document.getElementById('reB').click();G.intro=0;clearItems();if(ar==='pit'){hole(8.5,-10,3);hole(-8.5,-10,3)}hole(0,0,3);const h0=holes;let came=0,drowned=0;for(let w=0;w<4;w++){G.foes.forEach(drop);G.foes=[];G.wave=w;G.next=.1;for(let i=0;i<330;i++){hold([0,11],G.P);G.P.inv=9;f(1);if(i===12)came+=G.foes.length}drowned+=came&&G.foes.filter(e=>e.sunk).length;if(!G.foes.length)drowned+=99}o['gates_'+ar]={same:holes===h0,came,drowned,inPlay:G.foes.filter(e=>e.st!=='enter').length}}
 document.getElementById('reB').click();o.startsWithItems=items.length;o.freshIce=holes===0;X.setArena('pit');return o}""",{
     'a circle drops whoever is inside, and nobody else':lambda o:all(o[k]['lit'] and o[k]['area']>0 and o[k]['dead']==[True,True,False,False] and o[k]['playerAlive'] for k in ['pit','rink','fastSmall','fastLarge']),
     'a line drops nothing unless it reaches the boards':lambda o:o['shortLine']==0 and 0<o['edgeSlice']<o['boardToBoard']<o['iceIs'],'a later pair finishes a cut':lambda o:o['twoPairs'][0]==0 and o['twoPairs'][1]>0,
     'anyone can be knocked in':lambda o:o['shoveIn']['check'][:2]==o['shoveIn']['camel'][:2]==[True,True] and o['shoveIn']['boss'][0],'the player drowns':lambda o:o['playerSkatesIn']==[True,'over'],
     'opponents avoid holes':lambda o:int(o['fellInAlone'].split()[0])<=2,'holes last, and nobody drowns coming in':lambda o:all(o[k]['same'] and o[k]['came']>0 and o[k]['drowned']==0 and o[k]['inPlay']>0 for k in ['gates_pit','gates_rink']),
     'a new match has fresh ice':lambda o:o['freshIce'] and o['startsWithItems']==0})
    run('armed foes',g,"""()=>{const X=__game,G=X.G,o={},f=n=>{for(let i=0;i<n;i++)X.frame(1/60,false)};X.setArena('pit');
     const go=(k,mid)=>{document.getElementById('prB').click();f(200);clearItems();freeze();X.T.god=false;G.practice=false;G.stop=G.slow=0;G.foes.splice(1).forEach(drop);const e=G.foes[0],P=G.P;setS(e,'free',0);setS(P,'free',0);Object.assign(e,{x:7,z:0,vx:0,vz:0,inv:0,hp:e.K.hp*.5,atkT:99});Object.assign(P,{x:0,z:0,y:0,vy:0,vx:0,vz:0,inv:0,hp:100,brace:0});
       tossItem(k,5.4,1);Object.assign(items[0],{x:5.4,y:0,z:1,vx:0,vz:0,vy:0,down:true});let got=0,used=0,h0=e.hp;for(let i=0;i<420;i++){P.x=P.z=P.vx=P.vz=0;e.atkT=99;if(e.item||e.fire>0||!items.length&&!shots.length)got=1;if(mid)mid(e,P,i);X.frame(1/60,false);if(got&&!e.item&&!(e.fire>0)){used=1;if(!shots.length&&i>60&&e.st==='free')break}}return[got,used,100-P.hp,+(e.hp-h0).toFixed(0),e.dead,P.dead]};
     o.order='picked up, used, player hurt, thrower health change, thrower dead, player dead';for(const k of ['boot','fish','cracker','cocoa','wax','bell'])o[k]=go(k);o.fireStandingStill=go('flame');
     /* block just before it lands; the opponent may bat it back once more, so look at the first return */
     o.returned=go('boot',(e,P)=>{const q=shots[0];if(q&&q.by===P)o.returnedAtHealth??=P.hp;if(q&&q.by!==P&&Math.hypot(q.x,q.z)<3.5&&!o.b){o.b=1;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyL'}))}});delete o.b;dispatchEvent(new KeyboardEvent('keyup',{code:'KeyL'}));
     const r=go('cracker',(e,P,i)=>{if(e.item&&!o.hit){o.hit=1;e.inv=0;hurt(e,5,1,0,3,{src:P,kind:'check',down:true})}if(o.hit&&!e.item&&o.dropped==null)o.dropped=items.length});delete o.hit;
     /* the player loses an item to a clean hit, keeps it behind a block, and can have a throw sent back */
     const pl=(br)=>{document.getElementById('prB').click();f(200);clearItems();const P=G.P,e=G.foes[0];setS(P,'free',0);P.inv=0;P.item={k:'boot',g:model('boot')};P.brace=br;hurt(P,8,1,0,4,{src:e,kind:'spin'});return!!P.item};o.keepsItem={cleanHit:pl(0),blocked:pl(.5)};
     let sent=0,hitMe=0;for(let n=0;n<40;n++){document.getElementById('prB').click();if(!n)f(200);else{G.next=0;spawn(['grunt'])}clearItems();G.practice=false;G.foes.splice(1).forEach(drop);const e=G.foes[0],P=G.P;setS(e,'free',0);setS(P,'free',0);Object.assign(e,{x:6,z:0,vx:0,vz:0,inv:0,atkT:99,leap:false});Object.assign(P,{x:0,z:0,y:0,vx:0,vz:0,inv:0,hp:100});P.item={k:'boot',g:model('boot')};X.press('item',Math.PI/2);let b=0;for(let i=0;i<60;i++){e.atkT=99;X.frame(1/60,false);if(shots[0]&&shots[0].by===e)b=1}sent+=b;if(b&&P.hp<100)hitMe++}o.foesSentBack=sent+' of 40, hitting the player '+hitMe;
     return o}""",{
     'they pick up and use everything':lambda o:all(o[k][:2]==[1,1] for k in ['boot','fish','cracker','cocoa','wax','bell','fireStandingStill']),'their throws hurt':lambda o:all(o[k][2]>0 for k in ['boot','fish','cracker']),
     'cocoa heals them':lambda o:o['cocoa'][3]>0,'a timed block returns a throw':lambda o:o['returnedAtHealth']==100,'a clean hit disarms, a blocked one does not':lambda o:o['dropped']==1 and o['keepsItem']=={'cleanHit':False,'blocked':True},
     'they return some throws':lambda o:0<int(o['foesSentBack'].split()[0])<40})
    run('critters',g,"""()=>{const X=__game,G=X.G,o={},f=n=>{for(let i=0;i<n;i++)X.frame(1/60,false)};X.setArena('pit');X.T.god=false;
     const set=()=>{document.getElementById('prB').click();f(200);clearItems();freeze();G.stop=G.slow=0;G.foes.forEach((e,i)=>{setS(e,'free',0);Object.assign(e,{x:5,z:-6+i*4,vx:0,vz:0,inv:0,atkT:99,hp:e.K.hp})});const P=G.P;setS(P,'free',0);Object.assign(P,{x:-3,z:0,y:0,vx:0,vz:0,inv:0,hp:100});return[P,[...G.foes]]};
     const give=(S,k)=>{S.item={k,g:model(k)}},key=d=>dispatchEvent(new KeyboardEvent(d,{code:'KeyL'}));
     /* whistle at the third one along: only they get shaken */
     {const[P,F]=set();const v=F[2];P.f=Math.atan2(v.x-P.x,v.z-P.z);layItem('whistle',P.x,P.z);f(1);const ownsIt=!P.item&&!!DOG;DOG.turned=true;let up=0,held=0,n=0;for(;n<400&&(DOG||n<5);n++){f(1);up=Math.max(up,v.y);if(v.dog)held++}o.dog={instant:ownsIt,lost:F.map(e=>e.K.hp-Math.max(0,e.hp)),lifted:+up.toFixed(1),heldSec:+(held/60).toFixed(1),seconds:+(n/60).toFixed(1),freed:!v.dog}}
     /* an opponent calls it on the player, who takes it, then who times a block */
     const on=block=>{const[P,F]=set(),e=F[1];G.foes.filter(q=>q!==e).forEach(drop);G.foes=[e];activate(e,'whistle');for(let i=0;i<460&&(DOG||i<5);i++){e.atkT=99;P.vx=P.vz=0;if(block&&DOG&&DOG.ph==='bite'&&DOG.v===P&&DOG.t>.12&&!P.wantBrace)key('keydown');f(1)}key('keyup');return{player:100-P.hp,caller:e.K.hp-Math.max(0,e.hp)}};
     o.onPlayer=on(false);o.timedBlock=on(true);
     {const[P,F]=set();give(P,'jar');X.press('item',Math.atan2(F[1].x-P.x,F[1].z-P.z));let st=new Set();for(let i=0;i<480;i++){f(1);if(swarms.length)F.forEach(e=>st.add(e.st))}o.moths={lost:F.map(e=>e.K.hp-Math.max(0,e.hp)),gone:!swarms.length}}
     {const[P,F]=set();activate(P,'whistle');f(70);const mid=!!DOG;document.getElementById('reB').click();f(5);o.restartMidDog=[mid,!DOG,!dogG.visible,G.foes.every(e=>!e.dog)]}
     return o}""",{
     'the dog shakes only its target, then leaves':lambda o:o['dog']['instant'] and o['dog']['freed'] and o['dog']['lifted']>2 and [n>0 for n in o['dog']['lost']]==[False,False,True,False],
     'a timed block sends the dog back':lambda o:o['onPlayer']['player']>0==o['onPlayer']['caller'] and o['timedBlock']['caller']>0==o['timedBlock']['player'],'moths nibble, then go':lambda o:sum(o['moths']['lost'])>0 and o['moths']['gone'],
     'restarting clears the dog':lambda o:all(o['restartMidDog'])})
    run('stars',g,"""()=>{const X=__game,G=X.G,o={},f=n=>{for(let i=0;i<n;i++)X.frame(1/60,false)};X.setArena('pit');X.T.god=false;
     const set=(ex=6)=>{document.getElementById('prB').click();f(200);clearItems();freeze();G.practice=false;G.mood=0;G.stop=G.slow=0;G.foes.forEach((e,i)=>{setS(e,'free',0);Object.assign(e,{x:ex,z:-6+i*4,vx:0,vz:0,inv:0,atkT:99,hp:e.K.hp})});const P=G.P;setS(P,'free',0);Object.assign(P,{x:-3,z:0,y:0,vx:0,vz:0,inv:0,hp:100});return[P,[...G.foes]]},hitP=d=>{G.P.inv=0;setS(G.P,'free',0);hurt(G.P,d,1,0,2,{src:G.foes[0],kind:'spin'})};
     for(const a of['pit','rink']){X.setArena(a);document.getElementById('reB').click();const n=stars.length,P=G.P,apart=stars.every(q=>Math.hypot(q.tx-P.x,q.tz-P.z)>3),got=[];G.practice=true;G.foes.forEach(e=>e.dead=true);
      for(const q of[...stars]){got.push(X.act(P,'super'));setS(P,'free',0);Object.assign(P,{x:q.tx,z:q.tz,vx:0,vz:0,y:0});f(3)}o['start_'+a]=[n,apart,got,P.stars,X.act(P,'super')]}
     X.setArena('pit');
     /* three stars exist at every moment of a match, whoever holds them */
     {const cnt=()=>stars.length+[G.P,...G.foes].reduce((s,e)=>s+e.stars+e.owe,0);let bad=0,seen=0;for(let r=0;r<6;r++){document.getElementById('reB').click();G.practice=false;let was=0;for(let i=0;i<2400&&G.mode==='play';i++){if(i%40===0)X.press(['check','spin','axel','sweep','camel','super'][Math.random()*6|0]);const q=stars[0];if(q&&G.P.st==='free'){G.P.vx=(q.x-G.P.x)*2;G.P.vz=(q.z-G.P.z)*2}f(1);if(cnt()!==3)bad++;const s=[G.P,...G.foes].some(e=>e.st==='super');if(s&&!was)seen++;was=s}}o.alwaysThree={framesWrong:bad,showstoppers:seen}}
     {const[P]=set();P.stars=3;X.act(P,'super');let n=0;while(P.st==='super'&&n++<600)f(1);f(2);const d=stars.map(q=>[q.tx,q.tz]),gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);o.burst=[stars.length,P.stars,d.length===3&&+Math.min(gap(d[0],d[1]),gap(d[1],d[2]),gap(d[0],d[2])).toFixed(1)]}
     {const[P]=set();please(40);f(60);o.crowdThrew=stars.length;for(const s of[1,2,3,4]){addStar(P.x,1,P.z,P.x,P.z,.1);f(12)}o.held=P.stars;o.canUse=X.act(P,'super')&&P.st==='super'&&P.stars===0}
     {const[P]=set();P.stars=2;hitP(8);const a=P.stars;hitP(7);o.chain=[a,P.stars,stars.length,stars.every(q=>Math.hypot(q.tx-P.x,q.tz-P.z)<6)]}
     {const[P]=set();P.stars=2;hitP(8);f(200);P.hp=100;clearItems();P.stars=2;hitP(8);o.twoSeparateHits=P.stars}
     {const[P,F]=set();F[1].stars=3;hurt(F[1],20,1,0,3,{src:P,kind:'check'});o.foeSpills=[F[1].stars,stars.length];P.x=-14;let n=0;for(;n<300&&!F.some(e=>e.stars);n++){F.forEach(e=>e.atkT=99);f(1)}o.foesGrab=F.some(e=>e.stars)}
     const boss=(blk)=>{const[P,F]=set(2);F.slice(1).forEach(drop);G.foes=[F[0]];const e=F[0];e.z=0;P.x=-1;let sup=0,stopped=0;const k=d=>dispatchEvent(new KeyboardEvent(d,{code:'KeyL'}));if(blk===1){k('keydown');for(let i=0;i<40;i++){e.atkT=99;e.x=2;e.z=0;e.vx=e.vz=0;P.x=-1;f(1)}}e.stars=3;for(let i=0;i<420;i++){e.atkT=99;if(e.st==='super')sup++;else if(sup&&sup<240)stopped=1;if(blk===2&&e.st==='super'){if(sup===1)k('keydown');P.win=.2}f(1);if(sup&&e.st!=='super'){stopped=sup<200;break}}k('keyup');return{secs:+(sup/60).toFixed(1),lost:100-P.hp,stopped:!!stopped}};
     o.foeShow=boss(0);o.foeShowBlocked=boss(1);o.foeShowTimedBlock=boss(2);
     const axel=v=>{const[P,F]=set();F.forEach((e,i)=>{e.x=-3+[0,0,0,0][i];e.z=0});Object.assign(P,{x:-3,z:0,f:0,vz:v});X.T.assist=0;X.act(P,'axel',0);const lv=P.lv;for(let i=0;i<60&&P.y>0;i++){F.forEach((e,i)=>Object.assign(e,{x:P.x+[1,-4.4,0,0][i],z:P.z+[0,0,5.4,-9][i],vx:0,vz:0}));f(1)}const hp=F.map(e=>e.hp);f(30);X.T.assist=.6;return[lv,...F.map((e,i)=>(e.shoved>0&&e.st==='free'?'staggered':e.st)+' '+Math.round(e.K.hp-e.hp))]};
     o.axels='level, then opponents 1, 4.4, 5.4 and 9 away';o.single=axel(1);o.double=axel(7.5);o.triple=axel(11.8);return o}""",{
     'three at the start, and all three are needed':lambda o:all(o[k]==[3,True,[False]*3,3,True] for k in ['start_pit','start_rink']),'always exactly three':lambda o:o['alwaysThree']['framesWrong']==0,
     'they burst back after a Showstopper':lambda o:o['burst'][:2]==[3,0] and o['burst'][2]>3,'holding three allows it':lambda o:o['held']==3 and o['canUse'],'a chain of hits spills them, separate hits do not':lambda o:o['chain']==[2,0,2,True] and o['twoSeparateHits']==2,
     'opponents spill and grab them':lambda o:o['foeSpills']==[0,3] and o['foesGrab'],'a block softens their Showstopper, a timed one stops it':lambda o:o['foeShow']['lost']>o['foeShowBlocked']['lost']>o['foeShowTimedBlock']['lost']==0 and o['foeShowTimedBlock']['stopped'],
     'takeoff speed decides the axel':lambda o:[o[k][0] for k in ['single','double','triple']]==[1,2,3],'the shockwave needs a double or triple':lambda o:o['single'][2]==o['single'][3]=='free 0' and 'free 0' not in o['double'][2:4]+o['triple'][2:4] and all(o[k][4]=='free 0' for k in ['single','double','triple'])})
    run('ready prompt',g,"""()=>{const X=__game,G=X.G,e=document.getElementById('ready'),s=()=>{X.frame(1/60,false);overlay(1/60);return e.hidden?'hidden':e.innerText.replace(/\\s+/g,' ')};document.getElementById('prB').click();const o=[s()];G.P.stars=3;o.push(s());dev='pad';o.push(s());rebind('super',11);o.push(s());resetBind();saveBind();dev='key';pause();o.push(s());resume();o.push(s());for(let i=0;i<200;i++)X.frame(1/60,false);X.act(G.P,'super');o.push(s());return o}""",{
     'shows when ready, with the right button':lambda o:[('H' if s.endswith('Press H') else 'LB' if s.endswith('Press LB') else 'R3' if s.endswith('Press R3 click') else s) for s in o]==['hidden','H','LB','R3','hidden','H','hidden']})
    run('showstopper',g,"""()=>{const X=__game,G=X.G;document.getElementById('prB').click();for(let i=0;i<200;i++)X.frame(1/60,false);G.P.stars=3;X.act(G.P,'super');const seen=[];let n=0;for(;n<600&&G.P.st==='super';n++){const m=SHOW[G.P.sn].m;if(seen[seen.length-1]!==m)seen.push(m);X.frame(1/60,false)}return {tricks:seen.join(' '),seconds:+(n/60).toFixed(1),after:G.P.st,hurt:G.foes.filter(f=>f.hp<f.K.hp).length}}""",{
     'every trick plays, then the player is free':lambda o:o['tricks']=='whirl backflip camel cartwheel duck finale bow' and o['after']=='free','it hurts someone':lambda o:o['hurt']>0})
    run('stats',g,"""()=>{const X=__game,G=X.G,f=n=>{for(let i=0;i<n;i++)X.frame(1/60,false)},$t=i=>document.getElementById(i),set=(k,v)=>{const e=$t('s-'+k);e.value=v;e.dispatchEvent(new Event('input'))};
     document.getElementById('prB').click();f(200);const go=()=>{const e=G.foes[0];G.stop=G.slow=0;G.foes.forEach((q,i)=>Object.assign(q,{x:-12,z:i*2,vx:0,vz:0,st:'free',t:0,inv:0,hp:q.K.hp}));Object.assign(e,{x:5,z:0});Object.assign(G.P,{x:0,z:0,y:0,vx:11,vz:0,vy:0,st:'free',t:0,cd:0,f:Math.PI/2,inv:0});X.act(G.P,'check');f(40);return e.K.hp-e.hp};
     const run=()=>{Object.assign(G.P,{x:-13,z:0,y:0,vx:0,vz:0,st:'free',t:0,f:Math.PI/2,inv:0});G.stop=0;G.foes.forEach((q,i)=>Object.assign(q,{x:0,z:9+i,vx:0,vz:0,st:'free'}));dispatchEvent(new KeyboardEvent('keydown',{code:'KeyD'}));f(20);const a=G.P.vx;f(65);const b=G.P.vx;dispatchEvent(new KeyboardEvent('keyup',{code:'KeyD'}));return [+a.toFixed(1),+b.toFixed(1)]};
     const o={even:[go(),run(),G.P.K.hp]};set('str',10);o.overBudget=[__game.ST.str,$t('statL').textContent];set('sho',1);set('tgh',4);set('str',10);o.strong=[__game.ST.str,go()];set('str',5);set('spd',10);o.fast=run();set('spd',5);set('agi',10);o.agile=run();set('agi',5);set('tgh',9);o.tough=G.P.K.hp;return o}""",{
     'the budget holds':lambda o:o['overBudget'][0]==5 and 'No points left' in o['overBudget'][1],'strength hits harder':lambda o:o['strong'][0]==10 and o['strong'][1]>o['even'][0],
     'speed is faster, agility quicker off the mark':lambda o:o['fast'][1]>o['even'][1][1] and o['agile'][0]>o['even'][1][0],'toughness adds health':lambda o:o['tough']>o['even'][2]})
    g.reload();run('stats after reload',g,"JSON.stringify(__game.ST)",{
     'they are saved':lambda o:o=='{"str":5,"spd":5,"agi":5,"tgh":9,"sho":1}'});g.close()
    # remapping controller buttons, and that it survives a reload
    g=page(1280,720)
    TAP="""window.f=n=>{for(let i=0;i<n;i++)__game.frame(1/60,false)};window.tap=i=>{__p.buttons[i]={pressed:true,value:1};f(1);__p.buttons[i]={pressed:false,value:0};f(1)};window.$t=i=>document.getElementById(i);
    window.fire=i=>{const P=__game.G.P;f(120);Object.assign(P,{st:'free',t:0,cd:0,y:0,vy:0});__p.buttons[i]={pressed:true,value:1};f(2);const s=P.st;__p.buttons[i]={pressed:false,value:0};f(1);return s};__padOn=true;f(2)"""
    g.evaluate(TAP)
    run('remap',g,"""()=>{const o={},B=()=>JSON.stringify(__game.BIND);$t('prB').click();f(10);tap(9);o.mode=__game.G.mode;
    let n=0;while(document.querySelector('.sel').id!=='mv-grab'&&n++<30)tap(13);tap(0);o.popup=!$t('bind').hidden&&$t('bindT').textContent;f(5);o.waits=!$t('bind').hidden;
    tap(3);o.closed=$t('bind').hidden;o.note=$t('bindN').textContent;o.stillPaused=__game.G.mode;
    const b=B();tap(0);tap(9);o.startCancels=$t('bind').hidden&&B()===b&&__game.G.mode==='pause';
    $t('mv-check').click();tap(1);o.note2=$t('bindN').textContent;tap(9);o.y=fire(3);o.x=fire(2);o.b=fire(1);o.r3=fire(11);return o}""",{
     'the popup waits, then closes':lambda o:o['mode']=='pause' and o['popup']=='Death spiral' and o['waits'] and o['closed'] and o['stillPaused']=='pause','Start cancels':lambda o:o['startCancels'],
     'the moves swap buttons':lambda o:[o[k] for k in ['y','x','b']]==['grab','spin','check'] and o['r3'] in ['sweep','wob']})
    g.reload();g.evaluate('window.__manual=true');g.evaluate(TAP)
    run('remap after reload',g,"""()=>{const o={bind:JSON.stringify(__game.BIND),row:$t('mv-grab').innerText};$t('prB').click();o.y=fire(3);tap(9);$t('rbB').click();tap(9);o.resetY=fire(3);return o}""",{
     'it is saved, and can be reset':lambda o:o['y']=='grab' and o['resetY']=='spin'})
    g.close()
    def shots(n,w,h,touch):
        g=page(w,h,touch);g.evaluate("for(let i=0;i<3;i++)__game.frame(.016)")
        g.screenshot(path=f'{OUT}/{n}-menu.png')
        g.evaluate("document.getElementById('goB').click();for(let i=0;i<4;i++)__game.frame(1/60)");g.screenshot(path=f'{OUT}/{n}-intro.png')
        g.evaluate("""()=>hush(()=>{const G=__game.G;for(let i=0;i<125;i++)__game.frame(1/60,i%10==0);__game.T.aggro=.2;for(let i=0;i<45;i++)__game.frame(1/60);G.chain=['check','spin','axel'];G.chainT=9;for(let i=0;i<3;i++)__game.frame(1/60)})""")
        g.screenshot(path=f'{OUT}/{n}-play.png')
        g.evaluate("()=>hush(()=>{const G=__game.G;G.P.x=2;G.P.z=14.5;for(let i=0;i<70;i++){G.P.z=14.5;G.P.x=2;__game.frame(1/60)}})");g.screenshot(path=f'{OUT}/{n}-near.png')
        if n=='desk':
            print(g.evaluate("()=>{const a=performance.now();for(let i=0;i<30;i++)__game.frame(1/60,false);return ['simms/frame',(performance.now()-a)/30]}"))
            for a in arenas:
                if a!='pit':g.evaluate("a=>hush(()=>{__game.setArena(a);__game.G.P.z=3;for(let i=0;i<60;i++)__game.frame(1/60)})",a);g.screenshot(path=f'{OUT}/desk-{a}.png')
        g.close()
    shots('desk',1280,720,False);shots('mport',390,800,True)
    b.close()
print(f'\n{len(fails)} failed:\n'+'\n'.join(s+(f' ({n} times)' if n>1 else '') for s,n in fails.items()) if fails else '\nAll passed')
sys.exit(1 if fails else 0)
