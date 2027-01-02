/* ---------- the look of the opening film ----------
   Film only: the picture is drawn off screen and then finished like the storyboard paintings: glow round bright things (bloom), a lens that is sharp on the
   actor and soft behind, colour grading for each panel, darker corners, and beams of light and mist in the sets. LOOKS has one entry per shot:
     exp brightness, con contrast, sat colour, lo and hi tints for shadows and lights, glow, from (how bright before it glows), vig corners, blur (lens), on (who is sharp)
   Level 2 is everything, 1 leaves out the lens, 0 draws straight to the screen. Slow devices step down by themselves. */
const LOOK={exp:1,con:.12,sat:1.12,lo:[.94,.97,1.08],hi:[1.03,1,.95],glow:.55,from:.80,vig:.42,blur:.8,on:null};
const SPOTTED={lo:[.90,.94,1.12],hi:[1.03,1,.97],con:.24,exp:.90,sat:1.2,glow:.55,from:.80,vig:.6},ICY={lo:[.93,.97,1.07],con:.18,exp:.92,from:.88,glow:.5},CAVE={lo:[1.02,.94,.98],hi:[1.08,1,.9],con:.34,exp:.80,sat:1.08,glow:1.0,from:.66,vig:.85},SNOWY={lo:[.95,.96,1.04],hi:[1.05,1,.94],con:.24,exp:.88,sat:1.0,glow:.6,from:.78,vig:.6};
const LOOKS=[
 {...SPOTTED,glow:.9,from:.6,blur:.0},{...ICY,exp:1.06,blur:.9,on:F=>F.team[0]},{...ICY,blur:.15,glow:.7},{...SPOTTED,on:F=>F.cat},
 {...SPOTTED,lo:[.94,.88,1.14],glow:.85,blur:1.2,on:F=>F.nub},{...SPOTTED,exp:.94,blur:.6,on:F=>F.cast.father},{con:.2,exp:.96,hi:[1.07,1,.9],glow:.8,from:.72,vig:.65,blur:.35,on:F=>F.cast.mother},{...ICY,exp:.84,lo:[.86,.92,1.1],blur:.8,on:F=>F.fans[0]},
 {...SPOTTED,blur:.45,on:F=>F.cat},{...SPOTTED,exp:.86,glow:.7,blur:.3,on:F=>F.cat},{...SPOTTED,blur:.8,on:F=>F.cat},{...SPOTTED,exp:.94,blur:1.5,on:F=>F.cat},
 {...SPOTTED,blur:1.2,on:F=>F.cat},{...ICY,exp:.86,blur:.8,on:F=>F.cat},{...SPOTTED,exp:1,blur:.5,on:F=>F.nub},{...ICY,exp:.92,blur:.8,on:F=>F.team[0]},
 {con:.2,exp:.96,hi:[1.07,1,.9],glow:.8,from:.72,vig:.65,blur:.35,on:F=>F.cast.mother},{con:.24,sat:1.12,exp:.84,lo:[1.04,.95,1.06],hi:[1.04,1,.96],glow:.5,from:.84,vig:.6,blur:.9,on:F=>F.cat},{con:.2,hi:[1.06,1,.93],vig:.7,blur:.5,on:F=>F.cast.owl},{...SNOWY,blur:.6,on:F=>F.cat},
 {...SNOWY,lo:[.98,.91,1.08],exp:.98,blur:.8,on:F=>F.cat},{...CAVE,exp:.9,blur:.5,on:F=>F.cat},{...CAVE,con:.36,exp:.80,glow:.75,from:.82,blur:1.1,on:F=>F.pawAt},{...SNOWY,glow:.95,from:.7,blur:.25,on:F=>F.cat}];
