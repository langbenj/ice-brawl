/* ---------- faces: expressions and where they look ----------
   The models' faces are painted on and do not move, so this bends and paints them in the shaders of the body and the fur: eyelids, brows and a mouth that opens,
   all laid out in the model's own x and y as seen from the front (FACES). Only a look, like everything in kitten.js.
   What a face does: a move or a state has its own expression (`mien`), and things that happen (`emote`: a hit, a knockout, a star) take over for a moment.
   Where the head turns: `gazeOf` picks something worth watching; `turnHead` is called by poseCat. A hit also jolts the head (`jolt`) */

/* eye: middle and half size. brow: height, half length; mouth: where the corners are (x), its height, the lowest point of the nose, the biggest opening.
   neck: the bare strip under the collar, seen when the head turns, is lit like the fur round it. own: the face has a sculpted mouth and brows (the wolf), which are bent instead of painted */
/* its own random numbers, so that faces never change how a fight goes */
let faceSeed=7;const faceRnd=(a=0,b=1)=>{faceSeed=(faceSeed*16807)%2147483647;return a+(b-a)*faceSeed/2147483647};
const FACES={zoey:{eye:[.145,.537,.044,.044],brow:[.622,.050],mouth:[.052,.372,.428,.085],ink:[.20,.09,.07],line:[.42,.24,.24]},
  crochet:{eye:[.152,.531,.046,.046],brow:[.622,.050],mouth:[.055,.368,.425,.085],ink:[.20,.09,.07],line:[.16,.09,.08]},
  nub:{eye:[.200,.430,.038,.050],brow:[.525,.050],mouth:[.075,.282,.338,.095],ink:[.40,.24,.13],line:[.20,.11,.09],neck:1},
  kitten:{eye:[.165,.495,.070,.068],brow:[.600,.060],mouth:[.050,.345,.392,.085],ink:[.34,.18,.08],line:[.40,.24,.22]},
  thug:{own:1,eye:[.142,.582,.050,.050],brow:[.660,.080],mouth:[.150,.400,.400,.10],ink:[.2,.2,.2],line:[.15,.09,.09]}};
/* an expression: lid 0 open to 1 shut (wink: how much more the left one is open), low: the lower lid comes up, tilt: lids slant inwards, angry; wide: eyes grow.
   brow: shown, up, and slant (1 angry, -1 worried). smile -1 to 1, open 0 to 1, teeth 0 to 1. Shut eyes are a sewn line: arc 1 is ^ ^, -1 asleep, and wince 1 is > < */
const EXK=['lid','wink','low','tilt','wide','brow','up','slant','smile','open','teeth','arc','wince'],MIEN={};
for(const[k,o]of Object.entries({calm:{},
  keen:{brow:1,slant:.55,up:-.15,lid:.10,tilt:.35},
  fierce:{brow:1,slant:1,up:-.45,lid:.24,tilt:.75,low:.12,smile:-.55,open:.55,teeth:1},
  shout:{brow:1,slant:1,up:-.2,lid:.12,tilt:.7,smile:-.15,open:.95},
  brace:{brow:1,slant:.8,up:-.5,lid:.34,tilt:.5,low:.30,smile:-.35,open:.34,teeth:1},
  hurt:{brow:1,slant:.9,up:-.35,lid:1,wince:1,smile:-.9,open:.62,teeth:1},
  sting:{brow:1,slant:.5,up:-.1,lid:1,wink:.75,wince:1,smile:-.75,open:.38,teeth:1},
  dazed:{brow:1,slant:-.8,up:.25,lid:.52,tilt:-.3,smile:-.5,open:.30},
  out:{brow:1,slant:-.6,up:.1,lid:1,arc:-1,smile:-.45,open:.22},
  tired:{brow:1,slant:-.8,up:0,lid:.40,tilt:-.45,smile:-.55,open:.34},
  panic:{brow:1,slant:-.9,up:.9,wide:1,smile:-.5,open:1},
  glad:{brow:1,slant:-.15,up:.7,low:.28,wide:.3,smile:1,open:.45},
  joy:{brow:1,slant:-.15,up:.65,lid:1,arc:1,smile:1,open:.95},
  grin:{brow:1,slant:.75,up:.1,lid:.22,tilt:.5,low:.32,smile:1,open:.42,teeth:1},
  smirk:{brow:1,slant:.5,up:.15,lid:.20,wink:.1,tilt:.3,low:.15,smile:.8}}))MIEN[k]=EXK.map(n=>o[n]||0);

