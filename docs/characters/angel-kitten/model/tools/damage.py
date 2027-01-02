# Paint the kitten's damage once, in 3D, for every skin. Each pixel holds the damage level (0 to 1) at which something happens there:
# red = it tears open, green = a patch or its stitches show, blue = the fur round it gets short. usage: python damage.py <out folder> [zoey|crochet]
# For Zoey and crochet Zoey, run it in the folder where docs/characters/zoey/tools/rig.py left texels.npz
import sys,re,io,json,base64
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
YARN=sys.argv[2:]==['crochet'];ZOEY=YARN or sys.argv[2:]==['zoey']
if ZOEY:
    import pathlib;sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[3]/('zoey-crochet' if YARN else 'zoey')/'tools'));import parts as Q
    d=np.load('texels.npz');hit=d['hit'];P=d['pos'][hit];n=len(P);x,y,z=P.T;ax=np.abs(x);ss=Q.ss;K=Q.parts(P,d['col'][hit]);head,wing,tail,arm,boot,skirt=[K[k] for k in('head','wing','tail','arm','boot','skirt')];leg=K['leg']&(y<-.40)
else:
    src=open('bake.py').read();ns={};exec("import numpy as np\n"+re.search(r"ss=lambda.*?\n",src).group(0)+src[src.index("def regions"):src.index("def length")],ns);ss,regions=ns['ss'],ns['regions']
    d=np.load('texels.npz');hit=d['hit'];P=d['pos'][hit];T=d['T'][hit];n=len(P);x,y,z=P.T;ax=np.abs(x)
    h,a,l,t,w=regions(P);tail=(t>.01)|((ax<.13)&(z<-.17)&(y<-.44)&(y>-.78))
    head=(h>.02)|(y>.215-.12*z)&(w<.5);wing=(w>.5)&~head;boot=(y<-.625)&~tail;leg=((l>.01)|boot)&~tail;arm=(a>.01)&~head&~wing
    skirt=(y<-.19)&~leg&~tail&~arm&~head
MID_Z=.16 if ZOEY else .03;SKIRT_Z=.16 if ZOEY else .07;SOLE=-.815 if ZOEY else -.80
def noise(p,seed=0):
    i=np.floor(p).astype(np.int64);f=p-i;f=f*f*(3-2*f);o=0
    def H(j):
        m=(j[...,0]*73856093)^(j[...,1]*19349663)^(j[...,2]*83492791)^(seed*2654435);m=(m^(m>>13))*1274126177;return((m^(m>>16))&65535)/65535.
    for c in range(8):
        k=np.array([c&1,c>>1&1,c>>2&1]);o=o+H(i+k)*np.prod(np.where(k,f,1-f),-1)
    return o
jag=.80*(noise(P*24,3)-.5)+.14*(noise(P*75,4)-.5)
R=np.ones(n);G=np.ones(n);B=np.ones(n);C=np.zeros((n,3))+[38,32,30]
THREAD=(34,28,30)
def frame(view,u,v,rot=0,only=None):   # the spot you hit looking along an axis, and the plane touching it
    ax_,s={'front':(2,1),'back':(2,-1),'top':(1,1),'left':(0,1),'right':(0,-1)}[view];o=[2,1] if ax_==0 else [i for i in range(3) if i!=ax_]
    m=np.hypot(P[:,o[0]]-u,P[:,o[1]]-v)<.02
    if only is not None:m&=only
    i=np.flatnonzero(m)[np.argmax(P[m][:,ax_]*s)];p=P[i]
    near=np.linalg.norm(P-p,axis=1)<.06;q=P[near&(only if only is not None else True)];c=q-q.mean(0);N=np.linalg.svd(c.T@c)[0][:,2];N*=np.sign(N[ax_]*s)
    A=np.cross([0,1,0] if view!='top' else [0,0,-1],N);A/=np.linalg.norm(A);D=np.cross(N,A);r=np.radians(rot);A,D=A*np.cos(r)+D*np.sin(r),D*np.cos(r)-A*np.sin(r)
    e=P-p;return p,N,A,e@A,e@D,np.abs(e@N)
