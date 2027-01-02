# 2. Paint, fur, skeleton and packing. usage, after mesh.py in the same folder: python rig.py <assets folder> [crochet|nub|thug]   -> zoey.js, zoey-game.glb, texels.npz for damage.py
# The joints have the kitten's names, so js/kitten.js poses both
import sys,io,json,struct,base64,os
import numpy as np
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.ndimage import distance_transform_edt
NUB=sys.argv[2:]==['nub']   # the plush corgi (docs/characters/corgi-plush): finished colours too, and his own joints and weights, from his parts.py
THUG=sys.argv[2:]==['thug']   # the plush wolf (docs/characters/wolf-plush), made like Nub; the green of his fur mask is the hoodie, for tinting it
OWN=NUB or THUG
YARN=sys.argv[2:]==['crochet']   # the crochet model (docs/characters/zoey-crochet): colours come finished from look.py, only the joints and the packing are done here
if OWN:sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','wolf-plush' if THUG else 'corgi-plush','tools'))
if YARN:sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','zoey-crochet','tools'))
from parts import *
NAME='crochet' if YARN else 'nub' if NUB else 'thug' if THUG else 'zoey';out=sys.argv[1];m=dict(np.load('mesh.npz'));m.update(col=m['look']) if THUG else None;P,U,I,N,pos,hit=[m[k] for k in('P','U','I','N','pos','hit')];S=hit.shape[0]
q=pos[hit];C=m['col'][hit].astype(float);K=parts(q,C);x,y,z=q.T;ax=np.abs(x);c=C/255;r,g,b=c.T;lum=.3*r+.59*g+.11*b
def ns(p,seed=0):   # soft noise
    i=np.floor(p).astype(np.int64);f=p-i;f=f*f*(3-2*f);o=0
    for k in range(8):
        d=np.array([k&1,k>>1&1,k>>2&1]);h=i+d;h=(h[:,0]*73856093)^(h[:,1]*19349663)^(h[:,2]*83492791)^(seed*2654435);h=(h^(h>>13))*1274126177;o=o+((h^(h>>16))&65535)/65535.*np.prod(np.where(d,f,1-f),-1)
    return o
# ---- paint
orange=(r>g*1.35)&(g>b*1.25)&(r>.3);dark=(lum<.34)&(r>=b*.95);pink=(r>.6)&(b>g*.93)&(r>g*1.12);white=np.minimum(np.minimum(r,g),b)>.72
coat=np.array([.755,.415,.155])*(.93+.14*ns(q*30))[:,None]
k=K['wing']&(orange|dark|(r>b*1.5));c[k]=[.90,.85,.77];orange&=~k;dark&=~k
k=K['head']&(z<.13+.02*(ns(q*60)-.5))&~pink&(dark|(r>b*1.5));c[k]=coat[k];orange|=k;dark&=~k   # the back of the head is one plain panel each side
tip=ss(-.47,-.485,z+.02*ns(q*40))*K['tail'];c+=(np.array([.95,.94,.92])-c)*tip[:,None];k=tip>.5;white|=k;orange&=~k;dark&=~k
eye=(z>0)&K['head']&(np.hypot(ax-.148,y-.538)<.056)
fur=np.where((orange|dark)&~K['torso']&~K['boot']&~K['skirt']&~K['wing'],1.,0);fur[white&K['head']&(y>.25)&(z>.2)&(y<.77)]=.9;fur[K['arm']&white]=1;fur[tip>.5]=1;fur[(pink&K['head'])|eye|(y<-.60)&~K['tail']]=0
# seams: down the middle of the head, behind each ear, and inside each leg
s=np.full(len(q),9.);h=K['head']&(ax<.42);k=h&((z<.33)|(y>.77));s[k]=ax[k];k=h&(ax>.16)&(y<.71);s[k]=np.minimum(s[k],np.abs(z-.13-.03*np.sin((y+.95)*7))[k]);k=K['leg']&(y>-.65)&(y<-.45)&(z>-.2);s[k]=np.minimum(s[k],np.hypot(np.maximum(0,.05-z),ax-.19)[k])
c*=(1-.42*(fur>0)*(1-ss(0,.011,s)))[:,None];M=fur*(.10+.90*ss(.002,.024,s))
k=K['skirt'];c[k]=np.maximum(c[k],np.array([.90,.86,.79])*(.92+.08*lum[k][:,None]))   # Meshy left brown specks in the lace
k=y<-.815;v=np.clip(lum*1.2+.50,.55,.93);c[k]=(v[:,None]*[.97,1,1.04])[k]   # blades
rough=np.where(fur>0,1.,.72);rough[(r>b*1.35)&K['torso']]=.45;rough[K['boot']]=.6;rough[y<-.815]=.28;rough[eye&(lum<.3)]=.12;rough[pink&(y<.6)]=.5
fill=distance_transform_edt(~hit,return_distances=False,return_indices=True)
def image(v,size,kind,ql=86):
    a=np.zeros((S,S,v.shape[1]),'f4');a[hit]=v;im=Image.fromarray(np.clip(a[tuple(fill)]*255+.5,0,255).astype('uint8').squeeze()).resize((size,size),Image.LANCZOS);f=io.BytesIO();im.save(f,kind,**({'quality':ql} if kind=='JPEG' else {'optimize':True}));im.save(f'map-{size}-{v.shape[1]}.png');return f.getvalue()
