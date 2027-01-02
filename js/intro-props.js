/* ---------- props for the intro: broadcast gear, the live desk that bursts, stars, roses, signs ----------
  Made when first asked for; forward is +z. Put P.bits and P.roses in the scene once and call P.update(dt,t) each frame.
  P.env(k) scales the reflections (1 in 'game', .45 in 'spot'), P.bits.tone(k) the unlit snow and cotton.
  A solid prop is one mesh with one shared material: colour, roughness, metal and glow per vertex, pictures in one atlas. */
function introProps(){
 const T=THREE,M=Math,PI=M.PI,{sin,cos,abs,min,max,hypot,floor,sign,exp,round}=M,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),DS=T.DoubleSide,junk=[],keep=o=>(junk.push(o),o),PM=[-1,1];
 let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},rr=(a,b)=>a+(b-a)*rnd(),clamp=(x,a,b)=>max(a,min(b,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,f)=>a+(b-a)*f;
 const rep=(n,f)=>{for(let i=0;i<n;i++)f(i)},
 once=f=>{let v;return()=>v||(v=f())},
 line=(g,c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach((a,i)=>g[i?a[2]===undefined?'lineTo':'quadraticCurveTo':'moveTo'](...a));g.stroke()},disc=(g,c,x,y,r,k=1)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,r*k,0,0,7);g.fill()},lin=(g,a,b,w,h,...c)=>{const q=g.createLinearGradient(0,a,0,b);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));Q(g,q,-4,-4,w+8,h+8)},any=k=>V(rr(-1,1),rr(-1,1),rr(-1,1)).normalize().multiplyScalar(k),QU=()=>new T.Quaternion(),GP=()=>new T.Group(),M4=()=>new T.Matrix4(),
 canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=keep(new T.CanvasTexture(c));t.anisotropy=8;return t},
 Q=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},txt=(g,s,x,y,f,c,a,w=999)=>{g.fillStyle=c;g.textAlign=a||'center';g.textBaseline='middle';g.font='900 '+f+'px "Arial Narrow",Arial,"Liberation Sans",sans-serif';g.fillText(s,x,y,w)},rad=(g,x,y,r,...a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);for(let i=0;i<a.length;i+=2)q.addColorStop(a[i],a[i+1]);g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)},
 A={wood:[4,136,504,240],live:[516,4,248,120],keys:[772,4,248,120],cam:[132,4,248,120],paper:[516,132,248,248],mon:[772,132,248,150],cup:[772,292,248,88],watch:[4,388,248,248],list:[260,388,248,312],wall:[4,708,1016,312]},
 atlas=once(()=>canvas(1024,1024,g=>{const at=(k,c,f)=>{const[x,y,w,h]=A[k];g.save();g.translate(x,y);g.beginPath();g.rect(-3,-3,w+6,h+6);g.clip();Q(g,c,-4,-4,w+8,h+8);f(w,h);g.restore()};Q(g,'#fff',0,0,1024,1024);
 at('wood','#8d5330',(w,h)=>{rep(260,i=>{const y=rnd()*h,a=rr(2,9);line(g,rnd()<.6?`rgba(58,28,12,${rr(.05,.28)})`:`rgba(215,150,95,${rr(.05,.22)})`,rr(.6,2.4),[-5,y],[w*.3,y+a,w*.55,y],[w*.8,y-a,w+5,y+rr(-3,3)])});});
 at('live','#d4202c',(w,h)=>{Q(g,'#ffffff24',0,0,w,h*.42);disc(g,'#fff',38,h/2,15);txt(g,'LIVE',150,h/2+5,92,'#fff',0,174)});
 at('keys','#1a1d23',(w,h)=>{for(let i=0;i<5;i++)rep(3,j=>{Q(g,'#08090b',10+i*24,14+j*26,20,20);Q(g,['#5d6672','#4b5360','#747e8c'][(i+j*2)%3],12+i*24,15+j*26,16,15)});for(const[x,c]of[[150,'#ff4038'],[182,'#3dd6ff'],[214,'#59e07a']]){disc(g,'#050608',x+6,28,12);disc(g,c,x+6,28,7)}Q(g,'#06080b',140,54,92,46);txt(g,'1:07:42',186,78,27,'#7fe9ff',0,84)});
 at('cam','#1f232b',(w,h)=>{Q(g,'#c9d3de',10,h-22,w-20,5);txt(g,'ICE TV',12,44,58,'#eef3f8','left',158);Q(g,'#d4202c',182,14,54,60);txt(g,'1',209,46,58,'#fff')});
 at('paper','#f6f8fb',(w,h)=>{Q(g,'#2d5fae',16,16,110,15);for(let y=50;y<h-14;y+=17)for(let x=16;x<w-46;){const l=rr(14,44);Q(g,'#28344cb8',x,y,min(l,w-20-x),3.6);x+=l+8}});
 at('mon',0,(w,h)=>{lin(g,0,h,w,h,'#123a78','#bfe6ff');disc(g,'#ffffff99',w/2,h*.72,72,.25);Q(g,'#d4202c',w-62,10,52,24);txt(g,'LIVE',w-36,23,21,'#fff',0,44);Q(g,'#08142ecc',10,h-34,150,24);txt(g,'HALFTIME  0:47',85,h-21,18,'#fff',0,138);disc(g,'#e08a3c',w/2-17,h*.52,13,1.8);disc(g,'#d9b27c',w/2+16,h*.5,14,1.9)});
 at('cup','#8b5a36',(w,h)=>{for(let x=0;x<w;x+=7)Q(g,'#3c200e47',x,0,2,h);for(const x of[62,186]){disc(g,'#f4ead9',x,h/2,30);txt(g,'ICE',x,h/2+2,32,'#2a62b8',0,48)}});
 at('watch','#20242c',(w,h)=>{const c=w/2;disc(g,'#fbfcfe',c,c,c-5);g.translate(c,c);rep(60,i=>{g.save();g.rotate(i*PI/30);Q(g,'#1b2029',i%5?-1.5:-5,-c+12,i%5?3:10,i%5?9:25);g.restore()});[12,3,6,9].forEach((n,i)=>{const a=i*PI/2;txt(g,n,sin(a)*66,-cos(a)*66+2,42,'#1b2029')});const hand=(a,l,t,c)=>line(g,c,t*1.5,[-sin(a)*14,cos(a)*14],[sin(a)*l,-cos(a)*l]);hand(-.95,56,9,'#12161e');hand(.28,90,7,'#12161e');hand(2.2,92,2.5,'#d4202c');disc(g,'#d4202c',0,0,8)});
 at('list','#f8fafc',(w,h)=>{txt(g,'RUNNING ORDER',16,34,27,'#20345c','left',176);rep(7,i=>{const y=66+i*34;g.strokeStyle='#33415e';g.lineWidth=3;g.strokeRect(16,y,18,18);Q(g,'#28344cb2',46,y+7,rr(90,180),5);if(i<4){line(g,'#1f9a55',5,[17,y+8],[25,y+17],[41,y-5])}})});
 at('wall','#f2f6fa',(w,h)=>{rep(110,i=>{const x=rnd()*w,y=h*(.25+.75*rnd()**.6);line(g,`rgba(70,88,118,${rr(.03,.15)})`,rr(1,3),[x,y],[x+rr(10,50),y+rr(-7,7),x+rr(20,110),y+rr(-13,13)])});lin(g,h*.7,h,w,h,'#7891b400','#7891b452')})}));
 const card=(g,w,h,c)=>{Q(g,c,-4,-4,w+8,h+8);for(let i=0;i<900;i++)Q(g,rnd()<.5?'#5a3c1e12':'#fff0d717',rnd()*w,rnd()*h,rr(3,22),rr(1,2.5));for(let x=0;x<w;x+=9)Q(g,'#5032190d',x,0,3,h)};
 /* an arena in a few strokes, to be reflected */
 const env=once(()=>{const t=canvas(512,256,(g,w,h)=>{lin(g,0,h,w,h,'#1c2a42','#3d5577','#2c3a52','#a8bfd2','#c9dcea');rep(8,i=>{rad(g,i*64+32,46,30,0,'#f0f9fff2',.35,'#d7ecff99',1,'#a0cdff00');Q(g,'#fff',i*64+16,40,32,11)})});t.mapping=T.EquirectangularReflectionMapping;return t});
 /* the one material */
 const mats=[];let envK=1;
 const mat=(o={})=>{const m=keep(new T.MeshStandardMaterial({map:atlas(),vertexColors:true,envMap:env(),envMapIntensity:1.5*envK,...o}));mats.push(m);
 m.onBeforeCompile=q=>{q.vertexShader='attribute vec3 rm;varying vec3 vRm;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRm=rm;');
 q.fragmentShader='varying vec3 vRm;\n'+q.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=vRm.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vRm.y;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vRm.z;')};return m};
 const M1=once(()=>mat()),M2=once(()=>mat({side:DS})),MS=once(()=>mat({side:DS,skinning:true}));
 /* looks: colour, roughness, metal, glow */
 const BLK=[0x343a45,.4,.25],DRK=[0x22262e,.48,.2],RUB=[0x16181c,.85],GRY=[0x4d5664,.42,.4],MET=[0xa9b4c0,.3,.8],PIC=[0xffffff,.55],LIT=[0xffffff,.4,0,.75],GLASS=[0x1a3a5c,.06,.5],WOOD=[0xffffff,.42],BLUE=[0x1d4fa8,.8],GOLD=[0xffb91f,.28,.45,.22],
 E1=new T.Euler(),put=(g,x=0,y=0,z=0,a=0,b=0,c=0,sx=1,sy=sx,sz=sx)=>g.applyMatrix4(M4().compose(V(x,y,z),QU().setFromEuler(E1.set(a,b,c)),V(sx,sy,sz))),
 geoOf=(P,N,W,I)=>{const g=new T.BufferGeometry(),s=(k,a,n)=>g.setAttribute(k,new T.Float32BufferAttribute(a,n));s('position',P,3);if(N)s('normal',N,3);s('uv',W,2);g.setIndex(I);return g};
 /* a rounded box; n steps round each edge */
 const box=(w,h,d,r=.02,n=1)=>{r=min(r,w/2,h/2,d/2);const P=[],N=[],W=[],I=[],H=[w/2-r,h/2-r,d/2-r],st=[];for(let i=0;i<=n;i++)st.push([-1,-M.tan(PI/4*(1-i/n))]);for(let i=n;i>=0;i--)st.push([1,-st[i][1]]);const k=st.length;
 for(let ax=0;ax<3;ax++)for(const s of PM){const u=(ax+1)%3,v=(ax+2)%3,b=P.length/3;for(const a of st)for(const c of st){const l=hypot(1,a[1],c[1]),q=[0,0,0],m=[0,0,0];m[ax]=s/l;m[u]=a[1]/l;m[v]=c[1]/l;q[ax]=s*H[ax]+m[ax]*r;q[u]=a[0]*H[u]+m[u]*r;q[v]=c[0]*H[v]+m[v]*r;P.push(...q);N.push(...m);W.push(.5+a[0]*.5,.5+c[0]*.5)}
 for(let i=0;i<k-1;i++)for(let j=0;j<k-1;j++){const o=b+i*k+j;s>0?I.push(o,o+k,o+1,o+1,o+k,o+k+1):I.push(o,o+1,o+k,o+1,o+k+1,o+k)}}return geoOf(P,N,W,I)};
 /* turned along y, corners bevelled */
 const lat=(p,n=20,b=.01)=>{const q=[p[0]];for(let i=1;i<p.length-1;i++)for(const o of[p[i-1],p[i+1]]){const l=hypot(o[0]-p[i][0],o[1]-p[i][1])||1,f=min(b/l,.45);q.push([mix(p[i][0],o[0],f),mix(p[i][1],o[1],f)])}q.push(p[p.length-1]);return new T.LatheGeometry(q.map(a=>new T.Vector2(max(a[0],.0001),a[1])),n)},
 latZ=(p,n,b)=>lat(p,n,b).rotateX(PI/2),
 puck=(r,h,n)=>latZ([[0,-h],[r,-h],[r,h],[0,h]],n),
 rod=(a,b,r,r2=r,n=10)=>{const d=b.clone().sub(a),g=new T.CylinderGeometry(r2,r,d.length(),n);return g.applyMatrix4(M4().compose(a.clone().add(b).multiplyScalar(.5),QU().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1)))},
 tube=(pts,r,n=20,k=7)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,k),
 ball=(r,w=14,h=10)=>new T.SphereGeometry(r,w,h),pic=(w,h)=>new T.PlaneGeometry(w,h),
 grid=(nu,nv,f,wrap)=>{const P=[],W=[],I=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){P.push(...f(i/nu,j/nv));W.push(i/nu,j/nv);if(i<nu&&j<nv){const o=i*(nv+1)+j;I.push(o,o+nv+1,o+1,o+1,o+nv+1,o+nv+2)}}const g=geoOf(P,0,W,I);g.computeVertexNormals();
 if(wrap){const N=g.attributes.normal;for(let j=0;j<=nv;j++){const k=nu*(nv+1)+j,v=V().fromBufferAttribute(N,j).add(V().fromBufferAttribute(N,k)).normalize();for(const i of[j,k])N.setXYZ(i,v.x,v.y,v.z)}}return g};
 const plate=(pts,d,b=.012)=>{const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:2,curveSegments:1}).translate(0,0,-d/2)};
 /* wood grain: uv from the position along axes ax and ay */
 const grain=(g,ax=0,ay=2,k=4.7,k2=1.4)=>{const p=g.attributes.position.array,u=g.attributes.uv,o=rnd()*.4;for(let i=0;i<u.count;i++)u.setXY(i,clamp(.5+p[i*3+ax]/k,0,1),clamp(.3+o+(p[i*3+ay]+p[i*3+1]*(ay!==1))/k2*.5,0,1));return g};
 /* merge [geometry, look, picture, piece] */
 const merge=(L,C)=>{let n=0,k=0;for(const[g]of L){const c=g.attributes.position.count;n+=c;k+=g.index?g.index.count:c}const F=c=>new Float32Array(n*c),P=F(3),N=F(3),W=F(2),K=F(3),R=F(3),I=new Uint32Array(k),J=C&&new Uint16Array(n*4),S=C&&F(4),c=new T.Color;let v=0,i=0;
 for(const[g,l,r,b=0]of L){const a=g.attributes,m=a.position.count;P.set(a.position.array,v*3);N.set(a.normal.array,v*3);c.set(l[0]);const q=r&&A[r];
 rep(m,j=>{const e=v+j;W[e*2]=q?(q[0]+a.uv.getX(j)*q[2])/1024:.05;W[e*2+1]=q?1-(q[1]+(1-a.uv.getY(j))*q[3])/1024:.95;c.toArray(K,e*3);R[e*3]=l[1];R[e*3+1]=l[2]||0;R[e*3+2]=l[3]||0;if(C){J[e*4]=b;S[e*4]=1}});
 if(g.index)for(let j=0;j<g.index.count;j++)I[i++]=g.index.array[j]+v;else for(let j=0;j<m;j++)I[i++]=v+j;v+=m;g.dispose()}
 const o=new T.BufferGeometry(),s=(q,a,z)=>o.setAttribute(q,new T.BufferAttribute(a,z));s('position',P,3);s('normal',N,3);s('uv',W,2);s('color',K,3);s('rm',R,3);if(C){s('skinIndex',J,4);s('skinWeight',S,4)}o.setIndex(new T.BufferAttribute(I,1));return keep(o)};
 const mesh=(g,par,m=M1())=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;if(par)par.add(o);return o},
 solo=o=>{o.frustumCulled=false;o.castShadow=o.receiveShadow=true;return o},inst=(...a)=>solo(new T.InstancedMesh(...a));
 /* one merged mesh in a group; copies share the shape */
 const kit=(L,i)=>{const p=(g,l,r)=>L.push([g,l,r,i&&i()]);return[p,(g,l,x,y,z,a,b,c,r)=>p(put(g,x,y,z,a,b,c),l,r)]},build=f=>once(()=>{const L=[];f(...kit(L));return merge(L)}),solid=f=>{const g=build(f);return()=>{const G=GP();mesh(g(),G);return G}},
 glowT=once(()=>canvas(128,128,g=>rad(g,64,64,64,0,'#ffffffff',.18,'#ff968ca6',.5,'#ff3c322e',1,'#ff281e00'))),
 lampG=once(()=>keep(box(1,1,1,.16,2))),lampM=once(()=>keep(new T.MeshStandardMaterial({color:0xa01410,emissive:0xff2014,emissiveIntensity:.85,roughness:.3}))),glowM=once(()=>keep(new T.SpriteMaterial({map:glowT(),color:0xff5040,blending:T.AdditiveBlending,depthWrite:false,transparent:true}))),
 tally=(par,x,y,z,w,h,d,s)=>{const t=GP(),m=new T.Mesh(lampG(),lampM()),q=new T.Sprite(glowM());m.scale.set(w,h,d);q.scale.setScalar(s);t.add(m,q);t.position.set(x,y,z);par.add(t);return t};
 /* the big camera */
 const PIV=1.58,CY=.42; // heights: tilt pivot, lens above it
 const standG=build((p,q)=>{p(lat([[0,.62],[.1,.62],[.1,1.02],[.075,1.02],[.075,1.34],[0,1.34]],20),GRY);p(lat([[.13,.9],[.135,.9],[.135,1.03],[.08,1.05]],20),DRK);p(lat([[0,1.3],[.17,1.3],[.2,1.34],[.2,1.4],[.12,1.43],[.12,1.5],[0,1.5]],24),BLK);
 rep(3,i=>{const a=i*PI*2/3+PI/3,s=sin(a),c=cos(a),q=(r,y)=>V(s*r,y,c*r);for(const e of PM){const o=V(c*.045*e,0,-s*.045*e);p(rod(q(.1,1.2).add(o),q(.5,.52).add(o),.026),BLK)}p(rod(q(.38,.72),q(.78,.06),.034,.03),MET);q(box(.17,.1,.12,.03),DRK,s*.44,.62,c*.44,0,a);p(rod(q(.09,.68),q(.46,.56),.018),GRY);q(lat([[0,0],[.1,0],[.1,.03],[.05,.07],[0,.08]],14),RUB,s*.79,0,c*.79);q(box(.15,.13,.1,.03),DRK,s*.13,1.2,c*.13,0,a)});
 q(new T.TorusGeometry(.3,.022,8,32),DRK,0,1.1,0,PI/2);rep(3,i=>{const a=i*PI*2/3;p(rod(V(0,1.1,0),V(sin(a)*.3,1.1,cos(a)*.3),.014),MET)})});
 const headG=build((p,q)=>{const y=CY;
 /* fluid head and plate */ q(box(.2,.14,.3,.04,2),DRK);q(puck(.1,.17,20),GRY,0,0,0,0,PI/2);q(box(.34,.05,.8,.02),GRY,0,.085,.02);
 q(box(.56,.58,.98,.05,2),BLK,0,y,.12);q(box(.585,.2,.72,.03),GRY,0,y-.16,.12);q(box(.5,.09,.8,.03),DRK,0,y+.31,.1);for(const s of PM){q(pic(.56,.27),PIC,s*.287,y+.12,.14,0,s*PI/2,0,'cam');q(box(.03,.34,.05,.01),DRK,s*.285,y+.1,-.24);for(let i=0;i<7;i++)q(box(.012,.1,.03,.005),RUB,s*.295,y-.16,-.1+i*.06);q(box(.02,.05,.1,.008),[0xff3a30,.3,0,.7],s*.292,y-.16,.42)}
 q(box(.07,.06,.62,.028,2),RUB,0,y+.49,.12);for(const z of[-.15,.38])q(box(.06,.15,.07,.02),DRK,0,y+.41,z);
 q(latZ([[0,.56],[.27,.56],[.27,.66],[.215,.67],[.215,.8],[.235,.81],[.235,.95],[.215,.96],[.215,1.04],[.25,1.06],[.25,1.16],[.2,1.16],[.2,1.1],[0,1.1]],32,.012),DRK,0,y);for(const[z,r]of[[.735,.222],[.88,.242]])rep(26,i=>{const a=i*PI/13;q(box(.02,.014,.09,.004),RUB,cos(a)*r,y+sin(a)*r,z,0,0,a)});q(new T.TorusGeometry(.252,.008,6,32),MET,0,y,1.06);q(put(ball(.2,24,8),0,0,0,0,0,0,1,1,.28),GLASS,0,y,1.1);q(put(ball(.07,12,6),0,0,0,0,0,0,1,1,.3),[0x6a4fd0,.05,.6,.15],-.05,y+.06,1.145);
 const hood=(w,h,d,t,x,yy,z,f,l)=>{for(const s of PM){q(box(t,h+t*2,d,t*.45),l,x+s*(w/2+t/2),yy,z,0,s*f);q(box(w+t*2,t,d,t*.45),l,x,yy+s*(h/2+t/2),z,-s*f)}};
 hood(.56,.42,.26,.022,0,y,1.3,.1,DRK);
 q(latZ([[0,0],[.055,.02],[.06,.1],[.06,.5],[.045,.56],[0,.57]],16,.03),[0x2a2d33,1],-.36,y+.4,.4);q(latZ([[0,-.3],[.025,-.3],[.025,.02],[0,.02]],12),MET,-.36,y+.4,.4);q(box(.14,.05,.06,.015),DRK,-.3,y+.34,.28);
 q(box(1.06,.68,.2,.04,2),BLK,0,y+.24,-.53);q(box(.96,.56,.02,.008),RUB,0,y+.27,-.632);hood(1,.6,.26,.026,0,y+.27,-.73,-.08,DRK);q(box(1,.12,.05,.018),GRY,0,y-.1,-.64);q(box(.5,.27,.26,.03),DRK,0,y-.22,-.5);q(pic(.42,.2),PIC,0,y-.22,-.632,0,PI,0,'keys');for(const s of PM)q(latZ([[0,-.06],[.055,-.06],[.055,.05],[0,.05]],14),GRY,s*.57,y+.24,-.53,0,PI/2);q(box(.34,.05,.15,.02),RUB,0,y+.62,-.53);
 /* pan handles with zoom grips */ for(const s of PM){const a=V(s*.1,-.02,-.1),b=V(s*.34,-.2,-.82),c=V(s*.41,-.25,-1.08);p(rod(a,b,.02),MET);p(rod(b,c,.042,.045,14),RUB);p(ball(.046,12,8).translate(...c.toArray()),RUB);q(box(.09,.07,.1,.02),DRK,s*.33,-.17,-.78,0,s*-.25)}
 p(tube([[.24,y-.1,-.3],[.42,y-.3,-.34],[.3,-.1,-.2],[.12,-.24,.05],[.16,-.5,.1]],.018,24),RUB);p(tube([[-.24,y,-.4],[-.4,y-.1,-.44],[-.32,y-.3,-.3],[-.24,y-.2,-.1]],.014,18),RUB)});
 const idle=once(()=>canvas(256,144,g=>g.drawImage(atlas().image,...A.mon,0,0,256,144))),scrG=once(()=>keep(pic(.92,.5175))),
 screen=(par,x,y,z,s=1)=>{const o=new T.Mesh(scrG(),keep(new T.MeshBasicMaterial({map:idle(),fog:false})));o.position.set(x,y,z);o.rotation.y=PI;o.scale.setScalar(s);par.add(o);return o},
 camera=()=>{const G=GP(),h=GP();mesh(standG(),G);h.position.y=PIV;h.rotation.order='YXZ';G.add(h);mesh(headG(),h);G.userData={head:h,screen:screen(h,0,CY+.27,-.647),tally:tally(h,0,CY+.71,-.53,.3,.13,.13,1.15)};return G};
 const jibBase=build((p,q)=>{q(box(1.3,.16,1.3,.05,2),DRK,0,.2);for(const x of PM)for(const z of PM)q(puck(.14,.06,18),RUB,x*.5,.14,z*.5,0,PI/2);p(lat([[.3,.28],[.3,.36],[.16,.42],[.16,1.5],[.2,1.52],[.2,1.64],[.13,1.66],[.13,2.3],[0,2.3]],24),GRY);rep(4,i=>{const a=i*PI/2+PI/4;p(rod(V(sin(a)*.52,.28,cos(a)*.52),V(sin(a)*.14,1.1,cos(a)*.14),.035),BLK)})}),
 jibArm=build((p,q)=>{for(const s of PM){q(box(.05,.5,.34,.02),GRY,s*.17);q(box(.06,.06,7.6,.02),BLK,s*.11,-.13,2.3);q(latZ([[0,-.05],[.3,-.05],[.3,.05],[.06,.06],[.06,.09],[0,.09]],24),[0x1d2026,.6,.3],s*.22,0,-1.42,0,s*PI/2);q(puck(.24,.05,24),GRY,s*.33,0,-1.42,0,s*PI/2)}q(box(.06,.06,7.6,.02),BLK,0,.13,2.3);
 rep(15,i=>{const z=-1.3+i*.5;for(const s of PM)p(rod(V(s*.11,-.13,z),V(0,.13,z+(i%2?0:.5)),.014,.014,6),MET);p(rod(V(-.11,-.13,z),V(.11,-.13,z),.014,.014,6),MET)});p(rod(V(0,.13,1.2),V(0,.62,.1),.016),MET);p(rod(V(0,.62,.1),V(0,.13,-1.1),.016),MET);p(rod(V(),V(0,.62,.1),.035),GRY);p(tube([[.05,.18,-1],[.08,.19,1],[.02,.15,3],[.07,.19,5],[0,.05,6.15]],.022,30),RUB);q(box(.3,.34,.16,.04),DRK,0,-.02,6.12)});
 const jibHead=build((p,q)=>{p(lat([[0,-.02],[.1,-.02],[.1,-.16],[.07,-.18],[.07,-.3],[0,-.3]],18),GRY);q(box(.52,.06,.1,.02),BLK,0,-.3);for(const s of PM)q(box(.05,.44,.1,.02),BLK,s*.25,-.5);q(box(.32,.32,.58,.04,2),BLK,0,-.58);q(pic(.4,.17),PIC,.162,-.56,-.02,0,PI/2,0,'cam');q(pic(.4,.17),PIC,-.162,-.56,-.02,0,-PI/2,0,'cam');q(latZ([[0,.28],[.14,.28],[.14,.4],[.115,.41],[.115,.5],[.14,.52],[.14,.6],[.115,.6],[.115,.55],[0,.55]],24),DRK,0,-.58);p(put(ball(.115,16,6),0,-.58,.555,0,0,0,1,1,.25),GLASS);q(box(.34,.02,.22,.008),DRK,0,-.4,.52)}),
 crane=()=>{const G=GP(),a=GP(),h=GP();mesh(jibBase(),G);a.position.y=2.42;a.rotation.order=h.rotation.order='YXZ';mesh(jibArm(),a);h.position.set(0,-.18,6.12);mesh(jibHead(),h);a.add(h);G.add(a);G.userData={arm:a,head:h,tally:tally(h,0,-.385,-.22,.14,.07,.09,.6)};return G};
 /* headset, for a head 1.0 wide */
 const setL=(p,q)=>{const band=(r0,r1,w)=>grid(24,7,(u,v)=>{const a=PI*(.03+.94*u),e=v*2*PI,c=(r0+r1)/2+cos(e)*(r1-r0)/2;return[cos(a)*c*.98,sin(a)*c*.93+.04,sin(e)*w/2]});
 p(band(.565,.6,.1),BLK);p(band(.535,.575,.16),[0x1a1c21,.95]);for(const s of PM){q(latZ([[0,0],[.17,0],[.2,.03],[.2,.09],[.15,.13],[.06,.14],[0,.14]],24,.02),BLK,s*.545,-.03,0,0,s*PI/2);q(new T.TorusGeometry(.13,.062,10,24),[0x191b20,.95],s*.535,-.03,0,0,PI/2);q(latZ([[0,0],[.085,0],[.085,.015],[0,.015]],20,.005),[0x2a66c4,.35,.2],s*.682,-.03,0,0,s*PI/2);q(box(.035,.24,.06,.014),MET,s*.6,.16)}
 p(tube([[.62,-.1,.06],[.64,-.24,.26],[.5,-.33,.48],[.24,-.35,.6]],.016,22),GRY);p(put(ball(.062,14,10),.2,-.345,.61,0,0,0,1.25,1,1),[0x0e0f12,1]);q(ball(.05),DRK,.62,-.08,.05);p(tube([[-.62,-.2,0],[-.6,-.4,-.06],[-.5,-.62,-.16],[-.4,-.8,-.28]],.014,16),RUB)};
 const headset=solid(setL);
 /* pieces thrown about */
 const q1=QU(),q2=QU(),v1=V(),v2=V(),UP=V(0,1,0);
 /* v velocity, w spin, h half sizes, flat: the axis that ends upright, drag: paper. W turns local x,z into the rink */
 const fly=(b,dt,W)=>{if(b.rest>.6)return;const axis=i=>v1.set(0,0,0).setComponent(i,1).applyQuaternion(b.q);b.age+=dt;
 if(b.drag){const k=exp(-dt*b.drag);b.v.x*=k;b.v.z*=k;b.v.y+=(-1.1-b.v.y)*(1-k)-dt*.8;const s=sin(b.age*3.1+b.ph);b.v.x+=s*dt*3;b.v.z+=cos(b.age*2.6+b.ph)*dt*2.4}else b.v.y-=12*dt;
 b.p.addScaledVector(b.v,dt);const wl=b.w.length();if(wl)b.q.premultiply(q1.setFromAxisAngle(v2.copy(b.w).divideScalar(wl),wl*dt));
 const low=b.h.reduce((n,h,i)=>n+abs(axis(i).y)*h,0),gap=b.p.y-low;
 if(gap<.02){if(gap<0)b.p.y=low;if(b.v.y<0){const hit=-b.v.y;b.v.y=hit>1.1&&!b.drag?hit*b.up:0;if(hit>1.1&&!b.drag){b.w.multiplyScalar(.6);b.w.x+=rr(-.4,.4)*hit;b.w.z+=rr(-.4,.4)*hit}}
 const k=exp(-dt*b.rub);b.v.x*=k;b.v.z*=k;b.w.multiplyScalar(exp(-dt*3.2));
 if(b.v.y<.5){const up=axis(b.flat),s=b.keep?1:sign(up.y)||1;q1.setFromUnitVectors(up,v2.set(0,s,0));q2.identity().slerp(q1,1-exp(-dt*8));b.q.premultiply(q2);if(hypot(b.v.x,b.v.z)<.05&&abs(up.y)>.999)b.rest+=dt;else b.rest=0}}
 /* the boards stop it */
 for(const[o,a,c,lim]of b.in&&b.p.y<3.3?[[W.x,W.c,W.s,15],[W.z,-W.s,W.c,30]]:[]){const d=o+a*b.p.x+c*b.p.z,n=a*b.v.x+c*b.v.z,e=lim-.1-min(.4,max(...b.h))-abs(d);if(e<0){const k=e*sign(d),j=n*d>0?1.4*n:0;b.p.x+=a*k;b.p.z+=c*k;b.v.x-=a*j;b.v.z-=c*j}}};
 const body=o=>({p:V(),q:QU(),v:V(),w:V(),flat:1,up:.34,rub:1.1,drag:0,age:0,rest:0,ph:rnd()*6,...o}),flung=new Map(),
 fling=(o,vx,vy,vz,spin=6,h=new T.Box3().setFromObject(o).getSize(V()).multiplyScalar(.5).toArray())=>{flung.set(o,body({p:o.position,q:o.quaternion,v:V(vx,vy,vz),w:any(spin),h,in:+(abs(o.position.x)<15&&abs(o.position.z)<30)}));return o};
 /* the desk: a whole one, swapped for its pieces as it bursts */
 const desks=[],
 deskG=once(()=>{const L=[],B=[];let id=0;const piece=(kind,o={})=>{id=B.length;B.push({kind,...o})},[p,q]=kit(L,()=>id),wd=(g,a,b)=>p(grain(g,a,b),WOOD,'wood');
 /* skirt and swags, torn at one end */
 const drape=(x0,x1,tear)=>{const n=round(abs(x1-x0)*22),end=(v,x)=>tear?x+tear*sin(v*17+1)*.07:x;p(grid(n,8,(u,v)=>{const x=mix(x0,x1,u),f=sin(x*17)*.6+sin(x*29+1)*.3,e=u>.5===tear>0?end(v,x):x;return[e,mix(.07,1.07,v),.5+f*mix(.045,.012,v)]}),BLUE);
 const S=round(abs(x1-x0)/1.1);for(let i=0;i<S;i++)p(grid(18,9,(u,v)=>{const s=sin(u*PI),x=mix(x0+(x1-x0)*i/S,x0+(x1-x0)*(i+1)/S,u),d=mix(.02,.16+.3*s,v);return[x,1.09-d,.53+s*(.05+.035*sin(v*19))+.035*sin(v*PI)]}),[0x2f6fd6,.7]);for(let i=0;i<=S;i++){const x=x0+(x1-x0)*i/S;if(i===(tear>0?S:tear<0?0:-1))continue;q(ball(.05,10,8),[0xf2b92c,.35,.4],x,1.05,.585)}};
 const top=(x0,x1)=>{/* half of the top, splintered at x1 */const P=[[x0,-.56]],s=sign(x1-x0);for(let i=0;i<12;i++)P.push([x1+s*(i%2?rr(-.34,-.1):rr(0,.26)),mix(-.56,.56,i/11)]);P.push([x0,.56]);if(s<0)P.reverse();wd(plate(P,.06,.014).rotateX(PI/2).translate(0,1.15,0))};
 piece('whole');wd(box(4.4,.1,1.14,.04,2).translate(0,1.15,0));q(box(4.44,.045,1.18,.02,2),[0xd9b98f,.4],0,1.1);for(const s of PM)wd(box(.09,1.09,.92,.02).translate(s*2.08,.56,-.02),2,1);wd(box(4.1,1,.06,.02).translate(0,.58,.42),0,1);wd(box(4.1,.05,.5,.02).translate(0,.5,.1));drape(-2.17,2.17,0);
 for(const s of PM){piece('half',{s});top(s*2.2,s*.55);wd(box(.09,1.09,.92,.02).translate(s*2.08,.56,-.02),2,1);const Z=[[s*2.05,.08]];for(let i=0;i<=9;i++)Z.push([s*(.75+(i%2?rr(.12,.34):rr(-.2,.03))),.08+i*.11]);Z.push([s*2.05,1.07]);if(s>0)Z.reverse();wd(plate(Z,.04,.01).translate(0,0,.42),0,1);s<0?drape(-2.17,-.75,1):drape(.75,2.17,-1)}
 for(const[x,y,z,l,w]of[[-.15,1.16,.28,1.25,.34],[.1,1.16,-.2,1.05,.42],[0,.55,.36,1.3,.4]]){piece('board');const P=[];for(let i=0;i<=5;i++)P.push([-l/2+(i%2?.16:-.05)*rr(.6,1.2),mix(-w/2,w/2,i/5)]);for(let i=5;i>=0;i--)P.push([l/2+(i%2?-.16:.05)*rr(.6,1.2),mix(-w/2,w/2,i/5)]);P.reverse();wd(plate(P,.05,.012).rotateX(PI/2).translate(x,y,z))}
 piece('thing');q(box(.86,.44,.05,.02,2),[0xe8edf3,.35,.3],0,.56,.64);q(pic(.78,.37),LIT,0,.56,.668,0,0,0,'live');
 const Y=1.2;
 /* monitors face the commentators */ for(const[x,a]of[[-.62,.16],[1.02,-.2]]){piece('thing');const R=(g,l,dx,y,dz,r,b=0)=>p(g.rotateY(b).translate(dx,y,dz).rotateY(a).translate(x,Y,.16),l,r);R(box(.92,.56,.07,.025,2),DRK,0,.42,0);R(pic(.85,.48),LIT,0,.42,-.037,'mon',PI);R(box(.5,.3,.05,.02),BLK,0,.42,.05);R(box(.09,.3,.05,.015),GRY,0,.15,.05);R(box(.36,.03,.24,.014),DRK,0,.018,.03);R(pic(.3,.13),PIC,0,.42,.077,'cam')}
 for(const[x,z]of[[-1.3,-.12],[.32,-.1]]){piece('thing');q(lat([[0,0],[.11,0],[.11,.025],[.03,.045],[0,.045]],18),DRK,x,Y,z);p(tube([[x,Y+.04,z],[x,Y+.2,z+.03],[x,Y+.31,z-.05]],.014,10),MET);q(lat([[0,-.17],[.03,-.17],[.045,.02],[0,.02]],14),BLK,x,Y+.38,z-.11,-.9);q(box(.13,.13,.13,.02),[0x2a62b8,.4],x,Y+.395,z-.125,-.9);q(ball(.072,14,10),[0x50565f,.75,.5],x,Y+.46,z-.205)}
 for(const[x,z,c]of[[-1.72,.1,1],[-.02,.22,1],[1.66,-.2,1],[.56,.3,0]]){piece('thing');q(lat([[0,0],[.065,0],[.09,.25],[.096,.25],[.096,.275],[.07,.285],[.07,.3],[0,.3]],18,.006),[0xf5f1e8,.55],x,Y,z);q(new T.CylinderGeometry(.0875,.0745,.12,18,1,true),PIC,x,Y+.13,z,0,0,0,'cup')}
 rep(9,i=>{piece('paper');const x=[-1.35,-1.28,-1,.2,.28,.62,1.45,1.5,1.38][i],z=-.3+rr(-.08,.08);q(grid(4,4,(u,v)=>[(u-.5)*.34,sin(u*3+v*2)*.006,(.5-v)*.44]),[0xffffff,.8],x,Y+.012+i%3*.006,z,0,rr(-.4,.4),0,'paper')});
 piece('thing');setL((g,l)=>p(put(g,-1.95,Y+.06,-.18,-PI/2,0,0,.5),l),(g,l,...a)=>p(put(put(g,...a),-1.95,Y+.06,-.18,-PI/2,0,0,.5),l));piece('thing');q(box(.13,.018,.25,.008),DRK,1.86,Y+.01,.12,0,.3);q(pic(.115,.22),[0x3aa0ff,.2,0,.3],1.86,Y+.021,.12,-PI/2,0,-.3+.6);
 rep(8,i=>{piece('chip');const l=rr(.14,.42),w=rr(.03,.08);wd(plate([[-l/2,-w/2],[l/2,-w*.1],[l*.3,w/2],[-l*.4,w*.3]],.025,.005).translate(rr(-1,1),rr(.5,1.1),rr(-.2,.4)))});
 B.forEach((b,i)=>{const bb=new T.Box3(),own=L.filter(a=>a[3]===i);for(const[g]of own){g.computeBoundingBox();bb.union(g.boundingBox)}b.c=bb.getCenter(V());b.h=bb.getSize(V()).multiplyScalar(.5).toArray();b.flat=b.kind==='half'?1:b.h.indexOf(min(...b.h));for(const[g]of own)g.translate(-b.c.x,-b.c.y,-b.c.z)});
 return{geo:merge(L,1),B}});
 const desk=()=>{const{geo,B}=deskG(),G=GP(),m=solo(new T.SkinnedMesh(geo,MS())),bones=B.map(b=>{const o=new T.Bone();m.add(o);return o});m.bind(new T.Skeleton(bones,bones.map(()=>M4())),M4());G.add(m);
 const D={G,on:false,S:B.map((b,i)=>body({p:bones[i].position,q:bones[i].quaternion}))},show=on=>B.forEach((b,i)=>bones[i].scale.setScalar(b.kind==='whole'?+!on||1e-5:['half','board','chip'].includes(b.kind)?+on||1e-5:1)),
 reset=()=>{D.on=false;show(false);B.forEach((b,i)=>{D.S[i].p.copy(b.c);D.S[i].q.identity()})},
 burst=(dx=0,dz=1)=>{reset();show(true);D.on=true;const r=G.rotation.y,c=cos(r),s=sin(r),l=hypot(dx,dz)||1,f=clamp(l,.5,2),x=(c*dx-s*dz)/l,z=(s*dx+c*dz)/l,W=D.W={x:G.position.x,z:G.position.z,c,s};seed=4711;
 B.forEach((b,i)=>{const side=clamp(b.c.x*z-b.c.z*x,-2,2)/2,o=D.S[i],k=b.kind,H=k==='half',near=1-.45*abs(side),out=(side+rr(-.25,.25))*3.4;let go=rr(2.5,7)*near,up=rr(3.6,7.2)*(.6+.4*near),sp=rr(5,12);if(H){go=2.2;up=3.4;sp=0}if(k==='board'){go=rr(3.5,6.5);up=rr(4,6);sp=rr(4,8)}if(k==='chip'){go=rr(3,9);up=rr(3,8);sp=rr(9,18)}if(k==='paper'){go*=1.5;up=rr(6,11);sp=rr(2,5)}
 const e=H?b.s*3.2*z:out;o.v.set((x*go+z*e)*f,up*mix(.8,1,f*.5),(z*go-x*e*(H?0:1))*f);o.w.copy(any(sp));if(H)o.w.set(.9*z,b.s*-1.3*z,b.s*-2.1);
 Object.assign(o,{h:b.h.map(a=>max(a,.008)),flat:b.flat,keep:H,drag:k==='paper'?1.7:0,rub:H?1.5:k==='board'?1:.8,up:H?.16:.36,age:0,rest:0});const wx=W.x+c*b.c.x+s*b.c.z,wz=W.z-s*b.c.x+c*b.c.z;o.in=+(abs(wx)<15&&abs(wz)<30)})};
 reset();G.userData={burst,reset,mesh:m,pieces:bones};desks.push(D);return G};
 /* snow, lumps and cotton */
 const bitsT=()=>canvas(512,512,g=>{const at=(x,y,f)=>{g.save();g.translate(x*256+128,y*256+128);f();g.restore()};
 at(0,0,()=>{rep(30,i=>{const a=rnd()*7,r=rnd()*62;rad(g,cos(a)*r,sin(a)*r,rr(24,60),0,'#ffffff21',1,'#ffffff00')})});
 at(1,0,()=>{rad(g,0,0,110,0,'#fff',.35,'#fffffff2',.6,'#ebf6ff73',1,'#dcf0ff00')});
 for(const j of[0,1])at(j,1,()=>{g.lineCap='round';const C=[[0,0,50],[-40,10,36],[36,-14,38],[10,34,34],[-14,-36,34],[44,24,24]];
 rep(150,i=>{const[x,y,r]=C[i%6],a=rr(0,7),l=rr(1,1.75)*r,b=a+rr(-.9,.9);line(g,`rgba(246,249,253,${rr(.15,.5)})`,rr(.8,2.2),[x+cos(a)*r*.6,y+sin(a)*r*.6],[x+cos(a)*l,y+sin(a)*l,x+cos(b)*l*1.08,y+sin(b)*l*1.08])});
 for(const[x,y,r]of C)rad(g,x,y,r*1.15,0,'#fafcffff',.62,'#f0f4faf7',.84,'#dee5f08c',1,'#d7e0ee00');
 rep(46,i=>{const[x,y,r]=C[i%6],a=rr(0,7);l=r*rr(.4,.9);line(g,i%3?'#ffffff8c':'#b0bcd057',rr(1,4),[x+cos(a)*l,y+sin(a)*l],[x+cos(a+.7)*l*1.3,y+sin(a+.7)*l*1.3,x+cos(a+1.4)*l,y+sin(a+1.4)*l])})})});
 const bits=once(()=>{const G=GP(),N=800,NL=130,g=keep(new T.BufferGeometry()),P=new Float32Array(N*3),S=new Float32Array(N*4),O=[],LO=[],at=(k,a,n)=>{const b=new T.BufferAttribute(a,n);b.setUsage(T.DynamicDrawUsage);g.setAttribute(k,b);return b},aP=at('position',P,3),aS=at('aS',S,4),sz=new T.Vector2();
 const m=keep(new T.ShaderMaterial({uniforms:{map:{value:keep(bitsT())},uPx:{value:540},uTone:{value:.94}},transparent:true,depthWrite:false,vertexShader:'attribute vec4 aS;varying vec4 vS;uniform float uPx;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;vS=aS;gl_PointSize=min(aS.x*uPx*projectionMatrix[1][1]*.5/-p.z,512.);if(aS.z<=0.)gl_Position=vec4(2.,2.,2.,1.);}',
 fragmentShader:'varying vec4 vS;uniform sampler2D map;uniform float uTone;void main(){vec2 p=gl_PointCoord-.5;float c=cos(vS.y),s=sin(vS.y);p=mat2(c,-s,s,c)*p;if(max(abs(p.x),abs(p.y))>.495)discard;p+=.5;vec4 t=texture2D(map,vec2(p.x+mod(vS.w,2.),1.-p.y+1.-floor(vS.w/2.))*.5);vec3 k=t.rgb*uTone*(vS.w>1.5?vec3(mix(1.,.86,gl_PointCoord.y)):vec3(.93,.975,1.04));gl_FragColor=vec4(k,t.a*vS.z);}'}));
 const pts=new T.Points(g,m);pts.frustumCulled=false;pts.renderOrder=5;pts.onBeforeRender=r=>{const t=r.getRenderTarget();m.uniforms.uPx.value=t?t.height:r.getDrawingBufferSize(sz).y};G.add(pts);
 const lg=ball(1,8,6),lp=lg.attributes.position;rep(lp.count,i=>{const x=lp.getX(i),y=lp.getY(i),z=lp.getZ(i),k=.86+.24*sin(x*5+y*3)*cos(z*4+y*2);lp.setXYZ(i,x*k,y*k*.8,z*k)});lg.computeVertexNormals();const lumps=inst(merge([[lg,[0xf4f9ff,.7,0,.12]]]),M1(),NL);G.add(lumps);
 rep(N,i=>O[i]={l:0});for(let i=0;i<NL;i++)LO.push({l:0,p:V(),q:QU(),v:V()});let io=0,il=0,ic=0,live=1;const NC=160,mx=M4(),one=V(1,1,1);
 const spawn=o=>{const k=o.k>1?ic++%NC:NC+io++%(N-NC);O[k]=o;live=1};
 /* plumes: slow mist, with flakes and lumps along a few rays */
 G.puff=(x,y,z,n=40,dx=0,dz=0)=>{const d=min(hypot(dx,dz),3),sp=.8+d*.35,K=max(3,min(11,round(n/8))),ray=[...Array(K)].map((_,i)=>{const a=(i+rnd()*.7)/K*PI*2,r=rr(1.3,4.3);return V(cos(a)*r+dx*rr(.7,2),rr(2.6,6.6),sin(a)*r+dz*rr(.7,2)).multiplyScalar(sp)});y=max(.04,y);
 for(let i=0;i<n*1.3;i++){if(i%5===0){const a=rnd()*7,r=rr(.4,2.4);spawn({x:x+cos(a)*r*.2,y,z:z+sin(a)*r*.2,vx:(cos(a)*r+dx*rr(.4,1.8))*sp,vy:rr(.3,2.2),vz:(sin(a)*r+dz*rr(.4,1.8))*sp,k:0,s:rr(.3,.7),g:rr(.9,1.9),a:rr(.35,.6),r:rnd()*6,w:rr(-.6,.6),t:0,l:rr(.7,1.4)});continue}
 const v=ray[i%K],f=rr(.3,1.08),lump=i%5>2,j=()=>rr(-.45,.45);if(lump){const o=LO[il++%NL];o.p.set(x+j()*.5,y,z+j()*.5);o.v.set(v.x*f+j(),v.y*f,v.z*f+j());o.s=rr(.025,.075)*(rnd()<.18?1.7:1);o.t=0;o.l=rr(3,6);o.w=any(1);live=1}else spawn({x,y,z,vx:v.x*f+j(),vy:v.y*f,vz:v.z*f+j(),k:1,s:rr(.04,.12),g:0,a:1,r:rnd()*6,w:0,t:0,l:rr(1.1,2.2)})}};
 G.cotton=(x,y,z,n=6)=>{rep(n,i=>{const a=rnd()*7,r=rr(.4,1.5);spawn({x:x+rr(-.1,.1),y:y+rr(-.1,.1),z:z+rr(-.1,.1),vx:cos(a)*r,vy:rr(.8,2.6),vz:sin(a)*r,k:2+i%2,s:rr(.13,.27),g:0,a:1,r:rnd()*6,w:rr(-1.2,1.2),t:0,l:rr(14,20),ph:rnd()*6})})};
 G.clear=()=>{[...O,...LO].forEach(o=>o.l=0);live=1};G.tone=k=>{m.uniforms.uTone.value=k};
 G.step=dt=>{if(!live)return;live=0;for(let i=0;i<N;i++){const o=O[i];if(!o.l||o.t>=o.l){if(S[i*4+2]){S[i*4+2]=0;live=1}continue}live=1;o.t+=dt;
 if(o.k===1)o.vy-=9*dt;else{const k=exp(-dt*(o.k?1.6:2.2));o.vx*=k;o.vz*=k;o.vy=o.k?(o.vy+.5)*k-.5:o.vy*k}
 if(o.k>1&&o.y>.1){o.vx+=sin(o.t*2+o.ph)*dt*.9;o.vz+=cos(o.t*1.7+o.ph)*dt*.9}o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.r+=o.w*dt;const f=o.k>1?o.s*.36:o.k?o.s*.4:.1;if(o.y<f){o.y=f;if(o.k===1){o.vy=0;o.vx*=.8;o.vz*=.8}if(o.k>1){o.vx=o.vz=o.w=0}}
 const u=o.t/o.l,fade=o.k?1-ss(.7,1,u):(1-u)*ss(0,.06,u);P[i*3]=o.x;P[i*3+1]=o.y;P[i*3+2]=o.z;S[i*4]=(o.s+o.g*(1-(1-u)**2));S[i*4+1]=o.r;S[i*4+2]=max(.0001,o.a*fade);S[i*4+3]=o.k}aP.needsUpdate=aS.needsUpdate=true;
 rep(NL,i=>{const o=LO[i],u=o.l?o.t/o.l:1;if(u<1){live=1;o.t+=dt;o.v.y-=11*dt;o.p.addScaledVector(o.v,dt);const r=o.s*.6;if(o.p.y<r){o.p.y=r;o.v.y=abs(o.v.y)>1?-o.v.y*.3:0;o.v.x*=exp(-dt*2.5);o.v.z*=exp(-dt*2.5)}else o.q.premultiply(q1.setFromAxisAngle(o.w,dt*9));one.setScalar(o.s*(1-ss(.75,1,u)))}else one.setScalar(1e-6);lumps.setMatrixAt(i,mx.compose(o.p,o.q,one))});lumps.instanceMatrix.needsUpdate=true};
 G.step(0);live=1;return G});
 const rings=[],starG=once(()=>{const P=[];rep(10,i=>{const a=i*PI/5,r=i%2?.072:.15;P.push([sin(a)*r,cos(a)*r])});P.reverse();return merge([[plate(P,.02,.022),GOLD]])}),
 trailG=once(()=>{const P=[],K=[],I=[];for(let s=0;s<5;s++)for(let i=0;i<=16;i++){const f=i/16,a=s*PI*.4-f*1.0,w=.035*(1-f),b=P.length/3;for(const e of PM)P.push(sin(a)*(.55+e*w*.5),e*w,cos(a)*(.55+e*w*.5));const k=(1-f)**1.6*.75;K.push(1,.78,.25,k,1,.78,.25,k);if(i<16)I.push(b,b+1,b+2,b+1,b+3,b+2)}const g=keep(geoOf(P,0,[],I));g.setAttribute('color',new T.Float32BufferAttribute(K,4));return g}),trailM=once(()=>keep(new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:DS}))),
 stars=()=>{const G=GP(),s=GP(),m=inst(starG(),M1(),5),t=new T.Mesh(trailG(),trailM());t.frustumCulled=false;s.add(m,t);G.add(s);rings.push({G,s,m,ph:rings.length*1.3});spin(rings[rings.length-1],0);return G},
 mm=M4(),vs=V(1,1,1),spin=(R,t)=>{const a=t*3.4+R.ph;R.s.rotation.set(.2*sin(t*1.3+R.ph),0,.16*cos(t*1.1+R.ph));R.s.children[1].rotation.y=a;rep(5,i=>{const b=a+i*PI*.4;R.m.setMatrixAt(i,mm.compose(v1.set(sin(b)*.55,.035*sin(t*5+i*2),cos(b)*.55),q1.setFromEuler(E1.set(.1,b+.5*sin(t*2.6+i),.35*sin(t*4+i*1.7))),vs.setScalar(.92+.08*sin(t*7+i*2))))});R.m.instanceMatrix.needsUpdate=true};
 /* roses: the flower is at the origin, the stem runs to -y */
 const roses=once(()=>{const L=[],[p]=kit(L),petal=(r,h,lean,a,c,w=1.1)=>p(grid(6,4,(u,v)=>{const s=(u-.5)*2,e=a+s*w*sin(PI*(.14+.62*v)),k=r*(.3+.7*sin(min(v*1.5,1)*PI/2))+lean*v*v,curl=lean*.9*max(0,v-.72)*(1-.5*abs(s));return[sin(e)*(k+curl),h*(v-.3*s*s*v*v)-curl*.6-.05,cos(e)*(k+curl)]}),[c,.62]);
 for(let i=0;i<3;i++)petal(.045,.2,.0,i*2.1,0xa80f20,1.5);for(let i=0;i<4;i++)petal(.085,.19,.03,i*1.57+.5,0xc81427,1.1);for(let i=0;i<5;i++)petal(.12,.165,.075,i*1.257+.2,0xe02036,.9);p(lat([[0,-.085],[.04,-.07],[.055,-.02],[.0,0]],8,.01),[0x2f7a36,.7]);for(let i=0;i<4;i++)p(grid(2,3,(u,v)=>{const a=i*1.57+(u-.5)*(1-v)*1.1,r=.05+.1*v;return[sin(a)*r,-.05+.03*sin(v*3),cos(a)*r]}),[0x3a8f40,.7]);
 p(tube([[0,-.06,0],[.02,-.3,.01],[-.015,-.58,0],[.01,-.82,.02]],.016,8,5),[0x2c6b32,.7]);for(const[y,a]of[[-.32,0],[-.5,2.6]])p(grid(4,3,(u,v)=>{const s=(v-.5)*2*sin(u*PI)*.065,d=.02+u*.22;return[sin(a)*d+cos(a)*s,y+u*.1-abs(s)*.25+.03*sin(u*PI),cos(a)*d-sin(a)*s]}),[0x3f9a46,.65]);
 const N=40,m=inst(merge(L),M2(),N),R=[];for(let i=0;i<N;i++)R.push({on:0});let i0=0,busy=1;const zero=M4().makeScale(1e-6,1e-6,1e-6);
 m.throw=(n=12,tx=0,tz=0)=>{rep(n,i=>{const a=rnd()*PI*2,r=rr(.95,3.1),x=clamp(tx+cos(a)*r,-14.3,14.3),z=clamp(tz+sin(a)*r,-29,29),b=a+rr(-.6,.6),T1=rr(1.1,1.7),px=clamp(tx+cos(b)*22,-20,20),pz=clamp(tz+sin(b)*22,-34,34),d=hypot(x-px,z-pz)||1;
 R[i0++%N]={on:1,t:-i*.07-rnd()*.12,T:T1,p:[px,rr(4.5,7),pz],x,z,sx:(x-px)/d*.5,sz:(z-pz)/d*.5,ax:V(rr(-1,1),0,rr(-1,1)).normalize(),n:rr(1,2),s:rr(.9,1.25),q:QU().setFromEuler(new T.Euler(PI/2+.1,rnd()*7,0,'YXZ'))};busy=1})};
 m.clear=()=>{R.forEach(o=>o.on=0);busy=1};
 m.step=dt=>{if(!busy)return;busy=0;R.forEach((o,i)=>{if(!o.on||o.t<0){if(o.on){busy=1;o.t+=dt}m.setMatrixAt(i,zero);return}if(!o.done){busy=1;o.t+=dt}const u=min(1,o.t/o.T),h=clamp((o.t-o.T)/.7,0,1),G=7,y0=o.p[1],yl=.13*o.s,f=u*o.T,vy=(yl-y0+G*o.T*o.T)/o.T,y=u<1?y0+vy*f-G*f*f:yl+abs(sin(h*PI*2))*.2*(1-h)**2,e=(1-(1-h)**2);
 v1.set(mix(o.p[0],o.x,u)+o.sx*e,y,mix(o.p[2],o.z,u)+o.sz*e);q1.setFromAxisAngle(o.ax,(1-u)*o.n*PI*2).multiply(o.q);m.setMatrixAt(i,mm.compose(v1,q1,vs.setScalar(o.s)));if(h>=1)o.done=1});m.instanceMatrix.needsUpdate=true};
 m.step(0);busy=1;return m});
 /* a cardboard sign */
 const signG=build((p,q)=>{const P=[],w=(a,b,c,d)=>{for(let i=0;i<6;i++)P.push([mix(a,c,i/6)+rr(-.008,.008),mix(b,d,i/6)+rr(-.008,.008)])};w(-.75,-.475,.75,-.475);w(.75,-.475,.75,.475);w(.75,.475,-.75,.475);w(-.75,.475,-.75,-.475);
 const g=plate(P,.02,.006),{uv,position:o,normal:n}=g.attributes;rep(uv.count,i=>{const f=n.getZ(i)>.1?1:-1;uv.setXY(i,.5-f*.25+f*o.getX(i)/3,o.getY(i)/.96+.5)});q(g,[0xffffff,.92],0,1.02,.045,0,0,0,'@');q(box(.07,1.72,.045,.014),[0xc08a52,.75],0,.56);for(const y of[.72,1.3])q(box(.24,.07,.012,.004),[0xd8cfae,.5],0,y,-.025)});
 const signs={},board=(text='MORE!')=>{const s=String(text).toUpperCase(),G=GP(),m=signs[s]||(signs[s]=mat({map:canvas(1024,324,(g,W,h)=>{const w=512;card(g,W,h,'#b98a58');g.save();g.beginPath();g.rect(0,0,w,h);g.clip();card(g,w,h,'#fdf6e6');const c=document.createElement('canvas');c.width=w;c.height=h;const k=c.getContext('2d');k.font='900 250px "Arial Black",Arial,"Liberation Sans",sans-serif';k.textBaseline='middle';const wide=k.measureText(s).width+s.length*6;const sx=min(1,(w-56)/wide),sy=min(1,max(sx*1.8,.45));let x=w/2-wide*sx/2;k.lineJoin='round';k.fillStyle=k.strokeStyle='#1d2230';
 for(const ch of s){const l=k.measureText(ch).width+6;k.save();k.translate(x+l*sx/2,h/2+8+rr(-8,8));k.rotate(rr(-.055,.055));k.scale(sx,sy);k.textAlign='center';k.lineWidth=9;k.fillText(ch,0,0);k.strokeText(ch,0,0);k.restore();x+=l*sx}
 k.globalCompositeOperation='destination-out';rep(95,i=>{const a=rnd()*w,b=rnd()*h,l=rr(20,80);line(k,`rgba(0,0,0,${rr(.12,.5)})`,rr(.6,2.6),[a,b],[a+l*.2,b+l])});g.drawImage(c,0,0);g.restore()})}));mesh(signG(),G,m);return G};
 A['@']=[0,0,1024,1024];
 /* small things */
 const clipboard=solid((p,q)=>{p(grain(box(.56,.76,.03,.014,2)),[0xc98a55,.55],'wood');q(pic(.48,.62),[0xffffff,.8],0,-.03,.019,0,0,0,'list');q(pic(.48,.62),[0xe4e9ef,.8],.008,-.036,.0165,0,0,.02);q(box(.26,.07,.035,.014,2),MET,0,.33,.032);q(box(.15,.06,.03,.014,2),MET,0,.385,.022);q(new T.TorusGeometry(.028,.009,8,16),MET,0,.42,.02);p(rod(V(.2,.3,.035),V(.2,-.02,.035),.013,.013,8),[0x2a62b8,.35]);p(rod(V(.2,-.02,.035),V(.2,-.06,.035),.013,.003,8),MET)}),
 watch=solid((p,q)=>{const s=grid(32,8,(u,v)=>{const a=u*PI*2,e=v*PI*2;return[sin(a)*(.152+cos(e)*.013),sin(e)*(.075-.02*cos(a)),cos(a)*(.152+cos(e)*.013)]},1);p(s,[0x23262d,.75]);const z=.165;q(latZ([[0,0],[.15,0],[.168,.018],[.168,.05],[.15,.062],[.14,.05],[0,.05]],32,.006),[0xd6dde6,.2,.85],0,0,z);p(put(new T.CircleGeometry(.141,32),0,0,z+.053),[0xffffff,.3,0,.18],'watch');q(box(.05,.045,.035,.01),MET,.18,0,z+.034)});
 /* helmet, for a head 1.0 wide */
 const helmet=solid((p,q)=>{const D=PI/180,E=[[0,.17],[30,.165],[44,.1],[53,-.13],[60,-.24],[72,-.25],[80,-.06],[90,.02],[104,.0],[116,-.16],[130,-.29],[150,-.33],[180,-.34]];
 const edge=a=>{a=abs(a)/D;let i=1;while(i<E.length-1&&a>E[i][0])i++;const[x0,y0]=E[i-1],[x1,y1]=E[i];return mix(y0,y1,ss(x0,x1,a)*.5+.5*clamp((a-x0)/(x1-x0),0,1))},
 at=(a,el,k=1)=>{const x=sin(a)*cos(el),z=cos(a)*cos(el),y=sin(el);const crown=ss(.45,.33,abs(x)-.1*z)*ss(.38,.5,y)*.045,brow=ss(.62,.54,y)*ss(.1,.4,z)*ss(.5,.9,z+abs(x)*.6)*.05,tail=ss(.05,0,y)*ss(-.1,-.35,z)*.05,side=ss(.5,.56,abs(x))*ss(.66,.6,y)*ss(.1,.16,y)*ss(.55,.45,z)*.035;const r=1+crown+brow+tail+side-.025*ss(.85,1,y);return[x*.575*r*k,(y*.57*(r+crown))*k,(z*.655*r+(z>0?-.02:0))*k]},
 rim=a=>M.asin(edge(a)/.57),shell=(k,flip)=>{return grid(...(flip?[48,16]:[88,38]),(u,v)=>{const a=(flip?-1:1)*(u-.5)*2*PI;return at(a,mix(rim(a),PI/2-.0005,v**.9),k)},1)};
 p(shell(1),[0x343943,.22,.6]);p(shell(.92,1),[0x24272d,.95]);
 const P=[];rep(120,i=>{const a=(i/120-.5)*2*PI;P.push(at(a,rim(a),.962))});p(tube([...P,P[0]],.026,110,6),[0x17191e,.35]);
 const slot=(a,el,w,h,roll=0,l=[0x030405,.9])=>{const A=(i,j)=>V(...at(a+i,el+j)),x=A(.02,0).sub(A(-.02,0)).normalize(),o=x.clone().cross(A(0,.02).sub(A(0,-.02))).normalize();p(box(w,h,.03,.012).rotateZ(roll).applyMatrix4(M4().makeBasis(x,o.clone().cross(x),o).setPosition(A(0,0).addScaledVector(o,-.006))),l)};
 for(const s of PM){for(const[a,e]of[[22,24],[33,24],[24,33],[34,32]])slot(s*a*D,e*D,.085,.05,s*-.12);for(const e of[56,78])slot(s*18*D,e*D,.03,.13);for(const e of[30,52])slot(s*163*D,e*D,.032,.13);slot(s*128*D,24*D,.035,.17,s*.3);slot(s*66*D,40*D,.15,.035,s*.2);slot(s*68*D,-12*D,.045,.045,0,MET);slot(s*122*D,-4*D,.04,.04,0,MET);
 p(tube([[s*.545,-.2,.2],[s*.53,-.38,.2],[s*.4,-.55,.24],[s*.2,-.63,.27],[0,-.65,.28]],.018,18,6),[0x1a1c20,.9]);p(tube([[s*.53,-.1,-.29],[s*.57,-.27,-.12],[s*.55,-.37,.06],[s*.525,-.4,.19]],.016,14,6),[0x1a1c20,.9]);q(box(.05,.08,.06,.014),DRK,s*.53,-.4,.2)}
 q(box(.2,.05,.08,.022,2),RUB,0,-.655,.28)});
 /* boards, 7 long in x, both faces finished */
 const blockBoards=solid((p,q)=>{const w=7/3;rep(3,i=>{const x=(i-1)*w,g=box(w-.016,.9,.2,.018,2).translate(x,.69,0),{uv:u,position:o}=g.attributes;for(let j=0;j<u.count;j++)u.setXY(j,.5+o.getX(j)/7,(o.getY(j)-.24)/.9);p(g,[0xffffff,.3],'wall');q(box(w-.012,.27,.23,.022,2),[0xf2b92c,.38],x,.135);for(const s of PM)for(const e of PM)for(const y of[.38,1])q(latZ([[0,0],[.026,0],[.022,.01],[0,.012]],12,.003),MET,x+s*(w/2-.1),y,e*.1,0,e>0?0:PI)});
 q(box(7,.9,.14,.01),[0x4a5a70,.7],0,.68);q(box(7.02,.13,.3,.045,3),[0x2a66c4,.26],0,1.185);q(box(7,.03,.25,.01),[0x1e4f9f,.4],0,1.115)});
 const update=(dt,t)=>{dt=min(dt,.1);if(!(dt>=0))return;const n=max(1,M.ceil(dt*60)),h=dt/n;rep(n,()=>{for(const D of desks)if(D.on)for(const b of D.S)fly(b,h,D.W);for(const b of flung.values())fly(b,h,{x:0,z:0,c:1,s:0});if(made.bits)bits().step(h)});for(const R of rings)if(R.G.visible)spin(R,t);if(made.roses)roses().step(dt)},made={};
 return{camera,crane,headset,desk,stars,sign:board,clipboard,watch,helmet,blockBoards,fling,update,drop:o=>flung.delete(o),env:k=>{envK=k;mats.forEach(m=>m.envMapIntensity=1.5*k)},get bits(){made.bits=1;return bits()},get roses(){made.roses=1;return roses()},dispose(){junk.forEach(o=>o.dispose());junk.length=desks.length=rings.length=0;flung.clear()}};
}
