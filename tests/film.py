"""Plays the opening film (js/intro*.js): every shot runs and keeps its people in the picture, skaters stand on the ice, the pair's paws meet, only the one
hockey team plays, she is whole before the fight and torn after it, claws come with the forge, a controller or Skip ends it, the kitten goes back to the game
with her claws, and the game still works when the film's files are missing. `ERR` or `BAD` means something broke. Pictures go to tests/shots/film-*.png.
Runs in parts at the same time; `film.py 3` runs one part only."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from chrome import launch
import base64,subprocess,sys
ROOT=Path(__file__).resolve().parent.parent;OUT=ROOT/'tests/shots';OUT.mkdir(exist_ok=True)
PARTS=[range(0,6),range(6,12),range(12,18),range(18,24),'end','missing']
if len(sys.argv)<2:
    for group in(PARTS[:3],PARTS[3:]): # three browsers at a time
        ps=[subprocess.Popen([sys.executable,__file__,str(PARTS.index(x))],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True) for x in group]
        for q in ps:print(q.communicate()[0],end='')
    sys.exit()
part=PARTS[int(sys.argv[1])]
with sync_playwright() as p:
    b=launch(p)
    def page(block=None):
        g=b.new_page(viewport={'width':800,'height':450});g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print('ERR',m.text[:400]) if m.type=='error' and 'ERR_FAILED' not in m.text else None);g.add_init_script("window.__manual=true;window.__pad={id:'x',connected:true,mapping:'standard',timestamp:1,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[window.__pad]");g.route('**/fonts.g*/**',lambda r:r.abort())
        if block:g.route(block,lambda r:r.abort())
        g.goto((ROOT/'index.html').as_uri());g.evaluate('foeReady');return g
    if isinstance(part,range):
        g=page();print(f'shots {part[0]+1} to {part[-1]+1}',g.evaluate("""async w=>{const F=FILM,bad=[],v=new THREE.Vector3(),q=new THREE.Vector3(),out={};window.pics=[];if(await playFilm()!==true)return 'BAD the film did not start';ren.setSize(800,450,false);if(SHOTS.length!==24||LOOKS.length!==24)bad.push('BAD number of shots');
     const claws=()=>[].concat(CAT.claws||[]).some(m=>m.visible);
     for(const i of w){const S=SHOTS[i];cutTo(F,i);const n=Math.round(S.len*30)-2,mid=Math.round(n*.75);let sink=0,float=0,gap=0,seen=0,people=0;
      for(let k=0;k<n;k++){filmFrame(1/30,k===mid);if(F.i!==i){bad.push('BAD shot '+(i+1)+' ended early');break}
       for(const a of F.all)if(a.g.visible){let low=9;for(const[b,p]of a.pts)low=Math.min(low,v.copy(p).applyMatrix4(b.matrixWorld).y);if(!isFinite(low))bad.push('BAD pose in shot '+(i+1));if(i>0&&i<4){sink=Math.min(sink,low);float=Math.max(float,low)}}
       if(i===3)gap=Math.max(gap,handAt(F.cat,'Left',v).distanceTo(handAt(F.nub,'Right',q)));
       if(k===mid){pics.push([i+1,ren.domElement.toDataURL('image/png')]);for(const a of F.all)if(a.g.visible&&a.g.parent===(S.away?F.away:F.scene)){people++;v.setFromMatrixPosition(a.B.Head.matrixWorld).project(F.cam);if(Math.abs(v.x)<1&&Math.abs(v.y)<1.05&&v.z<1)seen++}
        const t=F.team.filter(a=>a.g.visible).length,torn=CAT.dmg.uniforms.dmgSide.value.length();
        if(i>0&&i!==22&&!seen)bad.push('BAD nobody in the picture in shot '+(i+1));if([0,3,4,5,6,7,8].includes(i)&&t)bad.push('BAD team in shot '+(i+1));if(i<10&&torn>.01)bad.push('BAD torn before the fight '+(i+1));if(i>10&&i!==15&&torn<.05)bad.push('BAD not torn in shot '+(i+1));
        if(claws()!==(i>=22))bad.push('BAD claws in shot '+(i+1));
        const c=document.createElement('canvas');c.width=40;c.height=22;const x=c.getContext('2d');x.drawImage(ren.domElement,0,0,40,22);const d=x.getImageData(0,0,40,22).data;let m=0;for(let j=0;j<d.length;j+=4)m+=(d[j]+d[j+1]+d[j+2])/3;m/=880;if(m<8||m>215)bad.push('BAD brightness '+m+' in shot '+(i+1));out[i+1]=[S.cap,'seen '+seen+'/'+people,'light '+Math.round(m)]}}
      if(gap>.45)bad.push('BAD paws apart '+gap);if(sink<-.03||float>.14)bad.push('BAD off the ice '+[i+1,sink,float])}
     for(const a of[F.cat]){const q=a.hair.mesh.geometry.attributes.aRoot.array,s=new Set();for(let i=0;i<q.length;i+=3)s.add(q[i]+','+q[i+1]);if(a.hair.count<20000||s.size<a.hair.count*.99)bad.push('BAD hair '+[a.hair.count,s.size])}
     const N=F.nub.home;if(N.dmg.top()>.01)bad.push('BAD Nub counts as torn');if(!N.fur.shell.visible||N.claws.some(m=>m.visible))bad.push('BAD Nub has claws or no fur');return {...out,bad}}""",list(part)))
        for i,x in g.evaluate('window.pics'):(OUT/f'film-{i}.png').write_bytes(base64.b64decode(x.split(',')[1]))
    elif part=='end':
        g=page();print('ending it',g.evaluate("""async()=>{const F=FILM,bad=[],claws=()=>[].concat(CAT.claws||[]).every(m=>m.visible);if(await playFilm()!==true)return 'BAD the film did not start';
     cutTo(F,12);for(let k=0;k<20;k++)filmFrame(1/30,k===19);
     __pad.buttons[0].pressed=true;__game.frame(1/60,false);if(F.on)bad.push('BAD a controller does not skip');if(G.mode!=='menu')bad.push('BAD skipping pressed the menu: '+G.mode);__pad.buttons[0].pressed=false;__game.frame(1/60,false);
     const back=w=>{if(!claws()||CAT.g.parent!==G.P.b||!CAT.g.children.length||F.cat.tulle.visible||F.cat.hair.mesh.visible||!CAT.fur.shell.visible||!CAT.body.visible||CAT.body.material.color.r<1.19||CAT.dmg.uniforms.dmgSide.value.length()>.01||F.cat.brows.L.visible||(F.hots||[]).some(o=>o.visible))bad.push('BAD kitten not handed back after '+w)};const nub=w=>{const N=F.nub.home,t=N.body.material.color.r;if(N.g.children[0]!==F.nub.root||!N.claws.every(m=>m.visible)||Math.abs(t-MODELS.nub.tone)>.001||F.nub.brows.L.visible)bad.push('BAD Nub not handed back after '+w)};nub('a skip');back('a skip in the fight');
     await playFilm();cutTo(F,22);for(let k=0;k<8;k++)filmFrame(1/30,k===7);document.getElementById('filmS').click();if(F.on)bad.push('BAD Skip');back('the forge');
     await playFilm();for(let i=0;i<24;i++){if(F.i!==i)bad.push('BAD order '+[i,F.i]);F.t=SHOTS[i].len-.02;if(i<23){filmFrame(1/30,false);filmFrame(1/30,false)}}for(let k=0;k<30&&F.on;k++)filmFrame(1/30,false);if(F.on)bad.push('BAD the film never ends');back('the end');
     document.getElementById('goB').click();for(let k=0;k<30;k++)__game.frame(1/60,k===29);if(G.mode!=='play')bad.push('BAD no game after the film');await new Promise(r=>setTimeout(r,300));if(catK!=='zoey'||modelOf(catK)!=='zoey'||G.P.cat!==CAT||CAT===F.cat.home||CAT.g===F.cat.home)bad.push('BAD Zoey did not come back');
     /* and the film works when the player is Nub */
     document.getElementById('goB').click();await catSkin('nub');await playFilm();if(CAT===F.nub.home)bad.push('BAD two Nubs');for(let k=0;k<10;k++)filmFrame(1/30,k===9);endFilm();for(let i=0;i<100&&catK!=='nub';i++)await new Promise(r=>setTimeout(r,50));await new Promise(r=>setTimeout(r,300));nub('playing as him');if(CAT!==F.nub.home||G.P.cat!==CAT||CAT.g.parent!==G.P.b)bad.push('BAD Nub did not come back as the player');return {bad}}"""))
    else:
        for what in['**/assets/nub.js','**/js/intro*.js']:
            g=page(what);print('without',what,g.evaluate("""async()=>{if(typeof playFilm!=='undefined'){await playFilm();if(FILM.on||document.body.classList.contains('film'))return 'BAD stuck'}document.getElementById('goB').click();for(let k=0;k<20;k++)__game.frame(1/60,false);return G.mode==='play'?'the game plays':'BAD '+G.mode}"""));g.close()
    b.close()