rel=m['rel'][hit]/255.;rel[K['head']&(z<.13)|K['skirt']&(y<-.33)]=[.5,.5,1]   # Meshy's drawn head seams were carved in as well
if YARN:
    c=m['look'][hit]/255.;M=m['fuzz'][hit][:,0]/255.;M[K['skirt']|K['torso']|K['wing']]*=.6;rel=m['rel'][hit]/255.
    u_=c@[.3,.59,.11];k=K['leg']&(y>-.565)&(y<-.13)&~((c[:,0]>c[:,1]*1.3)&(c[:,1]>c[:,2]*1.2)|(u_<.3));c[k]=(np.array([.76,.44,.19])*np.clip(u_/.8,.45,1.05)[:,None]*(.92+.16*ns(q*60))[:,None])[k]   # cream patches on the thighs
    rough=np.full(len(q),.92);rough[y<-.80]=.7;rough[(z>.1)&K['head']&(np.hypot(ax-.155,y-.54)<.058)&(c.max(1)<.3)]=.12
if OWN:c=m['look'][hit]/255.;M=np.minimum(1,m['fuzz'][hit][:,0]/255./.8);rel=m['rel'][hit]/255.;rough=m['gloss'][hit][:,1]/255.
if THUG:   # his hidden places, which Meshy left dark or blank: a pale throat under the jaw, brown plush in the armpits
    w_=m['nor'][hit];l_=c@[.3,.59,.11];k=K['head']&(y<.31)&(z>.28)&(w_[:,1]<-.35)&(l_<.6);c[k]=np.array([.86,.825,.775])*(.94+.12*ns(q*26))[k][:,None];M[k]=.9;rel[k]=[.5,.5,1]
    k=K['arm']&(y>-.13)&(y<.20)&(np.sign(x)*w_[:,0]<.2)&((l_>.5)|(M<.3)|(ax<.34));c[k]=np.array([.475,.425,.395])*(.93+.14*ns(q*26))[k][:,None];M[k]=.9;rel[k]=[.5,.5,1]
    k=K['torso']&(y>-.25)&(y<.14)&(ax>.20)&(c@[.3,.59,.11]>.27)|cloth(q,C)&(c[:,0]>c[:,2]+.014);c[k]=np.array([.155,.152,.165])*(.85+.3*ns(q*150))[k][:,None];M[k]=0