# [front, back, left, right] share of each spot; where there is no rip it goes by the direction from the middle
q=np.stack([x,z-MID_Z],1)**2;S4=np.stack([q[:,1]*(z>MID_Z),q[:,1]*(z<=MID_Z),q[:,0]*(x>0),q[:,0]*(x<=0)],1)+.001;S4/=S4.sum(1,keepdims=True);KEY=np.full(n,2.)
W=[];CLOTH=('bodice','belly','back','chest','lace')
# the sheets' worst state is reached at MID (a bit over half damage). From there every hole keeps growing, to `grow` times its size
OLD,MID=.97,.55
def late(l,r,grow):return np.where(l<OLD,l*MID/OLD,MID+(r-1)/(grow-1)*(OLD-MID)).clip(0,1)
def tear(name,view,u,v,rx,ry,l0,rot=0,puff=1,only=None,deep=.13,grow=1.9,first=None):   # first: the level at which a later tear opens; it then widens until the end
    global R,B,KEY
    p,N,A,U,V,D=frame(view,u,v,rot,only);ok=(D<deep*1.5)&(only if only is not None else True);r=np.hypot(U/rx,V/ry)
    ok&=(D<deep)|(r>1);q=np.clip(r+jag*np.clip(r*1.6,0,1),0,4);F=late(l0+(1-l0)*q**3,np.maximum(q,1),grow) if first is None else first+(OLD-first)*q**2;F=np.clip(F,0,1);R=np.where(ok,np.minimum(R,F),R)
    k=np.hypot(U/(rx+.05-.022*(name in CLOTH)),V/(ry+.05-.022*(name in CLOTH)))+.35*jag*(name in CLOTH);b=np.where(ok,late(l0-.04+(1.04-l0)*k**3,np.maximum(k,1),grow) if first is None else first-.02+(OLD-first)*k**2,9);B=np.minimum(B,b)
    # which side a hit must land on to open it: the one it faces. The top of the head needs hits all round
    o=np.array([max(N[2],0),max(-N[2],0),max(N[0],0),max(-N[0],0)]);side=np.full(4,.25) if view=='top' else np.eye(4)[np.argmax(o)]
    m=b<KEY;S4[m]+=(side-S4[m])*np.clip((1.02-b[m])/.08,0,1)[:,None];KEY=np.minimum(KEY,b)
    W.append(dict(name=name,side=side.tolist(),p=p.round(4).tolist(),n=N.round(4).tolist(),t=A.round(4).tolist(),r=[rx,ry],at=round(l0*MID/OLD,4) if first is None else first,grow=grow if first is None else 1,full=MID if first is None else OLD,puff=puff,cloth=int(name in CLOTH)))
def draw(m,level,col,near=None):
    global G,B
    level=level*MID/OLD;C[m]=np.broadcast_to(col,(n,3))[m];G=np.where(m,np.minimum(G,level),G)
    if near is not None:B=np.where(near,np.minimum(B,level),B)
def sew(U,V,ok,pts,level,gap=.046,size=.027,thick=.0052):   # black stitches along a line
    pts=np.array(pts,float);ln=np.linalg.norm(np.diff(pts,axis=0),axis=1);m=np.zeros(n,bool);near=m.copy()
    for a_,b_,q in zip(pts[:-1],pts[1:],ln):
        e=(b_-a_)/q;s=(U-a_[0])*e[0]+(V-a_[1])*e[1];c=-(U-a_[0])*e[1]+(V-a_[1])*e[0];k=max(1,round(q/gap));g=q/k
        on=(s>-.004)&(s<q+.004);m|=on&(np.abs(c)<thick*.55);i=np.clip(np.floor(s/g),0,k-1);f=s-(i+.5)*g;slant=(i%2*2-1)*.22
        m|=on&(np.abs(f-c*slant)<thick)&(np.abs(c)<size);near|=(s>-.02)&(s<q+.02)&(np.abs(c)<size+.014)
    draw(m&ok,level,THREAD,near&ok)
