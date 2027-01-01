"""Simulated-controller play-test. Needs: pip install playwright && playwright install chromium
Prints any page errors, what each move did, and bot runs; saves screenshots in tests/shots."""
from playwright.sync_api import sync_playwright
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'tests'/'shots';OUT.mkdir(exist_ok=True)
PAD="""window.__p={connected:true,id:'Xbox (STANDARD GAMEPAD)',mapping:'standard',timestamp:1,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>window.__padOn?[window.__p]:[];"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    def page(w,h,touch=False):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch)
        g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.add_init_script(PAD)
        g.route('**/fonts.g*/**',lambda r:r.abort())
        g.goto((ROOT/'index.html').as_uri());g.evaluate('window.__manual=true');return g
    g=page(1280,720)
    print(g.evaluate("""()=>{const o={},X=__game,G=X.G,f=n=>{for(let i=0;i<n;i++)X.frame(1/60,false)},P=__p;
    const btn=(i,v)=>{P.buttons[i]={pressed:v,value:+v}};
    __padOn=true;f(2);o.status=document.getElementById('padS').textContent;
    btn(0,true);f(1);btn(0,false);f(1);o.startMode=G.mode;f(130);o.foes=G.foes.length;o.entrance=G.foes.map(e=>[e.st,Math.round(Math.hypot(e.x,e.z))]);f(75);o.entered=G.foes.map(e=>[e.st,Math.round(Math.hypot(e.x,e.z))]);
    P.axes[0]=1;f(60);o.speed1s=Math.hypot(G.P.vx,G.P.vz);P.axes[0]=0;f(60);o.glideAfter1s=Math.hypot(G.P.vx,G.P.vz);
    // each move on a dummy, from practice
    X.T.god=true;
    const test=(name,input,sp,dist)=>{G.foes.forEach(e=>{e.x=-15;e.z=8});const e=G.foes.find(e=>!e.dead&&e.kind==='grunt');if(!e)return 'none';Object.assign(e,{x:0,z:0,vx:0,vz:0,hp:55,st:'free',t:0,inv:0,brace:0,atkT:99,hunt:false});Object.assign(G.P,{x:-dist,z:0,y:0,vx:sp,vz:0,vy:0,st:'free',t:0,cd:0,f:Math.PI/2,inv:0});input(1);f(2);input(0);let s=[];for(let i=0;i<100;i++){f(1);if(e.hp<55&&!s.length)s=[i,55-e.hp,e.st]}f(20);return s};
    __game.T.aggro=.2;
    const S=(x,y)=>v=>{P.axes[2]=v*x;P.axes[3]=v*y};const B=i=>v=>btn(i,!!v);
    G.practice=true;
    o.checkFast=test('c',S(1,0),11,5);o.checkSlow=test('c',S(1,0),2,2.5);o.grab=test('g',B(2),4,1.8);o.camel=test('k',B(5),8,4);o.axelSlow=test('a1',B(0),2,1.5);o.axelFast=test('a3',B(0),11.5,7);o.spin=test('s',B(3),8,2.5);o.axel=test('a',B(0),9,6);o.sweep=test('w',B(1),9,4);o.hype=G.hype;G.hype=100;
    o.super=test('x',B(4),3,2);o.hype2=G.hype;
    btn(9,true);f(1);btn(9,false);f(1);o.pause=G.mode;btn(13,true);f(1);btn(13,false);f(1);o.sel=document.querySelector('.sel').id;btn(1,true);f(1);btn(1,false);f(1);o.resumed=G.mode;__padOn=false;f(1);o.disc=G.mode;return o}"""))
    # bot playthrough for stability + balance
    print(g.evaluate("""()=>{const X=__game,G=X.G,P=__p;__padOn=true;X.T.aggro=1;const r=[];for(const god of [true,false,false,false]){X.T.god=god;if(G.mode!=='play'){document.getElementById('goB').click()}document.getElementById('reB').click();G.practice=false;G.wave=0;let i=0;const K=['check','axel','camel','grab','spin'];
     for(;i<60*240&&G.mode==='play';i++){const t=G.foes.filter(e=>!e.dead).sort((a,b)=>Math.hypot(a.x-G.P.x,a.z-G.P.z)-Math.hypot(b.x-G.P.x,b.z-G.P.z))[0];P.axes[0]=P.axes[1]=0;P.buttons[7]={pressed:true,value:1};P.buttons[6]={pressed:false,value:0};if(t){const dx=t.x-G.P.x,dz=t.z-G.P.z,d=Math.hypot(dx,dz);P.axes[0]=dx/d;P.axes[1]=dz/d;if(i%25==0&&d<5)X.press(G.hype>=100?'super':d<2?K[3+(i/25%3|0)]:K[i/25%3|0])}X.frame(1/60,false);if(!isFinite(G.P.x)||Math.hypot(G.P.x,G.P.z)>16.1||G.foes.some(e=>!isFinite(e.x)||e.st!=='enter'&&Math.hypot(e.x,e.z)>16.1))return 'ESCAPE '+i}r.push([god,G.mode,G.wave,Math.round(i/60)+'s',G.P.hp,G.kos])}return r}"""))
    print('camera',g.evaluate("""()=>{const X=__game,G=X.G,v=new THREE.Vector3(),K=['check','axel','grab','camel','spin','sweep'];X.T.aggro=1;X.T.god=true;if(G.mode!=='play')document.getElementById('goB').click();document.getElementById('reB').click();G.practice=false;G.wave=0;let n=0,lost=0,zoom=0,ev=0,was=0;
     for(let i=0;i<60*90&&G.mode==='play';i++){const P=G.P,t=G.foes.filter(e=>!e.dead)[0];__p.axes[0]=__p.axes[1]=0;if(t){const d=Math.hypot(t.x-P.x,t.z-P.z)||1;__p.axes[0]=(t.x-P.x)/d;__p.axes[1]=(t.z-P.z)/d;if(i%30===0&&d<6)X.press(K[i/30%6])}
      X.frame(1/60,false);camera(1/60);cam.updateMatrixWorld();v.set(P.x,.8,P.z).project(cam);if(G.intro<=0){n++;if(Math.abs(v.x)>.96||Math.abs(v.y)>.96)lost++;if(evK>.25)zoom++;if(EV.t>0&&was<=0)ev++;was=EV.t}}
     return {playerOffScreen:lost,zoomedShare:+(zoom/n).toFixed(2),momentsPerMin:+(ev/n*3600).toFixed(1)}}"""))
    g.close()
    # stats: the budget holds, each one changes the fight, and they survive a reload
    g=page(1280,720)
    print('block',g.evaluate("""()=>{const X=__game,G=X.G,P=()=>G.P,f=n=>{for(let i=0;i<n;i++)X.frame(1/60,false)},k=(c,d)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c})),sp=()=>+Math.hypot(P().vx,P().vz).toFixed(1);
     const put=v=>{G.foes.forEach((e,i)=>Object.assign(e,{x:0,z:10+i,vx:0,vz:0,st:'free'}));G.stop=0;Object.assign(P(),{x:-13,z:0,y:0,vx:v,vz:0,st:'free',t:0,cd:0,inv:0,f:Math.PI/2})};
     document.getElementById('prB').click();f(200);const o={};k('KeyD',1);k('KeyL',1);put(0);f(90);o.fromRest=sp();put(12);f(30);o.fromFullAfterHalfSec=sp();f(40);o.settles=sp();k('KeyD',0);put(6);f(60);o.coastsAfter1s=sp();
     put(6);f(30);const h=P().hp;hurt(P(),20,1,0,8,{src:G.foes[0],kind:'check'});o.blockedHitOf20=h-P().hp;o.attacksWhileBlocking=['check','grab','camel','spin','axel','sweep','super'].filter(m=>{put(6);f(5);G.hype=100;X.press(m);f(20);return P().st!=='free'});G.hype=0;k('KeyL',0);f(2);put(6);X.press('check');f(2);o.afterLettingGo=P().st;return o}"""))
    print('counter',g.evaluate("""()=>{const X=__game,G=X.G,P=G.P,f=n=>{for(let i=0;i<n;i++)X.frame(1/60,false)},k=d=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:'KeyL'}));
     document.getElementById('prB').click();f(200);const go=(kind,held,taps=0)=>{const P=G.P,e=G.foes.find(q=>!q.dead);k(0);f(60);G.stop=G.slow=0;G.foes.forEach((q,i)=>Object.assign(q,{x:-9,z:9+i,vx:0,vz:0,inv:0,hp:q.K.hp}));Object.assign(P,{x:0,z:0,y:0,vy:0,vx:0,vz:0,st:'free',t:0,inv:0,hp:100});Object.assign(e,{x:1.4,z:0,vx:-10,vz:0});
      for(let i=0;i<taps;i++){k(1);f(3);k(0);f(3)}k(1);for(let i=0;i<held;i++){Object.assign(e,{x:1.4,z:0,vx:-10,vz:0});f(1)}setS(e,'check',.4);hurt(P,20,-1,0,8,{src:e,kind,low:kind==='sweep'});const c=P.st==='counter'?P.ck:P.st;G.stop=0;f(90);k(0);return c+' took '+(100-P.hp)+' dealt '+(e.K.hp-Math.max(0,e.hp))};
     return {check:go('check',6),spin:go('spin',6),sweep:go('sweep',6),tooEarly:go('check',24),mashing:go('check',2,4)}}"""))
    print('ready prompt',g.evaluate("""()=>{const X=__game,G=X.G,e=document.getElementById('ready'),s=()=>{X.frame(1/60,false);overlay(1/60);return e.hidden?'hidden':e.innerText.replace(/\\s+/g,' ')};document.getElementById('prB').click();const o=[s()];G.hype=100;o.push(s());dev='pad';o.push(s());rebind('super',11);o.push(s());resetBind();saveBind();dev='key';pause();o.push(s());resume();o.push(s());for(let i=0;i<200;i++)X.frame(1/60,false);X.act(G.P,'super');o.push(s());return o}"""))
    print('showstopper',g.evaluate("""()=>{const X=__game,G=X.G;document.getElementById('prB').click();for(let i=0;i<200;i++)X.frame(1/60,false);G.hype=100;X.act(G.P,'super');const seen=[];let n=0;for(;n<600&&G.P.st==='super';n++){const m=SHOW[G.P.sn].m;if(seen[seen.length-1]!==m)seen.push(m);X.frame(1/60,false)}return {tricks:seen.join(' '),seconds:+(n/60).toFixed(1),after:G.P.st,hurt:G.foes.filter(f=>f.hp<f.K.hp).length}}"""))
    print('stats',g.evaluate("""()=>{const X=__game,G=X.G,f=n=>{for(let i=0;i<n;i++)X.frame(1/60,false)},$t=i=>document.getElementById(i),set=(k,v)=>{const e=$t('s-'+k);e.value=v;e.dispatchEvent(new Event('input'))};
     document.getElementById('prB').click();f(200);const go=()=>{const e=G.foes[0];G.stop=G.slow=0;G.foes.forEach((q,i)=>Object.assign(q,{x:-12,z:i*2,vx:0,vz:0,st:'free',t:0,inv:0,hp:q.K.hp}));Object.assign(e,{x:5,z:0});Object.assign(G.P,{x:0,z:0,y:0,vx:11,vz:0,vy:0,st:'free',t:0,cd:0,f:Math.PI/2,inv:0});X.act(G.P,'check');f(40);return e.K.hp-e.hp};
     const run=()=>{Object.assign(G.P,{x:-13,z:0,y:0,vx:0,vz:0,st:'free',t:0,f:Math.PI/2,inv:0});G.stop=0;G.foes.forEach((q,i)=>Object.assign(q,{x:0,z:9+i,vx:0,vz:0,st:'free'}));dispatchEvent(new KeyboardEvent('keydown',{code:'KeyD'}));f(20);const a=G.P.vx;f(65);const b=G.P.vx;dispatchEvent(new KeyboardEvent('keyup',{code:'KeyD'}));return [+a.toFixed(1),+b.toFixed(1)]};
     const o={even:[go(),run(),G.P.K.hp]};set('str',10);o.overBudget=[__game.ST.str,$t('statL').textContent];set('sho',1);set('tgh',4);set('str',10);o.strong=[__game.ST.str,go()];set('str',5);set('spd',10);o.fast=run();set('spd',5);set('agi',10);o.agile=run();set('agi',5);set('tgh',9);o.tough=G.P.K.hp;return o}"""))
    g.reload();print('stats after reload',g.evaluate("JSON.stringify(__game.ST)"));g.close()
    # remapping controller buttons, and that it survives a reload
    g=page(1280,720)
    TAP="""window.f=n=>{for(let i=0;i<n;i++)__game.frame(1/60,false)};window.tap=i=>{__p.buttons[i]={pressed:true,value:1};f(1);__p.buttons[i]={pressed:false,value:0};f(1)};window.$t=i=>document.getElementById(i);
    window.fire=i=>{const P=__game.G.P;f(120);Object.assign(P,{st:'free',t:0,cd:0,y:0,vy:0});__p.buttons[i]={pressed:true,value:1};f(2);const s=P.st;__p.buttons[i]={pressed:false,value:0};f(1);return s};__padOn=true;f(2)"""
    g.evaluate(TAP)
    print('remap',g.evaluate("""()=>{const o={},B=()=>JSON.stringify(__game.BIND);$t('prB').click();f(10);tap(9);o.mode=__game.G.mode;
    let n=0;while(document.querySelector('.sel').id!=='mv-grab'&&n++<30)tap(13);tap(0);o.popup=!$t('bind').hidden&&$t('bindT').textContent;f(5);o.waits=!$t('bind').hidden;
    tap(3);o.closed=$t('bind').hidden;o.note=$t('bindN').textContent;o.stillPaused=__game.G.mode;
    const b=B();tap(0);tap(9);o.startCancels=$t('bind').hidden&&B()===b&&__game.G.mode==='pause';
    $t('mv-check').click();tap(1);o.note2=$t('bindN').textContent;tap(9);o.y=fire(3);o.x=fire(2);o.b=fire(1);o.r3=fire(11);return o}"""))
    g.reload();g.evaluate('window.__manual=true');g.evaluate(TAP)
    print('remap after reload',g.evaluate("""()=>{const o={bind:JSON.stringify(__game.BIND),row:$t('mv-grab').innerText};$t('prB').click();o.y=fire(3);tap(9);$t('rbB').click();tap(9);o.resetY=fire(3);return o}"""))
    g.close()
    def shots(n,w,h,touch):
        g=page(w,h,touch);g.evaluate("for(let i=0;i<3;i++)__game.frame(.016)")
        g.screenshot(path=f'{OUT}/{n}-menu.png')
        g.evaluate("document.getElementById('goB').click();for(let i=0;i<4;i++)__game.frame(1/60)");g.screenshot(path=f'{OUT}/{n}-intro.png')
        g.evaluate("""()=>{const G=__game.G;for(let i=0;i<125;i++)__game.frame(1/60,i%10==0);__game.T.aggro=.2;for(let i=0;i<45;i++)__game.frame(1/60);G.chain=['check','spin','axel'];G.chainT=9;for(let i=0;i<3;i++)__game.frame(1/60)}""")
        g.screenshot(path=f'{OUT}/{n}-play.png')
        g.evaluate("()=>{const G=__game.G;G.P.x=2;G.P.z=14.5;for(let i=0;i<70;i++){G.P.z=14.5;G.P.x=2;__game.frame(1/60)}}");g.screenshot(path=f'{OUT}/{n}-near.png')
        if n=='desk':
            print(g.evaluate("()=>{const a=performance.now();for(let i=0;i<30;i++)__game.frame(1/60,false);return ['simms/frame',(performance.now()-a)/30]}"))
            g.evaluate("()=>{__game.setArena('rink');__game.G.P.z=3;for(let i=0;i<60;i++)__game.frame(1/60)}");g.screenshot(path=f'{OUT}/desk-rink.png')
        g.close()
    shots('desk',1280,720,False);shots('mport',390,800,True)
    b.close()
