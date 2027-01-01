# Skeleton: Meshy's joints, plus our own for wings, tail, ears and skirt, with clean weights for a plush body.
import re,riginfo as R
from lib import *
src=open('bake.py').read();ns={};exec("import numpy as np\n"+re.search(r"ss=lambda.*?\n",src).group(0)+src[src.index("def regions"):src.index("def length")],ns);ss,regions=ns['ss'],ns['regions']
j,b,P,N,U,I=load('kitten-fur.glb');data=[b[v['byteOffset']:v['byteOffset']+v['byteLength']] for v in j['bufferViews']]
RP=R.acc(R.j['meshes'][0]['primitives'][0]['attributes']['POSITION']);k=(P[:,1].max()-P[:,1].min());off=(P-RP*k).mean(0);print('fit to our model, worst miss',np.abs(RP*k+off-P).max().round(4))
pos={R.N[i]['name']:R.world(i)[:3,3]*k+off for i in R.j['skins'][0]['joints'] if not re.search('end|End|headfront',R.N[i]['name'])}
par={R.N[i]['name']:R.N[R.par[i]].get('name') for i in R.j['skins'][0]['joints'] if i in R.par};par={n:(par.get(n) if par.get(n) in pos else None) for n in pos}
for a in('Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot','ToeBase'):   # make left and right match
    l,r=pos['Left'+a],pos['Right'+a];m=(l+r*[-1,1,1])/2;pos['Left'+a]=m;pos['Right'+a]=m*[-1,1,1]
def add(n,p,q):pos[n]=np.array(p,float);par[n]=q
for s,c in(('Left',1),('Right',-1)):
    add(s+'Wing',(c*.13,.12,-.13),'Spine');add(s+'WingTip',(c*.44,.22,-.27),s+'Wing');add(s+'Ear',(c*.31,.74,0),'Head')
    add('Skirt'+s,(c*.22,-.13,.08),'Hips')
add('SkirtFront',(0,-.14,.30),'Hips');add('SkirtBack',(0,-.13,-.14),'Hips')
T=[(0,-.36,-.17),(0,-.50,-.22),(0,-.62,-.31),(0,-.67,-.43)]
for i,t in enumerate(T):add(f'Tail{i+1}',t,'Hips' if i==0 else f'Tail{i}')
names=list(pos);ix={n:i for i,n in enumerate(names)}
u,inv,F,A=weld(P,I);n=len(u);x,y,z=u.T;ax=np.abs(x);h,a,l,t,w=regions(u);L=(x>0)
# which part each point belongs to
head=(h>.02)|(y>.215-.12*z)&(w<.5);wing=(w>.5)&~head;tail=((t>.01)|((ax<.13)&(z<-.17)&(y<-.44)&(y>-.78)))&~head
boot=(y<-.625)&~tail;leg=((l>.01)|boot)&~tail;arm=(a>.01)&~head&~wing
skirt=(y<-.13)&~leg&~tail&~arm&~head;torso=~(head|wing|tail|leg|arm|skirt)
W=np.zeros((n,len(names)))
def put(m,**kw):
    for q,v in kw.items():W[m,ix[q]]+=np.broadcast_to(v,n)[m]
def chain(m,bones,c,cuts,soft,scale=1):   # smooth hand-over from bone to bone along c
    st=[np.ones(n)]+[ss(q-soft,q+soft,c) for q in cuts]+[np.zeros(n)]
    for i,q in enumerate(bones):W[m,ix[q]]+=((st[i]-st[i+1])*scale)[m] if np.ndim(scale) else (st[i]-st[i+1])[m]
for s,c in(('Left',1),('Right',-1)):
    me=(x*c>0)
    e=ss(.72,.84,y)*ss(.20,.30,ax);put(head&me,Head=1-e);put(head&me,**{s+'Ear':e})
    tip=ss(.34,.52,ax);root=ss(.10,.17,ax);put(wing&me,Spine=1-root);put(wing&me,**{s+'Wing':root*(1-tip),s+'WingTip':root*tip})
    d=pos[s+'Hand']-pos[s+'Arm'];ln=np.linalg.norm(d);c_=(u-pos[s+'Arm'])@(d/ln);el=(pos[s+'ForeArm']-pos[s+'Arm'])@(d/ln)
    body=1-ss(.215,.30,ax)
    chain(arm&me,[s+'Arm',s+'ForeArm',s+'Hand'],c_,[el,ln],.075,1-body*.5);put(arm&me,Spine01=body*.5)
    sl=ss(.19,.30,ax)*ss(-.10,-.02,y);put(torso&me,**{s+'Arm':sl*.85})
    sd=.5+.5*np.clip(x*c/.06,-1,1)
    for near,who in((me,s),):
        g=leg&me;up=ss(-.27,-.44,y)
        st=[1,ss(-.47,-.57,y),ss(-.69,-.77,y)]
        put(g,Hips=(1-up));o='Right' if s=='Left' else 'Left'
        for q,v in((s,sd),(o,1-sd)):put(g,**{q+'UpLeg':up*v*(1-st[1]),q+'Leg':up*v*(st[1]-st[2]),q+'Foot':up*v*st[2]})
