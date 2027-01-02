# Nub, the plush corgi: which part each point belongs to, his joints, and how the skin follows them. Used by zoey/tools/rig.py and angel-kitten/model/tools/damage.py
# Run in the folder with mesh.npz. "skirt" is his two coat tails, so the joints that swing Zoey's skirt swing them
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
HEM=-.365   # below here the coat tails hang free of the trousers
_near=None
def flap(p):   # on a coat tail? The tails are separate pieces of the mesh below the hem
    global _near
    if _near is None:
        m=np.load('mesh.npz');P,I=m['P'],m['I'];u,v=np.unique(np.round(P,5),axis=0,return_inverse=True);F=v.ravel()[I];F=F[(u[F][:,:,1]<HEM).all(1)];F=F[~((np.abs(u[F][:,:,0])<.1)&(u[F][:,:,2]<-.24)).any(1)]
        e=np.vstack([F[:,:2],F[:,1:]]);l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(u),len(u))))[1][F[:,0]]
        q=u[F];yes=np.zeros(len(F),bool)
        for k in np.unique(l):
            a=q[l==k].reshape(-1,3);yes[l==k]=a[:,1].min()>-.70 and a[:,2].min()<-.26 and a[:,2].max()<.06
        w=np.array([[a,b,6-a-b] for a in range(7) for b in range(7-a)])/6;s=np.einsum('wk,tkc->twc',w,q).reshape(-1,3);_near=cKDTree(s),np.repeat(yes,len(w))
    return _near[1][_near[0].query(p,workers=-1)[1]]
def parts(p,c):
    x,y,z=p.T;ax=np.abs(x);r,g,b=c.T.astype(float)/255;lum=.3*r+.59*g+.11*b
    warm=(r>b*1.38)&(lum>.3);white=(np.minimum(np.minimum(r,g),b)>.74)&(r-b<.07)
    head=(y>.105+np.maximum(0,ax-.17)*.45)&~((z<.12)&(y<.18))&~((y<.18)&(ax>.24)&~white)
    tail=(y>-.47)&(y<0)&(ax<.125)&((z<-.335)|(warm&(z<-.25)))
    arm=~head&(y<.12)&(y>-.42)&(ax>np.interp(y,[-.42,-.26,-.22,-.18,-.08,.02],[.45,.43,.40,.372,.35,.335]))
    low=(y<HEM)&~tail&~arm;skirt=low.copy();skirt[low]=flap(p[low]);leg=low&~skirt;boot=leg&(y<-.67)
    return dict(head=head,tail=tail,arm=arm,leg=leg,boot=boot,skirt=skirt,wing=np.zeros(len(p),bool),torso=~(head|tail|arm|leg|skirt))
TAIL=np.array([[0,-.335,-.27],[0,-.335,-.37],[0,-.295,-.455],[0,-.22,-.515]]);TIP=np.array([0,-.12,-.555])
CUT=-.13   # below here an arm only touches the coat
JOINTS=dict(Hips=(0,-.27,.06),Spine02=(0,-.17,.06),Spine01=(0,-.08,.06),Spine=(0,.01,.06),neck=(0,.11,.05),Head=(0,.17,.05))
SIDE=dict(Shoulder=(.20,.05,.08),Arm=(.335,.02,.11),ForeArm=(.435,-.10,.175),Hand=(.505,-.185,.225),UpLeg=(.20,-.37,.07),Leg=(.205,-.55,.075),Foot=(.205,-.70,.05),Wing=(.12,.02,-.16),WingTip=(.30,.06,-.18),Ear=(.33,.62,.08),Skirt=(.36,-.30,.02))   # he has no wings: those joints only keep the names the same
FRONT,BACK=(0,-.16,.33),(0,-.30,-.24)
def weigh(u,B,put,chain,at):
    x,y,z=u.T;ax=np.abs(x);body=dict(zip(('Hips','Spine02','Spine01','Spine'),(lambda s:(1-s[0],s[0]-s[1],s[1]-s[2],s[2]))([ss(a-.05,a+.05,y) for a in(-.20,-.11,-.02)])))
    hem=B['torso']*ss(-.20,-.34,y)*ss(.16,.27,z)*.9   # the front of the coat and waistcoat gives way to a raised knee
    for s,d in(('Left',1),('Right',-1)):
        me=x*d>0;o='Right' if d>0 else 'Left'
        e=ss(1.04,1.30,np.sqrt((x/.43)**2+((y-.43)/.345)**2+((z-.13)/.40)**2))*ss(.20,.27,ax)*ss(.44,.54,y);hd=ss(.11,.17,y);k=B['head']&me;put(k,Head=(1-e)*hd,neck=(1-e)*(1-hd),**{s+'Ear':e})
        v=at[s+'Hand']-at[s+'Arm'];ln=np.linalg.norm(v);t=(u-at[s+'Arm'])@(v/ln);el=(at[s+'ForeArm']-at[s+'Arm'])@(v/ln);inn=1-ss(-.02,.08,t);k=B['arm']&me
        chain(k,[s+'Arm',s+'ForeArm',s+'Hand'],t,[el,ln-.02],.05,1-inn*.55);hi=ss(-.10,0,y);put(k,Spine=inn*.55*hi,Spine01=inn*.55*(1-hi))
        sl=ss(.24,.34,ax)*ss(-.14,-.04,y)*(1-ss(.09,.15,y))*.45;put(B['torso']&me,SkirtFront=hem,**{s+'Arm':sl*(1-hem)},**{a:w*(1-sl)*(1-hem) for a,w in body.items()})
        k=B['leg']&me;dn=ss(-.35,-.47,y);a,b=ss(-.50,-.60,y),ss(-.645,-.72,y);sd=.5+.5*np.clip(x*d/.06,-1,1);put(k,Hips=1-dn)
        for n,w in((s,sd),(o,1-sd)):put(k,**{n+'UpLeg':dn*w*(1-a),n+'Leg':dn*w*(a-b),n+'Foot':dn*w*b})
    dx,dz=x/1.1,z-.06;r=np.hypot(dx,dz)+1e-6;dn=ss(-.34,-.44,y);bk,l,q=[np.maximum(0,v/r)**2 for v in(-dz,dx,-dx)];n=bk+l+q+1e-6;put(B['skirt'],Hips=1-dn,SkirtBack=bk/n*dn,SkirtLeft=l/n*dn,SkirtRight=q/n*dn)
