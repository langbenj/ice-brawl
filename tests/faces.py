"""Checks the faces (js/faces.js) on every model: the right expression for what happens, heads that turn to what matters and never too far, a still face in the film,
faces in the replay of the final hit, and that a fight goes exactly the same with and without them. Pictures go to tests/shots/face-*.png. `ERR` or `BAD` means something broke"""
import base64
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
from pathlib import Path
from chrome import launch
ROOT=Path(__file__).resolve().parent.parent
LIB="""window.X=__game;window.G=X.G;window.f=n=>{for(let i=0;i<n;i++){G.stop=G.slow=0;X.frame(1/60,false)}};window.mood=S=>Object.keys(MIEN).find(m=>MIEN[m]===S.cat.face.to);
 window.pair=()=>{document.getElementById('goB').click();document.getElementById('reB').click();G.next=0;G.intro=G.show=0;G.foes.forEach(drop);G.foes=[];clearItems();stars.slice().forEach(s=>s.g&&s.g.parent&&s.g.parent.remove(s.g));stars.length=0;spawn(['grunt','grunt']);
  const P=G.P;G.foes.forEach((e,i)=>{setS(e,'free',0);e.g.visible=true;e.landed=true;e.leap=false;e.inv=0;e.y=e.vy=0;put(e,i?11:1.4,i?-6:.3,-1.57)});put(P,-1.5,0,1.57);f(2);return[P,...G.foes]};
 window.put=(S,x,z,a)=>{Object.assign(S,{x,z,f:a,vx:0,vz:0,atkT:99,hunt:false});S.cat.back.on=false;S.cat.back.a=0;S.cat.back.t=99};0"""
RUN="""async k=>{await catSkin(k);const bad=[],out=[],seen={};ren.setPixelRatio(1);ren.setSize(600,600,false);
 const shot=(S,t)=>{const q=new THREE.PerspectiveCamera(24,1,.1,200),h=new THREE.Vector3();S.g.updateMatrixWorld(true);S.cat.B.Head.getWorldPosition(h);const a=S.cat.yaw+.35;q.position.set(h.x+Math.sin(a)*6,h.y+1.5,h.z+Math.cos(a)*6);q.lookAt(h.x,h.y,h.z);ren.render(scene,q);out.push([t,ren.domElement.toDataURL('image/png')])};
 const want=(S,t,...m)=>{const g=seen[t]=mood(S);if(!m.includes(g))bad.push('BAD '+t+': '+g)};const ex=(S,n)=>S.cat.face.ex[EXK.indexOf(n)];
 let[P,e,o]=pair();f(30);want(P,'watching','keen');want(e,'foe watching','smirk','grin');shot(P,'watching');
 put(e,-1.5,5,0);f(40);const y1=P.cat.face.y;put(e,-1.5,-5,0);f(40);const y2=P.cat.face.y;if(y1*y2>=0||Math.abs(y1)<.6||Math.abs(y2)<.6)bad.push('BAD head does not follow '+[y1,y2]);put(e,-1.5,5,0);f(40);shot(P,'looks to the side');
 [P,e,o]=pair();hurt(P,8,-1,0,3,{src:e});f(5);want(P,'small hit','sting');if(ex(P,'lid')<.6)bad.push('BAD slow grimace');shot(P,'small hit');
 [P,e,o]=pair();P.inv=0;hurt(P,26,-1,0,6,{src:e,down:true});f(8);want(P,'big hit','hurt');want(e,'foe after a big hit','joy','grin');shot(P,'big hit');shot(e,'foe after it');f(50);want(P,'lying','dazed','hurt');
 [P,e,o]=pair();hurt(e,26,1,0,6,{src:P,down:true});f(12);want(P,'after a big hit','joy','grin');want(e,'foe hit','hurt');shot(P,'after a big hit');shot(e,'foe hit');
 [P,e,o]=pair();e.hp=5;hurt(e,26,1,0,6,{src:P,down:true});f(20);want(P,'after a knockout','joy');shot(P,'after a knockout');
 [P,e,o]=pair();P.hp=P.K.hp*.2;put(e,8,-6,0);f(60);want(P,'nearly out','tired');shot(P,'nearly out');
 [P,e,o]=pair();setS(e,'wind',.6);e.plan='check';f(8);want(e,'foe winding up','fierce');shot(e,'foe winding up');
 /* a long fight: nothing wild */
 [P,e,o]=pair();X.T.god=true;G.foes.forEach(q=>q.atkT=.5);let most=0,moods=new Set();for(let i=0;i<1500;i++){if(i%90===0)X.act(P,['spin','grab','camel','sweep'][i/90%4]);f(1);for(const S of all())if(S.cat){const H=S.cat.B.Head.rotation;most=Math.max(most,Math.abs(H.y));moods.add(mood(S));if(!S.cat.face.ex.every(v=>isFinite(v)&&v>-1.5&&v<1.5)||![H.x,H.y,H.z].every(isFinite))bad.push('BAD number')}}
 if(most>1.5)bad.push('BAD head turned too far '+most);X.T.god=false;
 return{seen,most:+most.toFixed(2),moods:[...moods].join(' '),bad,out}}"""