sl=ss(.19,.30,ax)*ss(-.10,-.02,y)*.85;st=[ss(q-.05,q+.05,y) for q in(-.10,.02,.13)]
for q,v in(('Hips',1-st[0]),('Spine02',st[0]-st[1]),('Spine01',st[1]-st[2]),('Spine',st[2])):put(torso,**{q:v*(1-sl)})
ts=(-.36-y)*.75+np.maximum(0,-.17-z)*.9;print('tail run',ts[tail].min().round(2),ts[tail].max().round(2));chain(tail,['Hips','Tail1','Tail2','Tail3','Tail4'],ts,[.03,.14,.26,.38],.045)
dx,dz=x/.9,z-.07;r=np.hypot(dx,dz)+1e-6;dn=ss(-.13,-.30,y)
fw,bw,lw,rw=[np.maximum(0,q/r)**2 for q in(dz,-dz,dx,-dx)];put(skirt,Hips=1-dn,SkirtFront=fw*dn,SkirtBack=bw*dn,SkirtLeft=lw*dn,SkirtRight=rw*dn)
W/=np.maximum(W.sum(1,keepdims=True),1e-9);print('unweighted',(W.sum(1)<.5).sum(),{q:int(m.sum()) for q,m in dict(head=head,wing=wing,tail=tail,leg=leg,arm=arm,skirt=skirt,torso=torso).items()})
deg=np.asarray(A.sum(1)).ravel()[:,None];rigid=(head&(y>.26))[:,None]
for _ in range(4):W=np.where(rigid,W,.5*W+.5*(A@W)/deg)
top=np.argsort(-W,1)[:,:4];wt=np.take_along_axis(W,top,1);wt/=wt.sum(1,keepdims=True)
J=top[inv].astype('u1');WV=wt[inv].astype('<f4')
# write joints as plain upright nodes, so poses can be given as simple angles
def acc(arr,ty,ct,tg=None,**e):
    data.append(arr.tobytes());v={'buffer':0}
    if tg:v['target']=tg
    j['bufferViews'].append(v);j['accessors'].append({'bufferView':len(data)-1,'componentType':ct,'count':len(arr),'type':ty,**e});return len(j['accessors'])-1
at=j['meshes'][0]['primitives'][0]['attributes'];at['JOINTS_0']=acc(J,'VEC4',5121,34962);at['WEIGHTS_0']=acc(WV,'VEC4',5126,34962)
base=len(j['nodes'])
for q in names:j['nodes'].append({'name':q,'translation':(pos[q]-(pos[par[q]] if par[q] else 0)).tolist()})
for q in names:
    if par[q]:j['nodes'][base+ix[par[q]]].setdefault('children',[]).append(base+ix[q])
ib=np.stack([np.array([[1,0,0,0],[0,1,0,0],[0,0,1,0],[*(-pos[q]),1]]) for q in names]).astype('<f4').reshape(-1,16)
j['skins']=[{'joints':[base+i for i in range(len(names))],'inverseBindMatrices':acc(ib,'MAT4',5126),'skeleton':base+ix['Hips']}];j['nodes'][0]['skin']=0
hd=base+ix['Head']
for i in range(1,base):   # earrings, whiskers and ear tufts ride on the head and ears
    q='RightEar' if j['nodes'][i]['name']=='Earrings' else 'Head';p=base+ix[q];j['nodes'][i]['translation']=(-pos[q]).tolist();j['nodes'][p].setdefault('children',[]).append(i)
j['scenes'][0]['nodes']=[0,base+ix['Hips']]
save('kitten-rig.glb',j,data);print('joints',len(names));np.savez('rig.npz',W=W,u=u)