const filmLook=F=>{
  const two=ren.capabilities.isWebGL2,L={level:!two?0:SMALL?1:2},size=new THREE.Vector2(),V=new THREE.Vector3(),flat=new THREE.Scene(),eye=new THREE.OrthographicCamera(-1,1,1,-1,0,1),tri=new THREE.Mesh(new THREE.PlaneGeometry(2,2));tri.frustumCulled=false;flat.add(tri);
  const pass=(fs,u)=>{const m=new THREE.ShaderMaterial({uniforms:{},depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;\n'+fs});for(const k in u)m.uniforms[k]={value:u[k]};return m};
  const DEPTH='uniform sampler2D depth;uniform float near,far,focus,blur;float zAt(vec2 p){float d=texture2D(depth,p).x;return near*far/(far-d*(far-near));}float coc(float z){return clamp(blur*(z-focus)/z*(z<focus?.55:1.)-sign(z-focus)*.05*blur,-1.,1.);}\n';
  const bright=pass('uniform sampler2D map;uniform vec2 px;uniform float from;void main(){vec3 s=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 c=min(texture2D(map,u+o*px).rgb,vec3(4.));float l=max(max(c.r,c.g),c.b),k=1./(1.+l);s+=c*smoothstep(from,from+.35,l)*k;w+=k;}gl_FragColor=vec4(s/w,1.);}',{map:null,px:new THREE.Vector2(),from:.8});
  const soft=pass('uniform sampler2D map;uniform vec2 px;void main(){vec3 s=texture2D(map,u).rgb*.227;s+=(texture2D(map,u+px*1.385).rgb+texture2D(map,u-px*1.385).rgb)*.316;s+=(texture2D(map,u+px*3.231).rgb+texture2D(map,u-px*3.231).rgb)*.0703;gl_FragColor=vec4(s,1.);}',{map:null,px:new THREE.Vector2()});
  const small=pass(DEPTH+'uniform sampler2D map;void main(){gl_FragColor=vec4(min(texture2D(map,u).rgb,vec3(3.)),coc(zAt(u))*.5+.5);}',{map:null,depth:null,near:.1,far:900,focus:8,blur:1});
  /* lens: a disc of samples; sharp things in front don't smear into what is behind them */
  const lens=pass('uniform sampler2D map;uniform vec2 px;void main(){vec4 a=texture2D(map,u);float c=a.a*2.-1.,n=.0;vec3 s=a.rgb;float w=1.,near1=0.;for(int i=1;i<40;i++){float f=float(i),r=sqrt(f/40.),q=f*2.39996;vec2 o=vec2(cos(q),sin(q))*r;vec4 t=texture2D(map,u+o*px);float d=t.a*2.-1.,k=d<c-.06?abs(d):abs(c);k=smoothstep(r-.12,r+.06,d<0.?max(-d,k):min(k,abs(d)+.02));s+=t.rgb*k;w+=k;near1+=d<-.02?k:0.;}gl_FragColor=vec4(s/w,clamp(max(abs(c),near1/14.),0.,1.));}',{map:null,px:new THREE.Vector2()});
  const last=pass(`uniform sampler2D map,lens,g1,g2,g3;uniform float useLens,exp_,con,sat,glow,vig,time,asp;uniform vec3 lo,hi;
void main(){vec3 c=texture2D(map,u).rgb;if(useLens>.5){vec4 l=texture2D(lens,u);c=mix(c,l.rgb,smoothstep(.04,.22,l.a));}
 vec3 g=texture2D(g1,u).rgb*.45+texture2D(g2,u).rgb*.35+texture2D(g3,u).rgb*.45;c=c*exp_+g*glow*(1.-.5*clamp(c,0.,1.));
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat*(1.-.42*clamp((c.b-c.r)*2.2,0.,1.)));c*=mix(lo,hi,smoothstep(.05,.75,l));
 float m=max(max(c.r,c.g),c.b);if(m>.84)c*=(.84+.16*(1.-exp(-(m-.84)/.22)))/m; // lights roll off softly
 c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),con*1.6);
 vec2 p=(u-.5)*vec2(mix(1.,asp,.35),1.);c*=1.-vig*.72*smoothstep(.22,1.15,dot(p,p)*2.3);
 c+=(fract(sin(dot(gl_FragCoord.xy+mod(time,7.)*31.,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;gl_FragColor=vec4(c,1.);}`,{map:null,lens:null,g1:null,g2:null,g3:null,useLens:0,exp_:1,con:0,sat:1,glow:.5,vig:.4,time:0,asp:1.78,lo:new THREE.Vector3(1,1,1),hi:new THREE.Vector3(1,1,1)});
  let T=null;const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,type:THREE.HalfFloatType,stencilBuffer:false,depthBuffer:false};
  const make=(w,h)=>{if(T)L.free();const d=new THREE.DepthTexture(w,h,THREE.UnsignedIntType),a=new THREE.WebGLMultisampleRenderTarget(w,h,{...o,depthBuffer:true,depthTexture:d});a.samples=SMALL?2:4;a.depthTexture=d;const t=(k,x={})=>new THREE.WebGLRenderTarget(Math.max(4,w/k|0),Math.max(4,h/k|0),{...o,...x});T={w,h,a,s:t(2),d:t(2),b:[4,10,26].map(k=>[t(k),t(k)])}};
  L.free=()=>{if(!T)return;T.a.depthTexture.dispose();for(const t of[T.a,T.s,T.d,...T.b.flat()])t.dispose();T=null};
  const go=(m,to)=>{tri.material=m;ren.setRenderTarget(to);ren.render(flat,eye)};
  let ms=0,n=0;
  /* slow device: after a second and a half of slow frames, leave out the next most costly part */
  L.pace=d=>{if(window.__manual||document.hidden)return;if(d>.3)return;ms+=d;if(++n>=45){if(ms/n>.042&&L.level>0){L.level--;L.free()}ms=n=0}};
  L.draw=(scene,cam)=>{if(!L.level){ren.setRenderTarget(null);ren.render(scene,cam);return}ren.getDrawingBufferSize(size);const w=size.x,h=size.y;if(!T||T.w!==w||T.h!==h)make(w,h);const K={...LOOK,...LOOKS[F.i]},auto=ren.autoClear;
    ren.setRenderTarget(T.a);ren.clear();ren.render(scene,cam);ren.autoClear=false;
    let from=T.a.texture;bright.uniforms.from.value=K.from;T.b.forEach(([a,b],i)=>{if(!i){bright.uniforms.map.value=from;bright.uniforms.px.value.set(1/w,1/h);go(bright,a)}else{soft.uniforms.map.value=from;soft.uniforms.px.value.set(.5/a.width,.5/a.height);go(soft,a)}
      for(let k=0;k<2;k++){soft.uniforms.map.value=a.texture;soft.uniforms.px.value.set(1/a.width,0);go(soft,b);soft.uniforms.map.value=b.texture;soft.uniforms.px.value.set(0,1/a.height);go(soft,a)}from=a.texture});
    const lensOn=L.level>1&&K.blur>0;if(lensOn){let f=F.focus||8;const who=K.on&&K.on(F);if(who){if(who.isVector3)V.copy(who);else V.setFromMatrixPosition(who.B.Head.matrixWorld);V.applyMatrix4(cam.matrixWorldInverse);f=Math.max(.3,-V.z)}
      const u=small.uniforms;u.map.value=T.a.texture;u.depth.value=T.a.depthTexture;u.near.value=cam.near;u.far.value=cam.far;u.focus.value=f;u.blur.value=K.blur;go(small,T.s);lens.uniforms.map.value=T.s.texture;lens.uniforms.px.value.set(.011*h/w,.011);go(lens,T.d)}
    const u=last.uniforms;u.map.value=T.a.texture;u.lens.value=T.d.texture;u.useLens.value=+lensOn;T.b.forEach((b,i)=>{u['g'+(i+1)].value=b[0].texture});u.exp_.value=K.exp;u.con.value=K.con;u.sat.value=K.sat;u.glow.value=K.glow;u.vig.value=K.vig;u.time.value=F.clock;u.asp.value=w/h;u.lo.value.fromArray(K.lo);u.hi.value.fromArray(K.hi);
    go(last,null);ren.autoClear=auto};
  /* beams of light and drifts of mist, put where a shot wants them: F.beams([[colour, from, to, width, strength],...]), F.mist([[x,y,z,width,height,colour,strength],...]) */
  const NOISE='float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}\n';
  const glowy=(vs,fs)=>new THREE.ShaderMaterial({uniforms:{col:{value:new THREE.Color()},k:{value:1},time:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:vs,fragmentShader:NOISE+fs});
  const cone=new THREE.CylinderGeometry(.10,1,1,40,1,true);cone.translate(0,-.5,0);const beams=[],mists=[];
  const bMat=()=>glowy('varying vec3 n,p;varying float y;void main(){y=-position.y;vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;n=normalize(normalMatrix*normalize(vec3(position.x,0.,position.z)));gl_Position=projectionMatrix*q;}','uniform vec3 col;uniform float k,time;varying vec3 n,p;varying float y;void main(){float e=pow(abs(dot(normalize(n),normalize(p))),1.6);gl_FragColor=vec4(col*k*e*mix(1.,.16,y)*smoothstep(1.,.72,y)*(.8+.4*ns(vec2(p.x*.5+time*.2,p.y*.5-time*.1))),1.);}');
  const mMat=()=>glowy('varying vec2 u;varying float z;void main(){u=uv;vec4 q=modelViewMatrix*vec4(position,1.);z=-q.z;gl_Position=projectionMatrix*q;}','uniform vec3 col;uniform float k,time;varying vec2 u;varying float z;void main(){vec2 p=u*2.-1.;float r=max(0.,1.-dot(p,p)),m=ns(u*vec2(5.,2.5)+vec2(time*.16,-time*.05))*.6+ns(u*vec2(11.,6.)-vec2(time*.22,time*.1))*.4;gl_FragColor=vec4(col*k*r*r*smoothstep(.15,.85,m)*smoothstep(.6,3.,z),1.);}');
  const slot=(pool,i,geo,mat)=>{if(!pool[i]){pool[i]=new THREE.Mesh(geo,mat());pool[i].frustumCulled=false;pool[i].renderOrder=8}return pool[i]},down=new THREE.Vector3(0,-1,0),sheet=new THREE.PlaneGeometry(1,1),q=new THREE.Vector3();
  F.beams=(list=[],scene=F.scene)=>{beams.forEach(b=>b.visible=false);list.forEach(([c,a,b,w,k],i)=>{const m=slot(beams,i,cone,bMat);if(m.parent!==scene)scene.add(m);m.visible=true;m.position.set(...a);q.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);m.scale.set(w,q.length(),w);m.quaternion.setFromUnitVectors(down,q.normalize());m.material.uniforms.col.value.set(c);m.material.uniforms.k.value=k})};
  F.mist=(list=[],scene=F.scene)=>{mists.forEach(b=>b.visible=false);list.forEach(([x,y,z,w,h,c,k],i)=>{const m=slot(mists,i,sheet,mMat);if(m.parent!==scene)scene.add(m);m.visible=true;m.position.set(x,y,z);m.scale.set(w,h,1);m.material.uniforms.col.value.set(c);m.material.uniforms.k.value=k})};
  L.tick=t=>{for(const m of[...beams,...mists])m.material.uniforms.time.value=t;for(const m of mists)m.quaternion.copy(F.cam.quaternion)};
  /* heat in the blades of her claws: from white at the tips to dull red, over the steel itself */
  L.heat=()=>{const m=glowy('varying float z;void main(){z=position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}','uniform float k;varying float z;void main(){float h=smoothstep(.19,.40,z)*k;gl_FragColor=vec4(vec3(1.5,.26,.02)*h*1.9+vec3(1.4,1.,.45)*pow(h,2.5)*2.2,1.);}');m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-2;F.heat=m.uniforms.k;F.hots=CAT.claws.map(g=>{const b=g.children[3],o=new THREE.Mesh(b.geometry,m);o.position.copy(b.position);o.quaternion.copy(b.quaternion);o.scale.copy(b.scale);o.visible=false;g.add(o);return o})};
  return L};
