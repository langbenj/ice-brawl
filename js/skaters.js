/* ---------- skaters ---------- */
/* everyone is as big as the boss, by request: SIZE is how tall they are drawn, BODY how wide they are in a collision.
   whip: how fast a skater is swung round in a death spiral, lower is quicker. It keeps the light ones light */
const SIZE=1.65,BODY=.9;
const KIND={
 player:{hp:100,mass:1,r:BODY,s:SIZE,whip:1,col:ORANGE,spd:1,name:'You'},
 /* coat: colour of the plush hoodie, which tells the kinds apart */
 grunt:{coat:[.27,.27,.29],hp:55,dmg:.75,mass:.95,r:BODY,s:SIZE,whip:1,col:0x3e444b,spd:.66,atk:['spin'],name:'Spinner'},
 rush:{coat:[.12,.27,.60],hp:46,dmg:.75,mass:.85,r:BODY,s:SIZE,whip:.92,col:0x3a6ea8,spd:.9,atk:['check'],name:'Charger'},
 big:{coat:[.38,.07,.19],hp:100,dmg:.75,mass:2,r:BODY,s:SIZE,whip:1.35,col:0x7a3340,spd:.58,atk:['check','spin'],name:'Bruiser'},
 boss:{coat:[.07,.07,.075],hp:270,dmg:.75,mass:2.6,r:BODY,s:SIZE,whip:1.65,col:0x26282b,spd:.72,atk:['check','sweep','spin','camel'],name:'Boss'}};
const WAVES=[['grunt','grunt'],['grunt','grunt','rush'],['big','rush','grunt'],['rush','rush','grunt','grunt'],['boss','grunt','rush']];
/* plain shapes are made once for each size and shared, so skaters and items that come and go leave nothing behind on the graphics card */
const SHAPES={},shape=(k,...a)=>SHAPES[k+a]||(SHAPES[k+a]=new THREE[k+'Geometry'](...a));
const box=(w,h,d,m,x,y,z,p)=>{const b=new THREE.Mesh(shape('Box',w,h,d),m);b.position.set(x,y,z);b.castShadow=true;p.add(b);return b};
function make(kind,x,z){
  const K=kind==='player'?withStats(KIND.player):KIND[kind],g=new THREE.Group(),b=new THREE.Group(),m=mat(K.col),d=mat(0x26282b),l=mat(0xe3e6e8);g.add(b);
  const leg=s=>{const p=new THREE.Group();p.position.set(s*.2,.85,0);box(.24,.7,.28,d,0,-.38,0,p);box(.07,.12,.62,l,0,-.79,.05,p);b.add(p);return p};
  const arm=s=>{const p=new THREE.Group();p.position.set(s*.46,1.5,0);box(.2,.62,.22,m,0,-.28,0,p);box(.25,.25,.25,l,0,-.66,0,p);b.add(p);return p};
  const S={kind,K,x,z,y:0,vx:0,vz:0,vy:0,f:0,hp:K.hp,st:'free',t:0,inv:0,hitS:new Set(),torn:[0,0,0,0],held:null,item:null,stars:0,owe:0,chD:0,chT:0,wax:0,fire:0,shoved:0,win:0,relock:0,cd:0,brace:0,ix:0,iz:0,hus:false,atkT:rnd(.5,1.9),orb:rnd(0,6.3),dir:Math.random()<.5?-1:1,g,b,m,stride:rnd(0,6),flash:0,lean:0,roll:0,spin:0,dead:false,px:x,pz:z,
    LL:leg(-1),LR:leg(1),AL:arm(-1),AR:arm(1)};
  box(.68,.75,.4,m,0,1.25,0,b);box(.38,.38,.38,l,0,1.86,0,b);box(.4,.1,.2,d,0,1.88,.14,b);
  g.scale.setScalar(K.s);
  const w=new THREE.Mesh(shape('Ring',.85,1.05,32),new THREE.MeshBasicMaterial({color:kind==='player'?ORANGE:0xd01f2e,transparent:true,opacity:.85}));w.rotation.x=-Math.PI/2;w.position.y=.03;w.visible=kind==='player';g.add(w);S.warn=w;
  const h=new THREE.Mesh(shape('Ring',.97,1,40),new THREE.MeshBasicMaterial({color:0x00a0c0}));h.rotation.x=-Math.PI/2;h.visible=false;scene.add(h);S.dbg=h;
  {const e=document.createElement('div');e.className='tag';e.innerHTML='<b>'+K.name+'</b><s></s>'+(kind==='player'?'':'<u><i></i></u>');$('tags').append(e);S.tag=e;S.tagS=e.querySelector('s');S.tagH=e.querySelector('i')}
  if(kind!=='player'){const a=document.createElement('div');a.className='arrow';$('tags').append(a);S.arr=a}
  scene.add(g);wearCat(S);return S}
function drop(S){shedCat(S);if(S.item){scene.remove(S.item.g);S.item=null}scene.remove(S.g);scene.remove(S.dbg);S.tag&&S.tag.remove();S.arr&&S.arr.remove()}
