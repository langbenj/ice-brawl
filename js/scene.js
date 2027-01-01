/* ---------- scene ---------- */
const HX=19,HZ=13,CR=6, ORANGE=0xff6a13;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x8d9297);
const ren=new THREE.WebGLRenderer({canvas:$('view'),antialias:true});
ren.shadowMap.enabled=true;
const cam=new THREE.PerspectiveCamera(45,1,.1,200);
const hemi=new THREE.HemisphereLight(0xffffff,0x8b9096,.52);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,.46);sun.position.set(-9,24,8);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-24,right:24,top:20,bottom:-20,near:1,far:60});scene.add(sun);
const mat=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o));
/* ice material: a mask over the floor (ice.js) cuts holes in it and draws the glowing cut lines */
const ICE={c:.2,w:40,h:34,nx:200,nz:170,u:{heat:{value:0}}};ICE.data=new Uint8Array(ICE.nx*ICE.nz*4);ICE.mask=new THREE.DataTexture(ICE.data,ICE.nx,ICE.nz,THREE.RGBAFormat);ICE.mask.minFilter=ICE.mask.magFilter=THREE.LinearFilter;ICE.mask.needsUpdate=true;ICE.u.mask={value:ICE.mask};
const iceMat=(c,o)=>{const m=mat(c,o);m.onBeforeCompile=s=>{Object.assign(s.uniforms,ICE.u);
  s.vertexShader='varying vec2 vIce;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 wp=modelMatrix*vec4(position,1.);vIce=vec2(wp.x/40.+.5,wp.z/34.+.5);');
  s.fragmentShader='varying vec2 vIce;uniform sampler2D mask;uniform float heat;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nvec4 ik=texture2D(mask,vIce);if(ik.r>.5)discard;float ig=smoothstep(.25,.7,ik.g);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.34,.45),ig);totalEmissiveRadiance+=vec3(1.,.38,.05)*ig*heat;')};return m};
function rinkShape(g){const x=HX+g,z=HZ+g,r=CR+g,s=new THREE.Shape();s.moveTo(-x+r,-z);s.lineTo(x-r,-z);s.absarc(x-r,-z+r,r,-Math.PI/2,0);s.lineTo(x,z-r);s.absarc(x-r,z-r,r,0,Math.PI/2);s.lineTo(-x+r,z);s.absarc(-x+r,z-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-z+r);s.absarc(-x+r,-z+r,r,Math.PI,1.5*Math.PI);return s}
const GR=new THREE.Group();scene.add(GR);
{
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  g.fillStyle='#d3d6d9';g.fillRect(0,0,128,128);g.fillStyle='#cbcfd2';g.fillRect(0,0,64,64);g.fillRect(64,64,64,64);g.strokeStyle='#b4b9bd';g.lineWidth=2;g.strokeRect(0,0,128,128);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(.25,.25);t.anisotropy=4;
  const ice=new THREE.Mesh(new THREE.ShapeGeometry(rinkShape(0),16),iceMat(0xffffff,{map:t}));ice.rotation.x=-Math.PI/2;ice.receiveShadow=true;GR.add(ice);
  const line=(w,h,x)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),iceMat(0x9da3a8));m.rotation.x=-Math.PI/2;m.position.set(x,.01,0);GR.add(m)};
  line(.3,HZ*2,0);line(.3,HZ*2,-7);line(.3,HZ*2,7);
  const ci=new THREE.Mesh(new THREE.RingGeometry(3.8,4,48),iceMat(0x9da3a8));ci.rotation.x=-Math.PI/2;ci.position.y=.012;GR.add(ci);
  const wall=rinkShape(.6);wall.holes.push(rinkShape(0));
  const w=new THREE.Mesh(new THREE.ExtrudeGeometry(wall,{depth:1.1,bevelEnabled:false,curveSegments:12}),mat(0x6d7278));w.rotation.x=-Math.PI/2;w.receiveShadow=true;GR.add(w);
}
[[-12,0,1],[12,0,1]].forEach(p=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(p[2],p[2],2.3,20),mat(0x6d7278));m.position.set(p[0],.35,p[1]);m.castShadow=true;GR.add(m)});