const FACE_GLSL=`uniform vec4 fx[4];uniform vec4 fEye,fMouth;uniform vec3 fBrow;
#define F_LID fx[0].x
#define F_WINK fx[0].y
#define F_LOW fx[0].z
#define F_TILT fx[0].w
#define F_WIDE fx[1].x
#define F_BROW fx[1].y
#define F_UP fx[1].z
#define F_SLANT fx[1].w
#define F_SMILE fx[2].x
#define F_OPEN fx[2].y
#define F_TEETH fx[2].z
#define F_ARC fx[2].w
#define F_WINCE fx[3].x
`;
/* bends the face itself: eyes grow, cheeks and corners of the mouth go up or down, the jaw drops. On the wolf also his brows, and all of it further */
const FACE_BEND=FACE_GLSL+`vec3 faceBend(vec3 p){float front=smoothstep(.16,.30,p.z)*step(.08,p.y),s=p.x<0.?-1.:1.,ax=abs(p.x),own=fBrow.z;if(front<=0.)return vec3(0.);vec3 o=vec3(0.);
vec2 e=vec2(ax,p.y)-fEye.xy;float ne=exp(-dot(e,e)/(fEye.z*fEye.z*3.2));o.xy+=vec2(e.x*s,e.y)*ne*F_WIDE*.34;
vec2 c=vec2(ax-fMouth.x-.03,p.y-fMouth.y-.015);float nc=exp(-dot(c,c)/.0075),pull=F_SMILE;
if(own>.5)pull=F_SMILE>0.?F_SMILE*.35:F_SMILE*1.8;
o.y+=pull*nc*mix(.022,.060,own);o.x+=s*nc*abs(F_SMILE)*mix(.010,.022,own);o.z+=max(F_SMILE,0.)*nc*.016;
float jaw=smoothstep(fMouth.y+.005-.045*own,fMouth.y-.05-.045*own,p.y)*smoothstep(.34,.20,ax)*smoothstep(.20,.36,p.z);o.y-=jaw*F_OPEN*mix(.030,.070,own);
if(own>.5){vec2 b=vec2(ax-.125,p.y-fBrow.x);float nb=exp(-b.x*b.x/.011-b.y*b.y/.0042);float sl=F_SLANT<0.?F_SLANT*1.5:F_SLANT*.35;o.y+=nb*(F_UP*.040+sl*clamp(b.x/.08,-1.,1.)*.050);o.z+=nb*.010*abs(F_UP);}
return o*front;}`;
/* paints it, larger and bolder the smaller the skater is on screen (vFar), as from the fight camera a face is only a few dots: rgb and how much of it covers what was there. shave: hair stays out of it (eyes and mouth; the brows are in the hair) */
const FACE_PAINT=FACE_GLSL+`uniform vec3 fLid,fInk,fLine,fMuzzle;
float fSeg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
void fLay(inout vec4 o,vec3 c,float a){o=vec4(mix(o.rgb,c,a/max(a+o.a*(1.-a),1e-4)),a+o.a*(1.-a));}
vec4 facePaint(vec3 p,out float shave){vec4 o=vec4(0.);shave=0.;if(p.z<.2||p.y<.1||p.y>.8)return o;float s=p.x<0.?-1.:1.,ax=abs(p.x),aa=max(fwidth(p.y),fwidth(p.x))*.8+.0012,own=fBrow.z;
// eyelids
vec2 big=fEye.zw*(1.+.35*vFar*clamp(F_LID*1.5,0.,1.)),q=(vec2(ax,p.y)-fEye.xy)/big;float qa=aa/big.y,l=length(q);
if(l<1.5){float lid=clamp(F_LID-(s>0.?F_WINK:0.),0.,1.),in1=1.-smoothstep(1.10-qa,1.10+qa,l),shut=smoothstep(.86,.97,lid);
  float up=mix(1.25,-1.2,lid)+F_TILT*q.x*.75*(1.-shut)-.22*(1.-q.x*q.x)*(1.-2.*lid)*step(.01,lid),dn=-1.25+F_LOW*1.15+.25*F_LOW*(1.-q.x*q.x);
  float a=max(smoothstep(up-qa,up+qa,q.y)*step(.01,lid),smoothstep(dn+qa,dn-qa,q.y)*step(.01,F_LOW)),near=min(abs(q.y-up)+step(lid,.01)*9.,abs(q.y-dn)+step(F_LOW,.01)*9.);
  fLay(o,fLid*mix(1.12,1.45,smoothstep(-.9,.9,q.y)),a*in1);
  fLay(o,fInk*.55,(1.-smoothstep(.10,.10+qa*1.5,near))*in1*(1.-shut));
  if(shut>0.){float y=F_ARC*(.42-.95*q.x*q.x),arc=abs(q.y-y)/sqrt(1.+3.6*q.x*q.x*F_ARC*F_ARC),d=arc+step(1.,abs(q.x))*9.;
    float v=min(fSeg(q,vec2(.95,.72),vec2(-.72,0.)),fSeg(q,vec2(.95,-.72),vec2(-.72,0.)));d=mix(d,v,step(.5,F_WINCE));fLay(o,fInk*.5,(1.-smoothstep(.17,.17+qa*1.5,d))*shut);}
  shave=max(shave,max(in1*max(a,shut),0.));}
// brows: strokes in the coat
if(own<.5&&F_BROW>.01){vec2 m=vec2(fEye.x+.006,fBrow.x+F_UP*.022+.016*vFar),d=vec2(fBrow.y*(1.+.2*vFar),F_SLANT*(.022+.014*vFar));float t=clamp(dot(vec2(ax,p.y)-m,d)/dot(d,d),-1.,1.);vec2 on=m+d*t+vec2(0.,.010*(1.-t*t)*(1.-.6*max(F_SLANT,0.)));
  fLay(o,fInk,(1.-smoothstep(-aa,aa,length(vec2(ax,p.y)-on)-(.0135-.0045*t)*(1.+.6*vFar)))*F_BROW);}
// mouth
float on=own>.5?0.:smoothstep(.04,.22,abs(F_SMILE)+F_OPEN);
if(on>0.){float W=fMouth.x*(1.+.45*vFar)*(1.12+.55*F_OPEN+.35*max(F_SMILE,0.)),u=ax/W,H=fMouth.x*.62*(1.+.45*vFar),c0=fMouth.y-.004,yc=c0+F_SMILE*H*(u*u-.45)+F_OPEN*.014;
  vec2 er=vec2(ax/(fMouth.x*1.45),(p.y-fMouth.y+.005)/.042);float wipe=(1.-smoothstep(.8,1.1,length(er)))*step(p.y,fMouth.z-.008);fLay(o,fMuzzle,wipe*on);
  float round1=sqrt(max(0.,1.-u*u)),yl=yc-F_OPEN*fMouth.w*(1.+.25*vFar)*mix(round1,pow(round1,.45),F_TEETH)*mix(1.,1.05,F_TEETH),inside=step(u,1.)*smoothstep(-aa,aa,yc-p.y)*smoothstep(-aa,aa,p.y-yl);
  float edge=u<1.?min(abs(p.y-yc),F_OPEN>.02?abs(p.y-yl):9.):length(vec2(ax-W,p.y-c0-F_SMILE*H*.55-F_OPEN*.014)),slope=1.+1.2*abs(F_SMILE)*u;
  float stem=ax+step(fMouth.z,p.y)*9.+step(p.y,yc)*9.;
  if(inside>0.){vec3 deep=vec3(.20,.10,.13);vec2 tg=vec2(ax/(W*.62),(p.y-yl)/max(F_OPEN*fMouth.w*.52,.001));vec3 m=mix(deep,vec3(.86,.50,.52),1.-smoothstep(.85,1.,length(tg)));
    float gap=min(abs(fract(ax/.026+.5)-.5)*.026,abs(p.y-(yc+yl)*.5));vec3 tooth=mix(vec3(.97,.95,.90),vec3(.66,.58,.55),(1.-smoothstep(.0008,.0024+aa*.3,gap))*clamp(1.4-aa/.005,0.,1.));fLay(o,mix(m,tooth,step(.5,F_TEETH)),inside*on);}
  fLay(o,fLine,(1.-smoothstep(.0034,.0034+aa*1.2,min(edge/slope,stem)))*on);
  shave=max(shave,max(inside,(1.-smoothstep(.008,.014,min(edge,stem)))*.7)*on);}
return o;}`;
/* add all that to a body and its fur. Each copy has its own expression */
function growFace(c){const F=FACES[c.model];if(!F)return;const v=a=>({value:new THREE.Vector3(...a)}),ex=new Float32Array(16),
    u={fx:{value:ex},fEye:{value:new THREE.Vector4(...F.eye)},fMouth:{value:new THREE.Vector4(...F.mouth)},fBrow:v([...F.brow,F.own||0]),fLid:v([.8,.5,.2]),fInk:v(F.ink),fLine:v(F.line),fMuzzle:v([.9,.9,.88])};
  const wrap=(m,paint)=>wrapMat(m,m.customProgramCacheKey()+' face'+(F.neck||0),u,p=>{
    p.vertexShader=p.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vFace;varying float vFar;\n'+FACE_BEND).replace('#include <skinning_vertex>','vFace=position;vFar=1.-smoothstep(.10,.24,projectionMatrix[1][1]/distance(cameraPosition,modelMatrix[3].xyz));transformed+=faceBend(position);\n#include <skinning_vertex>');
    p.fragmentShader=p.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vFace;varying float vFar;\n'+FACE_PAINT).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n{float shave;vec4 P=facePaint(vFace,shave);'+paint+'}')});
  wrap(c.body.material,'diffuseColor.rgb=mix(diffuseColor.rgb,P.rgb,P.a);roughnessFactor=mix(roughnessFactor,1.,P.a);'+(F.neck?'{float n=smoothstep(.06,.10,vFace.y)*smoothstep(.27,.20,vFace.y)*smoothstep(-.20,-.12,vFace.z)*step(vFace.z,.32);diffuseColor.rgb=mix(diffuseColor.rgb,fMuzzle*2.3,n*.9);}':''));
  wrap(c.fur.shell.material,'if(shave*(.35+vLayer)>.5)discard;diffuseColor.rgb=mix(diffuseColor.rgb,P.rgb*(.75+.45*vLayer),P.a);');
  c.face={ex,u,to:MIEN.calm,blink:faceRnd(1,4),x:0,y:0,z:0,next:0,side:0,was:'free',shake:0}}
