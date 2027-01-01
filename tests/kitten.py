"""Checks the kitten that the player wears: it loads, every state gives a sound pose with the blades on the ice, flames follow
the feet, all skins load, and the blocky skater still works when the model is missing. `ERR` or `BAD` means something broke."""
from playwright.sync_api import sync_playwright
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    def page(block=False):
        g=b.new_page(viewport={'width':320,'height':240});g.on('pageerror',lambda e:print('ERR',e));g.add_init_script('window.__manual=true');g.route('**/fonts.g*/**',lambda r:r.abort())
        if block:g.route('**/assets/**',lambda r:r.abort())
        g.goto((ROOT/'index.html').as_uri());return g,g.evaluate('catReady')
    g,ok=page();print('kitten loaded' if ok else 'BAD kitten did not load')
    print('states',g.evaluate("""()=>{const X=__game,G=X.G,bad=[],seen=new Set(),v=new THREE.Vector3();X.T.god=true;document.getElementById('prB').click();let sink=0,float=0,n=0;
     const f=k=>{for(let i=0;i<k;i++){G.stop=G.slow=0;X.frame(1/60,false);const P=G.P;seen.add(P.st+(P.st==='super'?P.sn:P.st==='counter'?P.ck:''));CAT.g.updateMatrixWorld(true);let low=9;for(const[bo,q]of CAT.pts)low=Math.min(low,v.copy(q).applyMatrix4(bo.matrixWorld).y);
       if(!isFinite(low)||CAT.g.parent!==P.b)bad.push('BAD '+P.st);n++;sink=Math.min(sink,low-P.y);if(P.st==='free'&&P.y<=0)float=Math.max(float,low)}};f(220);
     const go=(s,v=3)=>{const P=G.P;if(s){G.foes=G.foes.filter(e=>!e.dead);G.foes.forEach((e,i)=>{setS(e,'free',0);Object.assign(e,{x:9,z:6-i,vx:0,vz:0,hp:e.K.hp})})}clearItems();setS(P,'free',0);Object.assign(P,{x:0,z:0,y:0,vx:v,vz:0,vy:0,cd:0,inv:0,spin:0});return P};
     for(const m of['check','camel','spin','axel','sweep','grab']){go(1,8);if(!G.foes[0])spawn(['grunt']);if(m==='grab')Object.assign(G.foes[0],{x:1.6,z:0,inv:0});X.act(G.P,m,Math.PI/2);f(110)}
     for(const k of['check','sweep','spin']){const P=go(1,0),e=G.foes[0]||(spawn(['grunt']),G.foes[0]);Object.assign(e,{x:1.4,z:0});startCounter(P,e,k);f(70)}
     for(const s of['hit','down','wob','land','throw','use']){const P=go(1);setS(P,s,.5);f(45)}
     go(1);G.P.stars=3;X.act(G.P,'super',Math.PI/2);f(420);
     const P=go(1);ignite(P);let gap=0;for(let i=0;i<60;i++){P.vx=6;f(1);scene.updateMatrixWorld(true);for(const[L,n]of[[P.LR,'LeftFoot'],[P.LL,'RightFoot']]){const a=v.setFromMatrixPosition(L.matrixWorld).clone();a.y-=.79*P.K.s;gap=Math.max(gap,a.distanceTo(new THREE.Vector3().setFromMatrixPosition(CAT.B[n].matrixWorld)))}}
     if(sink<-.03)bad.push('BAD sinks '+sink);if(float>.12)bad.push('BAD floats '+float);if(gap>.7)bad.push('BAD flames off the feet '+gap);
     return {frames:n,states:[...seen].join(' '),sink:+sink.toFixed(3),float:+float.toFixed(3),flameGap:+gap.toFixed(2),bad}}"""))
    print('skins',g.evaluate("""async()=>{const r=[];for(const k in CATS){await catSkin(k);r.push(k+(CAT.body.material.map===CAT.maps[k]&&CAT.maps[k].image.width>500?' ok':' BAD'))}document.getElementById('reB').click();__game.frame(1/60,true);r.push(G.P.cat===CAT?'worn after restart':'BAD lost on restart');return r}"""))
    g.close();g,ok=page(True)
    print('without model',g.evaluate("""()=>{document.getElementById('prB').click();for(let i=0;i<300;i++)__game.frame(1/60,i%100===0);let n=0;G.P.b.traverse(o=>{if(o.isMesh&&o.visible)n++});return !G.P.cat&&n>3?'blocky skater plays':'BAD'}"""),'BAD' if ok else '')
    b.close()