if THUG:k=cloth(q,c*255)&(M<.3);print('hoodie brightness',(c[k]@[.3,.59,.11]).mean().round(3),'colour',c[k].mean(0).round(3))
colour=image(c,1536,'JPEG',83 if THUG else 88);relief=image(rel,1536 if YARN or NUB else 1024,'JPEG',85);gloss=image(np.stack([0*rough,rough,0*rough],1),1024 if NUB else 512,'JPEG',85);mask=image(np.stack([M,cloth(q,c*255)*(M<.3),0*M],1) if THUG else M[:,None],512 if YARN else 768 if THUG else 1024,'PNG')
k=slice(None,None,2);h2=hit[k,k];np.savez('texels.npz',hit=h2,pos=pos[k,k],col=m['col'][k,k])
# ---- points
tx=np.clip((U*S-.5).round().astype(int),0,S-1);near=fill[:,tx[:,1],tx[:,0]];at=lambda a:a[near[0],near[1]]
u,inv=np.unique(np.round(P,5),axis=0,return_inverse=True);inv=inv.ravel();n=len(u);F=inv[I]
def share(a):o=np.zeros((n,a.shape[1]));np.add.at(o,inv,a);return o/np.bincount(inv,minlength=n)[:,None]
# an elbow touches the waist: cut it loose, or the join would stretch when she lifts an arm
vc0=share(at(m['col']).astype(float));B=parts(u,vc0);a_=B['arm'][F];k=a_.any(1)&~a_.all(1)&(u[F][:,:,1].mean(1)<(CUT if OWN else -.035));
gone=F[k];I=I[~k];F=F[~k];dirs=lambda f:np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);have={tuple(q_) for q_ in dirs(F)};lost={tuple(q_) for q_ in dirs(gone)}
rim=[(a,b_) for a,b_ in lost if (b_,a) in have and B['arm'][a]==B['arm'][b_]];E_=np.array(rim or [(0,0)]);lab=connected_components(coo_matrix((np.ones(len(E_)),(E_[:,0],E_[:,1])),shape=(n,n)))[1];new=[];row={k_:list(v[inv]) for k_,v in B.items()}   # and close the holes: a cap in one flat colour
for l in np.unique(lab[E_[:,0]]):
    e=E_[lab[E_[:,0]]==l]
    if len(e)<3:continue
    o=u[e].mean((0,1));arm_=B['arm'][e[:,0]].mean()>.5;cv=np.flatnonzero(inv==e[np.argmin(np.abs(vc0[e[:,0]]-np.median(vc0[e[:,0]],0)).sum(1)),0])[0]
    for a,b_ in e:
        t=np.array([u[a],u[b_],o]);q_=unit(np.cross(t[1]-t[0],t[2]-t[0]));s0=len(P);P=np.vstack([P,t]);N=np.vstack([N,q_,q_,q_]);U=np.vstack([U,U[[cv]*3]]);new.append([s0,s0+1,s0+2])
        for k_ in row:row[k_]+=[B[k_][e[0,0]]]*3