/* lids and muzzle take their colours from the coat itself, so they fit every skin: the average just outside the eyes and next to the mouth */
function faceTone(c){const f=c.face,map=c.body.material.map;if(!f||!map||!map.image)return;let t=map.faceTone;
  if(!t){const F=FACES[c.model],im=map.image,k=document.createElement('canvas'),N=k.width=k.height=512,x=k.getContext('2d');x.drawImage(im,0,0,N,N);const D=x.getImageData(0,0,N,N).data,g=c.body.geometry.attributes,P=g.position,U=g.uv,sum=[[0,0,0,0],[0,0,0,0]];
    for(let i=0;i<P.count;i++){const X=Math.abs(P.getX(i)),Y=P.getY(i);if(P.getZ(i)<.25)continue;const a=(X-F.eye[0])/F.eye[2],b=(Y-F.eye[1])/F.eye[3],l=hyp(a,b),q=l>1.35&&l<2.3&&a>-.3&&b>-.4?0:X<F.mouth[0]*2&&X>F.mouth[0]*1.1&&Math.abs(Y-F.mouth[1])<.05?1:-1;if(q<0)continue;
      const px=((U.getX(i)%1+1)%1*N|0)%N,py=((U.getY(i)%1+1)%1*N|0)%N,o=(py*N+px)*4,s=sum[q];if(q===1&&D[o]<110)continue;s[0]+=D[o];s[1]+=D[o+1];s[2]+=D[o+2];s[3]++}
    t=map.faceTone=sum.map((s,i)=>s[3]?s.slice(0,3).map(v=>v/s[3]/255):i?[.9,.9,.88]:[.7,.5,.3])}
  f.u.fLid.value.fromArray(t[0]);f.u.fMuzzle.value.fromArray(t[1])}

