/* skate marks */
const MK=1400,mkP=new Float32Array(MK*6),mkG=new THREE.BufferGeometry();mkG.setAttribute('position',new THREE.BufferAttribute(mkP,3));
const mk=new THREE.LineSegments(mkG,new THREE.LineBasicMaterial({color:0x8f969c,transparent:true,opacity:.75}));mk.frustumCulled=false;scene.add(mk);let mkI=0;
const mark=(a,b,c,d)=>{mkP.set([a,.02,b,c,.02,d],mkI*6);mkI=(mkI+1)%MK;mkG.attributes.position.needsUpdate=true};
/* ice chips + shock rings */
const chips=[],chipG=new THREE.BoxGeometry(.16,.16,.16);
for(let i=0;i<90;i++){const m=new THREE.Mesh(chipG,mat(0xffffff));m.visible=false;scene.add(m);chips.push({m,l:0,v:[0,0,0]})}let chI=0;
function burst(x,y,z,n,s,c){for(let i=0;i<n;i++){const p=chips[chI=(chI+1)%90];p.m.position.set(x,y,z);p.m.material.color.setHex(c||0xffffff);p.m.visible=true;p.l=rnd(.3,.7);const a=rnd(0,6.3);p.v=[Math.cos(a)*rnd(.3,1)*s,rnd(1,1+s*.8),Math.sin(a)*rnd(.3,1)*s]}}
const rings=[];for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.RingGeometry(.9,1,40),new THREE.MeshBasicMaterial({color:ORANGE,transparent:true,side:2}));m.rotation.x=-Math.PI/2;m.visible=false;scene.add(m);rings.push({m,l:0,r:1})}let rgI=0;
const shock=(x,z,r,c)=>{const q=rings[rgI=(rgI+1)%6];q.m.position.set(x,.06,z);q.r=r;q.l=.35;q.m.visible=true;q.m.material.color.setHex(c)};
