/* ---------- the kitten's claws ----------
   The steel gloves she forges in the intro (docs/intro): a leather cuff, steel plates over the back of the paw and four curved blades on each hand.
   Built from plain shapes and hung on the hand joints, so they fit every skin and pose. Only a look: reach and damage don't change.
   Everything is laid out for her left paw (x: across it, y: out of its back, z: towards the fingertips, 0 at the wrist joint); the right one is mirrored */
const PAW={z:new THREE.Vector3(.743,-.557,.371),y:new THREE.Vector3(.498,.830,.249),mid:[.04,-.038],r:.114}; // z and y in the model, middle and size of the paw. Zoey's are in MODELS (kitten.js)
function growClaws(c,paw=PAW){
  const env=document.createElement('canvas');env.width=64;env.height=32;{const x=env.getContext('2d'),g=x.createLinearGradient(0,0,0,32);for(const[at,k]of[[0,'#fff'],[.3,'#cfd8e2'],[.48,'#59626d'],[.55,'#20242a'],[1,'#7d8894']])g.addColorStop(at,k);x.fillStyle=g;x.fillRect(0,0,64,32);x.fillStyle='#fff';x.fillRect(8,5,9,6);x.fillRect(40,3,6,9)}
  const sheet=new THREE.CanvasTexture(env);sheet.mapping=THREE.EquirectangularReflectionMapping;
  const pm=new THREE.PMREMGenerator(ren),sky=pm.fromEquirectangular(sheet).texture;pm.dispose();sheet.dispose(); // made here: ren.compile can't do it
  const steel=new THREE.MeshStandardMaterial({color:0xc9d0d8,metalness:.85,roughness:.28,envMap:sky,envMapIntensity:1.1,side:THREE.DoubleSide}),blade=steel.clone(),hide=new THREE.MeshStandardMaterial({color:0x5b3a24,roughness:.8,side:THREE.DoubleSide}),dark=new THREE.MeshStandardMaterial({color:0x8a929c,metalness:.8,roughness:.35,envMap:sky});
  blade.color.set(0xe6ebf0);blade.roughness=.16;
  const[mx,my]=paw.mid,R=paw.r,parts=[],tips=[],add=(g,m)=>parts.push([g,m]);
  /* a piece of pipe round the paw from z0 to z1, open over the angle that is left out; 0 is straight up */
  const pipe=(r0,r1,z0,z1,half,m)=>{const g=new THREE.CylinderGeometry(r1,r0,z1-z0,28,3,true,Math.PI-half,half*2);g.rotateX(Math.PI/2);g.scale(1,1,1);const p=g.attributes.position;for(let i=0;i<p.count;i++){p.setXYZ(i,mx+p.getX(i),my+p.getY(i),p.getZ(i)+(z0+z1)/2)}g.computeVertexNormals();add(g,m)};
  const rim=(r,z,t,m,half=Math.PI)=>{const g=new THREE.TorusGeometry(r,t,8,32,half*2);g.rotateZ(Math.PI/2-half);g.translate(mx,my,z);add(g,m)};
  const stud=(a,r,z,s=.013)=>{const g=new THREE.SphereGeometry(s,10,8);g.translate(mx+Math.sin(a)*r,my+Math.cos(a)*r,z);add(g,dark)};
  pipe(R+.022,R+.026,-.055,.055,Math.PI,hide);rim(R+.022,-.055,.011,hide);rim(R+.026,.055,.010,hide);
  pipe(R+.036,R+.040,-.048,.012,1.45,steel);rim(R+.037,-.048,.007,dark,1.45);pipe(R+.046,R+.034,.004,.085,1.25,steel);rim(R+.034,.085,.008,dark,1.25);
  for(const a of[-1.2,1.2])stud(a,R+.04,-.018,.015);for(const a of[-1.02,1.02])stud(a,R+.044,.045);
  /* a blade: a diamond-shaped section swept along a curve, thinning to a point */
  for(const a of[-.78,-.26,.26,.78]){const s=Math.sin(a),k=Math.cos(a),r=R+.045,L=1-.09*Math.abs(a),at=(z,out,w=1)=>new THREE.Vector3(mx+s*(r+out)*w,my+k*(r+out),z);
    const curve=new THREE.CatmullRomCurve3([at(.02,-.004),at(.12,.022,1.05),at(.12+.13*L,.016,1.13),at(.12+.235*L,-.045,1.18),at(.12+.30*L,-.125,1.19)]),N=18,pos=[],ix=[],side=new THREE.Vector3(k,-s,0);
    for(let i=0;i<=N;i++){const t=i/N,p=curve.getPoint(t),d=curve.getTangent(t),up=new THREE.Vector3().crossVectors(d,side).normalize(),w=.024*(1-t**2.2)+.0008,h=.030*(1-t**1.8)+.0008;
      const q=[[1,0],[0,1],[-1,0],[0,-1]].map(([x,y])=>p.clone().addScaledVector(side,x*w).addScaledVector(up,y*h).toArray());for(let j=0;j<4;j++)pos.push(...q[j],...q[(j+1)%4])}
    for(let i=0;i<N;i++)for(let j=0;j<4;j++){const q=i*8+j*2;ix.push(q,q+1,q+8,q+1,q+9,q+8)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();add(g,blade);tips.push(at(.12+.30*L,-.125,1.19)); // sharp edges, smooth along the blade
    const kn=new THREE.SphereGeometry(.030,12,8);kn.scale(1,.8,1.25);kn.translate(...at(.045,-.004).toArray());add(kn,steel)}
  /* one mesh for each material, to keep it cheap to draw */
  const whole=[hide,steel,dark,blade].map(m=>{const p=[],n=[];for(const[g,k]of parts)if(k===m){const q=g.index?g.toNonIndexed():g;p.push(...q.attributes.position.array);n.push(...q.attributes.normal.array)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));return[g,m]});
  const x=new THREE.Vector3().crossVectors(paw.y,paw.z).normalize(),turn=new THREE.Matrix4().makeBasis(x,paw.y,paw.z);c.claws=[];c.tips=[];
  for(const[bone,s]of[['LeftHand',1],['RightHand',-1]]){const g=new THREE.Group();g.scale.x=s;for(const[geo,m]of whole){const q=new THREE.Mesh(geo,m);q.castShadow=true;q.receiveShadow=true;q.applyMatrix4(turn);g.add(q)}c.B[bone].add(g);c.claws.push(g);for(const t of tips){const p=t.clone().applyMatrix4(turn);p.x*=s;c.tips.push([c.B[bone],p])}}
  const u=c.fur.uniforms;u.gloveAt.value.copy(c.rest.LeftHand);u.gloveTurn.value.setFromMatrix4(turn);u.gloveMid.value.fromArray(paw.mid);u.glove.value=1}
