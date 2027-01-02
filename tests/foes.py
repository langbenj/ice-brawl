"""Checks the opponents' look: everyone wears a copy of the same model with joints, damage and colour of their own, every state gives a sound pose, the final blow
touches whatever the size, the replay moves the right copy, long matches use no more memory, a slow device drops fur, and the blocky look steps in when the model is missing.
`ERR` or `BAD` means something broke. usage: foes.py [a model instead of the one in FOE, like nub]; `foes.py nub nub` also makes the player wear it"""
import sys
from playwright.sync_api import sync_playwright
from pathlib import Path
from chrome import launch
ROOT=Path(__file__).resolve().parent.parent;foe=(sys.argv+[''])[1];me=(sys.argv+['','zoey'])[2] if len(sys.argv)>2 else 'zoey'
LIB="""window.X=__game;window.G=X.G;window.$c=i=>document.getElementById(i).click();window.f=(n,draw)=>{for(let i=0;i<n;i++){G.stop=G.slow=0;X.frame(1/60,!!draw)}};
 /* these opponents and nobody else, standing in a row */
 window.only=(...ks)=>{$c('goB');$c('reB');G.next=0;G.intro=G.show=0;G.foes.forEach(drop);G.foes=[];clearItems();spawn(ks);G.foes.forEach((e,i)=>{setS(e,'free',0);e.g.visible=true;e.landed=true;e.leap=false;e.inv=0;e.y=e.vy=0});stand();Object.assign(G.P,{x:0,z:8,vx:0,vz:0,y:0});return G.foes};
 window.stand=()=>G.foes.forEach((e,i)=>Object.assign(e,{x:-6+i*3,z:0,vx:0,vz:0,atkT:99,hunt:false}));
 window.out3=e=>out(e.cat.dmg);window.upright=e=>new THREE.Vector3(0,1,0).applyQuaternion(e.b.quaternion).y;window.out=D=>D.tufts.filter(t=>t.o.visible).length;0"""
