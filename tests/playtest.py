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
