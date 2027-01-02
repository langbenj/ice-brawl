# one scene, all skins: python skinshot.py out.png angle height zoom(fov) lookY skins...
import sys,threading,http.server,re,json
from playwright.sync_api import sync_playwright
from PIL import Image
class C(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),C);threading.Thread(target=sv.serve_forever,daemon=True).start()
out=sys.argv[1];an,hy,fov,ly=map(float,sys.argv[2:6]);names=sys.argv[6:]
sk=re.search(r"const SKINS=\{.*?\]\}",open('index.html').read(),re.S).group(0)
open(out+'.html','w').write('''<body style="margin:0"><canvas id=c></canvas><script src=three.min.js></script><script src=GLTFLoader.js></script><script src=fur.js></script><script>'''+sk+'''
const r=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true});r.setSize(520,520);r.outputEncoding=THREE.sRGBEncoding;const s=new THREE.Scene();s.background=new THREE.Color(0x4d8aa8);
s.add(new THREE.HemisphereLight(0xe8f4ff,0x7fa3ba,.75));const l=new THREE.DirectionalLight(0xfff1dc,.85);l.position.set(3,6,4);s.add(l);const cam=new THREE.PerspectiveCamera(20,1,.05,60);let b,t,f,o;
(async()=>{const g=await new Promise(o=>new THREE.GLTFLoader().load('kitten-fur.glb',o));s.add(g.scene);const m=await new THREE.TextureLoader().loadAsync('fur-mask.png');g.scene.traverse(x=>{if(x.name=='EarTufts')t=x;if(x.isMesh&&x.geometry.attributes._fur)b=x});o=b.material.map;f=growFur(b,m);window.ok=1})();
window.shot=async(k,a,y,fv,ly)=>{const v=SKINS[k];let m=o;if(v[3]){m=await new THREE.TextureLoader().loadAsync(v[3]);m.flipY=false;m.encoding=THREE.sRGBEncoding;m.wrapS=m.wrapT=THREE.RepeatWrapping}b.material.map=f.shell.material.map=m;f.uniforms.furLength.value=v[4];f.uniforms.thick.value=v[5];f.uniforms.shag.value=v[6];t.visible=k=='maine-coon';cam.fov=fv;cam.updateProjectionMatrix();cam.position.set(Math.sin(a)*3.4,y,Math.cos(a)*3.4);cam.lookAt(0,ly,0);r.render(s,cam)}</script>''')
with sync_playwright() as p:
    br=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);g=br.new_page(viewport={'width':520,'height':520});g.on('pageerror',lambda e:print('ERR',e));g.goto(f'http://127.0.0.1:{sv.server_port}/{out}.html');g.wait_for_function('window.ok',timeout=30000)
    im=Image.new('RGB',(520*len(names),520))
    for i,k in enumerate(names):
        g.evaluate('a=>shot(...a)',[k,an,hy,fov,ly]);g.screenshot(path=out+'.t.png');im.paste(Image.open(out+'.t.png').convert('RGB'),(i*520,0))
    im.save(out)