# a whole seeded fight, by itself; with plain=1 there are no faces
FIGHT="""()=>{let s=5;Math.random=()=>(s=s*16807%2147483647)/2147483647;document.getElementById('goB').click();document.getElementById('reB').click();const P=G.P;let t='';for(let i=0;i<2400;i++){if(i%50===0)X.act(G.P,['check','spin','grab','camel','sweep'][i/50%5]);X.frame(1/60,false);if(i%200===0)t+=all().map(S=>[S.x.toFixed(4),S.z.toFixed(4),S.hp.toFixed(2)]).join('|')+';'}return t}"""
REPLAY="""()=>{const bad=[];const[P,e,o]=pair();o.hp=0;ko(o);f(60);e.hp=4;e.inv=0;f(40);hurt(e,30,1,0,8,{src:P,down:true});let n=0,m=new Set();for(let i=0;i<200;i++){X.frame(1/60,false);if(LIVE.on){n++}m.add(mood(P))}return{replayed:n,moods:[...m].join(' '),bad:m.has('joy')?bad:['BAD no joy at the end']}}"""
FILMED="""async()=>{const bad=[];const[P,e]=pair();await catSkin('nub');hurt(P,26,-1,0,6,{src:e,down:true});f(8);if(await playFilm()!==true)return{bad:['BAD no film']};for(let i=0;i<30;i++)X.frame(1/60,false);if([CAT,FILM.nub.home].some(c=>c.face.ex.some(v=>v)))bad.push('BAD a face moves in the film');endFilm();return{bad}}"""
def page(b,plain=0):
    g=b.new_page(viewport={'width':480,'height':300});g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print('ERR',m.text[:600]) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
    g.add_init_script('window.__manual=true');g.route('**/fonts.g*/**',lambda r:r.abort())
    if plain:g.route('**/js/faces.js',lambda r:r.fulfill(body=(ROOT/'js/faces.js').read_text().replace('if(!F)return;','return;'),content_type='text/javascript'))
    g.goto((ROOT/'index.html').as_uri());g.evaluate('foeReady');g.evaluate('catReady');g.evaluate(LIB);return g
def one(k):
    with sync_playwright() as p:
        b=launch(p);g=page(b,k=='plain')
        if k in('plain','faces'):r=g.evaluate(FIGHT)
        elif k in('replay','film'):r=g.evaluate(REPLAY if k=='replay' else FILMED)
        else:
            r=g.evaluate(RUN,k);shots=ROOT/'tests/shots';shots.mkdir(exist_ok=True)
            for t,s in r.pop('out'):(shots/('face-'+k+'-'+t.replace(' ','-')+'.png')).write_bytes(base64.b64decode(s.split(',')[1]))
        b.close();return r
ks=['zoey','crochet','nub','persian','replay','film','plain','faces']
with ThreadPoolExecutor(4) as ex:R=dict(zip(ks,ex.map(one,ks)))
for k in ks[:6]:print(k,R[k])
print('same fight without faces' if R['plain']==R['faces'] else 'BAD faces change the fight')