/* ---------- feelings ----------
   emote(S,k,t): S feels k for t seconds of the fight. A stronger feeling isn't cut short by a weaker one. look: whom they look at meanwhile */
const FEEL={keen:0,glad:1,smirk:1,grin:2,sting:2,panic:2,joy:3,laugh:3,hurt:4};
function emote(S,k,t,look){if(!S||S.em&&S.emT>G.time&&FEEL[S.em]>FEEL[k])return;S.em=k;S.emT=G.time+t;S.em0=G.time;if(look!==undefined){S.gaze=look;S.gazeT=S.emT+.3}}
/* a hit: whoever takes it grimaces and looks at who did it, and whoever landed a hard one enjoys it */
function feelHit(v,src,dmg,down,dead){const share=dmg/v.K.hp,hard=down||dmg>=14;
  emote(v,hard||share>.2?'hurt':'sting',hard?.9+Math.min(.8,dmg*.02):.55,src&&src!==v?src:undefined);
  if(src&&src!==v&&!src.dead&&(hard||dead))emote(src,dead||dmg>=24?'joy':'grin',dead?2.6:dmg>=24?1.5:1.1,v);
  if(v===G.P){if(down||dead)for(const f of G.foes)if(f!==src&&!f.dead)emote(f,'laugh',dead?4:1.5,v)}
  else if(dead)for(const f of G.foes)if(f!==v&&!f.dead)emote(f,'panic',.9,v)}