print('cut',len(gone),'capped with',len(new));I=np.vstack([I,np.array(new,I.dtype).reshape(-1,3)]);tx=np.clip((U*S-.5).round().astype(int),0,S-1);near=fill[:,tx[:,1],tx[:,0]]
u,inv=np.unique(np.round(P,5),axis=0,return_inverse=True);inv=inv.ravel();n=len(u);F=inv[I];B={k_:np.zeros(n,bool) for k_ in row}
for k_ in row:B[k_][inv]=row[k_]
e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.vstack([e,e[:,::-1]]);A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)).tocsr();A.data[:]=1;deg=np.maximum(np.asarray(A.sum(1)).ravel(),1)[:,None]
def grid(v):a=np.zeros((S,S),'f4');a[hit]=v;return at(a)[:,None]
x,y,z=u.T;ax=np.abs(x);Nw=unit(share(N));r_=unit(np.stack([x,0*x+.25,z-.16],1));d_=(Nw*r_).sum(1,keepdims=True);Nw=np.where(B['skirt'][:,None],unit(Nw+1.3*np.where(d_<0,-1,1)*r_*ss(-.1,-.35,y)[:,None]),Nw);N=np.where(B['skirt'][inv][:,None]&(not(YARN or OWN)),Nw[inv],N)   # the torn lace is a jumble: light it as a smooth skirt
pos_=dict(Hips=(0,-.20,.17),Spine02=(0,-.07,.17),Spine01=(0,.05,.17),Spine=(0,.15,.18),neck=(0,.24,.18),Head=(0,.30,.18));par=dict(Hips=None,Spine02='Hips',Spine01='Spine02',Spine='Spine01',neck='Spine',Head='neck')
def add(a,p,q_):pos_[a]=p;par[a]=q_
if OWN:pos_=dict(JOINTS)
ec=u[(x>0)&(y>.74)&(ax>.2)];print('ear',ec.mean(0).round(2))
for s_,d in(('Left',1),('Right',-1)):
    for a,p,o in(('Shoulder',(.14,.14,.18),0),('Arm',(.29,.11,.19) if YARN else (.27,.10,.20),'Shoulder'),('ForeArm',(.405,-.03,.27) if YARN else (.395,-.01,.27),'Arm'),('Hand',(.475,-.11,.315) if YARN else (.456,-.066,.311),'ForeArm'),('UpLeg',(.17,-.31,.17),0),('Leg',(.18,-.455,.165),'UpLeg'),('Foot',(.18,-.655,.15),'Leg'),('Wing',(.11,.13,-.02),0),('WingTip',(.38,.26,-.10),'Wing'),('Ear',(.29,.71,float(ec[:,2].mean())),0)):
        add(s_+a,(p[0]*d,*p[1:]),s_+o if o else {'Shoulder':'Spine','UpLeg':'Hips','Wing':'Spine','Ear':'Head'}[a]) if not OWN else None
    if OWN:
        for a,o in(('Shoulder','Spine'),('Arm',s_+'Shoulder'),('ForeArm',s_+'Arm'),('Hand',s_+'ForeArm'),('UpLeg','Hips'),('Leg',s_+'UpLeg'),('Foot',s_+'Leg'),('Wing','Spine'),('WingTip',s_+'Wing'),('Ear','Head')):p=SIDE[a];add(s_+a,(p[0]*d,*p[1:]),o)
    add('Skirt'+s_,(SIDE['Skirt'][0]*d,*SIDE['Skirt'][1:]) if OWN else (.25*d,-.09,.16),'Hips')
add('SkirtFront',FRONT if OWN else (0,-.10,.42),'Hips');add('SkirtBack',BACK if OWN else (0,-.09,-.06),'Hips')
for i,t in enumerate(TAIL):add(f'Tail{i+1}',tuple(t),'Hips' if i==0 else f'Tail{i}')
pos_={a:np.array(p,float) for a,p in pos_.items()};names=list(pos_);ix={a:i for i,a in enumerate(names)};W=np.zeros((n,len(names)))
def put(m_,**kw):
    for a,v in kw.items():W[m_,ix[a]]+=np.broadcast_to(v,n)[m_]
def chain(m_,bones,t,cuts,soft,scale=1):
    st=[np.ones(n)]+[ss(a-soft,a+soft,t) for a in cuts]+[np.zeros(n)]
    for i,a in enumerate(bones):W[m_,ix[a]]+=((st[i]-st[i+1])*scale)[m_]
up_=ss(-.10,.06,y);body=dict(zip(('Hips','Spine02','Spine01','Spine'),(lambda st:(1-st[0],st[0]-st[1],st[1]-st[2],st[2]))([ss(a-.05,a+.05,y) for a in(-.08,.02,.12)])))
for s_,d in(('Left',1),('Right',-1)) if not OWN else ():
    me=x*d>0;o='Right' if d>0 else 'Left'
    e=ss(.68,.80,y)*ss(.15,.24,ax)*ss(.20,.11,np.abs(z-.20));hd=ss(.235,.30,y);put(B['head']&me,Head=(1-e)*hd,neck=(1-e)*(1-hd));put(B['head']&me,**{s_+'Ear':e})
    t=ss(.28,.46,ax);rt=ss(.09,.17,ax);put(B['wing']&me,Spine=1-rt,**{s_+'Wing':rt*(1-t),s_+'WingTip':rt*t})
    v=pos_[s_+'Hand']-pos_[s_+'Arm'];ln=np.linalg.norm(v);t=(u-pos_[s_+'Arm'])@(v/ln);el=(pos_[s_+'ForeArm']-pos_[s_+'Arm'])@(v/ln);inn=1-ss(-.03,.09,t)
    chain(B['arm']&me,[s_+'Arm',s_+'ForeArm',s_+'Hand'],t,[el,ln],.06,1-inn*.6);put(B['arm']&me,Spine=inn*.6*ss(.02,.14,y),Spine01=inn*.6*(1-ss(.02,.14,y)))
    sl=ss(.18,.27,ax)*ss(-.02,.06,y)*.45;put(B['torso']&me,**{s_+'Arm':sl},**{a:w_*(1-sl) for a,w_ in body.items()})
    lg=B['leg']&me;dn=ss(-.24,-.40,y);st=[1,ss(-.41,-.50,y),ss(-.58,-.67,y)];sd=.5+.5*np.clip(x*d/.07,-1,1);put(lg,Hips=1-dn)
    for a,v in((s_,sd),(o,1-sd)):put(lg,**{a+'UpLeg':dn*v*(1-st[1]),a+'Leg':dn*v*(st[1]-st[2]),a+'Foot':dn*v*st[2]})
