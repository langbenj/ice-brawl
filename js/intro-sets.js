/* ---------- sets for the intro: the stadium at night, and the championship arena ----------
  const S=introSets(scene,ren) builds into its own scene; all helpers stay inside. It owns scene.background, scene.fog and the
  four lights (S.lights: hemi, key, fill, rim). Only the key (a spotlight, so it also works as the show's spot) casts shadows.

  Suggested cameras for 16:9        position            target           vertical fov
  1 stadium  light('night')         62,74,178      ->   2,19,10          40   fly in to 54,82,128, target 2,10,14 (the ice comes into view)
  2 game     light('game')          7,1.5,15       ->  -4,3.9,-8         44   drift sideways to 4,1.5,14
  3 halftime light('game')          0,4.2,27       ->   0,8.2,-6         56   hide goals[0] while the team leaves through the gate
  4 the pair light('spot')          22.5,5.5,0     ->   4,2.7,0           30   pair and spotAt at 4,0; seen from the side seats, heads and phones in front
  Keep camera 4 inside x 22..23.2, |z|<1.5 (a camera bay with no seats) or a toy blocks the view.
  Extras: goals ([far -z, near +z]), lights, lamps (rig positions). */
function introSets(scene,ren){
 const T=THREE,M=Math,V=(x,y,z)=>new T.Vector3(x,y,z),C=h=>new T.Color(h),CM=(c,k)=>C(c).multiplyScalar(k),PI=M.PI,PM=[-1,1],{abs,sin,cos,min,max,floor,round,atan2,hypot,atan}=M,F32=n=>new Float32Array(n),TRS=(...a)=>new T.Matrix4().compose(...a),BG=()=>new T.BufferGeometry(),QU=()=>new T.Quaternion(),DS=T.DoubleSide,junk=[],keep=o=>(junk.push(o),o);
 let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},pick=a=>a[rnd()*a.length|0],mix=(a,b,f)=>a+(b-a)*f;
 const stadium=new T.Group(),arena=new T.Group();scene.add(stadium,arena);stadium.visible=false;
 const add=(g,geo,m,o)=>{const q=new T.Mesh(keep(geo),keep(m));if(o)Object.assign(q,o);g.add(q);return q};
 const addA=(...a)=>add(arena,...a),instA=(...a)=>inst(arena,...a),flat=(w,h)=>PG(w,h).rotateX(-PI/2),dirty=m=>{m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true},dots=(grp,g,m,o)=>{const q=new T.Points(keep(g),keep(m));q.frustumCulled=false;q.renderOrder=o;grp.add(q);return q};
 const canvas=(w,h,draw,o)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=keep(new T.CanvasTexture(c));t.anisotropy=min(8,ren.capabilities.getMaxAnisotropy());if(o){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...o)}return t};
 const ADD={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
 /* short names for what is made over and over */
 const MB=o=>new T.MeshBasicMaterial(o),PG=(...a)=>new T.PlaneGeometry(...a),CY=(...a)=>new T.CylinderGeometry(...a),BX=(...a)=>new T.BoxGeometry(...a),CO=(...a)=>new T.ConeGeometry(...a),ga=(g,k,a,n)=>g.setAttribute(k,new T.Float32BufferAttribute(a,n));
 const Q=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},CS=(g,o,...a)=>{const n=o?6:4,q=g[o?'createRadialGradient':'createLinearGradient'](...a.slice(0,n));for(let i=n;i<a.length;i+=2)q.addColorStop(a[i],a[i+1]);return q},disc=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()},font=(g,f)=>{g.textAlign='center';g.textBaseline='middle';g.font='900 '+f+'px "Arial Narrow",Arial,"Liberation Sans",sans-serif'};
 const PRE=`#define V3 varying vec3
#define VF varying float
#define U3 uniform vec3
#define UF uniform float
#define NZ normalize
#define SS smoothstep
#define OUT(c) gl_FragColor=vec4(c,1.)
#define PV projectionMatrix*viewMatrix
#define IM instanceMatrix
#define CP cameraPosition
#define RUN void main()
#define SD(p) (length(max(abs(p)-vec2(10.,30.),0.))-32.)
float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*4375.5);}
`,SM=({vs,fs,uniforms,...o})=>new T.ShaderMaterial({uniforms:uniforms||U,vertexShader:PRE+vs,fragmentShader:PRE+fs,...o});
 /* shared uniforms: light() sets them, every shader of ours reads them */
 const U={};for(const k of ['T','D','E','Px','Phone','Ref','Gate'])U['u'+k]={value:0};for(const k of ['Key','Amb','Rim','Haze','Lamp'])U['u'+k]={value:C(0)};
 /* geometry helpers */
 /* merge [geometry, role, arm, colour] into one; role picks a colour in the crowd shader, arm marks what turns with the arm */
 const merge=L=>{let n=0,k=0;for(const p of L){n+=p[0].attributes.position.count;k+=p[0].index?p[0].index.count:p[0].attributes.position.count}
 const P=F32(n*3),N=F32(n*3),W=F32(n*2),R=F32(n),A=F32(n),K=F32(n*3),I=new Uint32Array(k),c=C(0);let v=0,i=0;
 for(let [g,role,arm,col] of L){const a=g.attributes,m=a.position.count;if(role>9){col=role;role=0}P.set(a.position.array,v*3);if(a.normal)N.set(a.normal.array,v*3);if(a.uv)W.set(a.uv.array,v*2);c.set(col??0xffffff);
 for(let j=0;j<m;j++){R[v+j]=role||0;A[v+j]=arm||0;c.toArray(K,(v+j)*3)}
 if(g.index)for(let j=0;j<g.index.count;j++)I[i++]=g.index.array[j]+v;else for(let j=0;j<m;j++)I[i++]=v+j;v+=m;g.dispose()}
 const o=BG(),s=(q,a,z)=>o.setAttribute(q,new T.BufferAttribute(a,z));s('position',P,3);s('normal',N,3);s('uv',W,2);s('aR',R,1);s('aA',A,1);s('color',K,3);o.setIndex(new T.BufferAttribute(I,1));return o};
 const put=(g,x,y,z,rx,ry,rz,sx,sy,sz)=>g.applyMatrix4(TRS(V(x,y,z),QU().setFromEuler(new T.Euler(rx||0,ry||0,rz||0)),V(sx||1,sy||sx||1,sz||sx||1)));
 const ball=(w,h,x,y,z,sx,sy,sz,rx,rz)=>put(new T.SphereGeometry(1,w,h),x,y,z,rx,0,rz,sx,sy,sz);
 const box=(w,h,d,x,y,z,rx,ry,rz)=>put(BX(w,h,d),x,y,z,rx,ry,rz);
 const rod=(a,b,r,n)=>{const d=b.clone().sub(a),g=CY(r,r,d.length(),n||6);g.applyMatrix4(TRS(a.clone().add(b).multiplyScalar(.5),QU().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1)));return g};
 const inst=(grp,geo,m,M,cols,o)=>{const q=new T.InstancedMesh(keep(geo),keep(m),M.length);M.forEach((x,i)=>{q.setMatrixAt(i,x);if(cols)q.setColorAt(i,cols[i])});q.frustumCulled=false;if(o)Object.assign(q,o);grp.add(q);return q};
 const mx=(x,y,z,ry,sx,sy,sz)=>TRS(V(x,y,z),QU().setFromAxisAngle(V(0,1,0),ry||0),V(sx||1,sy||sx||1,sz||sx||1));
 /* a rounded rectangle walked from the middle of the -z end: points with outward normals. gap leaves an opening there */
 const path=(hx,hz,R,gap,fine)=>{const a=hx-R,b=hz-R,L=[],q=(x,z,nx,nz)=>{const p=L[L.length-1];L.push([x,z,nx,nz,p?p[4]+hypot(x-p[0],z-p[1]):0])},
 line=(x0,z0,x1,z1,nx,nz,n)=>{for(let i=0;i<=n;i++)q(mix(x0,x1,i/n),mix(z0,z1,i/n),nx,nz)},arc=(cx,cz,t)=>{for(let i=1;i<fine;i++){const u=t+PI/2*i/fine;q(cx+cos(u)*R,cz+sin(u)*R,cos(u),sin(u))}};
 line(gap,-hz,a,-hz,0,-1,1);arc(a,-b,-PI/2);line(hx,-b,hx,b,1,0,6);arc(a,b,0);line(a,hz,-a,hz,0,1,2);arc(-a,b,PI/2);line(-hx,b,-hx,-b,-1,0,6);arc(-a,-b,PI);line(-a,-hz,-gap,-hz,0,-1,1);return L};
 /* sweep a profile [offset, height, colour of the piece that ends here] along a path; u is the length walked, measured `far` back from it */
 const sweep=(L,F,far)=>{if(far){let n=0,q;L=L.map(p=>{const x=p[0]+p[2]*far,z=p[1]+p[3]*far;if(q)n+=hypot(x-q[0],z-q[1]);q=[x,z];return[...p.slice(0,4),n]})}const P=[],N=[],W=[],K=[],I=[],c=C(0);for(let j=1;j<F.length;j++){const [o0,y0]=F[j-1],[o1,y1]=F[j],l=hypot(o1-o0,y1-y0)||1,na=-(y1-y0)/l,ny=(o1-o0)/l,b=P.length/3;c.set(F[j][2]??0xffffff);
 for(const p of L)for(let e=0;e<2;e++){const o=e?o1:o0;P.push(p[0]+p[2]*o,e?y1:y0,p[1]+p[3]*o);N.push(p[2]*na,ny,p[3]*na);W.push(p[4],e);K.push(c.r,c.g,c.b)}
 for(let i=0;i<L.length-1;i++){const v=b+i*2;I.push(v,v+2,v+1,v+1,v+2,v+3)}}
 const g=BG();ga(g,'position',P,3);ga(g,'normal',N,3);ga(g,'uv',W,2);ga(g,'color',K,3);g.setIndex(I);return g};
 /* the toys
 All shaded by one small shader: soft light from above the ice, dark between the seats, a fuzzy bright edge. Arms cheer on the GPU. */
 const toyMat=(defines={})=>SM({defines,side:defines.CLOTH?DS:T.FrontSide,
 vs:`attribute float aR,aA;attribute vec3 iS;attribute vec3 iP;UF uT,uE;V3 vC,vN,vW;VF vH,vG;
#ifdef WALK
attribute vec4 iW;
#endif
RUN{vec3 p=position,n=normal;float ph=iP.x,ch=iP.y,ro=aR;
#ifdef CLOTH
if(ro>2.5&&ro<6.5){float k=p.x-.5;p.z+=sin(k*3.2-uT*7.+ph)*.16*k;p.y+=sin(k*2.+uT*3.+ph)*.05*k;n=NZ(vec3(-cos(k*3.2-uT*7.+ph)*.5,0.,1.));}
#endif
float w=uT*(4.5+2.*fract(ph*3.7))+ph*6.28;
if(aA!=0.){float a=ch>.5?2.55+.3*sin(w):(ch>.25?1.1+.35*sin(w*1.6):.28);a=mix(.28,a,abs(ch-.75)<.001?1.:uE);a*=aA;float s=sin(a),c=cos(a);vec2 o=vec2(aA*.46,1.2);vec2 q=p.xy-o;p.xy=vec2(q.x*c-q.y*s,q.x*s+q.y*c)+o;n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);if(ch<=.5&&ch>.25)p.z+=.35;}
vH=p.y;p.y+=abs(sin(w*.5))*.22*uE*step(.25,ch);p.x+=sin(w*.5)*.06*uE*(p.y*.5);
vec4 W=IM*vec4(p,1.);
#ifdef WALK
float f=fract(iW.z+uT*iW.w);W.xz+=iW.xy*f;W.y+=abs(sin(uT*7.+ph*9.))*.14;
#endif
W=modelMatrix*W;vW=W.xyz;vN=NZ(mat3(modelMatrix)*mat3(IM)*n);
vec3 f0=instanceColor;vG=0.;
vC=ro<.5?f0:ro<1.5?mix(f0,vec3(1.,.9,.76),.55):ro<2.5?vec3(.035,.03,.035):ro<3.5?iS:ro<4.5?mix(f0,vec3(.85,.45,.42),.55):ro<5.5?vec3(.95,.62,.12):ro<6.5?vec3(.93):vec3(1.);if(ro>6.5)vG=1.;if(ro>1.5&&ro<2.5)vG=-1.;
gl_Position=PV*W;}`,
 fs:`U3 uKey,uAmb,uRim,uHaze;UF uD;V3 vC,vN,vW;VF vH,vG;
RUN{vec3 n=NZ(vN),e=CP-vW;float d=length(e);e/=d;if(dot(n,e)<0.)n=-n;
#ifdef WALK
float sd=SD(vW.xz);vec3 to=NZ(vec3(-vW.x,9.,-vW.z));float g=exp(-max(sd,0.)/15.);
vec3 L=uAmb*(.55+.45*n.y)+uKey*max(0.,n.y*.7+n.z*.3+.35)+vec3(1.,.62,.26)*g*1.25*max(0.,dot(n,to)*.6+.4);float ao=mix(.3,1.,SS(.1,1.7,vH));
#else
vec3 to=NZ(vec3(vW.x*.1,26.,vW.z*.45)-vW);float k=max(0.,dot(n,to)*.7+.3);
float dk=1./(1.+max(0.,vW.y-5.)*.034);vec3 L=(uAmb*(.62+.38*n.y)+uKey*k*k*1.2)*dk;float ao=mix(.16,1.,SS(.35,1.75,vH));
#endif
float fr=pow(1.-max(dot(n,e),0.),2.6);vec3 c=vC*L*ao+(vC*.6+.25)*uRim*fr*ao*max(0.,.35+.65*dot(n,to));
c+=uRim*1.5*pow(1.-max(dot(n,e),0.),1.7)*ao*max(0.,-dot(e,to)+.1)*max(0.,dot(n,to));if(vG<-.5)c+=uKey*.8*pow(max(dot(reflect(-e,n),NZ(to+vec3(0.,.4,0.))),0.),18.);if(vG>.5)c=vec3(.86,.94,1.)*1.2;
c=mix(uHaze,c,exp(-d*uD));OUT(c);}`});
 /* kinds: bear, rabbit, dog, wolf, owl. Detail 0 is for the first rows, 1 for the rest of the lower tier, 2 for far away */
 const toy=(kind,lod)=>{const fine=lod===3;if(fine)lod=0;const q=fine?[26,18]:[[12,8],[7,5],[6,4]][lod],s=fine?[16,10]:[[8,5],[5,3],[4,2]][lod],L=[],b=(d,x,y,z,sx,sy,sz,role,arm,rx,rz)=>L.push([ball(d[0],d[1],x,y,z,sx,sy,sz,rx,rz),role,arm]);
 b([[10,7],[5,4],[4,2]][lod],0,.72,0,.58,.82,.47,3);b(q,0,1.78,.03,.6,.54,.53,0);
 for(const k of PM){
 if(kind===0){b(s,k*.43,2.2,-.02,.21,.21,.12,0);if(!lod)b([6,4],k*.43,2.2,.06,.13,.13,.07,4)}
 if(kind===1){b(s,k*.2,2.62,-.05,.13,.48,.09,0,0,-.1,-k*.16);if(!lod)b([6,4],k*.2,2.62,.0,.075,.38,.06,4,0,-.1,-k*.16)}
 if(kind===2)b(s,k*.57,1.78,.02,.13,.36,.22,4,0,0,k*.22);
 if(kind===3){L.push([put(CO(.2,.5,lod?4:8,1),k*.34,2.34,-.02,0,0,-k*.2,1,1,.6),0]);if(!lod)b(s,k*.42,1.6,.2,.24,.2,.24,1)}
 if(kind===4){L.push([put(CO(.13,.4,lod?3:6,1),k*.36,2.26,.05,0,0,-k*.5,1,1,.7),0]);if(lod<2)b(lod?[7,3]:[10,5],k*.22,1.85,.42,.24,.24,.12,1)}
 if(lod<2){const e=kind===4?[.2,1.86,.53,.11]:[.21,1.9,.5,.068];b(lod?[4,2]:[6,4],k*e[0],e[1],e[2],e[3],e[3]*1.15,e[3]*.7,2)}
 b(lod?[4,lod>1?2:3]:[7,6],k*.5,.84,.02,.17,.44,.18,3,k);if(lod<2)b(lod?[4,2]:[7,5],k*.5,.42,.04,.17,.18,.17,0,k)}
 if(kind===4)b(s,0,1.72,.58,.07,.13,.1,5);
 else{const z=kind===3?.64:kind===2?.58:.5,w=kind===1?.2:.27;if(lod<2){b(lod?[6,3]:[9,6],0,1.64,z-.02,w,.19,kind===3?.3:.22,1);b(lod?[4,2]:[6,4],0,1.75,z+(kind===3?.25:.17),.085,.06,.06,2)}else b([4,2],0,1.64,z,w,.17,.2,1);
 if(!lod)b([7,4],0,1.535,z+.13,.1,.07,.06,2)}
 return merge(L)};
 const FUR=[[0x8a5430,0x6e4022,0xa8683a,0xb98650,0x54321d,0x9c6434,0x7a4a2a],[0xc9b09a,0xa58470,0xe6dacb,0x8f7c74,0xb8916e],[0xb87c42,0xcfa978,0x6f4a2e,0xe2cfb2,0xa05f32],[0x77808c,0x5b6470,0x98a0aa,0x6b5f58],[0x8b6846,0xa98a62,0x6c543f,0xc4ae8c]];
 const WEAR=[0xb3262f,0x8f1f2c,0x2c5fa8,0x1f4076,0x3d8fd0,0x4f8a4a,0xd9a32f,0xd6dbe2,0x3b4250,0x6a4a8c,0xc9673a,0x5c6674,0x7d5a44,0x356f6b];
 const TG={},toyG=(k,l)=>TG[k+5*l]||(TG[k+5*l]=toy(k,l));
 const plush=toyMat(),walkers=toyMat({WALK:1}),cloth=toyMat({CLOTH:1});
 /* seats: {m matrix, k kind, f fur, s shirt, p phase, c cheer, w walk} */
 const crowd=(grp,geo,mat,list,sphere)=>{const g=BG();for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);g.setIndex(geo.index);const n=list.length,S=F32(n*3),P=F32(n*3),W=F32(n*4),c=C(0);
 list.forEach((t,i)=>{c.set(t.s).toArray(S,i*3);P[i*3]=t.p;P[i*3+1]=t.c;if(t.w)W.set(t.w,i*4)});const q=(a,b,z)=>g.setAttribute(a,new T.InstancedBufferAttribute(b,z));q('iS',S,3);q('iP',P,3);if(list[0].w)q('iW',W,4);
 const m=inst(grp,g,mat,list.map(t=>t.m),list.map(t=>C(t.f)));if(sphere){const bb=new T.Box3();list.forEach(t=>bb.expandByPoint(V(0,0,0).setFromMatrixPosition(t.m)));g.boundingSphere=bb.getBoundingSphere(new T.Sphere());g.boundingSphere.radius+=3;m.frustumCulled=true}return m};
 const toyAt=(m,cheer)=>{const k=pick([0,0,0,0,0,1,2,2,3,4]),v=mix(.82,1.15,rnd());return{m,k,f:CM(pick(FUR[k]),v),s:CM(pick(WEAR),mix(.75,1.1,rnd())),p:rnd(),c:rnd()<cheer?.6+.4*rnd():rnd()*.5}};
 /* beams of light and glows */
 const beamGeo=(()=>{const g=CY(.07,1,1,28,1,true);g.translate(0,-.5,0);return keep(g)})();
 const beamMat=(soft)=>SM({uniforms:{uSoft:{value:soft},...U},...ADD,side:DS,
 vs:`V3 vN,vW,vC;VF vY;RUN{vec4 W=modelMatrix*IM*vec4(position,1.);vW=W.xyz;vC=instanceColor;vY=-position.y;vec3 s=vec3(dot(IM[0].xyz,IM[0].xyz),1e6,dot(IM[2].xyz,IM[2].xyz));vN=NZ(mat3(IM)*(vec3(normal.x,0.,normal.z)/s));gl_Position=PV*W;}`,
 fs:`UF uSoft;V3 vN,vW,vC;VF vY;RUN{vec3 e=NZ(CP-vW);float k=pow(abs(dot(NZ(vN),e)),2.2);float a=mix(1.,.2,pow(vY,.6))*(1.-SS(uSoft,1.,vY))+.9*exp(-vY*14.);OUT(vC*k*a);}`});
 const up=V(0,-1,0),aim=(from,to,r)=>{const d=to.clone().sub(from),l=d.length();return TRS(from,QU().setFromUnitVectors(up,d.multiplyScalar(1/l)),V(r,l,r))};
 /* points: [x,y,z,size,r,g,b,kind]. Kind 0 glow, 1 phones and flashes, 2 twinkling bulb, 3 glow from the gate */
 const glows=(grp,L)=>{const g=BG(),P=[],S=[],K=[];for(const q of L){P.push(q[0],q[1],q[2]);S.push(q[3],q[7]||0,rnd(),rnd());K.push(q[4],q[5],q[6])}
 ga(g,'position',P,3);ga(g,'s',S,4);ga(g,'color',K,3);
 const m=SM({...ADD,
 vs:`attribute vec4 s;attribute vec3 color;UF uT,uPx,uPhone,uGate;V3 vC;VF vK;RUN{vec4 p=viewMatrix*modelMatrix*vec4(position,1.);float z=s.x,l=1.;vK=s.y;
if(s.y>.5&&s.y<1.5){float f=step(.965,fract(s.z*17.+floor(uT*9.+s.w*9.)*.6180339));l=uPhone>.5?.45+.55*s.w+.25*sin(uT*2.+s.z*40.):f*step(.6,s.z)*1.2;z*=uPhone>.5?(.5+s.z*.9):1.5;}
if(s.y>1.5)l=.7+.3*sin(uT*3.+s.z*6.28);if(s.y>2.5){l=uGate;vK=0.;}
vC=color*l;gl_Position=projectionMatrix*p;float q=z*uPx*projectionMatrix[1][1]*.5/max(.1,-p.z);gl_PointSize=l<=0.?0.:clamp(q,1.6,uPx*.6);if(l<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
 fs:`V3 vC;VF vK;RUN{float r=length(gl_PointCoord-.5)*2.;float a=vK<.5?pow(max(0.,1.-r),2.4):SS(.5,.12,r)+.3*pow(max(0.,1.-r),2.);OUT(vC*a);}`});
 return dots(grp,g,m,5)};

 /* ===== arena ===== */
 const HX=15,HZ=30,RR=8.5,GATE=3.2,full=path(HX,HZ,RR,0,10),open=path(HX,HZ,RR,GATE,10);
 /* soft reflections for metal and plastic, from a tiny room with light panels */
 const env=(()=>{const s=new T.Scene(),g=BX(1,1,1),b=(c,x,y,z,sx,sy,sz)=>{const m=new T.Mesh(g,MB({color:c,side:DS}));m.position.set(x,y,z);m.scale.set(sx,sy,sz);s.add(m)};
 b(0x0d1626,0,0,0,40,24,40);b(0xa9c4dd,0,-11,0,30,.5,30);for(let i=0;i<8;i++){const a=i*PI/4;b(0xf2faff,cos(a)*14,8,sin(a)*14,4,2,4)}b(0x2c415f,0,0,-19,36,5,.5);b(0x2c415f,0,0,19,36,5,.5);
 const p=new T.PMREMGenerator(ren),r=keep(p.fromScene(s,.03));p.dispose();g.dispose();s.children.forEach(m=>m.material.dispose());return r.texture})();
 const std=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.55,metalness:.1,envMap:env,envMapIntensity:.5},o)),vc=o=>std(0xffffff,{vertexColors:true,...o});
 /* ice, painted lines under a faintly scratched surface */
 const iceTex=canvas(1024,2048,(g,w,h)=>{const u=w/30,X=x=>(x+15)*u,Z=z=>(z+30)*u;Q(g,'#e6f1fa',0,0,w,h);
 for(let i=0;i<60;i++){const x=rnd()*w,y=rnd()*h,r=80+rnd()*240,q=CS(g,1,x,y,0,x,y,r,0,i%2?'rgba(255,255,255,.3)':'rgba(170,205,232,.22)',1,'rgba(255,255,255,0)');Q(g,q,x-r,y-r,r*2,r*2)}
 const RED='#cf3446',BLUE='#2a62b8',bar=(z,t,c)=>{Q(g,c,0,Z(z)-t*u/2,w,t*u)},ring=(x,z,r,t,c)=>{g.strokeStyle=c;g.lineWidth=t*u;g.beginPath();g.arc(X(x),Z(z),r*u,0,7);g.stroke()},dot=(x,z,r,c)=>{g.fillStyle=c;disc(g,X(x),Z(z),r*u)};
 dot(0,0,4.5,'rgba(126,186,232,.34)');bar(0,.34,RED);g.fillStyle='#f3f8fc';for(let x=-14;x<15;x+=1.4)g.fillRect(X(x),Z(0)-.07*u,.5*u,.14*u);bar(-8.5,.34,BLUE);bar(8.5,.34,BLUE);bar(-26,.12,RED);bar(26,.12,RED);ring(0,0,4.5,.13,BLUE);dot(0,0,.32,BLUE);
 for(const s of PM){g.fillStyle='rgba(92,164,226,.6)';g.strokeStyle=RED;g.lineWidth=.1*u;g.beginPath();g.arc(X(0),Z(s*26),2.7*u,s>0?PI:0,s>0?2*PI:PI);g.fill();g.stroke();
 for(const k of PM){dot(k*7.5,s*6.3,.3,RED);ring(k*7.5,s*18.5,4.3,.11,RED);dot(k*7.5,s*18.5,.34,RED);for(const a of PM)for(const b of PM){Q(g,RED,X(k*7.5+a*.9)-(a<0?1.1*u:0),Z(s*18.5+b*.55),1.1*u,.1*u);g.fillRect(X(k*7.5+a*.9),Z(s*18.5+b*.55)+(b<0?-.8*u:0),.1*u,.85*u)}}}
 for(let i=0;i<900;i++){const x=rnd()*w,y=rnd()*h,r=40+rnd()*260,a=rnd()*7;g.strokeStyle=rnd()<.7?'rgba(255,255,255,'+(.1+rnd()*.28)+')':'rgba(120,160,195,.16)';g.lineWidth=.6+rnd()*1.3;g.beginPath();g.arc(x,y,r,a,a+.2+rnd()*.7);g.stroke()}});
 const LAMPS=[];for(const s of PM){LAMPS.push([s*9,-41],[s*23,-31],[s*27,-10],[s*27,11],[s*21,35])}
 const LY=29.5,lampV=LAMPS.map(l=>V(l[0],LY,l[1]));
 {const g=flat(HX*2,HZ*2);
 const m=std(0xbfd3e6,{map:iceTex,roughness:.62,metalness:0,envMapIntensity:0});
 /* reflections: the view ray is bounced and followed to the boards, the seats and the lamps, all worked out in the shader */
 m.onBeforeCompile=q=>{Object.assign(q.uniforms,U,{uL:{value:lampV}});
 q.vertexShader='varying vec3 vWp;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
 q.fragmentShader='varying vec3 vWp;uniform float uRef;uniform vec3 uHaze,uAmb,uKey,uLamp,uL[10];float h1(float x){return fract(sin(x*91.7)*437.5);}float n1(float x){float i=floor(x),f=fract(x);return mix(h1(i),h1(i+1.),f*f*(3.-2.*f));}\n'+q.fragmentShader.replace('#include <emissivemap_fragment>',`
vec3 iv=normalize(vWp-cameraPosition),ir=vec3(iv.x,-iv.y,iv.z);vec2 tt=vec2(((ir.x>0.?15.:-15.)-vWp.x)/(abs(ir.x)<1e-4?1e-4:ir.x),((ir.z>0.?30.:-30.)-vWp.z)/(abs(ir.z)<1e-4?1e-4:ir.z));
float it=min(tt.x,tt.y),ih=ir.y*it;vec3 hp=vWp+ir*it;float su=tt.x<tt.y?hp.z:hp.x,bl=.06+it*.035;
vec3 wallc=(uAmb+uKey*.55)*vec3(.95,.98,1.),seat=(uAmb*.5+uKey*.3)*mix(vec3(.34,.24,.19),vec3(.3,.34,.44),n1(su*.9))*(.55+.7*n1(su*2.3+5.));
vec3 rc=mix(wallc*vec3(1.,.8,.25),wallc,smoothstep(.25-bl,.25+bl,ih));rc=mix(rc,seat,smoothstep(1.2-bl,1.2+bl,ih));rc=mix(rc,uHaze*1.1,smoothstep(8.,30.,ih));
for(int i=0;i<10;i++){vec3 q=uL[i]-vWp;float a=dot(normalize(q.xz),normalize(ir.xz)),e=q.y/length(q)-ir.y;rc+=uLamp*exp(-(1.-a)*900.)*exp(-e*e*26.)*.24;}
float fz=.07+.75*pow(1.-max(-iv.y,0.),3.2);totalEmissiveRadiance+=rc*fz*uRef;diffuseColor.rgb*=1.-fz*.55*uRef;`)};
 addA(g,m,{receiveShadow:true})}
 /* boards, kick strip, rail, glass */
 const seam=canvas(256,64,(g,w,h)=>{Q(g,'#fff',0,0,w,h);Q(g,'#b9c6d3',0,0,3,h);},[.4,1]);
 addA(sweep(open,[[0,0],[0,.27,0xf2b92c],[.02,1.14,0xf2f6fa],[-.05,1.14,0x1e4f9f],[-.05,1.27,0x2a66c4],[.34,1.27,0x2a66c4],[.34,1,0x1b2a44],[2.4,1,0x1b2536]]),vc({map:seam,roughness:.35,envMapIntensity:.25}),{receiveShadow:true});
 const marks=[];for(const s of PM)for(const [z,c] of [[-8.5,0x2a62b8],[0,0xcf3446],[8.5,0x2a62b8]])marks.push([box(.03,.86,.36,s*(HX-.005),.71,z),c]);addA(merge(marks),vc({}));
 const glassTex=canvas(256,128,(g,w,h)=>{g.clearRect(0,0,w,h);Q(g,'rgba(190,220,245,.16)',0,0,w,h);g.fillStyle='rgba(235,247,255,.2)';for(const [x,d] of [[30,34],[80,12],[170,46]]){g.beginPath();g.moveTo(x,h);g.lineTo(x+d,h);g.lineTo(x+d+50,0);g.lineTo(x+50,0);g.fill()}Q(g,'rgba(235,248,255,.95)',0,0,w,3)},[.2,1]);
 const glassM=MB({map:glassTex,transparent:true,opacity:.6,depthWrite:false,side:DS});addA(sweep(open,[[.14,1.27],[.14,3.15]]),glassM,{renderOrder:2});
 const along=(L,d,fn)=>{let n=0;for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i];for(;n<b[4];n+=d){const f=(n-a[4])/(b[4]-a[4]);fn(...[0,1,2,3].map(k=>mix(a[k],b[k],f)),n/d)}}},posts=[];along(open,2.5,(x,z,nx,nz)=>posts.push(mx(x+nx*.14,2.2,z+nz*.14)));
 instA(BX(.07,1.92,.07),std(0xb8cadb,{metalness:.5}),posts);
 /* stands: two tiers of steps, boxes with lit windows between them, back wall, roof */
 const R1=12,R2=12,lo=k=>[2.4+k*1.45,1.3+k*1.05],hi=k=>[19+k*1.36,19+k*1.4],steps=(f,a,b,y0)=>{const P=[[f(a)[0],y0]];for(let k=a;k<b;k++){const [o,y]=f(k),n=f(k+1);P.push([o,y,0x223049],[n[0],y,0x1b2538])}return P};
 const standM=vc({roughness:.9,envMapIntensity:.12});
 addA(sweep(open,steps(lo,0,4,1)),standM);const U2=hi(R2);
 addA(sweep(full,steps(lo,4,R1,lo(3)[1]).concat([[19.8,13.9,0x223049],[22.6,13.9,0x1b2538],[22.6,18,0x141c2b],[19.2,17.3,0x10182a],[18.6,17.3,0x1d2b44],[18.6,19.4,0x1d2b44],[19,19.4,0x3a5076]])),standM);
 addA(sweep(full,steps(hi,0,R2,19).concat([[U2[0],46,0x0e1626]])),standM);
 const suiteM=addA(sweep(full,[[22.55,15],[22.55,17]],22.55),MB({map:canvas(256,32,(g,w,h)=>{Q(g,'#0b1220',0,0,w,h);for(let i=0;i<8;i++){const q=CS(g,0,0,0,0,h,0,i%3?'#8a6a3c':'#3c5a80',1,'#2a2430');Q(g,q,i*32+2,3,28,h-5)}},[.06,1])})).material;
 const roofM=addA(new T.CircleGeometry(95,24),MB({color:0x0a111f}));roofM.rotation.x=PI/2;roofM.position.y=46;
 /* light ribbons on the tier edges */
 const ribTex=canvas(2048,64,(g,w,h)=>{const q=CS(g,0,0,0,0,h,0,'#1c63c8',.5,'#2f8df0',1,'#184f9f');Q(g,q,0,0,w,h);font(g,46);g.fillStyle='#eaf6ff';g.fillText('CHAMPIONSHIP FINAL',400,34);g.fillText('MAKE SOME NOISE!',1420,34);Q(g,'#d23342',830,0,190,h);g.fillRect(1830,0,190,h);g.fillStyle='#f4f8ff';for(const x of [868,908,948,1868,1908,1948]){g.beginPath();g.moveTo(x,10);g.lineTo(x+18,32);g.lineTo(x,54);g.lineTo(x+14,54);g.lineTo(x+32,32);g.lineTo(x+14,10);g.fill()}},[1/46,1]); const ribM=MB({map:ribTex});{const g=sweep(full,[[18.55,17.5],[18.55,18.9]],18.55),u=g.attributes.uv,n=u.getX(u.count-1);ribTex.repeat.x=round(n/46)/n;addA(g,ribM)}
 const ribM2=MB({color:0x3aa0ff});addA(merge([[sweep(full,[[18.52,19.1],[18.52,19.35]])],[sweep(full,[[U2[0]-.1,38],[U2[0]-.1,38.5]])]]),ribM2);
 /* fill the seats */
 const a0=HX-RR,b0=HZ-RR,SEG=[['l',0,-1,a0*2],['c',a0,-b0,-PI/2],['l',1,0,b0*2],['c',a0,b0,0],['l',0,1,a0*2],['c',-a0,b0,PI/2],['l',-1,0,b0*2],['c',-a0,-b0,PI]];
 /* a place on side s, f of the way along, o back from the ice: [x,z, outward normal]; and where the aisles are */
 const at=(s,f,o)=>{if(s[0]==='l'){const nx=s[1],nz=s[2],t=(f-.5)*s[3];return[nx?nx*(HX+o):-nz*t,nz?nz*(HZ+o):nx*t,nx,nz]}const a=s[3]+f*PI/2,c=cos(a),d=sin(a);return[s[1]+c*(RR+o),s[2]+d*(RR+o),c,d]};
 const aisles=s=>s[0]==='c'?[0,.5,1]:s[3]>20?[1/6,.5,5/6]:[.5],row=(o,pitch,fn)=>SEG.forEach(s=>{const len=s[0]==='l'?s[3]:PI/2*(RR+o),n=floor(len/pitch);for(let i=0;i<n;i++){const f=(i+.5)/n;fn(...at(s,f,o),min(...aisles(s).map(q=>abs(f-q)*len)))}});
 const seats=[],stairs=[],pts=[],bins={};
 const seatRow=(k,tier)=>{const [o,y]=tier?hi(k):lo(k),d=tier?.68:.72;row(o+d,tier?1.44:1.3,(x,z,nx,nz,ais)=>{
 if(!tier&&k<4&&z<-HZ&&abs(x)<GATE+.75)return;const bay=!tier&&x>HX&&abs(z)<2.5;if(bay&&k>1&&k<5)return;
 if(ais<.72&&!(bay&&k<2))return;const front=!tier&&x>HX&&abs(z)<5;if(rnd()<.015||front&&k===1&&abs(z)<1.75)return;
 const t=toyAt(mx(x+(rnd()-.5)*.16*abs(nz),y-.12+(front&&k<1?.35:0),z+(rnd()-.5)*.16*abs(nx),atan2(-nx,-nz)+(rnd()-.5)*.5,mix(.92,1.1,rnd())),tier?.3:.42);if(front&&k<2&&t.k>2)t.k=0;t.row=k+tier*12;t.x=x;t.z=z;
 const l=tier||k>6?2:k<2&&x>HX&&abs(z)<8?3:k<2?0:1,kk=l===2&&t.k!==1?0:t.k,S=l?8:4,sec=floor((atan2(z/1.6,x)/PI+1)*S/2)%S;(bins[kk+'_'+l+'_'+sec]=bins[kk+'_'+l+'_'+sec]||[]).push(t);seats.push(t);
 if(rnd()<(tier?.5:.42)&&!(front&&k<5))pts.push([x-nx*.5,y+1.5+rnd()*.9,z-nz*.5,tier?.62:.42,.86,.93,1,1])})};
 for(let k=0;k<R1;k++)seatRow(k,0);for(let k=0;k<R2;k++)seatRow(k,1);
 for(let i=0;i<24;i++){const tier=i>11,k=i%12,[o,y]=tier?hi(k):lo(k),h=tier?1.4:1.05,w=tier?1.36:1.45;SEG.forEach((s,si)=>aisles(s).forEach((f,j)=>{if(j>1&&s[0]==='c'||!tier&&(si===0&&k<4||si===2&&j===1&&k<5))return;
 for(const e of [0,1]){const [x,z,nx,nz]=at(s,f,o+w*(.25+e*.5));stairs.push(mx(x,y+.02+e*h/4,z,atan2(nx,nz),1.3,e?h/2:.06,w/2))}}))}
 instA(BX(1,1,1),std(0x5b6f92,{roughness:.9,envMapIntensity:.1}),stairs);
 /* things held up in the crowd turn with the arm that holds them */
 const near=seats.filter(t=>t.row<9),hold=(n,f)=>{const L=[];for(let i=0;i<n;i++){const t=pick(near);if(!t.held&&f(t)){t.held=1;t.c=.6+.4*rnd();L.push(t)}}return L};
 const foam=merge([[ball(8,5,.5,.14,0,.44,.46,.2),3,1],[ball(7,5,.5,-.6,0,.17,.62,.17),3,1],[ball(6,4,.9,0,0,.13,.38,.15,0,.5),3,1],[put(CY(.3,.34,.24,8),.5,.58,0,0,0,0,1,1,.6),6,1],[ball(5,3,.38,-.08,.19,.06,.17,.03),6,1],[ball(5,3,.6,-.08,.19,.06,.17,.03),6,1]]);
 const flagG=(()=>{const L=[[rod(V(.5,.55,0),V(.5,-2.1,0),.04,4),2,1]];for(let i=0;i<3;i++){const g=PG(2.1,.46,7,1);g.translate(1.55,-.85-i*.46,0);L.push([g,i===1?6:3,1])}return merge(L)})();
 const gear=(t,c)=>({...t,s:pick(c)});
 const foams=hold(110,t=>t.row>0||rnd()<.6).map(t=>gear(t,[0xe0453a,0xf08a2c,0x2f7fe0,0xd8333f])),flags=hold(120,t=>t.row>0).map(t=>gear(t,[0x2f74cf,0xcf2f3c,0x2f74cf,0x3c4a60]));
 const phoneT=seats.filter(t=>t.row<1&&t.x>HX&&abs(t.z)<9&&!t.held).filter((t,i)=>i%3<2);phoneT.forEach(t=>t.c=.75);
 for(const q in bins){const [k,l]=q.split('_');crowd(arena,toyG(+k,+l),plush,bins[q],true)}
 const itemF=crowd(arena,foam,plush,foams),itemG=crowd(arena,flagG,cloth,flags);
 const itemP=crowd(arena,merge([[put(BX(.3,.52,.05),.5,.2,.02,0,0,0),2,1],[put(PG(.25,.45),.5,.2,-.01,0,PI,0),7,1]]),plush,phoneT);
 glows(arena,pts);
 /* the scoreboard, corner towards the camera */
 let digits='15:00',title='HALFTIME',boardG;const boardT=canvas(1024,640,g=>{boardG=g});
 const SG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg','-':'g'};
 const drawBoard=()=>{const g=boardG,w=1024,h=640,neg=digits[0]==='-',mm=/^(\d+):(\d+)$/.exec(digits),red=neg||(mm&&+mm[1]*60+ +mm[2]<=10),on=red?'#ff4433':'#a5ecff',tc=neg?on:'#c4f2ff',glow=red?'#ff1a10':'#2fa8ff';
 g.shadowBlur=0;Q(g,'#060c16',0,0,w,h);g.fillStyle='rgba(120,170,210,.07)';for(let y=6;y<h;y+=12)for(let x=6;x<w;x+=12)g.fillRect(x,y,4,4);g.strokeStyle='#24405f';g.lineWidth=10;g.strokeRect(14,14,w-28,h-28);
 let f=190;do{f-=4;font(g,f)}while(g.measureText(title).width>w-120);
 g.shadowColor=neg?'#ff1a10':'#2fa8ff';g.shadowBlur=34;g.fillStyle=tc;g.fillText(title,w/2,150);g.shadowBlur=0;g.fillText(title,w/2,150);
 const H=270,D=140,t=30,y0=300,ws=[...digits].map(c=>c===':'?72:c===' '?60:D+38),tot=ws.reduce((a,b)=>a+b,0)-38;let x=w/2-tot/2;
 const AT={a:[3,0],g:[3,H/2],d:[3,H],f:[0,3,1],b:[D,3,1],e:[0,H/2+3,1],c:[D,H/2+3,1]},seg=(x,s)=>{const [dx,y,v]=AT[s],l=v?H/2-6:D-6;g.beginPath();[[0,0],[t/2,-t/2],[l-t/2,-t/2],[l,0],[l-t/2,t/2],[t/2,t/2]].forEach(([a,b])=>{const Y=y+(v?a:b);g.lineTo(x+dx+(v?b:a)-(Y-H)*.08,y0+Y)});g.fill()};
 [...digits].forEach((c,i)=>{if(c===':'){g.fillStyle=on;g.shadowColor=glow;for(const p of [.3,.7])for(const b of [30,0]){g.shadowBlur=b;disc(g,x+18+(p<.5?10:0),y0+H*p,19)}}else if(c!==' '){g.shadowBlur=0;g.fillStyle=red?'rgba(255,70,50,.07)':'rgba(140,210,255,.07)';for(const s of 'abcdefg')seg(x,s);g.fillStyle=on;g.shadowColor=glow;for(const b of [30,0]){g.shadowBlur=b;for(const s of SG[c]||'')seg(x,s)}}x+=ws[i]});
 g.shadowBlur=0;boardT.needsUpdate=true};drawBoard();
 const board=new T.Group();board.position.y=15.6;arena.add(board);
 {const cy=(a,b,h,y,c)=>{const g=CY(a,b,h,4,1).toNonIndexed();g.computeVertexNormals();g.translate(0,y,0);return[g,c]},L=[cy(7.5,6.9,6.8,0,0x1a2536),cy(7.9,7.9,.35,3.5,0x33455f),cy(7.3,7.3,.28,-3.5,0x33455f),cy(6.2,4.2,1,-5,0x121a28),cy(1.6,1.6,1.1,4.2,0x1a2536)];
 for(let i=0;i<4;i++){const a=i*PI/2;L.push([rod(V(sin(a)*6.6,3.6,cos(a)*6.6),V(sin(a)*5.4,31,cos(a)*5.4),.05,5),0x3a4c68]);L.push([rod(V(sin(a)*7.28,-3.4,cos(a)*7.28),V(sin(a)*7.72,3.4,cos(a)*7.72),.16,6),0x46607f])}
 add(board,merge(L),vc({metalness:.45,roughness:.4,envMapIntensity:.8}));
 const red=CY(7.05,6.7,.95,4,1,true);red.translate(0,-4.1,0);add(board,red,MB({color:0xe8303a}));
 const F=[];for(let i=0;i<4;i++){const a=PI/4+i*PI/2,g=PG(9.1,5.75);g.rotateX(atan(.6*.707/6.8));g.translate(0,0,7.2*.7071+.07);g.rotateY(a);F.push([g])}add(board,merge(F),MB({map:boardT}))}
 /* roof steel and light rigs */
 {const L=[];for(let i=-3;i<=3;i++)for(const y of [37,39.6]){L.push([rod(V(-60,y,i*15),V(60,y,i*15),.2,4)]);if(i>-3&&i<3&&y<38)L.push([rod(V(i*16,y,-62),V(i*16,y,62),.2,4)])}for(let i=-3;i<=3;i++)for(let x=-56;x<56;x+=7)L.push([rod(V(x,37,i*15),V(x+3.5,39.6,i*15),.09,3)],[rod(V(x+3.5,39.6,i*15),V(x+7,37,i*15),.09,3)]);
 lampV.forEach(l=>{for(const k of [-1.6,1.6])L.push([rod(V(l.x+k,l.y,l.z),V(l.x+k,37,l.z),.06,4)])});addA(merge(L),std(0x2b3b55,{metalness:.3,roughness:.7}))}
 const bulbs=[],frames=[],halo=[];lampV.forEach(l=>{const m=new T.Matrix4().lookAt(l,V(l.x*.1,4,l.z*.25),V(0,1,0));m.setPosition(l);frames.push(m.clone());for(let i=0;i<5;i++)for(let j=0;j<3;j++)bulbs.push(m.clone().multiply(mx((i-2)*.92,(j-1)*.92,-.25,0,.4,.4,.12)));const q=V(0,0,-.8).applyMatrix4(m);halo.push([q.x,q.y,q.z,15,.2,.42,.62,0],[q.x,q.y,q.z,6,.4,.5,.55,0])});
 instA(BX(5,3.1,.3),std(0x1a2536),frames);const bulbM=MB({color:0xffffff});instA(new T.SphereGeometry(1,8,4),bulbM,bulbs);const halos=glows(arena,halo);
 /* beams: rig light in the game, crossing colours in the show; and the big white spot */
 const B0=lampV.map((l,i)=>[l,V(l.x*.28+(i%3-1)*3,0,l.z*.42),5.5]),beams=instA(beamGeo,beamMat(.55),B0.map(b=>aim(...b)),B0.map(()=>C(0)),{renderOrder:4});
 const poolT=canvas(128,128,(g,w)=>{const q=CS(g,1,64,64,0,64,64,64,0,'rgba(255,255,255,1)',.72,'rgba(255,255,255,.75)',1,'rgba(255,255,255,0)');Q(g,'#000',0,0,w,w);Q(g,q,0,0,w,w)});
 const pools=instA(flat(2,2),MB({map:poolT,...ADD,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),B0.map(()=>mx(0,.02,0)),B0.map(()=>C(0)),{renderOrder:1});
 const SPOT=[V(0,40,0),5.6],big=instA(beamGeo,beamMat(.93),[mx(0,0,0)],[C(0x6f93b8)],{renderOrder:4});
 /* goals */
 const net=canvas(64,64,g=>{g.clearRect(0,0,64,64);g.strokeStyle='rgba(240,246,252,.95)';g.lineWidth=4;g.strokeRect(0,0,64,64)},[5,5]);
 const netM=keep(MB({map:net,transparent:true,side:DS,depthWrite:false,opacity:.75}));
 const goals=[-1,1].map(s=>{const o=new T.Group(),p=[V(-1.9,0,0),V(-1.9,2.3,0),V(-1.7,2.5,0),V(1.7,2.5,0),V(1.9,2.3,0),V(1.9,0,0)],L=[];for(let i=1;i<p.length;i++){L.push([rod(p[i-1],p[i],.09,8),0xd6303c],[ball(8,6,p[i].x,p[i].y,0,.09,.09,.09),0xd6303c])}
 const b=[V(-1.9,.05,0),V(-1.6,.05,1.5),V(1.6,.05,1.5),V(1.9,.05,0)];for(let i=1;i<4;i++)L.push([rod(b[i-1],b[i],.07,6),0xe9eef4]);const m=add(o,merge(L),vc({roughness:.3}),{castShadow:true});
 const t=V(-1.75,2.42,0),u=V(1.75,2.42,0),v=V(-1.55,1.9,1),w=V(1.55,1.9,1),q=(a,b,c,d)=>{const g=BG();ga(g,'position',[a,b,c,d].flatMap(z=>[z.x,z.y,z.z]),3);ga(g,'uv',[0,0,2,0,0,2,2,2],2);g.setIndex([0,1,2,1,3,2]);return[g]};
 add(o,merge([q(t,u,v,w),q(v,w,b[1],b[2]),q(b[0],b[1],t,v),q(b[3],b[2],u,w)]),netM,{renderOrder:1});o.position.z=s*26;if(s<0)o.rotation.y=PI;arena.add(o);return o});
 /* the players' gate: a frame, two doors, a bright tunnel */
 const leaves=[],gz=-HZ-.3;
 {const W=GATE,H=4.9,w2=W-.5,d=8.3,L=[[box(.5,H,d,-W+.25,H/2,gz-d/2),0x1c2940],[box(.5,H,d,W-.25,H/2,gz-d/2),0x1c2940],[box(W*2,.6,d,0,H-.3,gz-d/2),0x223250]];
 for(const k of PM)L.push([box(.12,H+.1,.5,k*W,H/2,gz+.02),0x3f587e]);L.push([box(W*2+.12,.16,.5,0,H,gz+.02),0x3f587e]);
 addA(merge(L),vc({roughness:.5,envMapIntensity:.3}));
 const tm=SM({side:T.BackSide,vs:'V3 p;RUN{p=position;gl_Position=PV*modelMatrix*vec4(position,1.);}',fs:`V3 p;UF uGate;RUN{float k=clamp(-p.z/8.,0.,1.);vec3 c=mix(vec3(.3,.42,.58),vec3(.95,.98,1.),SS(.0,.95,k));c*=.82+.18*step(.06,abs(fract(p.z*.5)-.5));if(p.y>3.9&&abs(p.x)<.6)c=vec3(1.);gl_FragColor=vec4(c*mix(.25,1.05,uGate),1.);}`});
 const tg=BX(w2*2,4.35,d);tg.translate(0,2.15,-d/2);addA(tg,tm).position.z=gz-.05;
 for(const k of PM){const o=new T.Group();o.position.set(k*w2,0,gz-.12);const c=-k*w2/2;add(o,merge([[box(w2-.04,4.2,.14,c,2.15,0),0x3b4c68],[box(w2-.5,1.5,.18,c,1.05,0),0x2c3b55],[box(w2-.5,1.5,.18,c,3.1,0),0x2c3b55],[box(.09,.8,.34,-k*(w2-.3),2.1,0),0xc6d4e2]]),vc({metalness:.3}));arena.add(o);leaves.push([o,k])}}
 const spill=(()=>{const m=SM({...ADD,vs:'varying vec2 u;RUN{u=uv;gl_Position=PV*modelMatrix*vec4(position,1.);}',fs:'UF uGate;varying vec2 u;RUN{float y=1.-u.y;y=u.y;float w=mix(.5,.2,y),a=SS(w,w-.17,abs(u.x-.5))*pow(y,1.6);gl_FragColor=vec4(vec3(.62,.8,1.)*a*.5*uGate,1.);}'});
 const q=addA(flat(13,12),m,{renderOrder:1});q.position.set(0,.03,-HZ+6);return q})();
 const gateGlow=glows(arena,[[0,2.4,gz+.9,13,.3,.42,.55,3]]);

 /* ===== stadium ===== */
 const shell=(f,m)=>add(stadium,sweep(oval,f),m),SX=42,SZ=62,SR=32,oval=path(SX,SZ,SR,0,16),WH=27,sd=(x,z)=>hypot(max(abs(x)-10,0),max(abs(z)-30,0))-32;
 const facade=canvas(1024,512,(g,w,h)=>{Q(g,'#1d2b47',0,0,w,h);const Y=m=>h-m/WH*h,lit=(x,y,a,b,c0,c1)=>{const q=CS(g,0,0,y,0,y+b,0,c0,1,c1);Q(g,q,x,y,a,b)};
 const glow=CS(g,0,0,Y(9),0,h,0,'rgba(255,170,80,0)',1,'rgba(255,176,88,.6)');
 for(let b=0;b<4;b++){const x=b*256;Q(g,'#18243c',x+34,Y(23.5),206,Y(8.5)-Y(23.5));
 for(const [lo2,hi2,dim] of [[18.8,22.4,b%2],[14,17.6,b!==1],[9.4,13,1]])for(let i=0;i<4;i++){const on=dim&&rnd()<.72;lit(x+42+i*49,Y(hi2),42,Y(lo2)-Y(hi2),on?'#ffe2a0':'#2a3a5a',on?'#d98b3a':'#1f2c48')}
 Q(g,glow,x,Y(9),256,Y(0)-Y(9));for(let i=0;i<3;i++){lit(x+42+i*66,Y(6.6),58,Y(0)-Y(6.6),'#fff3c8','#ffc060');Q(g,'#6b4a2a',x+70+i*66,Y(6.6),3,Y(0)-Y(6.6));g.fillRect(x+42+i*66,Y(4.6),58,3)}
 const p=CS(g,0,x,0,x+30,0,0,'#4a638c',.5,'#36496d',1,'#15203a');Q(g,p,x,0,30,h);Q(g,glow,x,Y(9),30,Y(0)-Y(9))}
 Q(g,'#54709c',0,Y(8.2),w,9);g.fillRect(0,Y(24),w,8);Q(g,'#2c3e60',0,0,w,Y(24.4))},[1/(oval[oval.length-1][4]/10),-1]);
 shell([[0,WH],[.9,0]],MB({map:facade}));
 /* roof with seams and snow on it, light bank round the opening */
 const roofT=canvas(128,128,(g,w,h)=>{Q(g,'#c9d9ee',0,0,w,h);for(let i=0;i<50;i++){g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.ellipse(rnd()*w,rnd()*h,6+rnd()*22,4+rnd()*12,0,0,7);g.fill()}Q(g,'#5b7196',0,0,5,h);Q(g,'#f5faff',5,0,4,h)},[.16,1]);
 shell([[-13.5,WH+4.2],[-8,WH+5,0x6a88b8],[-1,WH+3.4,0x86a3d0],[2.2,WH+1.2,0x9db8e0],[2.2,WH-.6,0x5c78a6],[0,WH-1,0x2a3a5a]],new T.MeshStandardMaterial({map:roofT,vertexColors:true,roughness:.7,side:DS}));
 const bankT=canvas(256,64,(g,w,h)=>{Q(g,'#16294a',0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<2;j++){const x=i*32+16,y=j*30+17,q=CS(g,1,x,y,2,x,y,17,0,'#fff',.45,'#c8f0ff',1,'rgba(60,140,220,0)');Q(g,q,x-17,y-17,34,34)}},[.12,1]);
 shell([[-13.5,WH+4.2],[-13.2,WH+7.2]],MB({map:bankT,side:DS}));
 const bowlT=canvas(512,256,(g,w,h)=>{Q(g,'#2a2f42',0,0,w,h);const c=['#a8764a','#7a5234','#d8b88a','#b8473f','#4673b0','#c9ced8','#5d4636','#8c8f9c'];for(let y=3;y<h;y+=6)for(let x=(y%4);x<w;x+=5){if(abs(y-120)<9)continue;if(x%128<7)continue;g.globalAlpha=mix(.55,1,rnd());g.fillStyle=pick(c);disc(g,x+rnd()*2,y+rnd()*2,2.3)}g.globalAlpha=1;Q(g,'#5fb4ff',0,113,w,5)},[.022,1]);
 shell([[-26.5,3],[-13.6,WH+3.6]],MB({map:bowlT}));
 shell([[-27.2,1.4],[-27.2,3.2],[-26.4,3.2]],MB({color:0xe8f2fb}));
 add(stadium,flat(29.6,69.6),MB({map:iceTex})).position.y=1.5;
 /* the sign */
 const signT=canvas(1024,480,(g,w,h)=>{const q=CS(g,0,0,0,0,h,0,'#0d2c63',1,'#081b42');Q(g,q,0,0,w,h);const wr=(s,y,f,m)=>{font(g,f);for(const b of [40,16,0]){g.shadowColor='#3fa9ff';g.shadowBlur=b;g.fillStyle='#fff';g.fillText(s,w/2,y,m)}};wr('CHAMPIONSHIP',165,138,900);wr('FINAL',330,172,900);g.shadowBlur=0});
 const sign=new T.Group();sign.position.set(0,15.6,SZ+2.1);sign.rotation.x=-.03;stadium.add(sign);add(sign,merge([[box(36.4,17.6,2.6,0,0,-1.4)]]),std(0x3c5278));add(sign,PG(35,16.2),MB({map:signT}));
 const sb=[];for(let i=0;i<=44;i++)for(const k of PM)sb.push([(i/22-1)*17.7,15.6+k*8.3,SZ+2.5,1.35,.75,.92,1,2]);for(let i=1;i<20;i++)for(const k of PM)sb.push([k*17.7,15.6+(i/10-1)*8.3,SZ+2.5,1.35,.75,.92,1,2]);
 /* hanging banners on the walls */
 const banT=canvas(64,192,(g,w,h)=>{Q(g,'#2b6cc4',0,0,w,h);g.fillStyle='#eaf4ff';g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,r=i%2?9:21;g.lineTo(32+cos(a)*r,56+sin(a)*r)}g.fill();Q(g,'#d23342',0,104,w,20);Q(g,'#eaf4ff',0,126,w,7);g.fillRect(10,150,44,7);g.fillRect(10,166,44,7)});
 const bans=[18,20,22,31,46,55].map(i=>{const p=oval[i];return mx(p[0]+p[2]*1.2,15.5,p[1]+p[3]*1.2,atan2(p[2],p[3]),4.6,14)});
 inst(stadium,PG(1,1),MB({map:banT}),bans);
 along(oval,2.6,(x,z,nx,nz,i)=>{sb.push([x+nx*2.3,WH+1.3,z+nz*2.3,.9,.55,.85,1,2]);if(round(i)%3<1)sb.push([x-nx*13.4,WH+5.7,z-nz*13.4,13,.1,.22,.36,0],[x+nx*3,3,z+nz*3,13,.2,.115,.035,0])});
 for(let i=0;i<70;i++){const a=rnd()*7,r=75+rnd()*190,x=cos(a)*r,z=sin(a)*r*1.1;if(sd(x,z)>18)sb.push([x,5,z,7,.42,.25,.08,0],[x,5,z,1.3,1,.8,.5,0])}
 glows(stadium,sb);
 /* snow on the ground with warm light from the doors, the city, the sky; PATHS are kept clear for those walking in */
 const PATHS=[[0,66,46,172],[0,66,-64,150],[44,20,130,64],[43,-20,140,-30]];
 add(stadium,flat(1600,1600),SM({vs:'V3 w;RUN{w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=PV*vec4(w,1.);}',
 fs:`V3 w;U3 uHaze;float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
RUN{vec2 p=w.xz;float d=SD(p),f=n(p*.05)*.65+n(p*.28)*.35;vec3 c=mix(vec3(.2,.28,.47),vec3(.4,.51,.72),f);
float g=exp(-max(d,0.)/11.);c+=vec3(1.,.56,.2)*g*(.78+.3*sin(atan(p.x,p.y)*40.)*exp(-d*.12));c+=vec3(.1,.34,.62)*exp(-length((p-vec2(0.,80.))*vec2(.055,.05)))*.55;
c=mix(uHaze,c,exp(-length(w-CP)*.0024));OUT(c);}`}));
 {const W2=[],K=[],B=(c,...a)=>{W2.push(mx(...a));K.push(C(c))};
 for(let i=-15;i<=15;i++)for(let j=-17;j<=13;j++){const X=i*30,Z=j*28,far=sd(X,Z);if(far<34||hypot(X,Z)>430)continue;const nearCam=Z>60&&X>-60&&X<115;if(nearCam&&!(X>=90&&Z<140))continue;
 const n=rnd()<.45?2:1;for(let q=0;q<n;q++){const w=n>1?10.5:mix(15,22,rnd()),d=mix(13,20,rnd()),x=X+(n>1?(q-.5)*12.5:0),h=(nearCam?mix(8,15,rnd()):mix(9,24,rnd()))*(far>110&&rnd()<.16?2.3:1);B(pick([0x27344f,0x2f3c58,0x37415a,0x2b3a5c,0x41405a]),x,h/2,Z,0,w,h,d);
 if(rnd()<.8)B(0x31425f,x+(rnd()-.5)*w*.5,h+.4,Z+(rnd()-.5)*d*.5,0,2+rnd()*3,.9,2+rnd()*3);if(h>30)B(0x2f3c58,x,h+3,Z,0,w*.6,6,d*.6)}}
 inst(stadium,BX(1,1,1),SM({extensions:{derivatives:true},vs:'V3 vS,vN,vW,vC;varying vec2 vP;VF vI;RUN{vP=.5-abs(position.xz);vS=vec3(length(IM[0].xyz),length(IM[1].xyz),length(IM[2].xyz))*(position+vec3(.5,.5,.5));vN=normal;vC=instanceColor;vI=fract(IM[3].x*.137+IM[3].z*.071);vec4 W=modelMatrix*IM*vec4(position,1.);vW=W.xyz;gl_Position=PV*W;}',
 fs:`V3 vS,vN,vW,vC;varying vec2 vP;VF vI;U3 uHaze;
RUN{vec3 c;float d=length(vW-CP);if(vN.y>.5)c=mix(vec3(.66,.77,.97),vec3(.44,.54,.76),SS(.035,.075,min(vP.x,vP.y)));else{float u=abs(vN.x)>.5?vS.z:vS.x;c=vC*(vN.z>.5?1.15:vN.x>.5?.9:.7)*(.75+.25*clamp(vS.y/9.,0.,1.));vec2 g=vec2(u/2.4,(vS.y-.6)/3.1),f=fract(g),i=floor(g);float a=clamp(fwidth(g.x)*1.2,0.,1.);
float w=SS(.2,.26,f.x)*SS(.8,.74,f.x)*SS(.24,.3,f.y)*SS(.8,.74,f.y);float on=step(.66,h(i+vN.xz*7.+vI*40.));vec3 lit=mix(vec3(1.,.72,.34),vec3(1.,.88,.62),h(i+3.+vI*40.));c=mix(c,mix(vC*.55,lit,on),w*(1.-a*.6));
c+=vec3(.5,.3,.12)*exp(-SD(vW.xz)/40.)*.35;}
c=mix(uHaze,c,exp(-d*.0024));OUT(c);}`}),W2,K)}
 add(stadium,new T.SphereGeometry(700,24,16),SM({side:T.BackSide,depthWrite:false,vs:'V3 d;RUN{d=position;gl_Position=PV*vec4(position+CP,1.);}',
 fs:`V3 d;U3 uHaze;UF uT;RUN{vec3 n=NZ(d);float y=n.y;vec3 c=mix(uHaze,vec3(.035,.065,.17),SS(0.,.42,y));float a=atan(n.x,n.z);float hill=.022+.014*sin(a*5.)+.008*sin(a*13.+1.);c=mix(c,uHaze*.72,SS(.003,-.003,y-hill)*.8);vec3 q=floor(n*190.);float s=step(.9975,h(q.xy+q.z*.37));vec3 f=fract(n*190.)-.5;c+=s*SS(.4,.05,length(f))*SS(.05,.2,y)*(.6+.4*sin(uT*2.+h(q.zy)*6.));OUT(c);}`}),{frustumCulled:false,renderOrder:-1});
 {const B=[],seg=(x,z,p)=>{const dx=p[2]-p[0],dz=p[3]-p[1],f=max(0,min(1,((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz)));return hypot(x-p[0]-dx*f,z-p[1]-dz*f)};
 for(let x=-72;x<118;x+=1.75)for(let z=-52;z<160;z+=1.75){const X=x+(rnd()-.5)*1.3,Z=z+(rnd()-.5)*1.3,q=sd(X,Z),blob=sin(X*.09+1)*cos(Z*.08)+sin(X*.21+Z*.17)*.35;if(q<17+blob*6||q>76+blob*9||(X>72&&Z<58))continue;if(min(...PATHS.map(p=>seg(X,Z,p)))<5.2+blob*2.2)continue;if(rnd()<.05||(q<24&&rnd()<.4))continue;
 const t=toyAt(mx(X,0,Z,atan2(-X*.6,-Z*.5)+(rnd()-.5)*.9,mix(.85,1.1,rnd())),.1);t.w=[0,0,0,0];B.push(t)}
 for(let i=0;i<330;i++){const p=PATHS[i%4],o=(rnd()-.5)*9,dx=p[0]-p[2],dz=p[1]-p[3],l=hypot(dx,dz),t=toyAt(mx(p[2]-dz/l*o,0,p[3]+dx/l*o,atan2(dx,dz),mix(.85,1.1,rnd())),0);t.w=[dx,dz,rnd(),mix(2.4,4.4,rnd())/l];B.push(t)}
 for(const k of [0,1])crowd(stadium,toyG(k,2),walkers,B.filter(t=>+(t.k===1)===k))}
 /* searchlights and falling snow */
 const search=[[-24,38,.3,-.5],[-16,46,.0,.45],[30,12,.2,.35],[31,-6,-.35,-.1],[-10,-48,.25,.0],[22,-38,-.2,.4]].map(s=>[V(s[0],WH+4.5,s[1]),s[2],s[3]]),sky=inst(stadium,beamGeo,beamMat(.25),search.map(()=>mx(0,0,0)),search.map(()=>C(0x5b93c4)),{renderOrder:4});
 {const g=BG(),P=[];for(let i=0;i<3200;i++)P.push(rnd(),rnd(),rnd());ga(g,'position',P,3);dots(stadium,g,SM({transparent:true,depthWrite:false,vs:`UF uT,uPx;VF a;RUN{vec3 b=vec3(120.,80.,120.),p=position*b;p+=vec3(sin(uT*.6+position.z*40.)*1.5+uT*1.6,-uT*(3.5+2.5*position.x),cos(uT*.5+position.x*30.)*1.5);p=mod(p-CP,b)-b*.5;vec4 v=viewMatrix*vec4(p+CP,1.);gl_Position=projectionMatrix*v;float d=max(.5,-v.z);gl_PointSize=clamp(.24*uPx/d,1.2,uPx*.014);a=SS(60.,30.,d)*SS(1.5,7.,d);}`,fs:'VF a;RUN{float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.9,.95,1.,a*.85*SS(1.,.3,r));}'}),6)}

 /* ===== light ===== */
 const hemi=new T.HemisphereLight(0xffffff,0x8899aa,.5),key=new T.SpotLight(0xffffff,1,0,.5,.3,0),fill=new T.DirectionalLight(0xffffff,.3),rim=new T.DirectionalLight(0xffffff,.3);
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.near=8;key.shadow.camera.far=90;key.shadow.bias=-.0006;key.shadow.radius=3;scene.add(hemi,key,key.target,fill,rim);
 const fog=scene.fog=new T.Fog(0,10,200);scene.background=C(0);
 let mode,spot,show,sx=0,sz=0;
 /* hemi sky/ground/strength, key colour/strength, fill, rim; crowd key/ambient/edge; haze, density, ice reflections, lamps, ribbons, glass, fog */
 const MODES={
 night:[[0x86a8e0,0x2c3a5c,.62],[0xa9c6ff,.45],[0x9fc4ff,.3],[0xffb060,.18],0x6f8cc0,0x46587e,0x5a78a8,0x24365f,.0024,0,0,1,.5,[150,900]],
 game:[[0xe6f3ff,0x9db4cc,.5],[0xffffff,.42],[0xcfe6ff,.2],[0xbfe2ff,.3],0xc4d6ea,0x5a6a84,0x8fc0ea,0x1c3354,.0068,1,0xbfe6ff,1,.6,[45,190]],
 spot:[[0x46599a,0x1a2240,.34],[0xf4f8ff,1.02],[0x3f5fae,.14],[0x8fb4ff,.34],0x161d38,0x080b18,0x6f8cd0,0x080c1a,.011,.8,0x0a1020,.07,.22,[30,130]],
 show:[[0x5a6ac0,0x24204a,.42],[0xfff0d8,.85],[0x3f8cff,.38],[0xff4fd0,.5],0x4a4a8c,0x1c2040,0xa860d0,0x10122c,.009,.9,0x3a4a80,.4,.35,[35,150]]};
 const spotAt=(x,z)=>{sx=x;sz=z;const s=key.shadow;SPOT[0].set(x*.5,40,z*.5);big.setMatrixAt(0,aim(SPOT[0],V(x,0,z),SPOT[1]));dirty(big);
 key.target.position.set(x,0,z);key.target.updateMatrixWorld();if(spot||show){key.position.copy(SPOT[0]);key.angle=atan(SPOT[1]*1.02/40);key.penumbra=.22;s.focus=1}else{key.position.set(-11,40,12);key.angle=1.3;key.penumbra=1;s.focus=.29}};
 const beamsFor=t=>{for(let i=0;i<10;i++){const b=B0[i],c=C([0xffb524,0x2f8dff,0xff2fc0,0x8a5cff][i%4]).multiplyScalar(i<8?.6:0),a=t*.35+i*1.7,x=cos(a)*6.5,z=sin(a*1.3)*8-2;
 beams.setMatrixAt(i,show?aim(b[0],V(x,0,z),3.1):aim(...b));beams.setColorAt(i,show?c:C(0x4a7496));pools.setMatrixAt(i,mx(x,.02,z,0,3.5));pools.setColorAt(i,c.clone().multiplyScalar(.5))}dirty(beams);dirty(pools)};
 const light=m=>{mode=MODES[m]?m:'game';spot=mode==='spot';show=mode==='show';const [h,k,f,r,ck,ca,cr,hz,d,ref,lamp,rib,gl,[f0,f1]]=MODES[mode],set=(l,q)=>{l.color.set(q[0]);l.intensity=q[1]},u=(k,c)=>U[k].value.set(c);
 hemi.color.set(h[0]);hemi.groundColor.set(h[1]);hemi.intensity=h[2];set(key,k);set(fill,f);set(rim,r);fill.position.set(14,16,26);rim.position.set(-14,14,-26);if(mode==='night'){fill.position.set(60,90,80);rim.position.set(0,5,60)}
 u('uKey',ck);u('uAmb',ca);u('uRim',cr);u('uHaze',hz);u('uLamp',lamp);U.uD.value=d;U.uRef.value=ref;U.uE.value=spot?.25:1;U.uPhone.value=+spot;
 scene.background.set(hz);fog.color.set(hz);fog.near=f0;fog.far=f1;ribM.color.setScalar(rib);suiteM.color.setScalar(.1+rib*.9);ribM2.color.set(0x3aa0ff).multiplyScalar(max(.05,rib));glassM.opacity=gl;roofM.material.color.set(hz).multiplyScalar(.55);bulbM.color.set(spot?0x141c2c:show?0xb9a8ff:0xffffff);
 beams.visible=halos.visible=itemF.visible=itemG.visible=!spot;itemP.visible=spot;pools.visible=show;big.visible=spot||show;big.setColorAt(0,CM(0x86aacd,spot?1:.5));beamsFor(0);spotAt(sx,sz)};
 const gate=k=>{k=max(0,min(1,k));U.uGate.value=k;spill.visible=gateGlow.visible=k>.01;leaves.forEach(([o,s])=>o.rotation.y=-s*k*PI*.49)};
 const buf=new T.Vector2();
 const update=(dt,t)=>{U.uT.value=t;ren.getDrawingBufferSize(buf);U.uPx.value=buf.y;if(arena.visible){ribTex.offset.x=-t*.03;if(show)beamsFor(t)}
 if(stadium.visible){search.forEach((s,i)=>{const a=s[1]+sin(t*.35+i*1.9)*.22,b=s[2]+cos(t*.28+i*2.3)*.18;sky.setMatrixAt(i,aim(s[0],V(s[0].x+a*130,s[0].y+130,s[0].z+b*130),11))});dirty(sky)}};
 const clock=(text,head)=>{if(text!=null){text=String(text);if(/[A-Za-z]/.test(text)&&head===undefined)title=text;else digits=text}if(head!=null)title=String(head);drawBoard()};
 light('game');gate(0);update(0,0);
 return{stadium,arena,board,clock,light,spotAt,gate,update,goals,lights:{hemi,key,fill,rim},lamps:lampV,
 dispose(){scene.remove(stadium,arena,hemi,key,key.target,fill,rim);if(key.shadow.map)key.shadow.map.dispose();junk.forEach(o=>o.dispose&&o.dispose());scene.fog=null;scene.background=null}};
}
