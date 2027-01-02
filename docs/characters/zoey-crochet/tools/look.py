# 0. The finished yarn colours (model/crochet.js, as on her viewer page) as pictures in Meshy's own layout: look.png, and fuzz.png for the loose fibres
# also Nub's, with his corgi.js (docs/characters/corgi-plush): plus gloss.png for his satin
# and the wolf's, with his wolf.js (docs/characters/wolf-plush) and `thug` at the end: plus relief.png, his softened relief without the carved hair
# usage, in the working folder with src.glb: python look.py <three.min.js> <GLTFLoader.js> <crochet.js> [thug]
import sys,base64,io
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);g=b.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:400]));g.goto('about:blank')
    for f in sys.argv[1:4]:g.add_script_tag(path=f)
    im=g.evaluate("""async([d,wolf])=>{const a=Uint8Array.from(atob(d),c=>c.charCodeAt(0)).buffer,G=await new Promise((k,n)=>new THREE.GLTFLoader().parse(a,'',k,n));let M;G.scene.traverse(m=>{if(m.isMesh)M=m});
      const R=new THREE.WebGLRenderer(),Y=(window.plushUp||window.yarnUp)(R,M,{size:2048}),out=[];for(const t of[Y.map,Y.mask,M.material.roughnessMap,wolf&&M.material.normalMap].filter(Boolean)){t.encoding=THREE.LinearEncoding;const S=2048,T=new THREE.WebGLRenderTarget(S,S),s=new THREE.Scene();
      s.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{t:{value:t}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(t,v).rgb,1.);}'})));
      R.setRenderTarget(T);R.render(s,new THREE.Camera());const px=new Uint8Array(S*S*4);R.readRenderTargetPixels(T,0,0,S,S,px);const c=document.createElement('canvas');c.width=c.height=S;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px.buffer),S,S),0,0);out.push(c.toDataURL('image/png'))}
      return out}""",[base64.b64encode(open('src.glb','rb').read()).decode(),sys.argv[4:]==['thug']])
    for n,x in zip(('look','fuzz','gloss','relief'),im):open(n+'.png','wb').write(base64.b64decode(x.split(',')[1]))
    b.close()