if OWN:weigh(u,B,put,chain,pos_)
ROOT=TAIL[:1]+([0,0,.1] if OWN else [0,.1,.05]);run=np.full(n,-9.);best=np.full(n,9.);L0=0   # how far along the tail each point is
for a,b_ in zip(np.vstack([ROOT,TAIL]),np.vstack([TAIL,TAIL[-1:]+[.03,.02,-.2] if not OWN else TIP[None]])):
    v=b_-a;ln=np.linalg.norm(v);t=np.clip((u-a)@v/ln,0,ln);dd=np.linalg.norm(u-a-t[:,None]*v/ln,axis=1);k=dd<best;best[k]=dd[k];run[k]=(L0+t)[k];L0+=ln
cut=np.cumsum([np.linalg.norm(b_-a) for a,b_ in zip(np.vstack([ROOT,TAIL[:-1]]),TAIL)]);chain(B['tail'],['Hips','Tail1','Tail2','Tail3','Tail4'],run,cut,.05)
dx,dz=x/.95,z-.16;rr=np.hypot(dx,dz)+1e-6;dn=ss(-.07,-.22,y);f_,b_,l_,r_=[np.maximum(0,v/rr)**2 for v in(dz,-dz,dx,-dx)];None if OWN else put(B['skirt'],Hips=1-dn,SkirtFront=f_*dn,SkirtBack=b_*dn,SkirtLeft=l_*dn,SkirtRight=r_*dn)
print({a:int(v.sum()) for a,v in B.items()},'unweighted',int((W.sum(1)<.5).sum()));W/=np.maximum(W.sum(1,keepdims=True),1e-9)
stiff=(B['head']&(y>.24)|B['boot']&(y<-.745) if NUB else B['head']&(y>.44)|B['boot']&(y<-.735) if THUG else B['head']&(y>.33)|B['boot']&(y<-.70))[:,None]
for _ in range(4):W=np.where(stiff,W,.5*W+.5*(A@W)/deg)
top=np.argsort(-W,1)[:,:4];wt=np.take_along_axis(W,top,1);wt/=wt.sum(1,keepdims=True);w8=np.floor(wt*255+.5).astype(int);w8[:,0]+=255-w8.sum(1)
# fur: how long, and which way it lies: down the body, and back from the nose on the face
L=share(grid(M))[:,0];L=np.where(L>.02,.0075 if YARN else .0175 if NUB else .019 if THUG else .0215,0);D=np.array([0,-.75,-.1])+1.5*(np.stack([ns(u*9+a) for a in(3,23,43)],1)-.5);f=(B['head']&(z>.2))[:,None];D=D+f*unit(u-np.array([0,.38,.5] if NUB else [0,.48,.58] if THUG else [0,.45,.45]))*.9;D-=(D*Nw).sum(1,keepdims=True)*Nw
for _ in range(3):D=D*.4+.6*(A@D)/deg;D-=(D*Nw).sum(1,keepdims=True)*Nw
fur4=np.c_[unit(D)*.8,L][inv].astype('<f4')
# ---- file
data=[];j=dict(asset=dict(version='2.0',generator='zoey/tools/rig.py'),scene=0,bufferViews=[],accessors=[],buffers=[{}])
def acc(a,ty,ct,tg=None,**e_):
    data.append(a.tobytes());j['bufferViews'].append(dict(buffer=0,**({'target':tg} if tg else {})));j['accessors'].append(dict(bufferView=len(data)-1,componentType=ct,count=len(a) if ty!='SCALAR' else a.size,type=ty,**e_));return len(j['accessors'])-1
