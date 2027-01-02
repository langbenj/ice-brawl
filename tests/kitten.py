"""Checks the kitten that the player wears: it loads, every state gives a sound pose with the blades on the ice, flames follow
the feet, all skins load, and the blocky skater still works when the model is missing. `ERR` or `BAD` means something broke.
usage: kitten.py [a cat from CATS]; Zoey by default. `kitten.py persian` checks the first kitten's model, `crochet` and `nub` the other two. They can run at the same time."""
import sys
from playwright.sync_api import sync_playwright
from pathlib import Path
from chrome import launch
ROOT=Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b=launch(p)
    def page(block=False):
        g=b.new_page(viewport={'width':320,'height':240});g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print('ERR',m.text[:400]) if m.type=='error' and 'ERR_FAILED' not in m.text else None);g.add_init_script('window.__manual=true;try{localStorage.setItem("icebrawl-cat","'+(sys.argv+['zoey'])[1]+'")}catch(e){}');g.route('**/fonts.g*/**',lambda r:r.abort())
        if block:g.route('**/assets/**',lambda r:r.abort())
        g.goto((ROOT/'index.html').as_uri());return g,g.evaluate('foeReady.then(()=>catReady)')
    g,ok=page();print('kitten loaded: '+g.evaluate('catK') if ok else 'BAD kitten did not load')
    print('states',g.evaluate("""()=>{const X=__game,G=X.G,bad=[],seen=new Set(),v=new THREE.Vector3();X.T.god=true;document.getElementById('prB').click();let sink=0,float=0,n=0;const claw={},nose=new THREE.Vector3();
     const f=k=>{for(let i=0;i<k;i++){G.stop=G.slow=0;X.frame(1/60,false);const P=G.P;seen.add(P.st+(P.st==='super'?P.sn:P.st==='counter'?P.ck:''));CAT.g.updateMatrixWorld(true);let low=9;for(const[bo,q]of CAT.pts)low=Math.min(low,v.copy(q).applyMatrix4(bo.matrixWorld).y);
       {const k=P.st+(P.st==='super'?P.sn:P.st==='counter'?P.ck:''),o=claw[k]=claw[k]||[9,9];nose.copy(CAT.pts[8][1]).applyMatrix4(CAT.B.Head.matrixWorld);for(const[bo,q]of CAT.tips){v.copy(q).applyMatrix4(bo.matrixWorld);o[0]=Math.min(o[0],v.y);o[1]=Math.min(o[1],v.distanceTo(nose))}}
       if(!isFinite(low)||CAT.g.parent!==P.b)bad.push('BAD '+P.st);n++;sink=Math.min(sink,low-P.y);if(P.st==='free'&&P.y<=0)float=Math.max(float,low)}};f(220);
     const go=(s,v=3)=>{const P=G.P;if(s){G.foes=G.foes.filter(e=>!e.dead);G.foes.forEach((e,i)=>{setS(e,'free',0);Object.assign(e,{x:9,z:6-i,vx:0,vz:0,hp:e.K.hp})})}clearItems();setS(P,'free',0);Object.assign(P,{x:0,z:0,y:0,vx:v,vz:0,vy:0,cd:0,inv:0,spin:0});return P};
     for(const m of['check','camel','spin','axel','sweep','grab']){go(1,8);if(!G.foes[0])spawn(['grunt']);if(m==='grab')Object.assign(G.foes[0],{x:1.6,z:0,inv:0});X.act(G.P,m,Math.PI/2);f(110)}
     for(const k of['check','sweep','spin']){const P=go(1,0),e=G.foes[0]||(spawn(['grunt']),G.foes[0]);Object.assign(e,{x:1.4,z:0});startCounter(P,e,k);f(70)}
     for(const s of['hit','down','wob','land','throw','use']){const P=go(1);setS(P,s,.5);f(45)}
     go(1);G.P.stars=3;X.act(G.P,'super',Math.PI/2);f(420);
     const P=go(1);ignite(P);let gap=0;for(let i=0;i<60;i++){P.vx=6;f(1);scene.updateMatrixWorld(true);for(const[L,n]of[[P.LR,'LeftFoot'],[P.LL,'RightFoot']]){const a=v.setFromMatrixPosition(L.matrixWorld).clone();a.y-=.79*P.K.s;gap=Math.max(gap,a.distanceTo(new THREE.Vector3().setFromMatrixPosition(CAT.B[n].matrixWorld)))}}
     if(sink<-.03)bad.push('BAD sinks '+sink);if(float/G.P.K.s>.12)bad.push('BAD floats '+float);if(gap/G.P.K.s>.7)bad.push('BAD flames off the feet '+gap);
     const cut=Object.entries(claw).filter(([k,o])=>o[0]<-.03||o[1]<.2).map(([k,o])=>k+' '+o.map(x=>x.toFixed(2)));if(cut.length)bad.push('BAD claws in the ice or the face: '+cut.join(', '));
     return {claws:'lowest '+Math.min(...Object.values(claw).map(o=>o[0])).toFixed(2)+', nearest the nose '+Math.min(...Object.values(claw).map(o=>o[1])).toFixed(2),frames:n,states:[...seen].join(' '),sink:+sink.toFixed(3),float:+float.toFixed(3),flameGap:+gap.toFixed(2),bad}}"""))
    print('backwards',g.evaluate("""()=>{const X=__game,G=X.G,P=G.P,k=CAT.back,bad=[];X.T.god=true;const key=d=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:'KeyD'}));
     const f=(n,near)=>{for(let i=0;i<n;i++){G.stop=G.slow=0;clearItems();G.foes.forEach((e,j)=>{setS(e,'free',0);Object.assign(e,near?{x:P.x+1.4,z:P.z}:{x:-9,z:7-j,atkT:99})});P.fire=0;P.inv=0;if(Math.abs(P.x)>5){P.x=0}P.z=-3;X.frame(1/60,false);if(!near)G.foes.forEach(e=>{e.x=-9})}};
     setS(P,'free',0);P.item=null;P.brace=0;key(1);let times=0,was=false,on=0,N=3000,max=0;for(let i=0;i<N;i++){f(1);if(k.on&&!was)times++;was=k.on;on+=k.on;max=Math.max(max,Math.abs(CAT.g.rotation.y))}
     if(times<2)bad.push('BAD never skates backwards');if(Math.abs(max-Math.PI)>.1&&max<Math.PI)bad.push('BAD half turn '+max);if(on/N>.6)bad.push('BAD too often');
     const go=()=>{setS(P,'free',0);for(let i=0;i<900&&!(k.on&&Math.abs(k.a)>3);i++)f(1);if(!k.on)bad.push('BAD did not turn')};
     go();const aim=P.f;X.act(P,'check',P.f);f(14);if(k.on||Math.abs(angD(0,CAT.g.rotation.y))>.15)bad.push('BAD attacks backwards');if(Math.abs(angD(aim,P.f))>.5)bad.push('BAD aim changed');f(90);
     go();k.t=9;key(0);dispatchEvent(new KeyboardEvent('keydown',{code:'KeyA'}));P.x=0;f(50);dispatchEvent(new KeyboardEvent('keyup',{code:'KeyA'}));key(1);if(!k.on)bad.push('BAD a change of direction turns it back');
     f(60);go();f(1,true);f(14,true);if(k.on)bad.push('BAD stays backwards near a fight');key(0);f(60);if(k.on)bad.push('BAD backwards while standing');return{times,share:+(on/N).toFixed(2),bad}}"""))
    print('damage',g.evaluate("""()=>{const X=__game,G=X.G,P=G.P,bad=[],D=CAT.dmg,out=()=>D.tufts.filter(t=>t.o.visible).length,f=k=>{for(let i=0;i<k;i++){G.stop=G.slow=0;X.frame(1/60,false)}};if(!D)return'BAD no damage map';
     const calm=()=>{G.foes.forEach((e,i)=>{setS(e,'free',0);Object.assign(e,{x:9,z:6-i,atkT:99})});setS(P,'free',0);Object.assign(P,{x:0,z:0,y:0,inv:0,vx:0,vz:0,fire:0})};
     P.hp=P.K.hp;calm();f(150);const row=[out()];if(row[0]||D.top()>.01)bad.push('BAD torn at full health');
     X.T.god=false;let burst=0;for(let i=0;i<3;i++){calm();puffs.forEach(q=>{q.l=0;q.o.visible=false});const h=P.hp;hurt(P,Math.ceil(P.K.hp*.3),-Math.sin(P.f),-Math.cos(P.f),2,{kind:'check'});if(P.hp>=h)bad.push('BAD hit did not land');X.T.god=true;f(8);burst+=puffs.filter(q=>q.l>0).length;f(40);X.T.god=false;row.push(out())}
     X.T.god=true;if(!burst)bad.push('BAD no stuffing flew');if(burst>9)bad.push('BAD too much loose stuffing');for(let i=1;i<4;i++)if(row[i]<=row[i-1])bad.push('BAD no new stuffing');D.reset();CAT.torn.fill(0);P.hp=1;calm();f(90);row.push(out());if(row[4]<D.tufts.length*.75)bad.push('BAD not in rags');if(Math.abs(CAT.B.LeftEar.rotation.z)>.3)bad.push('BAD ear flopped');
     X.frame(1/60,true);P.hp=P.K.hp;calm();f(200);if(out()||D.top()>.01)bad.push('BAD still torn after healing');const sides={};[['front',0,-1,0],['back',0,1,1],['left',-1,0,2],['right',1,0,3]].forEach(([n,dx,dz,i])=>{for(const face of[0,2]){P.hp=P.K.hp;calm();P.f=face;f(1);P.f=face;f(40);D.reset();CAT.torn.fill(0);const c=Math.cos(P.f),s=Math.sin(P.f);X.T.god=false;P.inv=0;hurt(P,Math.ceil(P.K.hp*.4),dx*c+dz*s,dz*c-dx*s,2,{kind:'check'});X.T.god=true;const t=CAT.torn;if(t[i]<.3||t.some((q,j)=>j!==i&&q>.06))bad.push('BAD '+n+' hit tore '+t.map(q=>q.toFixed(2)));
       f(50);sides[n]=D.sides.map(q=>+q.toFixed(2)).concat(out());if(sides[n].some((q,j)=>j<4&&j!==i&&q>.05))bad.push('BAD '+n+' hit wears other sides');if(out()<3||D.tufts.some(t=>t.o.visible&&t.w.side[i]<1))bad.push('BAD '+n+' hit: stuffing on another side')}});
     P.hp=1;f(60);return{sides,stuffing:row,flew:burst,bad}}"""))
    # the final blow: the skate (or shoulder) must be on the other skater's body at the impact, and nothing may jump there
    print('contact',g.evaluate("""()=>{const X=__game,G=X.G,bad=[],r0=ren.render,q=new THREE.Vector3();let worst=0,jump=0;ren.render=()=>{};
      for(const who of['foe','me','boss'])for(const kind of['camel','spin','sweep','axel','counter','check']){X.setArena('pit');document.getElementById('goB').click();document.getElementById('reB').click();X.T.god=false;for(let i=0;i<200;i++)X.frame(1/60);
        let e=G.foes[0];G.foes.slice(1).forEach(drop);G.foes=[e];if(who==='boss'){drop(e);G.foes=[];spawn(['boss']);e=G.foes[0]}clearItems();const P=G.P,A=who==='foe'?P:e,V=who==='foe'?e:P,f=FIN[kind];
        for(const S of[A,V]){setS(S,'free',0);S.enter=0;S.inv=0;S.atkT=99}for(let i=0;i<40;i++){Object.assign(A,{x:-8+i*.165,z:0,y:0,vx:9,vz:0,f:Math.PI/2});Object.assign(V,{x:0,z:.2,vx:0,vz:0,f:-Math.PI/2});X.frame(1/60)}
        if(kind==='counter')A.ck='flipkick';V.lastBy=A;V.lastKind=kind;V.hp=0;ko(V);if(!(G.round>0)||!FX.on&&(X.frame(1/60),!FX.on)){bad.push('BAD no blow '+who+kind);continue}
        let was=null,off=9;for(let s=0;s<200&&FINAL-G.round<HIT+.1;s++){X.frame(1/60);const t=FINAL-G.round-HIT;if(t<-.06)continue;A.g.updateMatrixWorld(true);if(f.leg)bladeAt(A,f,q);else{q.copy(FX.p)}
          if(Math.abs(t)<.02)off=Math.hypot(q.x-V.g.position.x,q.z-V.g.position.z)/Math.max(1,V.K.s);if(was){const d=was.distanceTo(q);jump=Math.max(jump,d);if(d>.25)bad.push('BAD jumps '+who+kind+d.toFixed(2))}was=q.clone()}
        worst=Math.max(worst,off);if(off>.62||off<.05)bad.push('BAD contact '+who+kind+off.toFixed(2))}
      ren.render=r0;X.T.god=true;document.getElementById('goB').click();document.getElementById('reB').click();return bad.concat('skate to middle '+worst.toFixed(2)+', biggest step '+jump.toFixed(2)).join(' ')}"""))
    print('final hit',g.evaluate("""()=>{const X=__game,G=X.G,bad=[],r=ren.render,out={},$r=document.getElementById('round'),v=new THREE.Vector3();ren.render=()=>{};
     for(const who of['foe','player','alone','last']){document.getElementById('goB').click();document.getElementById('reB').click();X.T.god=true;for(let i=0;i<300;i++)X.frame(1/60);if(G.round>0)bad.push('BAD ran too early');
      if(who==='last')G.wave=WAVES.length;const P=G.P,e=G.foes[0];G.foes.slice(1).forEach(drop);G.foes=[e];clearItems();setS(P,'free',0);setS(e,'free',0);P.hp=P.K.hp;const A=who==='player'?e:P,V=who==='player'?P:e,sw=()=>Object.assign(V,{x:0,z:0,y:0,vx:0,vz:0,inv:0,hp:1,atkT:99,brace:0});setS(A,'free',0);Object.assign(A,{x:-7,z:0,y:0,vx:10,vz:0,f:Math.PI/2,inv:0,cd:0,atkT:99});
      X.T.god=false;if(who==='alone'){for(let i=0;i<40;i++){sw();Object.assign(A,{x:-9,z:6});X.frame(1/60)}V.lastBy=null;ko(V)}else for(let i=0,hit=false;i<90&&!(G.round>0);i++){sw();if(V.st!=='free'&&!V.dead)setS(V,'free',0);if(A.st==='free'){A.vx=10;A.z=0;A.vz=0}if(A.x>-5&&!hit)hit=X.act(A,'camel',Math.PI/2)!==false;X.frame(1/60)}X.T.god=true;if(!(G.round>0)){bad.push('BAD '+who+' no final hit');continue}
      let n=0,near=99,off=0,early=0,came=0,act=0,start=null,far=0,order=0,last=99;const t0=G.time,liveX=A.x;
      for(let i=0;i<230;i++){const b=G.round>0;X.frame(1/60);if(G.foes.some(q=>!q.dead&&q!==e)){if(G.round>0)early++;came=1}if(!(G.round>0))continue;n++;act=G.time-t0;cam.updateMatrixWorld();const t=FINAL-G.round,gap=V.g.position.x-A.g.position.x;
       if(who!=='alone'&&t<HIT){if(start==null)start=gap;if(gap>last+.02)order++;last=gap;far=Math.max(far,gap)}
       if(t<OUT)for(const s of who==='alone'?[V]:[P,e]){near=Math.min(near,Math.hypot(cam.position.x-s.g.position.x,cam.position.z-s.g.position.z));v.set(s.g.position.x,1,s.g.position.z).project(cam);if(Math.abs(v.x)>1||Math.abs(v.y)>1)off++}}
      if(who!=='alone'&&(start<2.5||order))bad.push('BAD '+who+' no wind-up '+start+' '+order);if(act<.3||act>.8)bad.push('BAD '+who+' carry-through '+act);
      const s=n/60,next=who==='foe'||who==='alone';if(Math.abs(s-3)>.1)bad.push('BAD '+who+' lasts '+s);if(off)bad.push('BAD '+who+' out of frame '+off);if(near<1||near>9)bad.push('BAD '+who+' distance '+near);if(early||next!==!!came)bad.push('BAD '+who+' opponents '+(early?'early':'wrong'));if(!$r.hidden)bad.push('BAD banner stays');
      out[who]=[+s.toFixed(2),+near.toFixed(1),start&&+start.toFixed(1),+act.toFixed(2)]}delete out.end;ren.render=r;return{'seconds, nearest, wind-up gap, carry-through':out,bad}}"""))
    print('skins',g.evaluate("""async()=>{const r=[];for(const k in CATS){await catSkin(k);r.push(k+(CAT.body.material.map===CAT.maps[k]&&CAT.maps[k].image.width>500?' ok':' BAD'))}G.P.hp=5;for(let i=0;i<60;i++)__game.frame(1/60,false);document.getElementById('reB').click();__game.frame(1/60,true);r.push(G.P.cat===CAT?'worn after restart':'BAD lost on restart');r.push(CAT.dmg&&CAT.dmg.top()<.02&&!CAT.dmg.tufts.some(t=>t.o.visible)?'mended after restart':'BAD torn after restart');return r}"""))
    g.close();g,ok=page(True)
    print('without model',g.evaluate("""()=>{document.getElementById('prB').click();for(let i=0;i<300;i++)__game.frame(1/60,i%100===0);let n=0;G.P.b.traverse(o=>{if(o.isMesh&&o.visible)n++});return !G.P.cat&&n>3?'blocky skater plays':'BAD'}"""),'BAD' if ok else '')
    b.close()