# ---- rips, in the order they open. The character sheets' spots, plus the back, which the game's camera sees most
# more(): a rip that opens late. Every side has its own and new ones keep opening to the end (the game gives each side its own level)
def more(name,view,u,v,rx,ry,first,rot,puff,only):k=1 if name in('brow2','cheek2','chest')else 1.3;tear(name,view,u,v,rx*k,ry*k,0,rot,puff,only,first=first)
if ZOEY:
    SPOTS=~head&~arm&~wing&~tail
    tear('brow','front',-.165,.715,.095,.055,.12,-25,1.05,head,grow=1.4)
    tear('bodice','front',-.10,.09,.060,.050,.18,30,.85,SPOTS)
    tear('elbow','front',.40,.03,.090,.065,.26,10,1,arm)
    tear('back','back',.14,.0,.080,.055,.32,20,.9,SPOTS)
    tear('tail','back',.05,-.55,.065,.070,.34,0,.9,tail)
    tear('belly','front',.05,-.01,.150,.060,.30,0,1,SPOTS,grow=1.5)
    tear('nape','back',-.13,.62,.165,.090,.46,-28,1.25,head,grow=1.6)
    tear('thigh','front',-.18,-.50,.065,.055,.44,20,.9,leg)
    tear('cheek','front',.285,.420,.075,.050,.50,42,1,head,grow=1.3)
    tear('arm','front',-.37,.06,.100,.065,.25,-12,1,arm)
    tear('crown','top',.0,.16,.160,.110,.74,0,1.15,head,grow=1.5)
    tear('wing','back',.42,.26,.085,.065,.50,30,.85,wing)
    more('templeL','left',.10,.56,.125,.095,.20,25,1.3,head)
    more('templeR','right',.12,.54,.125,.095,.22,-20,1.3,head)
    more('hipL','left',.16,-.50,.075,.060,.34,15,.9,leg)
    more('hipR','right',.16,-.49,.075,.060,.36,-15,.9,leg)
    more('shoulderL','left',.19,.07,.075,.055,.28,15,1,arm)
    more('shoulderR','right',.19,.07,.075,.055,.30,-15,1,arm)
    more('wristL','left',.24,-.03,.065,.050,.50,10,.9,arm)
    more('wristR','right',.24,-.03,.065,.050,.54,-10,.9,arm)
    more('jawL','left',.25,.38,.085,.060,.90,-20,1.3,head)
    more('jawR','right',.25,.38,.085,.060,.90,20,1.3,head)
    more('brow2','front',.17,.735,.085,.050,.90,20,1.0,head)
    more('chest','front',.11,.13,.060,.045,.62,-25,.9,SPOTS)
    more('cheek2','front',-.29,.42,.070,.045,.70,-42,1,head)
    more('poll','back',.16,.44,.115,.075,.50,25,1.2,head)
    more('lace','back',-.15,.02,.060,.050,.58,-15,.9,SPOTS)
    more('calfL','back',.18,-.50,.070,.055,.56,10,.9,leg)
    more('calfR','back',-.18,-.49,.070,.055,.90,-10,.9,leg)
    more('wing2','back',-.42,.25,.080,.065,.60,-25,.85,wing)
else:
    tear('brow','front',-.165,.670,.100,.058,.12,-25,1.12,head,grow=1.5)
    tear('bodice','front',-.095,.07,.060,.050,.18,30,.85,~head&~arm)
    tear('elbow','front',.42,.05,.100,.070,.26,10,1,arm)
    tear('back','back',.07,-.05,.110,.075,.32,20,1,~head&~wing&~arm)
    tear('tail','back',0,-.60,.070,.075,.34,0,.9,tail)
    tear('belly','front',.02,-.045,.175,.085,.30,0,1,~head&~arm,grow=1.55)
    tear('nape','back',-.10,.58,.175,.090,.46,-28,1.3,head,grow=1.6)
    tear('thigh','front',-.17,-.50,.070,.060,.44,20,.9,leg)
    tear('cheek','front',.305,.350,.088,.052,.50,42,1,head,grow=1.3)
    tear('arm','front',-.41,.055,.115,.065,.25,-12,1,arm)
    tear('crown','top',.0,.08,.170,.120,.74,0,1.2,head,grow=1.5)
    tear('wing','back',.50,.20,.090,.070,.50,30,.9,wing)
    # ---- one rip on each side waits for level .9, just before a knockout
    # ---- more rips, so that every side has its own and new ones keep opening to the end (the game gives each side its own level)
    more('templeL','left',-.02,.50,.135,.10,.20,25,1.4,head)
    more('templeR','right',.00,.48,.135,.10,.22,-20,1.4,head)
    more('hipL','left',.05,-.50,.085,.070,.34,15,.9,leg)
    more('hipR','right',.05,-.48,.085,.070,.36,-15,.9,leg)
    more('shoulderL','left',.06,.00,.080,.060,.28,15,1,arm)
    more('shoulderR','right',.06,.00,.080,.060,.30,-15,1,arm)
    more('wristL','left',.22,-.02,.075,.060,.50,10,.9,arm)
    more('wristR','right',.22,-.02,.075,.060,.54,-10,.9,arm)
    more('jawL','left',.13,.34,.09,.065,.90,-20,1.5,head)
    more('jawR','right',.13,.34,.09,.065,.90,20,1.5,head)
    more('brow2','front',.17,.70,.095,.055,.90,20,1.05,head)
    more('chest','front',.10,.10,.065,.050,.62,-25,.9,~head&~arm)
    more('cheek2','front',-.315,.345,.080,.050,.70,-42,1,head)
    more('poll','back',.17,.42,.120,.075,.50,25,1.2,head)
    more('lace','back',-.08,.08,.065,.055,.58,-15,.9,~head&~wing&~arm)
    more('calfL','back',.17,-.50,.080,.065,.56,10,.9,leg)
    more('calfR','back',-.17,-.48,.080,.065,.90,-10,.9,leg)
    more('wing2','back',-.48,.18,.085,.070,.60,-25,.9,wing)
