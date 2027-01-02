/* ---------- small film sets for the intro: living room, alley, desk, cave forge, shack ----------
  const P=introPlaces(scene,ren); P.show('home'|'alley'|'desk'|'cave'|'shack'|null,opts); P.update(dt,t) every frame.
  It owns the whole scene: scene.background, scene.fog and the lights (P.lights: hemi, spot, dir, p1, p2; made once, only retuned).
  Sets are built on first show; asking for a prop (P.screen, P.bowl, P.door...) builds its set too. P.build(name) does it ahead of time.
  Where people go: P.<set>.userData.at, each [x,y,z,ry]; ry 0 faces the camera side (+z). Film cameras: userData.cam, [x,y,z, tx,ty,tz, fov].
  The hair shader ignores point lights, so whatever must light a character is the spot or the directional light.
  opts: light (strength of everything, 1), door (0..1, alley and shack). */
function introPlaces(scene,ren){
 const T=THREE,M=Math,PI=M.PI,{sin,cos,min,max,floor,round,abs,hypot,tan,pow}=M,V=(x,y,z)=>new T.Vector3(x,y,z),hx=(h=0xffffff)=>h<4096?(h>>8)*0x110000+(h>>4&15)*0x1100+(h&15)*17:h,C=h=>new T.Color(hx(h)),junk=[],keep=o=>(junk.push(o),o);
 const PG=(...a)=>new T.PlaneGeometry(...a),CG=(...a)=>new T.CylinderGeometry(...a),SG=(...a)=>new T.SphereGeometry(...a),TG=(...a)=>new T.TorusGeometry(...a),KG=(...a)=>new T.ConeGeometry(...a),GP=()=>new T.Group(),PA=g=>g.attributes.position.array,UA=g=>g.attributes.uv.array,NA=g=>g.attributes.normal.array,HP=PI/2,PM=[-1,1];
 let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},mix=(a,b,f)=>a+(b-a)*f,rr=(a,b)=>mix(a,b,rnd()),jit=a=>rr(-a,a),pick=a=>a[rnd()*a.length|0],cl=(x,a=0,b=1)=>max(a,min(b,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
 const hash=(x,y,z)=>{const s=sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-floor(s)};
 const noise=(x,y,z)=>{const i=floor(x),j=floor(y),k=floor(z),f=x-i,g=y-j,h=z-k,u=f*f*(3-2*f),v=g*g*(3-2*g),w=h*h*(3-2*h),L=(c)=>mix(mix(hash(i,j,c),hash(i+1,j,c),u),mix(hash(i,j+1,c),hash(i+1,j+1,c),u),v);return mix(L(k),L(k+1),w)};
 /* distance to the nearest stone and how near its edge is */
 const cells=(x,y,z)=>{const i=floor(x),j=floor(y),k=floor(z);let a=9,b=9,id=0;for(let p=-1;p<2;p++)for(let q=-1;q<2;q++)for(let r=-1;r<2;r++){const X=i+p,Y=j+q,Z=k+r,d=hypot(X+hash(X,Y,Z)-x,Y+hash(Y,Z,X+9)-y,Z+hash(Z,X,Y+5)-z);if(d<a){b=a;a=d;id=hash(X+3,Y,Z)}else if(d<b)b=d}return[a,b-a,id]};

 /* ===== canvas pictures ===== */
 const F=(n,f)=>{for(let i=0;i<n;i++)f(i)};
 const canvas=(w,h,draw,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=keep(new T.CanvasTexture(c));t.anisotropy=min(8,ren.capabilities.getMaxAnisotropy());if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t};
 const Q=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},grey=(v,a=1)=>`rgba(${v},${v},${v},${a})`,disc=(g,c,x,y,r,q=1)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,r*q,0,0,7);g.fill()};
 const grad=(g,L,x0,y0,x1,y1)=>{const q=g.createLinearGradient(x0,y0,x1,y1);L.forEach((c,i)=>q.addColorStop(i/(L.length-1),c));return q};
 const specks=(g,w,h,n,a,r=2)=>{for(let i=0;i<n;i++)Q(g,grey(rnd()<.5?0:255,a*rnd()),rnd()*w,rnd()*h,r*rnd()+.5,r*rnd()+.5)};
 /* text stretched to exactly fill w x h, so any font the machine has will fit */
 const FONT='Impact,"Arial Narrow","Liberation Sans Narrow","Roboto Condensed",Arial,"Liberation Sans",sans-serif';
 const text=(g,s,x,y,w,h,a=0)=>{g.save();g.translate(x,y);g.rotate(a);g.font='900 100px '+FONT;g.textAlign='center';g.textBaseline='alphabetic';const m=g.measureText(s),up=m.actualBoundingBoxAscent||72;g.scale(w/m.width,h/up);g.translate(0,up/2);g.fillText(s,0,0);if(g.stroked)g.strokeText(s,0,0);g.restore()};
 const grain=(g,x,y,w,h,n,dark=.22)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();for(let i=0;i<n;i++){const Y=y+rnd()*h,a=rr(1,5),p=rnd()*7,k=1+rnd()*2|0;g.strokeStyle=grey(rnd()<.62?30:255,rnd()*dark);g.lineWidth=rr(.6,3);g.beginPath();for(let q=0;q<=16;q++)g.lineTo(x+w*q/16,Y+sin(q/16*PI*2*k+p)*a);g.stroke()}g.restore()};
 const wrap=(g,c,x,y,r,q,w,h)=>{for(const X of[x-w,x,x+w])for(const Y of[y-h,y,y+h])disc(g,c,X,Y,r,q)};
 const back=(g,L,w,h)=>Q(g,grad(g,L,0,0,0,h),0,0,w,h),poly=(g,c,L)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<L.length;i+=2)g.lineTo(L[i],L[i+1]);g.fill()};
 const TEX={
 wood:()=>canvas(512,512,(g,w,h)=>{Q(g,'#d2d2d2',0,0,w,h);grain(g,0,0,w,h,230,.26);for(let i=0;i<4;i++){const x=rr(60,450),y=rr(60,450);for(let r=5;r>0;r--){g.strokeStyle=grey(60,.3);g.lineWidth=2;g.beginPath();g.ellipse(x,y,r*6,r*2.6,0,0,7);g.stroke()}disc(g,grey(50,.6),x,y,6,.5)}},1),
 floor:()=>canvas(1024,1024,(g,w,h)=>{for(let r=0;r<8;r++){let x=-rnd()*400;while(x<w){const l=rr(330,560),v=rr(165,232)|0;Q(g,grey(v),x,r*128,l,128);grain(g,x,r*128,l,128,46,.2);Q(g,grey(20,.75),x,r*128,4,128);x+=l}Q(g,grey(15,.8),0,r*128,w,5);Q(g,grey(255,.2),0,r*128+5,w,3)}},1),
 brick:()=>canvas(1024,1024,(g,w,h)=>{Q(g,'#5c5c5c',0,0,w,h);specks(g,w,h,3000,.2,4);for(let r=0;r<8;r++)for(let c=-1;c<5;c++){const x=c*256+(r%2)*128+jit(3),y=r*128+jit(2),v=rr(150,235)|0;if(c===4&&!(r%2))continue;g.fillStyle=grey(v);g.beginPath();const X=x+7,Y=y+7,W=242,H=114,R=12;g.moveTo(X+R,Y);g.arcTo(X+W,Y,X+W,Y+H,R);g.arcTo(X+W,Y+H,X,Y+H,R);g.arcTo(X,Y+H,X,Y,R);g.arcTo(X,Y,X+W,Y,R);g.fill();g.save();g.clip();Q(g,grey(255,.16),X,Y,W,8);Q(g,grey(0,.2),X,Y+H-10,W,10);for(let i=0;i<14;i++)disc(g,grey(rnd()<.5?0:255,.07),X+rnd()*W,Y+rnd()*H,rr(5,34),.6);g.restore()}specks(g,w,h,5000,.16,3)},1),
 rock:()=>canvas(512,512,(g,w,h)=>{Q(g,'#c4c4c4',0,0,w,h);for(let i=0;i<420;i++){const x=rnd()*w,y=rnd()*h,r=rr(6,46),c=grey(rnd()<.55?0:255,.07);wrap(g,c,x,y,r,.6,w,h)}for(let i=0;i<26;i++){let x=rnd()*w,y=rnd()*h,a=rnd()*7;g.strokeStyle=grey(20,.26);g.lineWidth=rr(1,2.4);g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++){a+=jit(.8);x+=cos(a)*18;y+=sin(a)*18;g.lineTo(x,y)}g.stroke()}specks(g,w,h,5000,.15,3)},1),
 snow:()=>canvas(256,256,(g,w,h)=>{Q(g,'#eeeeee',0,0,w,h);for(let i=0;i<260;i++){const x=rnd()*w,y=rnd()*h,r=rr(3,22),c=grey(rnd()<.5?120:255,.035);wrap(g,c,x,y,r,.8,w,h)}specks(g,w,h,1800,.13,2)},1),
 cloth:()=>canvas(256,256,(g,w,h)=>{Q(g,'#dcdcdc',0,0,w,h);for(let y=0;y<64;y++)for(let x=0;x<64;x++)Q(g,grey((x+y)%2?255:90,rr(.08,.3)),x*4,y*4,4,4)},1),
 patch:()=>canvas(1024,1024,(g,w,h)=>{const P=['#a63a34','#c9953f','#3f6b66','#5d7f9e','#7a3f63','#6f8242','#d8bd8c','#b8603a','#39567c','#8f4a4a','#cf8d86','#4f7f86'],row=170.67;let last;
  for(let r=0;r<6;r++){const cut=[0];let x=0;while(x<w-260){x+=rr(140,235);cut.push(x)}cut.push(w);for(let i=0;i<cut.length-1;i++){const X=cut[i],W=cut[i+1]-X,Y=r*row,k=rnd()*6|0;let c;do c=pick(P);while(c===last);last=c;g.save();g.beginPath();g.rect(X,Y,W,row);g.clip();Q(g,c,X,Y,W,row);const a=pick(['#f2e2be','#2b2440','#e7c26a','#f0d9d0']);
   if(k===0)for(let q=0;q<9;q++){g.globalAlpha=.3;Q(g,a,X+q*34,Y,13,row);Q(g,a,X,Y+q*34,W,13);g.globalAlpha=.45;Q(g,'#fff',X+q*34+20,Y,2,row);Q(g,'#fff',X,Y+q*34+20,W,2)}
   if(k===1)for(let p=0;p<9;p++)for(let q=0;q<7;q++)disc(g,a+'aa',X+p*32+(q%2)*16,Y+q*28+10,7);
   if(k===2)for(let q=0;q<14;q++){g.globalAlpha=.4;Q(g,a,X+q*22,Y,8,row)}
   if(k===3)for(let q=0;q<7;q++){g.globalAlpha=.3;Q(g,'#1d1a30',X+q*46,Y,20,row);Q(g,'#1d1a30',X,Y+q*46,W,20);g.globalAlpha=.5;Q(g,a,X+q*46+30,Y,3,row);Q(g,a,X,Y+q*46+30,W,3)}
   if(k===4)for(let p=0;p<6;p++)for(let q=0;q<5;q++)for(let e=0;e<5;e++)disc(g,e?a+'99':'#fff8',X+20+p*46+(q%2)*23+cos(e*1.57)*(e?7:0),Y+18+q*36+sin(e*1.57)*(e?7:0),5);
   g.restore();g.lineWidth=9;g.strokeStyle='rgba(30,14,20,.42)';g.strokeRect(X,Y,W,row);g.lineWidth=3;g.setLineDash([11,8]);g.strokeStyle='rgba(255,240,208,.75)';g.strokeRect(X+9,Y+9,W-18,row-18);g.setLineDash([])}}
  for(let i=0;i<256;i++){Q(g,grey(i%2?255:0,.07),0,i*4,w,2);Q(g,grey(i%2?255:0,.07),i*4,0,2,h)}},1),
 paper:()=>canvas(512,512,(g,w,h)=>{const r=(y0,n)=>{for(let x=0;x<n;x++)for(let y=0;y<n;y++){const X=(x+.5+(y%2)*.5)*w/n,Y=(y+.5)*h/n;g.save();g.translate(X,Y);g.globalAlpha=.5;for(let e=0;e<4;e++){g.rotate(HP);disc(g,y0,0,-11,5,2)}disc(g,y0,0,0,4);g.restore()}};Q(g,'#d4d4d4',0,0,w,h);for(let i=0;i<8;i++)Q(g,grey(255,.16),i*64,0,30,h);r('#f4f4f4',4);specks(g,w,h,1500,.1,2)},1),
 rust:()=>canvas(512,512,(g,w,h)=>{Q(g,'#c6c6c6',0,0,w,h);for(let i=0;i<150;i++)disc(g,pick(['rgba(150,78,40,.09)','rgba(120,60,32,.1)','rgba(255,255,255,.08)','rgba(20,26,36,.12)']),rnd()*w,rnd()*h,rr(8,60),rr(.4,1.6));for(let i=0;i<60;i++)Q(g,'rgba(130,66,34,.22)',rnd()*w,rnd()*h,rr(2,9),rr(40,200));specks(g,w,h,2600,.2,3)},1),
 soft:()=>canvas(128,128,(g,w)=>{const q=g.createRadialGradient(64,64,0,64,64,64);[[0,1],[.25,.62],[.5,.27],[.75,.07],[1,0]].forEach(([t,a])=>q.addColorStop(t,grey(255,a)));Q(g,q,0,0,w,w)}),
 puff:()=>canvas(128,128,(g,w)=>{for(let i=0;i<46;i++){const a=rnd()*7,d=rnd()*34,x=64+cos(a)*d,y=64+sin(a)*d,r=rr(12,29),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,grey(255,.15));q.addColorStop(1,grey(255,0));Q(g,q,0,0,w,w)}})};
 const tx={},tex=n=>tx[n]||(tx[n]=TEX[n]());
 /* ===== materials: vertex colours tint grey pictures, so one material does many things ===== */
 const MATS={wood:[.72,.02,'wood'],floor:[.5,.02,'floor'],brick:[.9,.05,'brick'],rock:[.95,.07,'rock'],snow:[.9,.03,'snow'],cloth:[.96,.008,'cloth'],patch:[.95,.012,'patch'],paper:[.95,0,'paper'],rust:[.62,.012,'rust'],plain:[.8,0],shiny:[.28,0],metal:[.42,.004,'rust']},ms={};
 const mat=n=>{if(ms[n])return ms[n];if(n==='lit')return ms[n]=keep(new T.MeshBasicMaterial({vertexColors:true}));const[r,b,t]=MATS[n],o={roughness:r,vertexColors:true,metalness:0};if(t){o.map=tex(t);if(b){o.bumpMap=o.map;o.bumpScale=b}}if(n==='cloth')o.side=T.DoubleSide;return ms[n]=keep(new T.MeshStandardMaterial(o))};
 const basic=o=>keep(new T.MeshBasicMaterial(o)),pic=(map,o)=>basic({map,fog:false,...o});

 /* ===== shapes ===== */
 const at=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>g.applyMatrix4(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(s,s,s)));
 /* a box with really round edges: s rings of faces round each edge, m faces across the flat */
 const rbox=(w,h,d,r=.04,s=2,m=1)=>{const n=2*s+m,g=new T.BoxGeometry(1,1,1,n,n,n),p=PA(g),N=NA(g),S=[w,h,d],a=[0,0,0],b=[0,0,0];r=min(r,w/2,h/2,d/2);
  for(let i=0;i<p.length;i+=3){for(let k=0;k<3;k++){const j=round((p[i+k]+.5)*n),H=S[k]/2-r;if(j<=s){a[k]=-H;b[k]=-tan((1-j/s)*PI/4)}else if(j>=n-s){a[k]=H;b[k]=tan((j-n+s)/s*PI/4)}else{a[k]=mix(-H,H,(j-s)/m);b[k]=0}}
   const l=hypot(...b);for(let k=0;k<3;k++){N[i+k]=b[k]/l;p[i+k]=a[k]+b[k]/l*r}}return wuv(g)};
 /* picture coordinates in world size, seen square on from whichever side a face looks to; long grain follows the longest side */
 const wuv=(g,s=.6)=>{g.computeBoundingBox();const z=g.boundingBox.getSize(V()).toArray(),p=PA(g),N=NA(g),u=UA(g),o=[rnd(),rnd()];for(let i=0,j=0;i<p.length;i+=3,j+=2){const n=[0,1,2].sort((a,b)=>abs(N[i+b])-abs(N[i+a]))[0],[a,b]=[0,1,2].filter(k=>k!==n).sort((a,b)=>z[b]-z[a]);u[j]=p[i+a]*s+o[0];u[j+1]=p[i+b]*s+o[1]}return g};
 const box=(w,h,d,x,y,z,rx,ry,rz,r,s)=>at(wuv(rbox(w,h,d,r||min(.035,w/3,h/3,d/3),s||1)),x,y,z,rx,ry,rz);
 const cyl=(a,b,h,x,y,z,rx,ry,rz,n=18)=>at(CG(a,b,h,n),x,y,z,rx,ry,rz);
 const ball=(r,x,y,z,sx=1,sy=1,sz=1,n=14)=>{const g=SG(r,n,n*.7|0);g.scale(sx,sy,sz);return at(g,x,y,z)};
 const turn=(L,x,y,z,n=24)=>at(new T.LatheGeometry(L.map(p=>new T.Vector2(p[0],p[1])),n),x,y,z);
 const ring=(R,r,x,y,z,rx,ry,rz,n=28)=>at(TG(R,r,8,n),x,y,z,rx,ry,rz);
 const rod=(a,b,r,r1=r,n=8)=>{const d=b.clone().sub(a),g=CG(r1,r,d.length(),n);return g.applyMatrix4(new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1)))};
 const face=(w,h,x,y,z,rx,ry,rz,s)=>{const g=PG(w,h);if(s){const u=UA(g),p=PA(g);for(let i=0;i<4;i++){u[i*2]=(p[i*3]+(x||0))*s;u[i*2+1]=(p[i*3+1]+(y||0))*s}}return at(g,x,y,z,rx,ry,rz)};
 /* move points, then work out soft normals across every seam */
 const warp=(g,f)=>{const p=PA(g),v=V();for(let i=0;i<p.length;i+=3){v.set(p[i],p[i+1],p[i+2]);f(v,i/3);v.toArray(p,i)}g.computeVertexNormals();const N=NA(g),K=new Map();for(let i=0;i<p.length;i+=3){const k=round(p[i]*1e3)*1e8+round(p[i+1]*1e3)*1e4+round(p[i+2]*1e3),q=K.get(k);if(q){q[0]+=N[i];q[1]+=N[i+1];q[2]+=N[i+2];q.push(i)}else K.set(k,[N[i],N[i+1],N[i+2],i])}for(const q of K.values())if(q.length>4){const l=hypot(q[0],q[1],q[2])||1;for(let j=3;j<q.length;j++)for(let e=0;e<3;e++)N[q[j]+e]=q[e]/l}return g};
 const pillow=(w,h,d,r,b,s=.3)=>{const g=wuv(rbox(w,h,d,r,2,6),s);return warp(g,v=>{const x=v.x/w*2,y=v.y/h*2,z=v.z/d*2,c=a=>max(0,1-a*a);if(h<=min(w,d))v.y+=Math.sign(v.y)*b*c(x)*c(z)*(abs(y)>.5?1:abs(y)*2);else v.z+=Math.sign(v.z)*b*c(x)*c(y);v.y+=(noise(v.x*3+w,v.y*3,v.z*3)-.5)*.03})};
 const stone=(r,x,y,z,q=.25,sy=1)=>{const k=rnd()*90,g=warp(new T.IcosahedronGeometry(r,2),v=>{const n=v.clone().normalize();v.multiplyScalar(1-q+q*2*noise(n.x*1.6+k,n.y*1.6,n.z*1.6));v.y*=sy}),p=PA(g),u=UA(g);for(let i=0;i<p.length;i+=9){const e=k=>p[i+3+k]-p[i+k],f=k=>p[i+6+k]-p[i+k],n=[0,1,2].map(k=>abs(e((k+1)%3)*f((k+2)%3)-e((k+2)%3)*f((k+1)%3))),m=n.indexOf(max(...n));for(let q=0;q<3;q++){u[(i/3+q)*2]=p[i+q*3+(m?0:2)]*.5+k;u[(i/3+q)*2+1]=p[i+q*3+(m===1?2:1)]*.5}}return at(g,x,y,z,0,rnd()*7,0)};
 /* ground whose height is f(x,z) */
 const land=(x0,x1,z0,z1,nx,nz,f,s=.35)=>{const g=PG(1,1,nx,nz),p=PA(g),u=UA(g);for(let i=0,j=0;i<p.length;i+=3,j+=2){const x=mix(x0,x1,p[i]+.5),z=mix(z0,z1,.5-p[i+1]);p[i]=x;p[i+1]=f(x,z);p[i+2]=z;u[j]=x*s;u[j+1]=z*s}g.computeVertexNormals();return g};
 const icicle=(x,y,z,l)=>at(KG(.022+l*.05,l,7),x,y-l/2,z,PI);
 /* merge [shape, colour]; a colour may be a function of x,y,z */
 const merge=L=>{let n=0,k=0;for(const[g]of L){const m=g.attributes.position.count;n+=m;k+=g.index?g.index.count:m}const P=new Float32Array(n*3),N=new Float32Array(n*3),W=new Float32Array(n*2),K=new Float32Array(n*3),I=new Uint32Array(k),c=C(0);let v=0,i=0;
  for(const[g,col]of L){const a=g.attributes,m=a.position.count,p=a.position.array;P.set(p,v*3);N.set(a.normal.array,v*3);if(a.uv)W.set(a.uv.array,v*2);const f=typeof col==='function';if(!f)c.set(hx(col));for(let j=0;j<m;j++){if(f)c.set(hx(col(p[j*3],p[j*3+1],p[j*3+2],a.normal.array[j*3+1])));c.toArray(K,(v+j)*3)}if(g.index)for(let j=0;j<g.index.count;j++)I[i++]=g.index.array[j]+v;else for(let j=0;j<m;j++)I[i++]=v+j;v+=m;g.dispose()}
  const o=new T.BufferGeometry(),s=(q,a,z)=>o.setAttribute(q,new T.BufferAttribute(a,z));s('position',P,3);s('normal',N,3);s('uv',W,2);s('color',K,3);o.setIndex(new T.BufferAttribute(I,1));return o};
 const mesh=(g,geo,m,o)=>{const q=new T.Mesh(keep(geo),m);if(o)Object.assign(q,o);g.add(q);return q};
 /* b.w(shape,colour) collects wood, b.W(colour,...box) a wooden box, and so on; b.done() makes one mesh for each material */
 const KEY={w:'wood',m:'metal',p:'plain',c:'cloth',r:'rock',u:'rust',s:'snow',h:'shiny',l:'lit',q:'patch',b:'brick',a:'paper',f:'floor'};
 const bag=(grp,cast=true)=>{const B={},f={};for(const k in KEY){const m=KEY[k];f[k]=(g,c)=>{(B[m]=B[m]||[]).push([g,c]);return f};f[k.toUpperCase()]=(c,...a)=>f[k](box(...a),c)}f.done=()=>{for(const m in B)mesh(grp,merge(B[m]),mat(m),{castShadow:cast&&m!=='lit',receiveShadow:m!=='lit',name:m});return grp};return f};
 const inst=(grp,geo,m,L,cols,o)=>{const q=new T.InstancedMesh(keep(geo),m,L.length);L.forEach((x,i)=>{q.setMatrixAt(i,x);if(cols)q.setColorAt(i,cols[i])});q.frustumCulled=false;if(o)Object.assign(q,o);grp.add(q);return q};
 const mx=(x,y,z,rx=0,ry=0,rz=0,s=1,sy=s,sz=s)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(s,sy,sz));
 const shade=(h,k)=>'#'+C(h).multiplyScalar(k).getHexString(),vary=(h,k=.16)=>C(h).multiplyScalar(rr(1-k,1+k));
 const glow=(grp,x,y,z,r,c,o=1,ry)=>{const q=new T.Sprite(keep(new T.SpriteMaterial({map:tex('soft'),color:hx(c),opacity:o,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false})));q.position.set(x,y,z);q.scale.set(r*2,(ry||r)*2,1);q.renderOrder=3;q.base=o;grp.add(q);return q};

 /* ===== moving air: snow, smoke, flames ===== */
 const U={T:{value:0},Px:{value:720}},tick={home:[],alley:[],desk:[],cave:[],shack:[]},flick=(t,k=0)=>.84+.1*sin(t*9.1+k)+.07*sin(t*17.3+k*3)+.06*sin(t*5.3+k*7);
 const snowfall=(grp,n,[x0,x1,y0,y1,z0,z1],size,speed=1,wind=.25)=>{const g=new T.BufferGeometry(),P=[];for(let i=0;i<n*3;i++)P.push(rnd());g.setAttribute('position',new T.Float32BufferAttribute(P,3));
  const q=new T.Points(keep(g),keep(new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.T,uPx:U.Px,a:{value:V(x0,y0,z0)},b:{value:V(x1-x0,y1-y0,z1-z0)},s:{value:size},v:{value:V(wind,speed,0)}},
  vertexShader:'uniform float uT,uPx,s;uniform vec3 a,b,v;varying float o;void main(){float r=fract(position.x*57.+position.z*31.);vec3 p=position*b;p+=vec3(v.x*uT*(.6+r)+sin(uT*.9+r*40.)*.18,-v.y*uT*(.55+.6*r),cos(uT*.7+r*60.)*.16);p=mod(p,b);vec3 e=smoothstep(vec3(0.),b*.06,p)*smoothstep(vec3(0.),b*.06,b-p);vec4 m=viewMatrix*modelMatrix*vec4(p+a,1.);gl_Position=projectionMatrix*m;float d=-m.z,w=s*(.45+r*r*1.3)*uPx*projectionMatrix[1][1]*.5/max(.3,d);gl_PointSize=clamp(w,1.3,uPx*.045);o=e.x*e.y*e.z*smoothstep(.5,2.,d)*min(1.,w*.7+.25);}',
  fragmentShader:'varying float o;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.90,.94,1.,o*.9*smoothstep(1.,.25,r));}'})));q.frustumCulled=false;q.renderOrder=5;grp.add(q);return q};
 const fire=(grp,w,h,x,y,z,seed=0)=>{const q=mesh(grp,PG(w,h),keep(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{uT:U.T,k:{value:seed}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float uT,k;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*4375.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float t=uT*1.5+k,x=u.x*2.-1.,a=n(vec2(u.x*5.+k,u.y*2.6-t*1.6))*.6+n(vec2(u.x*11.-k,u.y*5.-t*2.6))*.4;float top=(1.-x*x)*(.35+.75*n(vec2(u.x*4.5+k,t*.8)));float f=smoothstep(0.,.45,top-u.y+(a-.5)*.55)*smoothstep(0.,.06,u.y+.05)*smoothstep(1.,.7,abs(x));vec3 c=mix(vec3(.85,.16,.02),vec3(1.,.55,.08),smoothstep(.2,.7,f));c=mix(c,vec3(1.,.9,.5),smoothstep(.55,1.,f*(1.25-u.y)));gl_FragColor=vec4(c*f,1.);}`})));q.position.set(x,y,z);q.renderOrder=2;return q};
 /* light from a doorway lying on the snow: near left, near right, near z, then the far ones */
 const beam=(grp,[a,c,z,d,e,w],y)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([a,y,z,c,y,z,d,y,w,e,y,w],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,0,0,1,0],2));g.setIndex([0,2,1,1,2,3]);return mesh(grp,g,basic({transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,map:canvas(128,128,(g,w,h)=>{for(let y=0;y<h;y++){const k=pow(1-y/h,1.3),q=m=>`rgb(${m*k|0},${m*.63*k|0},${m*.25*k|0})`;Q(g,grad(g,['#000',q(190),q(210),q(190),'#000'],0,0,w,0),0,y,w,1)}})}),{renderOrder:2})};
 const smoke=(grp,set,n,[x,y,z],rise,size,c,o,drift=.3,spread=.15)=>{const L=[];for(let i=0;i<n;i++){const s=new T.Sprite(keep(new T.SpriteMaterial({map:tex('puff'),color:hx(c),transparent:true,opacity:0,depthWrite:false,rotation:rnd()*7})));s.renderOrder=4;s.q=[i/n,rnd()*7,jit(1)*spread,jit(1)*spread,rr(.8,1.25)];grp.add(s);L.push(s)}
  tick[set].push((dt,t)=>{for(const s of L){const[q,p,a,b,k]=s.q,f=(q+t*.07*k)%1;s.position.set(x+a+drift*f*f*rise+sin(t*.5+p+f*4)*.15*f*rise*.4,y+f*rise,z+b);s.scale.setScalar(size*(.35+f*1.3)*k);s.material.opacity=o*sm(0,.15,f)*sm(1,.5,f);s.material.rotation=p+t*.08*k}})};

 /* ===== lights, made once ===== */
 const hemi=new T.HemisphereLight(0xffffff,0x888888,0),spot=new T.SpotLight(0xffffff,0,0,.6,.5,0),dir=new T.DirectionalLight(0xffffff,0),p1=new T.PointLight(0xffffff,0,10,1.6),p2=new T.PointLight(0xffffff,0,10,1.6),lights={hemi,spot,dir,p1,p2};
 spot.castShadow=true;spot.shadow.mapSize.set(2048,2048);spot.shadow.bias=-.0007;spot.shadow.normalBias=.02;spot.shadow.radius=4;spot.shadow.camera.near=.5;scene.add(hemi,spot,spot.target,dir,dir.target,p1,p2);
 /* hemi: sky, ground, strength; spot: colour, strength, from, to, angle, softness; dir: colour, strength, from; points: colour, strength, place, reach */
 const LIGHT={
 home:{h:[0xa290ac,0x74503a,.55],s:[0xffcf9a,.78,[-3.6,5,6.4],[1.2,1,-1],.62,.8],d:[0x86b4ff,.26,[-5,2.6,2.2]],a:[0xff7a28,1.3,[-3.5,1.2,-2.2],8],b:[0xffb45c,1.05,[6,2.95,-2.3],8],f:[0x1c1420,9,30]},
 alley:{h:[0x6680c4,0x34426e,.56],s:[0xbccfff,.72,[-3.5,9,11],[-.2,.6,-.4],.5,.6],d:[0xffd49a,.4,[7,3.4,-1.6]],a:[0xffce80,1.35,[2.5,2.7,-1],7.5],b:[0x6f93ff,.7,[-12,5,0],14],f:[0x141f42,9,27]},
 desk:{h:[0x66709a,0x4a3a3a,.42],s:[0xffd9a8,.85,[-2.6,5.2,2.6],[0,1.2,0],.5,.7],d:[0x7d95d8,.28,[4,4,3]],a:[0xffb45c,.85,[-2.35,2.35,-.75],5],b:[0x4a62b0,.55,[2.6,2.6,-2.2],6],f:[0x1a1f38,5,16]},
 cave:{h:[0x3c4468,0x181014,.42],s:[0xff8a30,2.7,[-2.4,2.7,-2.05],[.5,.7,1.6],1.1,.6],d:[0xff6a1c,.8,[5,2.4,-3.4]],a:[0xff6a18,1.9,[-1.5,1.7,-2.9],9.5],b:[0xffa040,.8,[1.25,1.45,.3],4.5],f:[0x0a0708,7,20]},
 shack:{h:[0x5470b4,0x3c4c80,.52],s:[0xcad8ff,.78,[-8,12,13],[0,1,-1],.55,.5],d:[0xffc878,.24,[1,2.4,-6]],a:[0xffa640,1.5,[1,1.7,-1.9],8.5],b:[0xffb748,.9,[.2,3.4,-.2],7.5],f:[0x17254c,13,46]}};
 let now=null,power=1;const flame={home:[1,0],alley:[0,0],desk:[0,0],cave:[1,.25],shack:[.35,0]};
 const relight=n=>{const L=LIGHT[n];if(!L){for(const k in lights)lights[k].intensity=0;return}const k=power;hemi.color.set(L.h[0]);hemi.groundColor.set(L.h[1]);hemi.intensity=L.h[2]*k;spot.color.set(L.s[0]);spot.intensity=L.s[1]*k;spot.position.set(...L.s[2]);spot.target.position.set(...L.s[3]);spot.target.updateMatrixWorld();spot.angle=L.s[4];spot.penumbra=L.s[5];spot.shadow.camera.far=32;
  dir.color.set(L.d[0]);dir.intensity=L.d[1]*k;dir.position.set(...L.d[2]);for(const[p,q]of[[p1,L.a],[p2,L.b]]){p.color.set(q[0]);p.intensity=q[1]*k;p.position.set(...q[2]);p.distance=q[3]}scene.background=C(L.f[0]);scene.fog=new T.Fog(L.f[0],L.f[1],L.f[2])};

 /* rows of books from x0 to x1 */
 const books=(b,x0,x1,Y,z,k,cols)=>{for(const y of Y)for(let x=x0;x<x1;){const w=rr(.07,.13)*k,h=rr(.34,.53)*k;if(rnd()<.93)b.C(vary(pick(cols)),w-.01,h,.34,x+w/2,y+h/2,z,0,0,rnd()<.12?.1:0);x+=w}};
 const S={},group=(n,o)=>{const g=GP();g.visible=false;g.name=n;g.userData=o;scene.add(g);return g};
 const P={};
 /* ===== 1 the living room ===== */
 const SOFA=[1.75,-1.05,-.27],onSofa=(x,y,z)=>{const[c,s]=[cos(SOFA[2]),sin(SOFA[2])];return[+(SOFA[0]+x*c+z*s).toFixed(2),y,+(SOFA[1]-x*s+z*c).toFixed(2),SOFA[2]]};
 const home=group('home',{at:{seats:[onSofa(-1.95,.92,.1),onSofa(.1,.92,.05),onSofa(-.95,.92,.3),onSofa(1.1,.92,.3),onSofa(2.05,.92,.15)],lap:onSofa(-1.95,1.3,.85),tv:[-3.35,1.97,.75,1.02]},cam:{wide:[-.75,2.3,7.9,-.62,1.75,-1,42],shock:[-.65,1.9,7.2,-.5,1.95,-1,44]}});
 S.home=()=>{const b=bag(home),WALL=0x865,ZB=-3.6,W0=-.85,W1=2.55,Y0=1.55,Y1=4.45;
  /* floor, walls with a window hole, panelling */
  b.f((()=>{const g=PG(15,11);UA(g).forEach((v,i,a)=>a[i]=v*(i%2?4.4:6)*.8);return at(g,0,0,1.6,-HP)})(),0x963);
  const wall=(x0,x1,y0,y1)=>b.a(face(x1-x0,y1-y0,(x0+x1)/2,(y0+y1)/2,ZB,0,0,0,.55),WALL);wall(-7.5,W0,0,5.6);wall(W1,7.5,0,5.6);wall(W0,W1,0,Y0);wall(W0,W1,Y1,5.6);
  b.a(at(face(11,5.6,0,2.8,0,0,0,0,.55),-7,0,1.6,0,HP),shade(WALL,.9)).a(at(face(11,5.6,0,2.8,0,0,0,0,.55),7,0,1.6,0,-HP),shade(WALL,.9));
  for(let x=-6.8;x<7;x+=.56)b.W(vary(0x642,.08),.5,1.06,.05,x,.66,ZB+.03);b.W(0x743,15,.11,.13,0,1.24,ZB+.06).W(0x532,15,.2,.1,0,.1,ZB+.05);
  b.P(0x543,15,.2,11,0,5.7,1.6).W(0x642,15,.22,.2,0,5.5,ZB+.1);for(const x of[-4.6,0,4.6])b.W(0x632,.34,.3,10,x,5.5,1.4);
  /* window: thick frame, bars, sill with snow outside */
  const wc=(W0+W1)/2,ww=W1-W0,wh=Y1-Y0,FR=0x853;for(const x of[W0,W1])b.W(FR,.2,wh+.3,.26,x,(Y0+Y1)/2,ZB+.04);for(const y of[Y0,Y1])b.W(FR,ww+.3,.2,.3,wc,y,ZB+.06);b.W(shade(FR,1.15),ww+.7,.1,.46,wc,Y0-.08,ZB+.16);for(const k of[1/3,2/3])b.W(FR,.08,wh,.1,mix(W0,W1,k),(Y0+Y1)/2,ZB);b.W(FR,ww,.08,.1,wc,mix(Y0,Y1,.62),ZB);
  for(let i=0;i<3;i++)for(const y of[Y0+.1,mix(Y0,Y1,.62)+.04])b.s(pillow(ww/3-.1,.2,.16,.08,.03).translate(mix(W0,W1,(i+.5)/3),y+.03,ZB-.09),0xabe);
  const out=canvas(1024,768,(g,w,h)=>{back(g,['#0c1638','#1d3468','#3b5f9c','#6d8fc4'],w,h);F(70,i=>disc(g,'rgba(220,235,255,'+rnd()*.5+')',rnd()*w,rnd()*h*.5,rr(.8,2.2)));const hill=(y,a,c,p)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=16)g.lineTo(x,y+sin(x*.007+p)*a+sin(x*.017+p)*a*.3);g.lineTo(w,h);g.fill()};hill(470,46,'#37598f',1);
   const pine=(x,y,s,c,w1)=>{F(6,k=>{const Y=y-s*(.95-k*.16),W=s*(.1+k*.062);g.fillStyle=c;g.beginPath();g.moveTo(x,Y-s*.16);for(let e=-4;e<=4;e++)g.lineTo(x-e/4*-W,Y+s*.13+(e%2?s*.035:0));g.fill();g.fillStyle=w1;g.beginPath();g.moveTo(x,Y-s*.16);g.quadraticCurveTo(x+W*.5,Y,x+W*.95,Y+s*.11);g.quadraticCurveTo(x+W*.4,Y+s*.05,x,Y+s*.09);g.quadraticCurveTo(x-W*.4,Y+s*.02,x-W*.9,Y+s*.11);g.quadraticCurveTo(x-W*.5,Y,x,Y-s*.16);g.fill()})};
   F(13,i=>pine(i*84+jit(20),530+jit(16),rr(90,150),'#20406e','#7fa0d2'));hill(590,30,'#7f9fd0',3);pine(835,700,520,'#173256','#c4d8f6');pine(150,690,300,'#1a3860','#a9c3ea');hill(690,22,'#b9cff0',5)});
  mesh(home,face(6.6,4.95,wc,2.9,ZB-2.1),pic(out));snowfall(home,420,[W0-.6,W1+.6,1.2,5,ZB-1.9,ZB-.2],.05,.55,.2);
  mesh(home,face(ww,wh,wc,(Y0+Y1)/2,ZB-.02),basic({color:0x6f9be8,transparent:true,opacity:.07,depthWrite:false}));
  /* curtains on a rod */
  const cur=(x,w,pull)=>{const g=PG(w,4.15,44,14);b.c(warp(g,v=>{const u=v.x/w+.5,y=v.y/4.15+.5,tie=1-pull*(.55*M.exp(-pow((y-.34)/.2,2)));v.x=(v.x+(x>wc?w/2:-w/2))*tie-(x>wc?w/2:-w/2)*1;v.z=sin(u*PI*2*5.5)*.085*(.6+.4*(1-y))+.02}).translate(x,2.62,ZB+.36),0x458)};cur(W0-.45,1.15,1);cur(W1+.45,1.15,1);
  b.m(cyl(.045,.045,ww+2.7,wc,4.74,ZB+.38,0,0,HP),0xb84);for(const s of PM)b.m(ball(.1,wc+s*(ww/2+1.38),4.74,ZB+.38),0xb84);
  /* fireplace: round stones, an oak shelf, logs */
  const fx=-3.62,fz=ZB+.45;for(let y=0;y<7;y++)for(const s of PM)F(2,i=>b.r(at(rbox(rr(.4,.52),rr(.3,.34),.62,.1,2),fx+s*(1.02+i*.44+(y%2)*.06),.17+y*.325,fz-.05),vary(pick([0x976,0x876,0xa86,0x766]))));
  F(7,i=>b.r(at(rbox(.31,.44,.62,.08,2),fx+(i-3)*.315,2+.07*cos((i-3)*.5),fz-.05,0,0,-(i-3)*.07),vary(0x986)));
  b.W(0x853,3.25,.17,.9,fx,2.46,fz+.04,0,0,0,.05,2).R(0x655,3.2,.12,1.3,fx,.06,fz+.2).P(0x544,2.5,3.2,.1,fx,4.1,fz-.42).P(0x544,.95,2.3,.1,fx-1.24,1.2,fz+.16).P(0x544,.95,2.3,.1,fx+1.24,1.2,fz+.16).p(face(2,2.3,fx,1.1,fz-.34),0x211);for(let y=2.7;y<5.6;y+=.33)F(5,i=>b.r(at(rbox(.52,.31,.4,.08,1),fx+(i-2)*.53+((y/.33|0)%2)*.14,y+.05,fz-.2),vary(0x866)));
  for(const[x,y,z,r]of[[-.25,.24,.12,.1],[.25,.24,.1,-.15],[0,.42,.1,.35]])b.w(cyl(.11,.12,1.05,fx+x*.4,y,fz+z,0,r,HP),0x421);b.l(ball(.3,fx,.17,fz+.05,1.6,.35,.6),0xf51);
  const fg=glow(home,fx,.85,fz+.3,1.7,0xf72,.55);fire(home,1.5,1.25,fx,.72,fz+.12,0);fire(home,1.1,.95,fx+.1,.6,fz+.24,4);
  for(const[x,h,c]of[[-1.2,.32,0xeec],[-.95,.22,0xedb],[1.2,.28,0xeec]]){b.p(cyl(.06,.065,h,fx+x,2.55+h/2,fz+.15),c);b.l(ball(.032,fx+x,2.6+h+.03,fz+.15,.8,1.7,.8),0xfd8);glow(home,fx+x,2.63+h,fz+.2,.22,0xfa4,.7)}
  /* a low stand and the television */
  const TV=home.userData.at.tv,tv=GP(),t=bag(tv);tv.position.set(TV[0],0,TV[2]);tv.rotation.y=TV[3];home.add(tv);const SW=0x742;
  t.W(shade(SW,1.15),3.7,.1,1.02,0,.76,-.1,0,0,0,.04,2).W(SW,3.5,.1,.92,0,.1,-.1).W(shade(SW,.6),3.4,.56,.06,0,.42,-.5);for(const x of[-1.72,-.6,.6,1.72])t.W(SW,.1,.62,.9,x,.42,-.1);t.W(SW,1.1,.05,.84,0,.43,-.1);
  for(const s of PM){t.W(shade(SW,1.1),1.02,.52,.06,s*1.16,.42,.33).W(shade(SW,.92),.74,.28,.04,s*1.16,.42,.37).m(ball(.045,s*.78,.44,.42),0xda5)}for(const x of[-1.6,1.6])t.W(0x321,.14,.1,.7,x,.03,-.1);
  t.H(0x223,.8,.1,.5,0,.54,.02).H(0x233,.7,.09,.5,-.03,.2,.02).L(0x6f8,.04,.015,.01,.3,.55,.275);
  t.H(0x112,3.4,1.98,.1,0,1.97,0,0,0,0,.045,2).H(0x112,.3,.3,.08,0,.95,-.03).H(0x222,1.3,.05,.5,0,.835,-.02,0,0,0,.024,2).L(0xf44,.05,.012,.01,1.5,1.018,.052);t.done();
  P_.screen=mesh(tv,PG(3.2,1.8),basic({fog:false,map:canvas(640,360,(g,w,h)=>{back(g,['#081230','#16346c','#8fc4ee','#dff2ff'],w,h);F(4,i=>{poly(g,'rgba(170,220,255,.16)',[90+i*150,0,i*170-30,h,150+i*170,h]);})})}));P_.screen.position.set(0,1.975,.056);
  const live=mesh(tv,PG(.4,.19),basic({fog:false,transparent:true,map:canvas(256,122,(g,w,h)=>{g.fillStyle='#e0202c';g.beginPath();g.moveTo(18,0);g.arcTo(w,0,w,h,18);g.arcTo(w,h,0,h,18);g.arcTo(0,h,0,0,18);g.arcTo(0,0,w,0,18);g.fill();g.fillStyle='#fff';text(g,'LIVE',w/2,h/2,w*.7,h*.52)})}));live.position.set(-1.31,2.71,.064);P_.live=live;
  const beam=glow(tv,0,2,.9,2.3,0x69f,.16);tick.home.push((dt,t)=>{const f=flick(t);fg.material.opacity=.5*f;beam.material.opacity=.14+.03*sin(t*3.1)+.02*sin(t*7.7)});
  /* the patchwork sofa */
  const so=GP(),s=bag(so);so.position.set(SOFA[0],0,SOFA[1]);so.rotation.y=SOFA[2];home.add(so);
  s.q(wuv(rbox(6.1,.52,1.75,.1,2),.3).translate(0,.4,0));for(const k of[-1,0,1]){s.q(pillow(1.88,.34,1.62,.13,.05).translate(k*1.89,.75,.1));s.q(at(pillow(1.86,1.4,.46,.18,.11),k*1.88,1.55,-.58,-.16,0,0))}
  s.q(at(warp(wuv(rbox(6.3,2.1,.46,.21,3,10),.3),v=>{if(v.y>0)v.y+=.13*cos(v.x*.5)}),0,1.3,-.95,-.13));
  for(const k of PM){s.q(pillow(.5,1.1,1.85,.14,.02).translate(k*3.08,.68,.02));const r=cyl(.35,.35,1.9,0,0,0,HP,0,0,28);UA(r).forEach((v,i,a)=>a[i]=v*(i%2?.57:.66));s.q(r.translate(k*3.12,1.27,.04));s.q(at(ball(.35,0,0,0,1,1,.22,22),k*3.12,1.27,.985),0xedc);s.w(ball(.07,k*3.12,1.27,1.05,1,1,.5),0x853);for(const z of[-.65,.7])s.w(turn([[.0,0],[.07,0],[.13,.08],[.1,.16],[0,.16]],k*2.8,0,z,14),0x421)}
  s.c(at(pillow(.8,.8,.3,.12,.1,1.5),2.72,1.32,-.12,-.35,-.3,.2),0xb44);s.done();
  /* rug with rings and a fringe */
  const rug=canvas(1024,1024,(g,w)=>{const R=['#e9dcc0','#4f7594','#efe5cf','#a9483c','#efe2c4','#54788f','#e4d3b0'];R.forEach((c,i)=>disc(g,c,512,512,508-i*72));for(let r=8;r<508;r+=7){g.strokeStyle=grey(r%2?255:0,.1);g.lineWidth=2.4;g.setLineDash([9,5]);g.beginPath();g.arc(512,512,r,0,7);g.stroke()}g.setLineDash([]);F(26,i=>{const a=i/26*PI*2;disc(g,'#d9a441',512+cos(a)*400,512+sin(a)*400,13)})});
  mesh(home,at(new T.CircleGeometry(2.55,64),-.1,.035,2.2,-HP),keep(new T.MeshStandardMaterial({map:rug,roughness:1,bumpMap:rug,bumpScale:.01})),{receiveShadow:true});b.c(ring(2.53,.035,-.1,.02,2.2,HP,0,0,64),0xdca);inst(home,merge([[at(PG(.035,.2),0,.1,0),0xfff]]),mat('cloth'),Array.from({length:150},(_,i)=>{const a=i/150*PI*2;return mx(-.1+cos(a)*2.54,.016,2.2+sin(a)*2.54,-HP,0,-a+jit(.15)+HP+PI,1)}),Array.from({length:150},()=>vary(0xedb,.1)),{receiveShadow:true});
  /* a lamp on a small round table */
  const tab=(x,z,h,r,c)=>{b.w(turn([[0,0],[r,0],[r+.03,.03],[r,.07],[0,.07]],x,h-.07,z,32),c);b.w(turn([[.07,0],[.05,.15],[.1,.3],[.05,.5],[.06,h-.08]],x,0,z,14),shade(c,.8));F(3,i=>{const a=i*2.1+.4;b.w(rod(V(x,.3,z),V(x+cos(a)*r*.75,.03,z+sin(a)*r*.75),.05,.035),shade(c,.8))})};tab(6,-2.5,1.35,.52,0x742);
  b.h(turn([[0,0],[.17,.0],[.18,.04],[.08,.1],[.19,.3],[.2,.42],[.08,.62],[.03,.68],[.03,.9]],6,1.35,-2.5),0x478);
  mesh(home,turn([[.56,0],[.34,.66]],6,2.05,-2.5,32),basic({side:T.DoubleSide,map:canvas(64,128,(g,w,h)=>back(g,['#e8a050','#ffdf9a','#fff0bc','#ffc870'],w,h))}));b.c(ring(.56,.02,6,2.05,-2.5,HP),0xa63).c(ring(.34,.02,6,2.71,-2.5,HP),0xa63);glow(home,6,2.35,-2.3,1.7,0xfa4,.42);
  /* bookshelf with books and a plant */
  const bx=4.62,bz=ZB+.3;b.W(0x642,.08,2.9,.5,bx-1,1.45,bz).W(0x642,.08,2.9,.5,bx+.35,1.45,bz).W(0x422,1.35,2.9,.04,bx-.33,1.45,bz-.22);for(const y of[.1,.8,1.5,2.2,2.9])b.W(0x743,1.5,.08,.54,bx-.33,y,bz);
  books(b,bx-.92,bx+.18,[.84,1.54,2.24],bz+.03,1,[0xa43,0x366,0xda5,0x468,0x646,0x785,0xcb9]);
  b.p(turn([[0,0],[.16,0],[.22,.28],[.24,.3],[.2,.31],[0,.27]],bx-.55,2.94,bz),0xb64);F(22,i=>{const a=i*2.4,l=rr(.35,.75),g=PG(.15,l,2,6);b.c(at(warp(g,v=>{const k=v.y/l+.5;v.x*=sin(k*PI*.94+.14)*1.1;v.z=k*k*l*.75+abs(v.x)*.3;v.y=k*l*(1-.35*k)}),bx-.55+cos(a)*.05,3.2,bz+sin(a)*.05,0,a+1.57),vary(0x584,.25))});
  /* framed pictures */
  const pics=canvas(768,256,(g,w,h)=>{[['#f0c890','#d88a60','#6d5f7c'],['#9fc4dc','#dfeaf2','#4f7468'],['#f4dcb0','#c8a878','#8c5040']].forEach((p,i)=>{const X=i*256;g.save();g.beginPath();g.rect(X,0,256,h);g.clip();Q(g,grad(g,[p[0],p[1]],0,0,0,h),X,0,256,h);disc(g,'#fff6d8',X+180,70,24);F(3,k=>{g.fillStyle=shade(p[2],1.35-k*.28);g.beginPath();g.moveTo(X,h);for(let x=0;x<=256;x+=8)g.lineTo(X+x,130+k*34+sin(x*.03+k*2+i)*22);g.lineTo(X+256,h);g.fill()});g.restore()})});
  const pm=keep(new T.MeshStandardMaterial({map:pics,roughness:.6}));[[-5.9,3.2,.95,.75,0],[5.5,3.95,.95,.7,1],[-5.9,2.05,.62,.5,2]].forEach(([x,y,w,h,i])=>{b.W(i===1?0xb84:0x632,w+.18,h+.18,.07,x,y,ZB+.05,0,0,i?.015:-.02).P(0xedc,w+.04,h+.04,.02,x,y,ZB+.085);const g=face(w*.84,h*.82,x,y,ZB+.1);UA(g).forEach((v,j,a)=>{if(!(j%2))a[j]=(v+i)/3});mesh(home,g,pm)});
  /* popcorn: one piece is a few puffs */
  const corn=()=>merge([[ball(.035,0,0,0,1,.9,1,6),0xfed],[ball(.03,.032,.012,0,1,1,1,6),0xffe],[ball(.029,-.022,.016,.026,1,1,1,6),0xfec],[ball(.027,-.012,.01,-.03,1,1,1,6),0xfea]]);
  const bowl=P_.bowl=GP(),q=bag(bowl);q.h(turn([[0,0],[.17,0],[.19,.03],[.34,.16],[.43,.36],[.455,.39],[.43,.395],[.4,.34],[.3,.16],[0,.06]],0,0,0,40),0x9cd).h(ring(.437,.02,0,.39,0,HP,0,0,40),0xeef);q.done();
  inst(bowl,corn(),mat('plain'),Array.from({length:230},(_,i)=>{const r=.39*M.sqrt(i/230),a=i*2.4;return mx(cos(a)*r,.36+.13*(1-pow(r/.4,2))+jit(.02),sin(a)*r,rnd()*7,rnd()*7,0,rr(.95,1.4))}),null,{castShadow:true});bowl.position.set(...home.userData.at.lap.slice(0,3));home.add(bowl);
  P_.corn=inst(home,corn(),mat('plain'),Array.from({length:60},()=>mx(0,-50,0)),null,{visible:false,castShadow:true});P_.corn.instanceMatrix.setUsage(T.DynamicDrawUsage);
  b.done()};

 /* ===== 2 the alley behind the arena ===== */
 const alley=group('alley',{at:{kitten:[-2.15,.55,.75,.35],suitcase:[-2.15,0,.6,.35],nub:[.45,0,.75,.1],guard:[2.72,.3,-2.25,0],wolf:[-1.75,0,-1,.15],poster:[-1.95,1.35,-.15,1.45]},cam:{door:[-.15,1.75,7.6,.1,1.72,-2,37],offer:[3.4,1.45,.15,-3,1.25,-.1,40]}});
 S.alley=()=>{const b=bag(alley),B1=0x679,B2=0x768,Z=-2.6,X0=1.87,X1=3.57,Y0=.3,Y1=4;
  const br=(g,c)=>b.b(g,c),wall=(x0,x1,y0,y1)=>br(face(x1-x0,y1-y0,(x0+x1)/2,(y0+y1)/2,Z,0,0,0,.38),(x,y)=>shade(B1,1.05-.04*y));wall(-18,X0,0,8.5);wall(X1,12,0,8.5);wall(X0,X1,0,Y0);wall(X0,X1,Y1,8.5);
  /* the far side is only seen from inside the alley */
  const o=bag(alley,false);o.b(at(face(30,7.5,0,3.75,0,0,0,0,.38),-3,0,3.5,0,PI),B2);
  /* brick piers, ledge and plinth, each with a cap of snow */
  const pier=(x,w,d,h,side=1,c=B1)=>{const z=side>0?Z+d/2:3.5-d/2,k=side>0?b:o,g=rbox(w,h,d,.03,1);g.translate(x,h/2,0);const u=UA(g),p=PA(g),N=NA(g);F(u.length/2,i=>{const s=abs(N[i*3])>.6?p[i*3+2]:p[i*3];u[i*2]=s*.38;u[i*2+1]=p[i*3+1]*.38});k.b(g.translate(0,0,z),c)};
  pier(-5.1,1.3,.85,8.4);pier(-11,1.4,1,8.4);pier(5.9,1.2,.8,8.4);pier(-8,1.2,.7,7.5,-1,B2);pier(-3.9,.8,.35,7.5,-1,B2);
  b.P(0x458,26,.22,.34,-4,5.5,Z+.12);const cap=(w,x,y,z,d=.4,h=.2)=>b.s(pillow(w,h,d,h*.48,.04).translate(x,y+h/2-.02,z),0xdef);for(let x=-16;x<7;x+=2.3)cap(2.34,x,5.6,Z+.14,.36,.2+.08*hash(x,1,2));
  /* steel door frame, step, warm corridor */
  const fr=0x789;for(const x of[X0,X1])b.M(fr,.16,Y1-Y0+.2,.4,x,(Y0+Y1)/2,Z+.06);b.M(fr,X1-X0+.32,.18,.44,(X0+X1)/2,Y1+.06,Z+.08).R(0x89a,2.5,.3,1.35,(X0+X1)/2,.15,Z+.62,0,0,0,.05,2).M(0x9ab,X1-X0,.03,.3,(X0+X1)/2,.31,Z);
  cap(.85,X0-.05,.28,Z+.9,.55,.12);cap(.7,X1+.15,.28,Z+.95,.5,.12);b.M(0x568,2.5,.08,.8,2.72,4.62,Z+.42,.16);cap(2.5,2.72,4.68,Z+.42,.78,.24);
  const hall=canvas(512,512,(g,w,h)=>{back(g,['#fff6cf','#ffe9a4','#ffd678'],w,h);poly(g,'rgba(255,255,240,.55)',[150,0,362,0,330,70,182,70]);Q(g,'rgba(214,150,64,.28)',0,300,w,8);poly(g,'rgba(200,130,50,.3)',[0,h,110,400,400,400,w,h]);Q(g,'rgba(190,120,50,.25)',196,120,120,280);Q(g,'rgba(255,250,220,.6)',206,130,100,270)});
  const hm=pic(hall);mesh(alley,face(3.6,4.4,2.72,2.3,Z-2.8),hm);for(const[x,r]of[[1.5,1],[3.95,-1]])mesh(alley,at(PG(3,4.4),x,2.3,Z-1.6,0,r*HP),basic({color:0xffe6a4,fog:false}));mesh(alley,at(PG(3,3),2.72,Y0-.005,Z-1.5,-HP),basic({color:0xe8ae5c,fog:false}));mesh(alley,at(PG(3,3),2.72,4.3,Z-1.5,HP),basic({color:0xfff0c0,fog:false}));
  const gl=[glow(alley,2.72,2.3,Z+.35,2.9,0xfc7,.34),glow(alley,2.5,.4,Z+2.3,3.2,0xfb6,.16,.9)];
  const ray=beam(alley,[1.95,3.5,Z+1.33,-.6,4.9,Z+6.2],.045);
  /* the door itself: riveted steel, hinged on the left */
  const dg=GP(),d=bag(dg),DW=X1-X0-.1,DH=Y1-Y0-.06;dg.position.set(X0+.06,Y0+.03,Z+.24);alley.add(dg);d.M(0xaac,DW,DH,.11,DW/2,DH/2,0,0,0,0,.02);for(const s of PM){for(const[y,h]of[[.85,1.25],[2.55,1.6]])d.M(0x99b,DW-.34,h,.03,DW/2,y,s*.06,0,0,0,.014);for(let i=0;i<9;i++)for(const x of[.08,DW-.08])d.m(ball(.022,x,.15+i*.42,s*.057,1,1,1,6),0xccd);d.M(0x567,DW-.5,.09,.07,DW/2,1.72,s*.12,0,0,0,.03,2);d.M(0x789,DW-.06,.3,.02,DW/2,.17,s*.065)}for(const y of[.4,1.8,3.2])d.m(cyl(.05,.05,.3,0,y,.03),0x678);d.done();
  P_.door=k=>{k=cl(k);dg.rotation.y=-k*2.62;const e=sm(0,.5,k);gl.forEach(q=>q.material.opacity=q.base*e);ray.material.opacity=.62*e;DOOR.alley=k;if(now==='alley'){dir.intensity=LIGHT.alley.d[1]*power*e;p1.intensity=LIGHT.alley.a[1]*power*e}};
  /* pipes with brackets */
  const pipe=(x,z,h,r,c)=>{b.m(cyl(r,r,h,x,h/2,z),c);for(let y=.9;y<h;y+=1.75)b.m(cyl(r*1.35,r*1.35,.17,x,y,z),shade(c,1.18)).M(shade(c,.8),r*4,.09,.05,x,y,z-r)},PC=0x569;pipe(-3.9,Z+.2,8,.13,PC);pipe(-3.55,Z+.13,8,.07,shade(PC,.85));pipe(4.75,Z+.2,8,.13,PC);
  b.m(cyl(.1,.1,5.5,-.9,4.75,Z+.2,0,0,HP),PC).m(ball(.13,1.85,4.75,Z+.2),PC);cap(4.9,-1,4.83,Z+.22,.17,.1);
  F(70,i=>{const k=i<46,x=k?rr(-9,1.2):rr(1.55,3.9);b.h(icicle(x,k?i%2?5.4:4.68:4.56-.02,k?(i%2?Z+.24:Z+.2):Z+.8,rr(.12,.5)),0xbcf)});
  b.M(0x679,.75,.95,.28,-2.4,2.9,Z+.15).M(0x789,.6,.8,.04,-2.4,2.9,Z+.3).m(cyl(.035,.035,1.9,-2.4,3.95,Z+.1),PC);
  b.M(0x568,1,.62,.1,-.2,3.3,Z+.06);F(5,i=>b.M(0x78a,.9,.07,.1,-.2,3.07+i*.115,Z+.12,.5));
  /* round bin by the door, boxes further along */
  b.m(turn([[.3,0],[.36,.9],[.4,.92],[.4,.97],[.0,.97]],4.65,0,Z+1.15,26),0x78a);F(14,i=>{const a=i/14*PI*2;b.m(at(rbox(.04,.8,.03,.014,1),4.65+cos(a)*.335,.46,Z+1.15+sin(a)*.335,0,-a+HP),0x89b)});b.s(ball(.41,4.65,.95,Z+1.15,1,.42,1,18),0xdef);
  b.W(0x754,.9,.7,.8,-6,.35,2.7,0,.2).W(0x865,.7,.55,.6,-6.1,.97,2.7,0,-.1);cap(.7,-6.1,1.22,2.7,.6,.16);
  /* snow: flat where people stand, deep against the walls */
  const h=(x,z)=>{const e=max(sm(-1.1,-2.5,z)*(1-.8*sm(.4,1.3,x)*sm(5,4.1,x)),sm(1.9,3.5,z)*(1-.6*sm(-4.5,-2.5,x))),far=sm(3,7,abs(x+.5)),n=noise(x*.7,0,z*.7),m=noise(x*2.1,3,z*2.1);return .5*e*(.45+n)+far*.3*n+(m-.5)*.07*(.4+e+far)+(noise(x*5,1,z*5)-.5)*.02-.012};
  b.s(land(-18,12,Z-.05,9,150,62,h),(x,y)=>mix(0,1,sm(-.05,.35,y))>.5?0xeef:0xcdf);F(12,i=>{const x=rr(-5,4),z=rr(-1.6,2.8),r=rr(.05,.1);if(hypot(x+2.1,z-.7)>1&&hypot(x-.4,z-.7)>1)b.s(stone(r,x,h(x,z)+r*.3,z,.2,.8),0xeef)});
  /* the end of the alley: a street lamp in the snow and dim houses */
  const end=canvas(512,512,(g,w,h)=>{back(g,['#0b1330','#16254f','#33508f','#5c7cba'],w,h);F(7,i=>{const x=i*80-20,y=rr(150,270);Q(g,'#121d42',x,y,74,h);for(let k=0;k<5;k++)if(rnd()<.5)Q(g,'#e8b45c',x+rr(8,50),y+30+k*40,12,18)});Q(g,grad(g,['rgba(120,150,210,0)','rgba(130,160,216,.75)'],0,260,0,h),0,260,w,252)});
  mesh(alley,at(PG(9,9),-17.8,4.2,.4,0,HP),pic(end));b.m(cyl(.06,.09,4.6,-14,2.3,1.4),0x336).l(ball(.2,-14,4.7,1.4),0xfea);glow(alley,-13.8,4.6,1.4,2.6,0xfc7,.75);glow(alley,-15,2.2,.4,4.5,0x79e,.4);
  snowfall(alley,1500,[-15,7,0,7.5,-2.5,7.2],.062,.9,.25);
  /* small suitcase, its origin on the ground */
  const su=P_.suitcase=GP(),k=bag(su),LE=0x843;k.c(at(wuv(rbox(1.05,.5,.68,.07,3),1.6),0,.29,0),LE);for(const x of[-.33,.33])k.c(at(rbox(.1,.52,.7,.075,3),x,.29,0),0x532).M(0xda5,.13,.1,.03,x,.4,.355);k.M(0xc95,1.06,.022,.69,0,.36,0);for(const x of PM)for(const z of PM)for(const y of[.085,.495])k.m(ball(.075,x*.47,y,z*.285,1,1,1,10),0xc95);k.c(at(TG(.12,.024,8,16,PI),0,.41,.36,1.9),0x421).q(at(rbox(.2,.16,.01,.004,1),.13,.22,.345,0,0,.15),0xfff);k.done();su.position.set(-2.15,0,.6);su.rotation.y=.35;alley.add(su);
  /* the paper: same words on both sides */
  const pt=canvas(620,850,(g,w,h)=>{Q(g,grad(g,['#e6d2a8','#dcc496','#cfb27e'],0,0,w*.4,h),0,0,w,h);F(60,i=>disc(g,'rgba(120,80,40,.05)',rnd()*w,rnd()*h,rr(10,90)));for(const[a,c,e,f]of[[0,h*.5,w,h*.49],[w*.5,0,w*.51,h],[0,h*.2,w*.4,0]]){g.strokeStyle='rgba(90,60,30,.3)';g.lineWidth=5;g.beginPath();g.moveTo(a,c);g.lineTo(e,f);g.stroke();g.strokeStyle='rgba(255,246,216,.5)';g.lineWidth=3;g.beginPath();g.moveTo(a+5,c+5);g.lineTo(e+5,f+5);g.stroke()}g.strokeStyle='rgba(110,70,30,.35)';g.lineWidth=16;g.strokeRect(0,0,w,h);
   g.fillStyle=g.strokeStyle='#1c2048';g.lineWidth=5;g.lineJoin='round';g.stroked=1;text(g,'ICE',w/2,h*.27,w*.52,h*.19,-.05);text(g,'BRAWL',w/2,h*.55,w*.84,h*.21,-.03);specks(g,w,h,1500,0);F(900,i=>Q(g,'rgba(222,200,156,.75)',rnd()*w,rnd()*h,rr(1,6),rr(1,3)))});
  const pg=PG(.62,.85,16,20);warp(pg,(v,i)=>{const x=v.x/.31,y=v.y/.425;if(abs(x)>.98)v.x+=(hash(i,2,3)-.5)*.016;if(abs(y)>.98)v.y+=(hash(i,5,3)-.5)*.018;v.z=.022*sin(x*2)+.012*x*sin(y*4)});const po=P_.poster=GP(),pm=keep(new T.MeshStandardMaterial({map:pt,roughness:.95}));mesh(po,pg,pm,{castShadow:true,receiveShadow:true});const pb=mesh(po,pg,pm,{receiveShadow:true});pb.rotation.y=PI;pb.position.z=-.004;po.position.set(...alley.userData.at.poster.slice(0,3));po.rotation.y=alley.userData.at.poster[3];po.visible=false;alley.add(po);
  b.done();o.done();P_.door(1)};

 /* ===== 3 the owl's desk ===== */
 const desk=group('desk',{at:{owl:[0,0,-1.45,0],photo:[.1,1.212,.35,0],stampDown:[.28,1.23,.38,.16],stampUp:[.8,1.72,.3,.16]},cam:{stamp:[.1,3,3.05,.07,1.52,-.5,42]}});
 S.desk=()=>{const b=bag(desk),W=0x953;
  b.w(at(wuv(rbox(5.6,.14,2.7,.06,3),.42),0,1.13,.1),0xa64);
  b.f(at(PG(14,10),0,0,0,-HP),0x434).a(face(14,6,0,3,-4.2,0,0,0,.4),0x568);for(let x=-6.5;x<7;x+=.95)b.W(0x335,.86,1.5,.06,x,.8,-4.16);b.W(0x446,14,.12,.14,0,1.62,-4.14);
  /* shelves of files, a night window */
  {const X=3.1;b.W(0x323,2.5,3.6,.06,X,1.8,-4.05);for(const y of[1.1,1.95,2.8,3.6])b.W(0x544,2.5,.07,.5,X,y,-3.85);for(const x of[-1.25,1.25])b.W(0x544,.08,3.6,.5,X+x,1.8,-3.85);books(b,1.95,4.2,[1.14,1.99,2.84],-3.82,1.3,[0x745,0x468,0x875,0x366,0x547]);}
  const nw=canvas(256,256,(g,w,h)=>{back(g,['#101c46','#2b4886','#6886c0'],w,h);F(60,i=>disc(g,'rgba(230,240,255,.7)',rnd()*w,rnd()*h,rr(.8,2.6)));Q(g,'#c0d2f0',0,232,w,24)});mesh(desk,face(1.5,1.9,-2.5,2.95,-4.12),pic(nw));for(const[w,h,x,y]of[[1.75,.13,-2.5,3.95],[1.75,.13,-2.5,1.97],[.13,2,-3.3,2.95],[.13,2,-1.7,2.95],[.07,1.9,-2.5,2.95],[1.6,.07,-2.5,3]])b.W(0x645,w,h,.14,x,y,-4.06);

  /* brass lamp with a green glass shade */
  const lx=-2.3,lz=-.55;b.m(turn([[0,0],[.28,0],[.3,.04],[.1,.09],[.04,.16],[.045,.9],[0,.95]],lx,1.2,lz),0xc94).h(at(warp(CG(.24,.24,.95,20,1,true,-HP,PI),v=>{}),lx,2.12,lz,0,0,HP),0x386).h(at(SG(.24,16,8,0,PI*2,0,HP),lx,2.12,lz),0x386).l(cyl(.05,.05,.7,lx,2.13,lz,0,0,HP),0xfeb);mat('shiny').side=T.DoubleSide;
  glow(desk,lx,2,lz+.1,1.25,0xfb6,.5);glow(desk,lx+.2,1.26,lz+.25,1,0xfa5,.3,.3);
  /* papers, ink pad, pen, mug */
  F(6,i=>b.P(shade(0xeec,.9+.02*i),.95,.014,.7,2+jit(.04),1.21+i*.015,-.35+jit(.04),0,-.25+jit(.1),0,.005));b.H(0x223,.62,.07,.4,1.75,1.235,.62,0,-.3,0,.03,2).C(0x912,.5,.03,.28,1.75,1.275,.62,0,-.3).h(at(cyl(.022,.022,.62,0,0,0,0,0,HP),-1.15,1.225,.95,0,.5),0x246).m(at(cyl(.024,.024,.1,.2,0,0,0,0,HP),-1.15,1.225,.95,0,.5),0xc94);
  b.h(turn([[0,0],[.15,0],[.17,.03],[.17,.36],[.155,.36],[.15,.05],[0,.05]],-1.75,1.2,.35),0x479).p(cyl(.152,.152,.01,-1.75,1.5,.35),0x532).h(ring(.1,.026,-1.95,1.38,.35,0,0,0,18),0x479);
  /* photo, mark, stamp */
  const print=GP();print.position.set(.1,1.202,.35);print.rotation.y=.1;desk.add(print);mesh(print,rbox(1.72,.012,1.32,.005,1).translate(0,.004,0),keep(new T.MeshStandardMaterial({color:0xf6f1e6,roughness:.5})),{castShadow:true,receiveShadow:true});
  P_.photo=mesh(print,PG(1.5,1.1),keep(new T.MeshStandardMaterial({roughness:.45,map:canvas(300,220,(g,w,h)=>{back(g,['#6f95c4','#b8d0e6'],w,h);disc(g,'#e89a4c',105,120,46);disc(g,'#e8d2b0',200,118,48);Q(g,'#f4efe4',60,160,90,60);Q(g,'#e6ddcc',155,160,92,60)})})),{receiveShadow:true});P_.photo.rotation.x=-HP;P_.photo.position.y=.012;
  P_.mark=mesh(print,PG(1.36,.44),keep(new T.MeshStandardMaterial({transparent:true,roughness:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,map:canvas(1360,440,(g,w,h)=>{g.strokeStyle=g.fillStyle='#c4141c';g.lineWidth=20;g.strokeRect(26,26,w-52,h-52);g.lineWidth=7;g.strokeRect(52,52,w-104,h-104);text(g,'DISQUALIFIED',w/2,h/2,w*.84,h*.5);g.globalCompositeOperation='destination-out';F(1500,i=>{g.globalAlpha=rr(.25,1);disc(g,'#000',rnd()*w,rnd()*h,pow(rnd(),5)*9+.8,rr(.4,1.4))});F(16,i=>{g.globalAlpha=.13;disc(g,'#000',rnd()*w,rnd()*h,rr(30,110),.4)})})})),{visible:false,renderOrder:2});P_.mark.rotation.set(-HP,0,.2);P_.mark.position.set(.03,.016,.22);
  const st=P_.stamp=GP(),q=bag(st),R=0xb22;q.P(0x112,.74,.05,.32,0,.025,0).h(at(rbox(.8,.17,.38,.045,3),0,.13,0),R).h(at(rbox(.7,.05,.3,.024,2),0,.235,0),shade(R,.85)).h(turn([[.15,0],[.13,.05],[.07,.1],[.065,.22],[.1,.36],[.125,.5],[.11,.6],[.06,.67],[0,.69]],0,.25,0,28),R).h(ring(.085,.024,0,.33,0,HP),0x112);q.done();const a=desk.userData.at.stampDown;st.position.set(1.28,1.2,.1);st.rotation.y=-.35;desk.add(st);
  b.done()};

 /* ===== 4 the forge in the cave ===== */
 const cave=group('cave',{at:{smith:[-.15,0,.55,.95],anvil:[1.15,1.02,.35,0],forge:[-1.5,1.05,-2.9,0]},cam:{wide:[.2,1.75,6.4,.2,1.5,-1,42],close:[1.1,1.7,3.1,1,1.25,0,32],paw:[-.5,1.75,1.1,-1.3,1.5,-3,40]}});
 S.cave=()=>{const b=bag(cave),shell=bag(cave,false);
  /* one closed shell of cracked stones seen from inside */
  const g=SG(1,190,96),id=[],v=V(),A=PA(g),ua=UA(g);for(let i=0;i<A.length;i+=3){v.set(A[i],A[i+1],A[i+2]);const sq=pow(pow(abs(v.x),2.6)+pow(abs(v.y),2.6)+pow(abs(v.z),2.6),-1/2.6),x=v.x*sq*5.4,y=v.y*sq*4,z=v.z*sq*7.4,[d,e,k]=cells(x*.82+3,y*.95,z*.82),lump=noise(x*.45,y*.45,z*.45)-.5,bulge=.5*sm(0,.34,e)*(.55+.75*k)+lump*1.5+(noise(x*3,y*3,z*3)-.5)*.1,f=1-bulge*.13;id.push(.32+.68*sm(0,.2,e),k);A[i]=x*f;A[i+1]=max(-.02,y*f+1.5);A[i+2]=z*f+3.4-1;if(y*f+1.5<.15)A[i+1]=.02+(noise(x*2.5,1,z*2.5)-.5)*.07;ua[i/3*2]=(abs(v.x)>.6?z:x)*.42;ua[i/3*2+1]=y*.42+(abs(v.y)>.7?z*.42:0)}
  for(let i=0,ix=g.index.array;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.computeVertexNormals();let n=0;const tint=C(0);shell.r(g,()=>{const a=id[n],k=id[n+1];n+=2;return tint.set(hx(k<.33?0x767:k<.66?0x667:0x876)).multiplyScalar(a)});
  /* boulders round the edge of the picture, lit only along the side that faces the fire */
  const fr=GP(),fb=bag(fr,false);cave.add(fr);P_.mouth=fr;F(22,i=>{const a=-.45+i/21*(PI+.9),R=rr(.24,.38);fb.r(stone(R,.1+cos(a)*(1.95+rr(-.06,.14)),1.66+sin(a)*(1.14+rr(-.05,.1)),4.1+jit(.2),.34),vary(0x444,.15))});fb.done();for(const[x,z,r]of[[-3.6,1.6,.75],[-3.1,2.5,.5],[3.5,1.5,.8],[3,2.4,.5],[3.9,-.6,.9],[-4,-.8,.8]])b.r(stone(r,x,r*.35,z,.3,.8),vary(0x544));
  /* the forge: a stone hearth under an arch */
  const fx=-1.5,fz=-3;for(let y=0;y<3;y++)F(6,i=>b.r(at(rbox(.5,.31,.5,.09,2),fx+(i-2.5)*.49+(y%2?.12:-.06),.16+y*.3,fz+.72),vary(0x876,.2)));for(const s of PM)for(let k=0;k<3;k++)F(3,y=>b.r(at(rbox(.45,.31,.5,.09,1),fx+s*1.3,.16+y*.3,fz+.3-k*.48),vary(0x765,.2)));
  F(7,i=>b.r(at(rbox(.56,.16,.42,.06,2),fx+(i-3)*.52,1,fz+.76,0,jit(.06),0),vary(0x976)));b.R(0x222,2.8,.2,1.5,fx,.84,fz-.05);for(const s of PM)F(3,y=>b.r(at(rbox(.5,.42,.7,.11,2),fx+s*1.42,1.28+y*.4,fz-.25,0,0,-s*.03*y),vary(0x876,.2)));
  F(9,i=>{const a=PI*(i+.5)/9;b.r(at(rbox(.56,.5,.75,.11,2),fx+cos(a)*1.42,2.35+sin(a)*.72,fz-.25,0,0,a-HP),vary(0x976,.18))});b.p(face(2.9,2.3,fx,2.05,fz-.4),0x210);
  /* coals: each breathes at its own pace */
  const n1=150,CL=[],cg=new T.DodecahedronGeometry(.1,0);F(n1,i=>{const r=M.sqrt(rnd()),a=rnd()*7;CL.push(mx(fx+cos(a)*r*1.12,1+.3*(1-r*r)+jit(.03),fz+.08+sin(a)*r*.56,rnd()*7,rnd()*7,0,rr(.7,1.35)))});
  const coals=inst(cave,cg,basic({fog:false}),CL,CL.map(()=>C(0xf51))),hot=C(0),cc=CL.map((_,i)=>[rnd(),rnd()*7]),fl=[fire(cave,2.1,1.25,fx,1.7,fz-.1,1),fire(cave,1.5,.95,fx+.15,1.6,fz+.18,6)],hg=[glow(cave,fx,1.55,fz+.5,2.9,0xf61,.5),glow(cave,-.3,1.8,-2.2,4.4,0xc51,.42,3)];
  tick.cave.push((dt,t)=>{F(n1,i=>{const[a,p]=cc[i],k=a<.3?.06:cl(.35+.65*a+.22*sin(t*1.7+p)+.1*sin(t*5+p*3));coals.setColorAt(i,hot.setRGB(min(1,.10+k*1.15),.04+k*k*.55,.03+k*k*k*.18))});coals.instanceColor.needsUpdate=true;const f=flick(t);hg[0].material.opacity=.46*f;hg[1].material.opacity=.4*(.7+.3*f)});
  /* anvil on a stump */
  const ax=1.15,az=.35,IR=0x556,sh=new T.Shape();[[-.36,.0],[.36,.0],[.33,.07],[.17,.13],[.14,.24],[.2,.32],[.36,.36],[.36,.5],[-.36,.5],[-.36,.36],[-.2,.32],[-.14,.24],[-.17,.13],[-.33,.07]].forEach((p,i)=>i?sh.lineTo(...p):sh.moveTo(...p));
  const ag=new T.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:true,bevelSize:.025,bevelThickness:.03,bevelSegments:2});b.m(ag.translate(ax,.52,az-.1),IR);const hn=KG(.125,.5,18);hn.scale(1,1,.95);b.m(at(hn,ax+.58,.935,az,0,0,-HP+.1),IR).M(IR,.2,.11,.24,ax-.43,.95,az);
  const stump=(x,z,r,h)=>{b.w(warp(CG(r,r*1.14,h,30,4,true),p=>{const a=M.atan2(p.z,p.x),k=1+.045*sin(a*9)+.03*sin(a*4+1);p.x*=k;p.z*=k}).translate(x,h/2,z),0x532);const c=CG(r*1,r*1.03,.05,30);b.w(c.translate(x,h-.005,z),0x964);for(const k of[.35,.6,.85])b.w(ring(r*k,.008,x,h+.018,z,HP),0x532)};stump(ax,az,.46,.49);b.m(ring(.5,.022,ax,.36,az,HP,0,0,34),0x655);
  P_.hot=GP();const cv=new T.CatmullRomCurve3([V(-.28,.02,.03),V(-.12,.022,-.03),V(.06,.03,-.03),V(.2,.07,.03),V(.27,.14,.1)]),tg=new T.TubeGeometry(cv,26,.034,8),tp=PA(tg);{const q=V();for(let i=0;i<tp.length;i+=3){const u=floor(i/3/9)/26;cv.getPointAt(u,q);const k=1-pow(u,3)*.92;F(3,e=>tp[i+e]=q.getComponent(e)+(tp[i+e]-q.getComponent(e))*k)}}mesh(P_.hot,merge([[tg,x=>C(0xf71).lerp(C(0xfea),sm(-.28,.1,x))]]),basic({vertexColors:true,fog:false}));P_.hot.position.set(ax,1.05,az);P_.hot.g=glow(P_.hot,.05,.05,.05,.62,0xf82,.8);cave.add(P_.hot);
  /* hammer: origin in the grip */
  const ha=P_.hammer=GP(),q=bag(ha);q.w(cyl(.028,.036,.72,0,.18,0,0,0,0,12),0x963).m(at(rbox(.36,.15,.15,.03,2),0,.55,0),0x677).m(cyl(.085,.085,.05,.195,.55,0,0,0,HP),0x889).m(at(KG(.08,.12,4),-.22,.55,0,0,PI/4,HP),0x677).c(cyl(.042,.042,.24,0,-.04,0),0x422);q.done();ha.position.set(1.6,.62,.62);ha.rotation.set(0,0,PI+.22);cave.add(ha);
  /* tool rack on the wall to the right */
  const rk=GP(),r=bag(rk),TI=0x99a;rk.position.set(2.45,0,-2.55);rk.rotation.y=-.42;cave.add(rk);r.W(0x643,2.3,.13,.1,0,2.72,0).W(0x532,2.3,.1,.1,0,1.5,0);for(const x of[-1.05,1.05])r.W(0x532,.14,2.9,.12,x,1.45,-.04);
  const tong=(x,l)=>{for(const s of PM)r.m(rod(V(x+s*.09,2.64,.1),V(x-s*.012,2.64-l*.62,.1),.017)).m(at(TG(.07,.017,6,12,PI),x,2.64-l*.72,.1,0,0,s>0?-HP:HP),TI);r.m(ball(.032,x,2.64-l*.6,.1),TI)};
  const ham=(x,l,w)=>r.w(cyl(.024,.028,l,x,2.66-l/2,.1),0x853).m(at(rbox(w,.15,.14,.025,1),x,2.66-l,.1),TI);ham(-.82,.75,.3);tong(-.45,1.05);tong(-.12,.9);ham(.2,.62,.2);r.m(at(TG(.13,.028,7,16,PI*1.35),.55,2.42,.09,0,0,-PI*.18),TI);tong(.86,1);r.done();
  /* bellows on a stand by the hearth, its nose in the coals */
  const be=GP(),w=bag(be);be.position.set(-3.25,1.2,-1.95);be.rotation.set(.85,.5,-.1);cave.add(be);const leaf=(y,rz,c)=>{const s=new T.Shape();s.moveTo(-.62,0);s.bezierCurveTo(-.6,.5,.2,.42,.62,.09);s.lineTo(.62,-.09);s.bezierCurveTo(.2,-.42,-.6,-.5,-.62,0);w.w(at(wuv(new T.ExtrudeGeometry(s,{depth:.04,bevelEnabled:true,bevelSize:.015,bevelThickness:.012,bevelSegments:2,curveSegments:14})),0,y,0,HP,0,rz),c)};
  F(5,i=>w.c(at(ball(1,0,0,0,.52-.02*i,.055,.36,20),-.06-.01*i,.05+i*.075,0,0,0,.02*i),i%2?0x321:0x532));leaf(.04,0,0x853);leaf(.46,.0,0x964);w.m(cyl(.03,.075,.5,.84,.06,0,0,0,-HP),0x777).w(cyl(.035,.035,.5,-.8,.46,0,0,0,HP),0x853).w(cyl(.035,.035,.4,-.78,.04,0,0,0,HP),0x853);w.done();for(const[x,z]of[[-3.55,-1.7],[-3.55,-2.15],[-2.85,-1.75],[-2.85,-2.2]])b.w(cyl(.05,.065,1,x,.5,z),0x532);b.W(0x643,1.1,.09,.75,-3.2,.98,-1.95,0,.62);
  /* bucket with tools, sacks of coal */
  const bu=(x,z,s)=>{F(16,i=>{const a=i/16*PI*2;b.w(at(wuv(rbox(.13*s,.62*s,.045*s,.015,1)),x+cos(a)*.3*s,.31*s,z+sin(a)*.3*s,0,-a+HP),vary(0x753,.14))});for(const y of[.14,.5])b.m(ring(.325*s,.018,x,y*s,z,HP),0x777);b.h(cyl(.28*s,.28*s,.02,x,.5*s,z),0x223)};bu(2.35,-.75,1.15);b.m(rod(V(2.3,.3,-.75),V(2.62,1.25,-.95),.022),0x777).w(rod(V(2.45,.3,-.7),V(2.1,1.15,-.85),.03),0x853).m(at(rbox(.3,.13,.13,.025,1),2.08,1.2,-.86,0,0,.35),0x777);F(24,i=>b.r(stone(rr(.06,.13),-2.3+jit(.5),.06+rnd()*.06,-1.2+jit(.3),.3),0x322));
  smoke(cave,'cave',5,[-1.5,2.5,-2.5],1.6,1.9,0x865,.15,.25,.5);smoke(cave,'cave',4,[2.4,.2,-1.2],2.2,2,0x656,.1,-.2,.7);smoke(cave,'cave',4,[-3,.1,.9],1.6,2.1,0x555,.1,.2,.7);smoke(cave,'cave',4,[1.2,1.1,.2],1.9,.8,0xa87,.13,.3,.05);
  /* sparks: thin glowing splinters that fall and bounce once */
  const NS=260,sp=inst(cave,new T.BoxGeometry(1,1,1),basic({fog:false,blending:T.AdditiveBlending,transparent:true,depthWrite:false}),Array.from({length:NS},()=>mx(0,-50,0)),Array.from({length:NS},()=>C(0xfa4)),{renderOrder:4}),L=[];let next=0;sp.instanceMatrix.setUsage(T.DynamicDrawUsage);const qq=new T.Quaternion(),mm=new T.Matrix4(),UP=V(0,0,1),s1=V(),dd=V(),off=mx(0,-50,0),fc=C(0),flash=glow(cave,0,0,0,1.5,0xfa5,0);
  P_.sparks=(x,y,z,n=60)=>{F(n,i=>{const a=rnd()*7,u=rnd(),s=rr(1.6,5.2);L[next]={p:V(x,y,z),v:V(cos(a)*s*(.35+.65*u),s*(.95-.6*u),sin(a)*s*(.35+.65*u)*.8),t:0,l:rr(.35,1.05)};next=(next+1)%NS});flash.position.set(x,y+.1,z);flash.life=1};
  tick.cave.push((dt,t)=>{flash.life=max(0,(flash.life||0)-dt*5);flash.material.opacity=flash.life*.95;P_.hot.g.material.opacity=.62+.14*flick(t,2);for(let i=0;i<NS;i++){const s=L[i];if(!s)continue;s.t+=dt;if(s.t>s.l){L[i]=null;sp.setMatrixAt(i,off);continue}s.v.y-=7.5*dt;s.v.multiplyScalar(1-.6*dt);s.p.addScaledVector(s.v,dt);if(s.p.y<.04&&s.v.y<0){s.p.y=.04;s.v.y*=-.35}const k=1-s.t/s.l;dd.copy(s.v).normalize();qq.setFromUnitVectors(UP,dd);const w=.011*(.5+k*.6);mm.compose(s.p,qq,s1.set(w,w,.03+s.v.length()*.042));sp.setMatrixAt(i,mm);sp.setColorAt(i,fc.setRGB(1,.25+.65*k*k,.05+.6*k*k*k).multiplyScalar(min(1,k*2.4)))}sp.instanceMatrix.needsUpdate=sp.instanceColor.needsUpdate=true});
  shell.done();b.done()};

 /* ===== 5 the shack ===== */
 const shack=group('shack',{at:{kitten:[-.75,0,3.6,PI],path:[[-.5,0,8,PI],[.2,0,2.2,PI-.3],[.95,.0,.2,PI]],door:[.95,.22,-2.2,0],guard:[2.35,0,-.9,0]},cam:{wide:[-.35,1.75,11.2,.1,2.75,-2,38],near:[-.3,1.9,8.2,.25,2.35,-2.5,40]}});
 S.shack=()=>{const b=bag(shack),Z=-3,OLD=[0x765,0x655,0x876,0x655,0x976],HX=4,HT=3.5,holes=[[.2,1.7,0,2.95],[-2.95,-1.05,1.05,2.4],[2.45,3.45,1.15,2.35]];
  const WARM=0xfb4;b.P(0x211,HX*2-.1,HT,.06,0,HT/2,Z-.12);
  for(let y=0,i=0;y<HT;y+=.29,i++){let cuts=[[-HX,HX]];for(const[a,c,d,e]of holes)if(y+.25>d&&y<e)cuts=cuts.flatMap(([p,q])=>q<=a||p>=c?[[p,q]]:[[p,a],[c,q]].filter(s=>s[1]-s[0]>.05));for(let[p,q]of cuts)while(q-p>.05){const l=min(q-p,rr(1.5,3.4)),e=q-p-l<.5?q-p:l;b.W(vary(pick(OLD)),e-.02,.31,.1,p+e/2,y+.15,Z+rr(-.015,.02),rr(.03,.1),0,jit(.012),.02);p+=e}}for(const s of PM)b.W(0x655,.1,HT,5,s*HX,HT/2,Z-2.5);
  for(let y=HT;y<5.9;y+=.29){const k=1-(y-HT)/2.5,d=5.4*k;if(d>.3)for(const s of PM)b.W(vary(pick(OLD)),.1,.31,d,s*HX,y+.12,Z-2.7)}for(const x of[-HX,HX])b.W(0x544,.26,HT+.1,.26,x,HT/2,Z+.05,0,0,x<0?.015:-.02);
  /* roof: corrugated sheets, rust and odd patches, snow on top */
  const RY=3.45,RZ=Z+1,RT=6.15,RB=Z-2.75,sl=hypot(RT-RY,RZ-RB),an=M.atan2(RT-RY,RZ-RB),TIN=[0x876,0x954,0x777,0x767,0xa64,0x677,0x854];
  const sheet=(x,d,w,l,c,tilt=0,up=0)=>{const g=PG(w,l,round(w*22),1);warp(g,v=>{v.z=.035*sin(v.x*32)});UA(g).forEach((v,i,a)=>a[i]=v*.5+rnd()*.0001);g.rotateZ(tilt);b.u(at(g,x,mix(RY,RT,d/sl)+up,mix(RZ,RB,d/sl)+up*.5,-HP+an),c)};
  for(let r=0;r<3;r++)F(8,i=>sheet(-3.95+i*1.13+(r%2)*.07+jit(.03),.66+r*1.5,1.2,1.68,vary(pick(TIN),.18),jit(.02),.03+r*.012+(i%2)*.012));
  sheet(-2.1,2.3,.9,.8,0x566,.14,.1);sheet(1.4,1.5,1,.7,0x843,-.1,.1);sheet(3.1,3,.8,.8,0x786,.1,.1);b.w(at(wuv(rbox(HX*2+.9,.1,sl,.03,1)),0,(RY+RT)/2-.07,(RZ+RB)/2,an,0,0),0x432).U(0x754,9.1,.1,.4,0,RT+.04,RB,0,0,0,.04);b.w(at(rbox(HX*2+.9,.1,sl,.03,1),0,(RY+RT)/2-.07,2*RB-(RZ+RB)/2,-an,0,0),0x432);
  const onRoof=(x,d,w,l,h)=>b.s(at(warp(rbox(w,h,l,h*.49,2,8),v=>{const k=noise(v.x*1.5+x*3,1,v.z*1.5+d);v.x+=(noise(v.z*2+x,4,1)-.5)*.5*Math.sign(v.x)*(abs(v.x)>w*.3);v.z+=(noise(v.x*2.2+d,7,x)-.5)*.6*(abs(v.z)>l*.3);if(v.y>0)v.y*=.5+k}),x,mix(RY,RT,d/sl)+.13,mix(RZ,RB,d/sl)+.06,an),0xdef);onRoof(-2.3,4.1,3.9,1.3,.34);onRoof(2.9,4.2,2.6,1.2,.34);onRoof(.6,4.45,2.6,.7,.28);onRoof(-3.5,1,1.9,1.4,.3);onRoof(3.5,.8,1.8,1.2,.3);onRoof(-.2,.35,3.3,.6,.22);onRoof(1.9,2.5,1.1,.6,.16);onRoof(-.9,2.9,1.2,.7,.17);
  F(46,i=>b.h(icicle(rr(-4.3,4.4),RY-.02,RZ+.03,rr(.1,.52)),0xbcf));
  /* crooked stove pipe with a hat */
  const px=2.55,pz=Z-1.6;b.u(at(cyl(.19,.21,1.9,0,.95,0),px,4.9,pz,0,0,.07),0x655).u(at(cyl(.23,.23,.12,0,1,0),px,4.9,pz,0,0,.07),0x854).u(at(cyl(.02,.36,.2,0,2.1,0),px,4.9,pz,0,0,.11),0x854);for(const s of PM)b.m(at(box(.03,.22,.03,s*.14,1.95,0),px,4.9,pz,0,0,.07),0x333);b.s(at(ball(.3,0,2.17,0,1,.28,1),px,4.9,pz,0,0,.11),0xdef);smoke(shack,'shack',9,[px-.2,7.1,pz],3,1.7,0x9ac,.3,.7,.05);
  /* windows: light inside, then boards nailed over at odd angles */
  const win=canvas(256,256,(g,w,h)=>{back(g,['#ffd680','#ffbf54','#e88a2c'],w,h);disc(g,'rgba(255,246,200,.6)',130,110,90);specks(g,w,h,900,.1,6);Q(g,'#4a2c1c',122,0,12,h);Q(g,'#4a2c1c',0,120,w,11)}),wm=pic(win);for(const[a,c,d,e]of holes.slice(1)){mesh(shack,face(c-a,e-d,(a+c)/2,(d+e)/2,Z-.06),wm);const F=0x644;for(const x of[a,c])b.W(F,.14,e-d+.25,.16,x,(d+e)/2,Z+.06,0,0,jit(.02));for(const y of[d,e])b.W(F,c-a+.3,.14,.18,(a+c)/2,y,Z+.07,0,0,jit(.02));b.s(pillow(c-a+.2,.13,.2,.06,.03).translate((a+c)/2,d+.11,Z+.12),0xdef);glow(shack,(a+c)/2,(d+e)/2,Z+.35,(c-a)*.95,0xf93,.34)}
  for(const[x,y,l,a]of[[-2,2.16,2.5,.13],[-2.05,1.73,2.45,-.1],[-1.95,1.3,2.5,.06],[2.95,1.98,1.5,-.2],[2.95,1.45,1.55,.12]]){b.W(vary(0x976,.1),l,.24,.06,x,y,Z+.2,0,0,a,.02);for(const s of PM)for(const e of[-.05,.05])b.m(ball(.02,x+s*(l/2-.14)*cos(a),y+s*(l/2-.14)*sin(a)+e,Z+.235,1,1,1,6),0x333)}
  b.W(0x865,.3,2.1,.07,-.62,1.02,Z+.32,-.13,0,.06).W(0x765,.26,1.8,.07,-.34,.87,Z+.36,-.15,0,-.08);
  /* the doorway: bright inside, a crooked plank door on a leaning frame */
  const dw=1.38,dh=2.72,dx=.27,inn=canvas(256,384,(g,w,h)=>{back(g,['#ffe49a','#ffc862','#f09a38'],w,h);const q=g.createRadialGradient(128,170,10,128,170,190);q.addColorStop(0,'rgba(255,255,230,.9)');q.addColorStop(1,'rgba(255,255,230,0)');Q(g,q,0,0,w,h)});mesh(shack,face(1.5,2.95,.95,1.475,Z-.07),pic(inn));
  for(const x of[.2,1.7])b.W(0x654,.19,3.05,.22,x,1.5,Z+.08,0,0,x<1?.02:-.015);b.W(0x654,1.95,.2,.25,.95,3,Z+.1,0,0,-.035).W(0x876,2.1,.13,.62,.95,.12,Z+.4).W(0x765,2.3,.1,.5,.95,.03,Z+.75);
  const dg=GP(),d=bag(dg),DZ=Z+.15;dg.position.set(dx,.2,DZ);dg.rotation.z=.018;shack.add(dg);F(5,i=>d.W(vary(0x975,.14),dw/5-.022,dh-rr(0,.09),.07,(i+.5)*dw/5,dh/2-rr(-.01,.02),0,0,0,jit(.006),.015));for(const y of[.42,2.25])d.W(0x754,dw-.1,.19,.05,dw/2,y,.055,0,0,.02).M(0x333,.5,.06,.02,.25,y,.09);d.W(0x754,.15,2.05,.045,dw/2,1.33,.05,0,0,-.53).U(0x988,.42,.46,.02,.88,1.72,.09,0,0,.1).U(0x778,.3,.3,.02,1.05,.72,.09,0,0,-.13).m(ring(.075,.018,dw-.14,1.28,.11),0x333);d.done();
  const dl=[glow(shack,.95,1.6,Z+.5,1.9,0xfb5,.5),glow(shack,.7,.12,Z+2.3,3.1,0xfa4,.4,.9)];
  const ray=beam(shack,[.25,1.65,Z+.9,-1.6,3.4,Z+6.4],.1);ray.visible=false;
  const sign_=[];P_.shackDoor=k=>{k=cl(k);dg.rotation.y=-k*1.95-.05;const e=sm(0,.6,k);DOOR.shack=k;dl[0].material.opacity=dl[0].base=mix(.22,.6,e);dl[1].material.opacity=dl[1].base=mix(.2,.55,e);DL.k=mix(.6,1.35,e);ray.visible=k>.01;ray.material.opacity=.75*e};
  /* lantern by the door */
  b.m(rod(V(-.02,2.55,Z+.1),V(-.02,2.62,Z+.42),.02),0x323).m(at(KG(.15,.12,8),-.02,2.56,Z+.42),0x323).m(cyl(.1,.1,.04,-.02,2.19,Z+.42),0x323).l(cyl(.075,.085,.27,-.02,2.35,Z+.42),0xfd8);F(4,i=>b.m(rod(V(-.02+cos(i*1.57)*.095,2.2,Z+.42+sin(i*1.57)*.095),V(-.02+cos(i*1.57)*.095,2.52,Z+.42+sin(i*1.57)*.095),.009),0x323));glow(shack,-.02,2.36,Z+.55,.95,0xfa4,.62);
  /* lean-to porch on the left */
  for(const[x,z]of[[-5.9,Z+.55],[-5.95,Z-1.9]])b.W(0x654,.17,2.35,.17,x,1.15,z,0,0,.04);b.W(0x654,.14,.14,2.9,-5.95,2.32,Z-.7).W(0x765,2.1,.1,2.9,-5,.22,Z-.7);F(4,i=>{const g=PG(.8,2.5,18,1);warp(g,v=>{v.z=.03*sin(v.x*32)});g.rotateZ(HP);b.u(at(g,-5.1,2.62,Z+.35-i*.74,-HP,0,0).translate(5.1,-2.62,0).applyMatrix4(new T.Matrix4().makeRotationZ(.26)).translate(-5.1,2.66+rr(0,.03),0),vary(pick(TIN)))});b.s(at(warp(rbox(2.3,.26,2.5,.12,2,8),v=>{v.x+=(noise(v.z*2,4,1)-.5)*.4;v.y+=noise(v.x*2,1,v.z*2)*.1}),-5.1,2.78,Z-.75,0,0,.26),0xdef);F(10,i=>b.h(icicle(rr(-6.2,-4.2),2.52,Z+.74,rr(.1,.34)),0xbcf));
  b.W(0x765,1.75,.1,.09,-5,1.05,Z+.58,0,0,.05);F(6,i=>b.W(0x654,.08,.85,.06,-5.75+i*.3,.65,Z+.58,0,0,jit(.07)));
  /* snow with a trodden path */
  const mid=z=>.35+.75*sin((z+3)*.28)*-1*sm(-2,4,z),h=(x,z)=>{const p=abs(x-mid(z)),path=sm(.75,1.9,p),wall=sm(-.9,-2.6,z)*(abs(x)<HX+2.6?1:0),n=noise(x*.45+4,0,z*.45),m=noise(x*1.6,2,z*1.6),e=(noise(x*4.5,5,z*4.5)-.5);return path*(.16+.5*n*n+.16*m)+.18*path*wall+(1-path)*(e*.09+.02)+sm(6,14,hypot(x,z+2))*1.1*n+e*.03-.03};
  b.s(land(-26,26,-26,13,170,130,h),(x,y,z)=>{const p=abs(x-mid(z));return p<1.1&&z>-2?0xcde:0xdef});F(30,i=>{const z=mix(9,-1.6,i/29),s=i%2?1:-1,x=mid(z)+s*.19;b.p(at(new T.CircleGeometry(.1,10),x,h(x,z)+.02,z,-HP).scale(1,1,1),0x8ac)});
  for(const[x,z,r]of[[3.7,Z+.5,.75],[-3.6,Z+.6,.7],[5.1,Z+.3,.8],[-1.2,Z+.55,.4],[2.6,Z+.5,.42]])b.s(ball(r,x,.1,z,1.5,.62,.75,18),0xdef);
  /* banner on two poles, letters glowing */
  const BW=8.9,BH=1.32,bn=canvas(2048,304,(g,w,h)=>{back(g,['#5e4c48','#8a6a50','#8f6c4e','#5a4846'],w,h);for(let i=0;i<w;i+=4)Q(g,grey(i%8?255:0,.045),i,0,2,h);for(let i=0;i<h;i+=4)Q(g,grey(i%8?255:0,.045),0,i,w,2);F(22,i=>disc(g,'rgba(30,20,26,.09)',rnd()*w,rnd()*h,rr(20,110),.6));
   for(const[x,y,c]of[[70,210,'#7a5a6a'],[1950,40,'#5c6a70']]){Q(g,c,x-44,y-28,88,72);g.strokeStyle='#e8d8b8';g.lineWidth=3;g.setLineDash([9,7]);g.strokeRect(x-38,y-22,76,60);g.setLineDash([])}g.strokeStyle='rgba(240,220,180,.45)';g.lineWidth=4;g.setLineDash([16,12]);g.strokeRect(14,14,w-28,h-28);g.setLineDash([]);
   const q='UNDERGROUND SKATE FIGHT';g.lineJoin='round';g.stroked=1;for(const[lw,c,bl]of[[30,'rgba(255,128,24,.8)',60],[22,'#a83410',0],[10,'#ffb02c',0]]){g.shadowColor='#ff8a1c';g.shadowBlur=bl;g.lineWidth=lw;g.strokeStyle=g.fillStyle=c;text(g,q,w/2,h*.5,w*.895,h*.6)}g.shadowBlur=0;g.stroked=0;g.fillStyle='#fff3b4';text(g,q,w/2,h*.5,w*.895,h*.6)});
  const bg=PG(BW,BH,70,8),b0=PA(bg).slice(),BZ=-1.15,hang=u=>-.42*(1-u*u);mesh(shack,bg,basic({map:bn,side:T.DoubleSide}),{}).position.set(.05,4.62,BZ);const wave=t=>{const p=PA(bg);for(let i=0;i<p.length;i+=3){const u=b0[i]/BW*2,v=b0[i+1]/BH;p[i+1]=b0[i+1]+hang(u)+.02*sin(u*5+t*1.3);p[i+2]=(1-u*u*.9)*(.07*sin(u*9-t*2.1)+.05*sin(u*4+t*1.5))*(1-v*.6)}bg.attributes.position.needsUpdate=true};wave(0);tick.shack.push((dt,t)=>wave(t));
  glow(shack,-2.3,4.3,BZ+.15,2.7,0xf93,.15,1.25);glow(shack,2.4,4.3,BZ+.15,2.7,0xf93,.15,1.25);
  b.w(cyl(.1,.13,6.2,-4.85,2.9,BZ,0,0,.03),0x644).s(ball(.15,-4.95,6.02,BZ,1,.6,1),0xdef);for(const y of PM){for(const s of PM)b.c(rod(V(.05+s*BW/2,4.62+y*(BH/2-.05),BZ),V(s<0?-4.9+y*-.02:5.15,4.62+y*.85,BZ),.018),0xcb8);b.c(ring(.13,.022,-4.9,4.62+y*.85,BZ,HP),0xcb8).c(ring(.19,.022,5.15,4.62+y*.85,BZ-.05,HP),0xcb8)}
  /* bare tree on the right holds the other end */
  const grow=(p,d,l,r,k)=>{const e=p.clone().addScaledVector(d,l);b.w(rod(p,e,r,r*.68,k>3?10:6),0x544);if(!k)return;F((k>3?2:3),i=>grow(e,d.clone().multiplyScalar(1.25).add(V(jit(.8),rr(-.1,.7),jit(.6))).normalize(),l*rr(.6,.8),r*.62,k-1))};grow(V(5.35,-.1,BZ-.05),V(-.045,1,0),3.2,.24,4);b.w(rod(V(5.2,3,BZ-.05),V(5.1,5.9,BZ-.05),.16,.1),0x544);
  /* the sign */
  const sg=GP(),q=bag(sg);q.W(0x654,.1,1.5,.09,0,.65,-.06,0,0,.03);for(const y of[0,1])q.W(y?0xca7:0xb96,1.32,.34,.06,y*.03,1+y*.35,0,0,0,y?.03:-.02,.02);q.s(pillow(1.2,.11,.13,.05,.03).translate(.02,1.56,0),0xeef);q.done();mesh(sg,face(1.26,.66,.015,1.175,.036),basic({transparent:true,depthWrite:false,map:canvas(1008,528,(g,w,h)=>{g.fillStyle=g.strokeStyle='#1c1210';g.lineJoin='round';g.lineWidth=5;g.stroked=1;text(g,'SECRET!',w/2+10,h*.25,w*.76,h*.3,-.03);text(g,"DON'T TELL",w/2,h*.765,w*.86,h*.27,.02);})}),{renderOrder:1});
  sg.position.set(2.62,.0,-1.15);sg.rotation.set(0,-.16,-.07);sg.scale.setScalar(1.08);shack.add(sg);
  /* pines: one tree, many places */
  const tier=[];for(let k=0;k<5;k++){const R=1.25-k*.22,H=1.35-k*.1,g=KG(R,H,26,4);warp(g,(v)=>{const y=v.y/H+.5,a=M.atan2(v.z,v.x);if(y<.95){const j=1+.17*sin(a*11+k)*(1-y)+.1*sin(a*5+k*2);v.x*=j;v.z*=j;v.y-=(1-y)*(1-y)*.2*(1+sin(a*11+k))}});tier.push([g.translate(0,.95+k*.72,0),(x,y,z,ny)=>{const n=noise(x*4.5+k,y*4,z*4.5);return ny>.1&&n>.5?0xeef:n>.36?0x254:0x133}])}tier.push([CG(.12,.18,.9,8).translate(0,.3,0),0x433]);
  const L=[],place=(x,z,s)=>L.push(mx(x,h(cl(x,-25,25),max(z,-25))-.15,z,jit(.03),rnd()*7,jit(.03),s,s*rr(.95,1.25),s));[[-7.6,-2.5,1.35],[-9.2,.3,1.2],[-7.3,-6,1.7],[7.9,-3.6,1.5],[9,.2,1.15],[7.6,-7,1.8],[-10.5,-4,1.6],[10.6,-5,1.7]].forEach(a=>place(...a));F(46,i=>{const x=jit(25),z=rr(-22,-8.5);place(x,z,rr(1.2,2.1))});inst(shack,merge(tier),mat('snow'),L,null,{castShadow:true,receiveShadow:true});
  const sky=canvas(1024,512,(g,w,h)=>{back(g,['#070d26','#0e1a42','#1d3166','#37538e'],w,h);F(260,i=>disc(g,'rgba(225,236,255,'+rr(.2,.9)+')',rnd()*w,rnd()*h*.75,rr(.5,1.5)));F(9,i=>disc(g,'rgba(90,120,180,.06)',rnd()*w,rr(200,420),rr(80,190),.35));for(const[y,c]of[[430,'#223868'],[460,'#1a2c56']]){g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=6)g.lineTo(x,y+sin(x*.012+y)*16-(x%18?0:14));g.lineTo(w,h);g.fill()}});mesh(shack,face(90,34,0,13,-27),pic(sky));
  snowfall(shack,2300,[-13,13,0,11,-9,10.5],.066,.95,.35);b.done();P_.shackDoor(.08)};

 /* ===== showing and moving ===== */
 const P_={},DOOR={},DL={k:1},built={},OF={screen:'home',live:'home',bowl:'home',corn:'home',door:'alley',suitcase:'alley',poster:'alley',photo:'desk',stamp:'desk',mark:'desk',mouth:'cave',hammer:'cave',hot:'cave',sparks:'cave',shackDoor:'shack'},GR={home,alley,desk,cave,shack};
 const build=n=>{if(S[n]&&!built[n]){built[n]=1;S[n]()}return GR[n]};
 for(const k in OF)Object.defineProperty(P,k,{enumerable:true,get(){build(OF[k]);return P_[k]}});
 const show=(name,o={})=>{if(name)build(name);now=name&&GR[name]?name:null;power=o.light??1;for(const k in GR)GR[k].visible=k===now;relight(now);if(now==='alley')P_.door(o.door??DOOR.alley??1);if(now==='shack')P_.shackDoor(o.door??DOOR.shack??.08);if(now)update(0,U.T.value);return GR[now]};
 const buf=new T.Vector2();
 const update=(dt,t)=>{U.T.value=t;ren.getDrawingBufferSize(buf);U.Px.value=buf.y;if(!now)return;for(const f of tick[now])f(dt,t);const[a,b]=flame[now],L=LIGHT[now],k=flick(t)-.84;if(a)p1.intensity=L.a[1]*power*(1+k*a*1.4)*(now==='shack'?DL.k:1);if(b)p2.intensity=L.b[1]*power*(1+k*b);if(now==='cave')spot.intensity=L.s[1]*power*(1+k*.5)};
 return Object.assign(P,{...GR,show,build,update,lights,
  dispose(){for(const k in GR)scene.remove(GR[k]);scene.remove(hemi,spot,spot.target,dir,dir.target,p1,p2);if(spot.shadow.map)spot.shadow.map.dispose();junk.forEach(o=>o.dispose&&o.dispose());scene.background=null;scene.fog=null}});
}