with sync_playwright() as p:
    b=launch(p)
    def page(block=None,small=False,hold=None):
        g=b.new_context(viewport={'width':390,'height':700},has_touch=True,is_mobile=True).new_page() if small else b.new_page(viewport={'width':480,'height':300});g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print('ERR',m.text[:400]) if m.type=='error' and 'ERR_FAILED' not in m.text else None);g.add_init_script('window.__manual=true;try{localStorage.setItem("icebrawl-cat","'+me+'")}catch(e){}');g.route('**/fonts.g*/**',lambda r:r.abort())
        if foe:g.route('**/js/kitten.js',lambda r:r.fulfill(body=(ROOT/'js/kitten.js').read_text().replace("const FOE='thug'","const FOE='"+foe+"'"),content_type='text/javascript'))
        if block:g.route(block,lambda r:r.abort())
        if hold is not None:g.route('**/assets/'+(foe or 'thug')+'.js',lambda r:hold.append(r));g.goto((ROOT/'index.html').as_uri(),wait_until='domcontentloaded');g.evaluate('catReady');g.evaluate(LIB);return g,True
        g.goto((ROOT/'index.html').as_uri());ok=g.evaluate('foeReady');g.evaluate('catReady');g.evaluate(LIB);return g,ok
    g,ok=page();model=g.evaluate('FOE');print('opponents wear '+model if ok else 'BAD opponents did not load')
    print('copies',g.evaluate("""()=>{const bad=[],F=only('grunt','rush','big','boss','grunt'),C=F.map(e=>e.cat);X.T.god=true;f(30,true);
     if(C.some(c=>!c)||new Set(C).size<5||C.includes(CAT))bad.push('BAD not one copy each');const shared=k=>new Set(C.map(k)).size;
     if(shared(c=>c.body.geometry)!==1||shared(c=>c.body.material.map)!==1||shared(c=>c.fur.shell.geometry.index)!==1)bad.push('BAD model not shared');
     if(shared(c=>c.body.skeleton)<5||shared(c=>c.body.material)<5||shared(c=>c.fur.uniforms.bend.value)<5)bad.push('BAD joints or settings shared');
     if(C.some(c=>c.claws||c.fur.uniforms.glove.value))bad.push('BAD claws on an opponent');if(F.some(e=>{let n=0;e.b.traverse(o=>{if(o.isMesh&&o.visible&&o.geometry.type==='BoxGeometry')n++});return n}))bad.push('BAD blocky parts show');
     if(new Set(F.slice(0,4).map(e=>e.cat.tint.getHex())).size<4||C[0].tint.getHex()!==C[4].tint.getHex())bad.push('BAD colours');
     const k=Object.keys(CATS).filter(q=>!MODELS[modelOf(q)].foe);if(k.includes('thug'))bad.push('BAD wolf in the menu');
     const v=new THREE.Vector3(),tall=F.map(e=>{v.setFromMatrixPosition(e.cat.B.Head.matrixWorld);return+v.y.toFixed(2)});return{heads:tall,bad}}"""))
    print('poses',g.evaluate("""()=>{const bad=[],seen=new Set(),v=new THREE.Vector3();X.T.god=true;let sink=0,float=0,turned=0,at='';
     const look=(e,tag)=>{const c=e.cat;e.g.updateMatrixWorld(true);let low=9;for(const[bo,q]of c.pts)low=Math.min(low,v.copy(q).applyMatrix4(bo.matrixWorld).y);seen.add(tag);if(!isFinite(low))bad.push('BAD '+tag);sink=Math.min(sink,low-e.y);if(low-e.y<-.04)bad.push('BAD sinks '+tag+e.kind+low.toFixed(2));if(e.was!==e.st){e.was=e.st;e.same=0}low/=e.K.s;if(++e.same>9&&['free','wind'].includes(e.st)&&e.y<=0&&low>float){float=low;at=tag+' '+e.kind};turned=Math.max(turned,Math.abs(c.g.rotation.y))};
     for(const kind of['grunt','rush','big','boss']){
      for(const plan of['check','spin','sweep','camel']){const[e]=only(kind);f(5);e.plan=plan;const was=e.cat.body.skeleton.bones.map(b=>b.rotation.toArray().slice(0,3)).flat();setS(e,'wind',.6);for(let i=0;i<34;i++){f(1);look(e,'wind '+plan)}const now=e.cat.body.skeleton.bones.map(b=>b.rotation.toArray().slice(0,3)).flat();if(now.reduce((t,x,i)=>t+Math.abs(x-was[i]),0)<3)bad.push('BAD no wind-up '+plan);if(!e.warn.visible)bad.push('BAD no warning ring');
       for(let i=0;i<70;i++){f(1);look(e,e.st)}}
      for(const s of['hit','down','wob','throw','use','land']){const[e]=only(kind);setS(e,s,.5);for(let i=0;i<45;i++){f(1);look(e,s)}}
      {const[e]=only(kind),P=G.P;Object.assign(P,{x:-6,z:1.5,f:Math.PI});X.act(P,'grab');for(let i=0;i<150;i++){e.atkT=99;f(1);look(e,e.st==='held'?'held':'thrown')}if(!seen.has('held'))bad.push('BAD never held')}
      {const[e]=only(kind);Object.assign(e,{wait:0,vx:0,vz:6,x:0,z:-PR,leap:true,vy:8,y:.01,landed:true});setS(e,'enter',9);for(let i=0;i<60;i++){f(1);look(e,'leap')}}
      {const[e]=only(kind);e.stars=3;X.act(e,'super');for(let i=0;i<300&&e.st==='super';i++){f(1);look(e,'super'+e.sn)}}
      {const[e]=only(kind);e.item={k:'boot',g:model('boot')};e.useT=99;for(let i=0;i<20;i++){stand();f(1)}v.setFromMatrixPosition(e.cat.B.LeftHand.matrixWorld);const arm=v.y/e.K.s;if(!e.item||!e.item.g.visible||arm<1)bad.push('BAD item not held up '+arm)}
      {const[e]=only(kind);for(let i=0;i<30;i++){e.guard=.3;e.wantBrace=true;f(1)}look(e,'block')}
      {const[e]=only(kind);ignite(e);f(3);if(!e.flames.every(q=>q.visible))bad.push('BAD no flames');for(const[L,n]of[[e.LR,'LeftFoot'],[e.LL,'RightFoot']]){const a=v.setFromMatrixPosition(L.matrixWorld).clone();a.y-=.79*e.K.s;const d=a.distanceTo(new THREE.Vector3().setFromMatrixPosition(e.cat.B[n].matrixWorld))/e.K.s;if(d>.7)bad.push('BAD flames off the feet '+d)}}
      {const[e]=only(kind);e.flash=.1;X.frame(1/240,false);if(e.cat.body.material.emissive.r<.5||e.cat.fur.shell.material.emissive.r<.5)bad.push('BAD no flash')}
      {const[e,o]=only(kind,'grunt');holes=1;plunge(e);f(40);if(e.y>-.5||e.cat.g.parent!==e.b)bad.push('BAD does not sink in water');freeze()}}
     if(float>.12)bad.push('BAD floats '+at);if(turned)bad.push('BAD skates backwards');return{states:[...seen].join(', '),sink:+sink.toFixed(3),float:+float.toFixed(3),bad}}"""))
    print('damage',g.evaluate("""()=>{const bad=[];X.T.god=true;if(!FOES.all[0].dmg)return'no damage map for this model, opponents stay whole';
     const F=only('grunt','rush','big','boss','grunt');f(30);const hit=(e,dx,dz,q)=>{const c=Math.cos(e.f),s=Math.sin(e.f);e.inv=0;hurt(e,e.K.hp*q,dx*c+dz*s,dz*c-dx*s,1,{kind:'check'})},top=CAT.dmg?CAT.dmg.top():0;
     if(F.some(e=>e.cat.dmg.top()>0||out(e.cat.dmg)))bad.push('BAD torn when new');
     hit(F[0],0,-1,.4);hit(F[1],0,1,.4);hit(F[2],-1,0,.4);hit(F[3],1,0,.4);let n=0;for(let i=0;i<60;i++){stand();f(1);if(i===4)n=puffs.filter(q=>q.l>0).length}
     const row=F.map(e=>e.cat.dmg.sides.map(q=>+q.toFixed(2)).concat(out(e.cat.dmg)));[0,1,2,3].forEach(i=>{if(row[i][i]<.3||row[i].some((q,j)=>j<4&&j!==i&&q>.05)||!row[i][4])bad.push('BAD damage on side '+i)});if(row[4].some(q=>q))bad.push('BAD someone who was not hit is torn');if(CAT.dmg&&CAT.dmg.top()!==top)bad.push('BAD the player is torn');if(n>12)bad.push('BAD too much loose stuffing '+n);
     /* healing mends, and a used copy starts whole */
     F[0].hp=F[0].K.hp;for(let i=0;i<200;i++){stand();f(1)}if(out(F[0].cat.dmg))bad.push('BAD not mended');const was=new Set(F.map(e=>e.cat)),N=only('grunt','grunt','grunt','grunt','grunt');f(20);if(!N.some(e=>was.has(e.cat)))bad.push('BAD copies are not used again');if(N.some(e=>e.cat.dmg.top()>.01||out(e.cat.dmg)))bad.push('BAD a used copy is still torn');return{row,bad}}"""))
    print('contact',g.evaluate("""()=>{const bad=[],r0=ren.render,q=new THREE.Vector3();let worst=0,jump=0,n=0;ren.render=()=>{};
      for(const kind of['rush','grunt','big','boss'])for(const who of['foe','me'])for(const k of['camel','spin','sweep','axel','counter','check','super']){if(who==='me'&&k==='counter')continue;X.setArena('pit');X.T.god=false;const[e]=only(kind);f(40);G.P.hp=100;clearItems();const P=G.P,A=who==='foe'?P:e,V=who==='foe'?e:P,fin=FIN[k],id=' '+kind+(who==='foe'?' hit by ':' hits with ')+k+' ';
        for(const S of[A,V]){setS(S,'free',0);S.inv=0;S.atkT=99}for(let i=0;i<40;i++){Object.assign(A,{x:-8+i*.165,z:0,y:0,vx:9,vz:0,f:Math.PI/2});Object.assign(V,{x:0,z:.2,vx:0,vz:0,f:-Math.PI/2});X.frame(1/60)}
        if(k==='counter')A.ck='flipkick';V.lastBy=A;V.lastKind=k;V.hp=0;ko(V);if(!(G.round>0)||!FX.on&&(X.frame(1/60),!FX.on)){bad.push('BAD no blow'+id);continue}
        let was=null,off=9,up=0;for(let s=0;s<200&&FINAL-G.round<HIT+.1;s++){X.frame(1/60);const t=FINAL-G.round-HIT;if(t<-.06)continue;A.g.updateMatrixWorld(true);if(fin.leg)bladeAt(A,fin,q);else q.copy(FX.p);
          if(Math.abs(t)<.02){off=Math.hypot(q.x-V.g.position.x,q.z-V.g.position.z)/Math.max(1,V.K.s);up=q.y/V.K.s}if(was){const d=was.distanceTo(q);jump=Math.max(jump,d);if(d>.28)bad.push('BAD jumps'+id+d.toFixed(2))}was=q.clone()}
        n++;worst=Math.max(worst,off);if(off>.62||off<.05)bad.push('BAD contact'+id+off.toFixed(2));if(up>2||up<-.05)bad.push('BAD over their head'+id+up.toFixed(2))}
      ren.render=r0;X.T.god=true;return{blows:n,worst:+worst.toFixed(2),step:+jump.toFixed(2),bad}}"""))
    print('replay',g.evaluate("""()=>{const bad=[],r0=ren.render;X.T.god=true;const[e,o]=only('big','rush');drop(o);G.foes=[e];const P=G.P;for(let i=0;i<60;i++){Object.assign(P,{x:-9+i*.14,z:0,vx:8,vz:0,f:Math.PI/2});setS(P,'free',0);Object.assign(e,{x:0,z:0,vx:0,vz:0,f:-Math.PI/2,atkT:99});X.frame(1/60)}
      const c=e.cat,torn=c.dmg;e.inv=0;e.hp=30;hurt(e,60,1,0,8,{src:P,kind:'camel',down:true});let seen=0,clean=0,n=0,near=0,flips=0;const B=e.cat.B.LeftArm;ren.render=(...a)=>{if(G.round>0&&LIVE.on){seen++;if(torn&&torn.uniforms.dmgSide.value.length()<.05)clean++}if(a[0]===scene&&n++%12===0){r0.apply(ren,a);if(torn&&torn.tufts.some(t=>t.o.visible)&&c.fur.layers>=14)near++}};
      for(let i=0;i<80;i++){X.frame(1/60);const i0=LIVE.nodes.indexOf(B);if(LIVE.on&&i0<0)bad.push('BAD a copy is not in the recording')}for(let i=0;i<200;i++)X.frame(1/60);ren.render=r0;
      if(!seen)bad.push('BAD no replay');if(torn&&!near)bad.push('BAD stuffing never drawn close up');if(torn&&clean<20)bad.push('BAD torn before the hit in the replay '+clean);if(LIVE.on)bad.push('BAD replay stays on');
      /* someone torn already: the loose fibres of the stuffing stay on in every frame of the close-up */
      if(torn){const[w]=only('grunt');w.inv=0;hurt(w,35,-1,0,1,{kind:'check'});for(let i=0;i<90;i++){for(const q of[P,w]){setS(q,'free',0);q.atkT=99;q.inv=0}Object.assign(P,{x:-10+i*.105,z:0,vx:7,vz:0,f:Math.PI/2});Object.assign(w,{x:0,z:.2,vx:0,vz:0,f:-Math.PI/2});X.frame(1/60,true)}
        G.wave=1;w.inv=0;let on=0;ren.render=(...a)=>{if(a[0]===scene&&G.round>0&&FOES.top>=14)for(const t of w.cat.dmg.tufts)if(t.o.visible)t.o.children[0].visible?on++:flips++};hurt(w,99,1,0,6,{src:P,kind:'spin',down:true});for(let i=0;i<190;i++)X.frame(1/60);ren.render=r0;if(flips||!on)bad.push('BAD loose fibres flicker '+flips+' '+on)}
      return{frames:seen,wholeBeforeTheHit:clean,bad}}"""))
    # lying down stays down, nobody is drawn through the boards, no turn in a single frame, and the water tears nothing
    print('falls',g.evaluate("""()=>{const bad=[],v=new THREE.Vector3(),P=G.P;X.T.god=true;const head=e=>{e.g.updateMatrixWorld(true);return v.setFromMatrixPosition(e.cat.B.Head.matrixWorld)},pin=(e,x,z,a)=>Object.assign(e,{x,z,vx:0,vz:0,f:a});let rise=0,out=0,turn=0,rips=0;
      const quick=n=>{for(let i=0;i<n;i++){X.frame(1/60)}};
      for(const kind of['rush','grunt','big','boss']){
       /* 1: killed by the boards while lying: the head never comes up again */
       for(const thrown of[0,1]){X.setArena('pit');const[e]=only(kind);pin(e,0,0,0);setS(e,thrown?'held':'down',9);for(let i=0;i<40;i++){pin(e,0,0,0);f(1)}const h=head(e).y;if(thrown){setS(e,'free',0);e.inv=0;hurt(e,1,0,1,1,{src:G.P,kind:'spiral',down:true})}else{e.lastBy=G.P;e.lastKind='board';ko(e)}
        for(let i=0;i<(thrown?40:150);i++){quick(1);if(!thrown&&FINAL-G.round<HIT)continue;rise=Math.max(rise,(head(e).y-h)/e.K.s)}}
       /* 3: lying with the head towards the boards, and towards a post of the rink */
       for(const ar of['pit','rink'])for(let a=0;a<6.28;a+=.785){X.setArena(ar);const[e]=only(kind),q={x:Math.sin(a)*30,z:Math.cos(a)*30,K:{r:e.K.r}};let[x,z]=AR.clamp(q.x,q.z);if(ar==='rink'&&a<1.5){x=-12+Math.sin(a)*(1+e.K.r);z=Math.cos(a)*(1+e.K.r)}else for(let i=0;i<40;i++){x+=Math.sin(a)*.1;z+=Math.cos(a)*.1;AR.bound({x,z,K:q.K},(nx,nz,pen)=>{x+=nx*pen;z+=nz*pen})}
        const post=ar==='rink'&&a<1.5;setS(e,'down',9);for(let i=0;i<30;i++){pin(e,x,z,post?a:a+Math.PI);f(1)}e.g.updateMatrixWorld(true);for(const n in e.cat.B){v.setFromMatrixPosition(e.cat.B[n].matrixWorld);let pen=0;AR.bound({x:v.x,z:v.z,K:{r:0}},(nx,nz,p)=>{pen=Math.max(pen,p)});for(const p of AR.posts)pen=Math.max(pen,p[2]-hyp(v.x-p[0],v.z-p[1]));if(pen>out){out=pen;bad.at=ar+' '+kind+' '+n}}}
       /* 4: the way the body faces, frame by frame, when a spinning move ends and when grabbed */
       for(const k of['camel','spin','held']){X.setArena('pit');const[e]=only(kind);pin(e,0,0,0);f(5);if(k==='held'){Object.assign(P,{x:0,z:1.5,vx:0,vz:0});P.f=Math.PI;X.act(P,'grab',Math.PI)}else X.act(e,k,0);let was=null,st=e.st,free=0;
        for(let i=0;i<150&&free<20;i++){if(k!=='held'||e.st!=='held')P.x=9;f(1);e.atkT=99;e.g.updateMatrixWorld(true);const m=e.cat.B.Hips.matrixWorld.elements,a=Math.atan2(m[8],m[10]);if(was!=null&&(e.st!==k||k==='held')){if(k!=='held'||e.st==='held')turn=Math.max(turn,Math.abs(angD(was,a)));free++}was=a}}
       /* 8: an unhurt one drowns whole and upright */
       {const[e]=only(kind,'grunt');if(e.cat.dmg){pin(e,0,0,0);holes=1;plunge(e);let low=9;for(let i=0;i<30;i++){f(1);rips+=out3(e)}if(upright(e)<.8)bad.push('BAD tips over in the water '+kind)}freeze()}}
      if(rise>.12)bad.push('BAD gets up after the final hit '+rise);if(out>.05)bad.push('BAD through the boards '+bad.at+' '+out);if(turn>.75)bad.push('BAD turns round in one frame '+turn);if(rips)bad.push('BAD torn by the water');X.setArena('pit');
      /* nobody starts a Showstopper on a player who is out */
      {X.T.god=false;const[e,o]=only('boss','grunt');pin(e,2,0,0);pin(G.P,0,0,0);e.stars=3;G.P.hp=0;ko(G.P);let sup=false;for(let i=0;i<60;i++){quick(1);sup=sup||e.st==='super'}if(sup)bad.push('BAD Showstopper on a player who is out');X.T.god=true}
      return{rise:+rise.toFixed(2),through:+out.toFixed(2),turn:+turn.toFixed(2),bad}}"""))
    # memory: the same counts after many rounds as after a few, with real drawing
    print('long match',g.evaluate("""()=>{const bad=[],m=ren.info.memory,row=[];X.T.god=true;$c('goB');$c('reB');f(5,true);
      for(let r=0;r<30;r++){G.foes.forEach(drop);G.foes=[];wipeTape();G.round=-9;G.mode='play';G.next=0;spawn(WAVES[r%5]);G.foes.forEach((e,i)=>{setS(e,'free',0);e.g.visible=true;e.inv=0});stand();G.foes.forEach((e,i)=>{if(i%2)ignite(e);e.inv=0;hurt(e,e.K.hp*.4,i%3-1,1,2,{kind:'check'})});tossItem(Object.keys(ITEMS)[r%9]);f(12,true);G.foes.forEach(e=>{e.inv=0;hurt(e,999,1,0,3,{kind:'check',ground:true})});f(6,true);clearItems();if(r===9||r===29)row.push([m.geometries,m.textures,ren.info.programs.length,FOES.all.length,scene.children.length])}
      const[a,z]=row;if(z[0]>a[0]+6||z[1]>a[1]||z[3]>a[3]||z[4]>a[4]+6)bad.push('BAD grows');if(z[3]>8)bad.push('BAD too many copies');return{'geometries, textures, programs, copies, objects after 10 and 30 rounds':row,bad}}"""))
    print('slow device',g.evaluate("""()=>{const bad=[],F=only('grunt','rush','big','boss','grunt');G.mode='play';f(3,true);const was=F.map(e=>e.cat.fur.layers),caps=[],full=FOES.cap;for(let i=0;i<240;i++)furPace(i<3||i>99&&i<103?.2:1/60);furPace(4);for(let i=0;i<60;i++)furPace(.03);for(let i=0;i<120;i++)furPace(1/60);if(FOES.cap!==full)bad.push('BAD one stutter thins the fur');for(let i=0;i<30;i++)furPace(.35);const crawl=FOES.cap;if(crawl>=full)bad.push('BAD three frames a second keeps all fur');for(let i=0;i<30;i++){for(let k=0;k<60;k++)furPace(.04);caps.push(FOES.cap+'/'+CAT.cap)}furPace(.01);if(FOES.cap||F.some(e=>e.cat.g.visible&&e.cat.fur.shell.visible))bad.push('BAD fur stays on');if(CAT.cap<1)bad.push('BAD the player lost all fur');
      F[0].x=400;F[0].g.position.x=400;furPace(.01);if(F[0].cat.g.visible)bad.push('BAD drawn out of view');return{layers:was,crawl,steps:[...new Set(caps)].join(' '),bad}}"""))
    g.close()
    # a small screen: fur on the nearest opponent only, more while frames are fast, never again after they were too much
    g,ok=page(small=True);print('small screen',g.evaluate("""()=>{const bad=[],F=only('grunt','rush','big','boss','grunt'),furry=()=>F.filter(e=>e.cat.g.visible&&e.cat.fur.shell.visible).length;X.T.god=true;G.P.x=0;G.P.z=3;f(40,true);G.mode='play';const go=(d,n)=>{for(let i=0;i<n;i++)furPace(d);return furry()},a=go(1/60,1),b=go(1/60,800),c=go(.04,130),d=go(1/60,800);if(a!==1)bad.push('BAD starts with '+a);if(b<3)bad.push('BAD never gets more');if(c>=b||d>c)bad.push('BAD goes up and down '+[b,c,d]);return{'with fur at first, fast, slow, fast again':[a,b,c,d],bad}}"""));g.context.close()
    # the model arrives late: during the slow-motion finish it waits, and someone who was hurt before it came is torn on that side only
    for late in('finish','hurt'):
        held=[];g,ok=page(hold=held)
        while not held:g.wait_for_timeout(30)
        g.evaluate("""late=>{const[e]=only('grunt'),P=G.P;X.T.god=true;window.e0=e;if(e.cat)throw Error('BAD not blocky');ren.render=()=>{};for(let i=0;i<60;i++){Object.assign(P,{x:-8+i*.11,z:0,vx:7,vz:0,f:Math.PI/2});Object.assign(e,{x:0,z:0,vx:0,vz:0,f:-Math.PI/2,atkT:99});X.frame(1/60)}
          e.inv=0;if(late==='hurt')hurt(e,20,1,0,1,{kind:'check'});else{e.hp=1;hurt(e,50,1,0,6,{src:P,kind:'spin',down:true});for(let i=0;i<30;i++)X.frame(1/60)}}""",late);held[0].continue_();held.clear()
        if late=='finish':g.wait_for_function("FOES.all.length>4",timeout=60000);g.wait_for_timeout(2500)
        else:g.evaluate('foeReady')
        print('late',late,g.evaluate("""async late=>{const bad=[];if(late==='hurt'){stand();f(60);const s=e0.cat.dmg?e0.cat.dmg.sides.map(q=>+q.toFixed(2)):[1,0,0,0];if(s[0]<.2||s.slice(1).some(q=>q>.05))bad.push('BAD torn on the wrong sides '+s);return{s,bad}}
          let n=0;if(!LIVE.on||e0.cat)bad.push('BAD the replay was cut off');while(G.round>0&&n++<400){X.frame(1/60);if(FINAL-G.round<HIT&&!LIVE.on)bad.push('BAD replay stops')}await foeReady;if(!FOES.src)bad.push('BAD never ready');const[w]=only('grunt');if(!w.cat)bad.push('BAD next opponent is blocky');return{frames:n,bad:bad.slice(0,3)}}""",late));g.close()
    for what,say in(('**/assets/'+model+'*','without the model'),('**/assets/'+model+'-damage.js','without its damage')):
        g,ok=page(what);print(say,g.evaluate("""whole=>{const F=only('grunt','boss');X.T.god=true;f(60,true);F[0].inv=0;hurt(F[0],20,1,0,4,{src:G.P,kind:'check'});for(let i=0;i<200;i++)X.frame(1/60,i%50===0);let n=0;G.foes[0].b.traverse(o=>{if(o.isMesh&&o.visible)n++});
          return whole?(G.foes.every(e=>!e.cat)&&n>3?'blocky opponents play':'BAD'):(G.foes.every(e=>e.cat&&!e.cat.dmg)?'opponents play, whole':'BAD')}""",say=='without the model'),'' if ok==(say!='without the model') else 'BAD');g.close()
    b.close()
