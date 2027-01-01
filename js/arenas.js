/* ---------- arenas: each has bounds, posts, a safe clamp and spawn points ---------- */
const PR=16, GATE=[-40,40].map(d=>d*Math.PI/180).map(a=>({a,x:Math.sin(a),z:-Math.cos(a),o:0,d:[]})); // gates, angle from the back
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const GP=new THREE.Group(),crowd=[],ringL=new THREE.Group();scene.add(GP);GP.add(ringL);
const SEQ=['steel','rust','quilt','steel','timber','timber','quilt','rust','timber'];
const segOf=(x,z)=>((Math.round(Math.atan2(x,-z)/(Math.PI/18))%36)+36)%36, boardAt=(x,z)=>SEQ[segOf(x,z)%9];
const BOARD={steel:[1.3,'Steel!'],rust:[1.15,'Rusty iron!'],timber:[1,'Boards!'],quilt:[.6,'Padded']};
{
  const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t};
  const B=(w,h,d,m,x,y,z,p=GP)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);p.add(b);return b};
  /* ice: cold, scuffed, frosted at the rim */
  const ice=new THREE.Mesh(new THREE.CircleGeometry(PR+.2,72),iceMat(0xffffff,{map:tex(1024,1024,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,60,w/2,w/2,w/2);q.addColorStop(0,'#dfeaf1');q.addColorStop(.75,'#bccfdb');q.addColorStop(.95,'#c9d8e1');q.addColorStop(1,'#f4f8fa');g.fillStyle=q;g.fillRect(0,0,w,w);
    for(let i=0;i<170;i++){g.strokeStyle=`rgba(${i%3?'255,255,255':'120,150,170'},${rnd(.15,.5)})`;g.lineWidth=rnd(.6,2);g.beginPath();const a=rnd(0,6.3);g.arc(rnd(0,w),rnd(0,w),rnd(40,420),a,a+rnd(.3,1.3));g.stroke()}})}));
  ice.rotation.x=-Math.PI/2;ice.receiveShadow=true;GP.add(ice);
  const fl=new THREE.Mesh(new THREE.RingGeometry(PR,30,64),mat(0x3a3632));fl.rotation.x=-Math.PI/2;fl.position.y=-.02;GP.add(fl);
  /* patched boards */
  const M={steel:mat(0xffffff,{map:tex(128,64,(g,w,h)=>{g.fillStyle='#8b9399';g.fillRect(0,0,w,h);for(let i=0;i<14;i++){g.fillStyle=i%2?'#7a8288':'#9aa2a8';g.fillRect(rnd(0,w),rnd(0,h),rnd(8,30),rnd(4,16))}g.fillStyle='#4c5257';for(const x of[6,62,118])for(const y of[7,56])g.fillRect(x,y,4,4)})}),
    rust:mat(0xffffff,{map:tex(128,64,(g,w,h)=>{for(let x=0;x<w;x+=8){g.fillStyle='#80858a';g.fillRect(x,0,4,h);g.fillStyle='#5f6469';g.fillRect(x+4,0,4,h)}g.fillStyle='#8a4b2aaa';for(let i=0;i<9;i++)g.fillRect(rnd(0,w),rnd(0,h),rnd(6,26),rnd(6,26))})}),
    timber:mat(0xffffff,{map:tex(128,64,(g,w,h)=>{for(let y=0;y<4;y++){g.fillStyle=['#7a5433','#6a4729','#835c39','#5f4026'][y];g.fillRect(0,y*16,w,15)}g.fillStyle='#3c2817';g.fillRect(0,0,5,h);g.fillRect(w-5,0,5,h);g.strokeStyle='#3d4043';g.lineWidth=4;g.setLineDash([7,4]);g.beginPath();g.moveTo(0,8);g.quadraticCurveTo(w/2,70,w,8);g.stroke()})}),
    quilt:mat(0xffffff,{map:tex(128,64,(g,w,h)=>{const c=['#b9a888','#7d8a84','#a06a55','#c9bd9d','#6f6a70','#9a8f62'];for(let x=0;x<4;x++)for(let y=0;y<2;y++){g.fillStyle=c[(x*5+y*3)%6];g.fillRect(x*32,y*32,32,32);g.strokeStyle='#3b332b';g.setLineDash([4,3]);g.strokeRect(x*32+2,y*32+2,28,28)}})})};
  const kick=mat(0xc39a3b),sw=2*(PR+.45)*Math.tan(Math.PI/36)+.04;
  for(let i=0;i<36;i++){if(i===4||i===32)continue;const a=i*Math.PI/18,k=SEQ[i%9],q=k==='quilt',g=new THREE.Group();g.position.set(Math.sin(a)*(PR+.2),0,-Math.cos(a)*(PR+.2));g.rotation.y=-a;GP.add(g);
    const b=B(sw,q?1.24:1.1,q?.56:.34,M[k],0,q?.62:.55,0,g);b.castShadow=false;b.receiveShadow=true;B(sw,.2,.4,kick,0,.1,.03,g);if(!q)B(.14,1.25,.46,mat(0x3f3a35),sw/2,.62,0,g)}
  /* barred gates */
  const wood=mat(0x5d3f27),iron=mat(0x3d4145);
  for(const G0 of GATE){const g=new THREE.Group();g.position.set(G0.x*(PR+.25),0,G0.z*(PR+.25));g.rotation.y=-G0.a;GP.add(g);
    B(.45,3.3,.5,wood,-1.75,1.65,0,g);B(.45,3.3,.5,wood,1.75,1.65,0,g);B(4.3,.45,.6,wood,0,3.3,0,g);B(3.2,3,.1,mat(0x0f0d0c),0,1.5,-2.6,g);B(.1,3,2.6,mat(0x1a1715),-1.7,1.5,-1.3,g);B(.1,3,2.6,mat(0x1a1715),1.7,1.5,-1.3,g);B(3.4,.1,2.7,mat(0x2a211a),0,3.1,-1.3,g);
    for(const s of[-1,1]){const d=new THREE.Group();d.position.set(s*1.5,0,0);g.add(d);for(let i=0;i<5;i++)B(.08,2.7,.08,iron,-s*(.1+i*.33),1.4,0,d);for(const y of[.25,1.4,2.6])B(1.45,.1,.1,iron,-s*.74,y,0,d);G0.d.push([d,s])}}
  /* stands */
  const T0=18.5,DR=1.7,H0=.9,DH=1.05,N=5,pf=[new THREE.Vector2(T0,0)];for(let i=0;i<N;i++)pf.push(new THREE.Vector2(T0+i*DR,H0+i*DH),new THREE.Vector2(T0+(i+1)*DR,H0+i*DH));
  const st=new THREE.Mesh(new THREE.LatheGeometry(pf,72),mat(0x54402f,{side:2,flatShading:true}));GP.add(st);
  for(let i=0;i<N;i++){const e=new THREE.Mesh(new THREE.TorusGeometry(T0+i*DR,.07,4,72),iron);e.rotation.x=Math.PI/2;e.position.y=H0+i*DH;GP.add(e)}
  const rail=new THREE.Mesh(new THREE.TorusGeometry(T0+.05,.06,5,72),iron);rail.rotation.x=Math.PI/2;rail.position.y=H0+.85;GP.add(rail);
  for(let i=0;i<36;i++){const a=(i+.5)*Math.PI/18;B(.09,.9,.09,iron,Math.sin(a)*(T0+.05),H0+.42,-Math.cos(a)*(T0+.05))}
  const wall=new THREE.Mesh(new THREE.CylinderGeometry(27.1,27.1,15,48,1,true),mat(0x37302a,{side:THREE.BackSide}));wall.position.y=7.5;GP.add(wall);
  for(let i=0;i<12;i++){const a=(i+.5)*Math.PI/6;if(Math.cos(a)<-.3)continue;const b=B(.6,14,.6,mat(0x6b4a33),Math.sin(a)*26.6,7,-Math.cos(a)*26.6);b.rotation.y=-a;const l=B(.5,.7,.5,new THREE.MeshBasicMaterial({color:0xffb95a}),Math.sin(a)*26,9.2,-Math.cos(a)*26);l.rotation.y=-a}
  for(const a of[-1.9,-.9,0,.9,1.9]){const p=new THREE.PointLight(0xffa64d,.75,17,1.4);p.position.set(Math.sin(a)*23,9,-Math.cos(a)*23);GP.add(p)}
  const cr=[0x8a6237,0x7b5630,0x6f7d4a,0x9a4a3a];for(let i=0;i<16;i++){const a=rnd(0,6.28);if(GATE.some(g=>Math.abs(angD(a,g.a))<.25))continue;const c=B(.95,.95,.95,mat(cr[i%4]),Math.sin(a)*17.55,.47,-Math.cos(a)*17.55);c.rotation.y=-a+rnd(-.3,.3)}
  /* lamp ring: only drawn in the wide shot, it would hang in front of the fight camera */
  for(const[R0,y]of[[8.6,13],[8.6,12.2],[7.6,13]]){const t=new THREE.Mesh(new THREE.TorusGeometry(R0,.11,5,48),iron);t.rotation.x=Math.PI/2;t.position.y=y;ringL.add(t)}
  for(let i=0;i<14;i++){const a=i/14*6.283;const l=B(.95,.6,.5,mat(0x2c2f32),Math.sin(a)*8.6,11.7,Math.cos(a)*8.6,ringL);l.rotation.y=a;const f=B(.8,.12,.44,new THREE.MeshBasicMaterial({color:0xe9f5ff}),Math.sin(a)*8.6,11.38,Math.cos(a)*8.6,ringL);f.rotation.y=a}
  for(let i=0;i<4;i++){const a=i*1.5708+.78;B(.1,12,.1,iron,Math.sin(a)*8.6,19,Math.cos(a)*8.6,ringL)}
  /* stuffed animal crowd: every block of every animal is one instance, in four groups that bounce out of step */
  const parts=[[],[],[],[]],O=new THREE.Object3D(),L=new THREE.Object3D(),fur=[0x9a6b42,0x7c5230,0xb98d5d,0x8d8378,0x6b6f78,0xa9785a,0x5b4636],vest=[0x2c2d33,0x3c5878,0x7a3030,0x4d4a3a];let n=0;
  for(let t=0;t<N;t++){const rr=T0+t*DR+.85,cnt=Math.floor(6.283*rr/1.42);for(let i=0;i<cnt;i++){const a=i/cnt*6.283+rnd(-.02,.02);if(t<2&&GATE.some(g=>Math.abs(angD(a,g.a))<.15))continue;if(Math.random()<.07)continue;
    const kind=['bear','bear','bear','rabbit','rabbit','croc','wolf','wolf','dog','dog','elephant','ape'][Math.random()*12|0],sc=(t===0?1.2:1.02)*rnd(.88,1.15)*(kind==='ape'?1.15:1),c=kind==='croc'?0x62743f:kind==='elephant'?0x8b94a3:kind==='ape'?0x45413f:kind==='wolf'?0x7c818a:kind==='rabbit'?0xcdb9a6:fur[n%7];
    O.position.set(Math.sin(a)*rr,H0+t*DH,-Math.cos(a)*rr);O.rotation.set(0,-a+rnd(-.2,.2),0);O.scale.setScalar(sc);O.updateMatrix();const out=parts[n++%4];
    const p=(w,h,d,x,y,z,col,rx=0,rz=0)=>{L.position.set(x,y,z);L.rotation.set(rx,0,rz);L.scale.set(w,h,d);L.updateMatrix();out.push([O.matrix.clone().multiply(L.matrix),col])};
    const up=Math.random()<.5,v=Math.random()<.35?vest[n%4]:c,dk=new THREE.Color(c).multiplyScalar(.62).getHex(),lt=new THREE.Color(c).lerp(new THREE.Color(0xffffff),.35).getHex();
    p(.72,.72,.5,0,.46,0,v);p(.66,.56,.54,0,1.08,0,c);
    for(const s of[-1,1]){const u=up||Math.random()<.25;p(.2,.56,.22,s*.46,u?.98:.5,.08,c,u?-.3:-.5,s*(u?-.25:.3));
      if(kind==='rabbit')p(.14,.6,.1,s*.17,s>0&&n%3===0?1.45:1.62,0,lt,0,s*-.12);else if(kind==='elephant')p(.4,.46,.08,s*.48,1.12,-.04,dk);else if(kind==='wolf')p(.18,.28,.12,s*.22,1.46,0,dk,0,s*-.2);else if(kind==='dog')p(.14,.36,.2,s*.38,1.1,0,dk);else if(kind!=='croc')p(.22,.22,.12,s*.27,1.4,0,dk)}
    if(kind==='elephant')p(.16,.5,.16,0,.88,.36,c,-.35);else if(kind==='croc'){p(.46,.18,.6,0,1.04,.5,c);p(.4,.05,.56,0,.93,.5,0xf2efe4)}else p(.32,.24,.2,0,.97,.34,lt);
    if(t<3){/* scowl, button eyes, and some damage */p(.24,.07,.06,-.15,1.27,.29,0x17140f,0,-.38);p(.24,.07,.06,.15,1.27,.29,0x17140f,0,.38);p(.11,.11,.05,-.15,1.15,.28,0x17140f);
      if(n%4===0){p(.24,.2,.06,.15,1.15,.29,0x17140f);p(.69,.05,.57,0,1.24,0,0x17140f)}else p(.13,.13,.05,.15,1.15,.28,n%3?0x17140f:0xd9c26a);if(n%5===1)p(.56,.12,.58,0,.8,0,0x232326);if(n%5===3)p(.24,.16,.06,.18,.55,.26,0xb04a3a,0,.3)}}}
  for(const P of parts){const m=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),mat(0xffffff),P.length),c=new THREE.Color();P.forEach((q,i)=>{m.setMatrixAt(i,q[0]);m.setColorAt(i,c.setHex(q[1]))});m.frustumCulled=false;GP.add(m);crowd.push(m)}
}
const ARENAS={
 pit:{name:'The pit',posts:[],g:GP,bg:0x15120f,hemi:[0xe8f0f6,0x6a5a4c,.5],sun:[0xe6f2ff,.56],mark:0x8ba4b4,
  bound(S,b){const d=hyp(S.x,S.z),R=S.K.r;if(d>PR-R)b(-S.x/d,-S.z/d,d-PR+R)},
  clamp(x,z){const d=hyp(x,z),m=PR-2.2;return d>m?[x/d*m,z/d*m]:[x,z]},
  /* start in the tunnel behind a gate; the last value is how long to wait before skating out */
  spot(i){const g=GATE[i%2],n=i>>1,d=PR+2.2;g.o=1.5+n*.65;return[g.x*d,g.z*d,-g.x*7,-g.z*7,.55+n*.65]}},
 rink:{name:'Grey rink',posts:[[-12,0,1],[12,0,1]],g:GR,bg:0x8d9297,hemi:[0xffffff,0x8b9096,.52],sun:[0xffffff,.46],mark:0x8f969c,
  bound(S,bump){const R=S.K.r,ax=Math.abs(S.x),az=Math.abs(S.z),cx=HX-CR,cz=HZ-CR,sx=Math.sign(S.x)||1,sz=Math.sign(S.z)||1;
   if(ax>cx&&az>cz){const dx=ax-cx,dz=az-cz,d=hyp(dx,dz);if(d>CR-R)bump(-sx*dx/d,-sz*dz/d,d-CR+R)}else{if(ax>HX-R)bump(-sx,0,ax-HX+R);if(az>HZ-R)bump(0,-sz,az-HZ+R)}},
  clamp:(x,z)=>[clamp(x,-HX+2,HX-2),clamp(z,-HZ+2,HZ-2)],
  spot(i,n){const a=i/n*6.28+.6;let x=Math.cos(a)*14,z=Math.sin(a)*9;if(hyp(x-G.P.x,z-G.P.z)<6){x=-x;z=-z}return[x,z,0,0]}}};
let AR=ARENAS.pit,ARk='pit';try{const k=localStorage.getItem('icebrawl-arena');if(ARENAS[k])AR=ARENAS[ARk=k]}catch(e){}