def pic(d_):data.append(d_);j['bufferViews'].append(dict(buffer=0));return dict(bufferView=len(data)-1,mimeType='image/jpeg')
n8=np.c_[np.round(N*127),np.zeros(len(N))].astype('i1');assert len(P)<65536
attr=dict(POSITION=acc(P.astype('<f4'),'VEC3',5126,34962,min=P.min(0).tolist(),max=P.max(0).tolist()),NORMAL=acc(N.astype('<f4'),'VEC3',5126,34962),TEXCOORD_0=acc(U.astype('<f4'),'VEC2',5126,34962),JOINTS_0=acc(top[inv].astype('u1'),'VEC4',5121,34962),WEIGHTS_0=acc(w8[inv].astype('u1'),'VEC4',5121,34962,normalized=True),_FUR=acc(fur4,'VEC4',5126,34962))
ids=acc(I.astype('<u2').ravel(),'SCALAR',5123,34963);j['images']=[pic(relief),pic(colour),pic(gloss)];j['samplers']=[dict(magFilter=9729,minFilter=9987)];j['textures']=[dict(sampler=0,source=i) for i in range(3)]
j['materials']=[dict(name=NAME.title(),doubleSided=True,normalTexture=dict(index=0),pbrMetallicRoughness=dict(baseColorTexture=dict(index=1),metallicRoughnessTexture=dict(index=2)))];j['meshes']=[dict(name=NAME.title(),primitives=[dict(attributes=attr,indices=ids,material=0)])]
j['nodes']=[dict(name='Body',mesh=0,skin=0)]+[dict(name=a,translation=(pos_[a]-(pos_[par[a]] if par[a] else 0)).tolist()) for a in names]
for a in names:
    if par[a]:j['nodes'][1+ix[par[a]]].setdefault('children',[]).append(1+ix[a])
ib=np.stack([np.array([[1,0,0,0],[0,1,0,0],[0,0,1,0],[*(-pos_[a]),1]]) for a in names]).astype('<f4').reshape(-1,16);j['skins']=[dict(joints=[1+i for i in range(len(names))],inverseBindMatrices=acc(ib,'MAT4',5126),skeleton=1)];j['scenes']=[dict(nodes=[0,1])]
bn=b''
for v,d_ in zip(j['bufferViews'],data):bn+=b'\0'*(-len(bn)%4);v['byteOffset']=len(bn);v['byteLength']=len(d_);bn+=d_
bn+=b'\0'*(-len(bn)%4);j['buffers'][0]['byteLength']=len(bn);js=json.dumps(j,separators=(',',':')).encode();js+=b' '*(-len(js)%4);glb=struct.pack('<4sII',b'glTF',2,28+len(js)+len(bn))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(bn),b'BIN\0')+bn
open(NAME+'-game.glb','wb').write(glb);e_=lambda v:base64.b64encode(v).decode()
open(out+'/'+NAME+'.js','w').write('/* generated by docs/characters/zoey/tools/rig.py: '+('crochet Zoey, rigged, and where loose fibres stand out' if YARN else 'Nub the plush corgi, rigged, and his fur mask' if NUB else 'the plush wolf, the opponents, rigged, with his fur mask (red) and his hoodie (green)' if THUG else 'Zoey, rigged, and her fur mask')+' */\nKITTEN.more.'+NAME+'={glb:"'+e_(glb)+'",mask:"data:image/png;base64,'+e_(mask)+'"};\n')
print('joints',len(names),'glb MB',round(len(glb)/1e6,2),'pictures KB',[len(v)//1024 for v in(relief,colour,gloss,mask)]);np.savez('dbg.npz',W=W,u=u,F=F,names=names)