# ---- a mended spot: a plaid patch on a leg (the one on the wing was removed by request)
def box(U,V,hx,hy):return np.maximum(np.abs(U)-hx,np.abs(V)-hy)
p,N,A,U,V,D=frame('front',.18 if ZOEY else .17,-.50,-6,leg);ok=(D<.10)&leg;q=box(U,V,.062,.062)+.006*jag
st=lambda s,f,o:(np.sin(s*f+o)>.25).astype(float)
pl=np.array([196,178,150])*(1-.30*(st(U,105,0)+st(V,105,1))[:,None]*[1.1,.8,.55]);pl=np.where(((np.sin(U*105+2.2)>.93)|(np.sin(V*105+3)>.93))[:,None],[92,112,138],pl)
if ZOEY:pl=np.clip(pl*1.3,0,255)   # it sits in the shade of the skirt
draw(ok&(q<0),.68,pl,ok&(q<.02));e=.062;sew(U,V,ok,[(-e,-e),(e,-e),(e,e),(-e,e),(-e,-e)],.68,**(dict(gap=.042,size=.012,thick=.0038) if ZOEY else dict(gap=.028,size=.015,thick=.0042)))
# ---- scuffs on the boots
rg=np.random.default_rng(4)
for i in range(46):
    c=P[rg.choice(np.flatnonzero(boot&(y>SOLE)))];dr=rg.normal(size=3);dr/=np.linalg.norm(dr);e=P-c;s=e@dr;r=np.linalg.norm(e-s[:,None]*dr,axis=1);draw(boot&(y>SOLE-.01)&(np.abs(s)<rg.uniform(.015,.05))&(r<.0032),.10+.8*i/46,(120,108,98))
# ---- the skirt frays upwards from the hem, in points; the same pattern on its inside and outside
th=np.arctan2(x,z-SKIRT_Z);bins=((th+np.pi)/(2*np.pi)*72).astype(int)%72;hem=np.full(72,9.);np.minimum.at(hem,bins[skirt],y[skirt]);hem=np.array([np.min(hem[np.arange(i-1,i+2)%72]) for i in range(72)])
circ=np.stack([np.cos(th),np.sin(th),0*th],1);q=(th+np.pi)/(2*np.pi)*26;f=np.abs(q%1-.5)*2;k=np.floor(q).astype(int)%26;dep=rg.uniform(.05,.27,26)[k];lv=rg.uniform(.05,.55,26)[k]
up=(y-hem[bins])/np.maximum(dep*(1-f)**.8,1e-3);k=np.clip(up+.5*jag,0,3);S=late(lv+(1-lv)*k**2,np.maximum(k,1),1.4);print('skirt',skirt.sum(),'hem',hem.min().round(2),hem.max().round(2));R=np.where(skirt,np.minimum(R,S),R)
# nothing ever touches the eyes, nose or mouth
safe=head&(z>.2)&(((np.hypot(ax-.148,y-.538)<.088)|(np.hypot(ax/1.35,y-.40)<.125)) if ZOEY else ((np.hypot(ax-.17,y-.495)<.098)|(np.hypot(ax/1.2,y-.38)<.09)));R[safe]=G[safe]=B[safe]=1
im=np.ones((*hit.shape,3))
for i,v in enumerate((R,G,B)):im[...,i][hit]=np.clip(v,0,1)
near=distance_transform_edt(~hit,return_distances=False,return_indices=True);im=im[tuple(near)]
sd=np.zeros((*hit.shape,3));sd[hit]=S4[:,:3];sd=np.array(Image.fromarray(np.round(sd[tuple(near)]*255).astype('uint8')).resize((hit.shape[1]//4,hit.shape[0]//4),Image.BOX))
c=np.zeros((*hit.shape,3));c[hit]=C;on=np.zeros(hit.shape,bool);on[hit]=G<1;c=c[tuple(distance_transform_edt(~on,return_distances=False,return_indices=True))]   # colours spread past their edges so they never blur into black
def b64(a,kind,**k):f=io.BytesIO();Image.fromarray(np.clip(a,0,255).astype('uint8')).save(f,kind,**k);print(kind,len(f.getvalue())//1024,'KB');return base64.b64encode(f.getvalue()).decode()
out=sys.argv[1]
name,to=(sys.argv[2]+'-damage.js','KITTEN.more.'+sys.argv[2]+'.damage') if ZOEY else ('cat-damage.js','KITTEN.damage')
open(out+'/'+name,'w').write('/* generated by docs/characters/angel-kitten/model/tools/damage.py: where the kitten rips, and its stitches and patches */\n'+to+'={map:"data:image/png;base64,'+b64(np.round(im*255),'PNG',optimize=True)+'",\ncolor:"data:image/jpeg;base64,'+b64(c,'JPEG',quality=82)+'",\nside:"data:image/png;base64,'+b64(sd,'PNG',optimize=True)+'",\nwounds:'+json.dumps(W)+'};\n')
Image.fromarray((im*255).astype('uint8')).save('dmg-map.png');print([(q['name'],'FBLR'[int(np.argmax(q['side']))],q['n']) for q in W])