/* a hit from (dx,dz) throws the head about: it stays behind for a moment, then wobbles back */
function jolt(S,dx,dz,n){const c=S.cat;if(!c)return;const a=c.yaw,f=dx*Math.sin(a)+dz*Math.cos(a),r=dx*Math.cos(a)-dz*Math.sin(a),k=clamp(n*.35,2.5,9);for(const[q,w]of[['headX',-f*k],['headZ',r*k]])(c.sp[q]||(c.sp[q]={x:0,v:0})).v+=w}
/* the face for what they are doing */
function mien(S){const st=S.st,me=S===G.P,em=S.em&&S.emT>G.time?S.em:'';
  if(S.sunk)return'panic';if(S.dead)return G.time-(S.em0||0)<.7?'hurt':'out';
  if(S.dog||st==='held')return'panic';
  if(em==='hurt'||em==='sting')return em;
  if(st==='down')return S.t0-S.t<.6?'hurt':'dazed';if(st==='hit')return S.t0>1.5?'dazed':'hurt';
  if(st==='super'){const m=SHOW[S.sn].m;return m==='whirl'||m==='bow'?me?'joy':'grin':m==='backflip'||m==='cartwheel'?'glad':'shout'}
  if(em)return em==='laugh'?'joy':em;
  if(st==='counter')return'grin';if(S.brace>0)return'brace';
  if(st==='camel'||st==='sweep'||st==='throw'||st==='axel')return'shout';
  if(st==='wind'||st==='check'||st==='grab'||st==='spiral'||st==='spin'||st==='coil')return'fierce';
  if(st==='wob')return S.out?'glad':'dazed';if(st==='land')return'glad';
  if(S.fire>0)return me?'grin':'glad';
  if(S.hp<S.K.hp*.3)return'tired';
  if(!me)return S.hunt||S.item?'grin':'smirk';
  return G.foes.some(e=>!e.dead&&hyp(e.x-S.x,e.z-S.z)<(S.cat.face.to===MIEN.keen?6.5:5))?'keen':'calm'}
/* every frame, in real time, so that a grimace is there while the fight stands still on a hit */
function faceStep(S,dt){const c=S.cat,f=c&&c.face;if(!f)return;const k=mien(S),to=f.to=MIEN[k],q=1-Math.exp(-dt*(k==='hurt'||k==='sting'?38:k==='panic'?24:13));
  for(let i=0;i<13;i++){const snap=i>10; // which way a shut eye is sewn changes at once, while it can't be seen
    if(snap){if(to[0]>.9)f.ex[i]=to[i]}else f.ex[i]+=(to[i]-f.ex[i])*q}
  if(to[9]>.05)f.ex[10]=to[10]; // teeth or tongue: never half of each
  /* blinking, when nothing else is going on with the eyes */
  f.blink-=dt;if(f.blink<-.13)f.blink=faceRnd(1.6,4.8);if(f.blink<0&&to[0]<.6){f.ex[0]+=(1-f.ex[0])*Math.min(1,dt*45);f.ex[11]=-.5;f.ex[12]=0}}
function faceOff(c){if(c&&c.face){c.face.ex.fill(0);c.face.to=MIEN.calm}}

/* ---------- where they look ---------- */
const GAZE={free:1,enter:.5,wind:.55,land:.8,wob:.5,throw:.5,grab:.6,coil:0};
function gazeOf(S){const P=G.P,f=S.cat.face,me=S===P;
  if(S.gaze&&S.gazeT>G.time)return S.gaze;
  for(const q of shots)if(q.by!==S&&hyp(q.x-S.x,q.z-S.z)<11)return q;
  if(typeof DOG!=='undefined'&&DOG&&hyp(DOG.x-S.x,DOG.z-S.z)<14)return DOG;
  const live=me?G.foes.filter(e=>!e.dead):P.dead?[]:[P];let b=null,bd=99;for(const e of live){const d=hyp(e.x-S.x,e.z-S.z)-(e.st==='wind'?4:0)-(f.at===e?1.2:0);if(d<bd){bd=d;b=e}}
  if(b&&bd<6)return b;
  /* nobody close: look round, now at them, now at something on the ice, now up at the crowd */
  if(c_t(S)>f.next){f.next=c_t(S)+faceRnd(.9,2.4);const r=faceRnd(),on=[...stars,...items.filter(q=>q.down)].sort((a,c)=>hyp(a.x-S.x,a.z-S.z)-hyp(c.x-S.x,c.z-S.z))[0];
    f.idle=b&&r<(me?.55:.75)?b:on&&r<.8?on:r<.9?{rel:faceRnd(-.9,.9),up:faceRnd(.05,.4)}:null}
  const i=f.idle;return i&&(i.dead||i.g&&!i.g.parent)?null:i}
const c_t=S=>S.cat.t;
/* adds to the head and neck angles in `o` (from catPose). face: the way the body faces, lean: how far it leans forward */
function turnHead(S,o,face,dt){const c=S.cat,f=c.face;if(!f)return;let w=S.brace>0?.35:S.dog||S.sunk||S.dead?0:GAZE[S.st]||0,yaw=0,tip=0,roll=0;if(c.back.on||c.back.a)w=0;const t=G.time,em=S.em&&S.emT>t?S.em:'',g=w?gazeOf(S):null;f.at=g;
  if(g){if(g.rel!=null){yaw=g.rel;tip=-g.up}else{const dx=g.x-S.x,dz=g.z-S.z,d=hyp(dx,dz);if(d>.3){let a=angD(face,Math.atan2(dx,dz));if(Math.abs(a)>2.5&&f.side)a=Math.abs(a)*f.side;f.side=Math.sign(a);yaw=clamp(a,-1.15,1.15);const h=g.K&&g.K.s?(g.y||0)+(g.st==='down'||g.dead?.5:1.5*g.K.s):g===DOG?4:(g.y||0)+.6;tip=clamp(Math.atan2(1.5*S.K.s+S.y-h,d),-.45,.55)}}}
  const q=1-Math.exp(-dt*(em?13:8));f.y+=(yaw*w-f.y)*q;f.x+=(tip*w*.8-f.x)*q;
  /* gestures: nodding with pleasure, laughing with the head thrown back, shaking it off after a fall, heavy breathing when nearly out */
  let gx=0,gy=0;const k=t-(S.em0||0);if(w){if(em==='joy'){gx=-.16+Math.sin(k*13)*.17;roll=Math.sin(k*6.5)*.20}else if(em==='laugh'){gx=-.30+Math.abs(Math.sin(k*12))*.26;roll=Math.sin(k*5)*.10}else if(em==='grin'){gx=Math.sin(k*9)*.10;roll=.14*(f.side||1)}else if(em==='glad'){gx=-.12+Math.sin(k*12)*.10;roll=Math.sin(k*9)*.13}}
  if(f.was==='down'&&S.st==='free')f.shake=.6;f.was=S.st;if(f.shake>0){f.shake-=dt;gy=Math.sin(f.shake*34)*.5*clamp(f.shake/.4,0,1)*(w?1:0)}
  if(!em&&S.hp<S.K.hp*.3&&S.st==='free')gx+=.10+Math.sin(t*6)*.06;
  if(!em&&w)roll+=Math.sin(c.t*.8+S.orb)*.05-f.y*.10;
  const H=o.Head,N=o.neck||(o.neck=[0,0,0]);if(w&&g){H[1]*=1-.7*w}
  H[0]+=f.x*.75+gx;H[1]+=f.y*.72+gy;H[2]+=roll;N[0]+=f.x*.25;N[1]+=f.y*.28}
