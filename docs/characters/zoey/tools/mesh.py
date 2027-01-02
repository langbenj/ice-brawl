# 1. Zoey's light mesh: weld Meshy's model (src.glb), simplify it, unwrap it again and copy Meshy's painting and fine relief over.
# usage, in a working folder with src.glb: python mesh.py <meshopt_simplifier.js> <watlas.js> [triangles]   -> mesh.npz
import sys,io,json,struct,subprocess,os
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
here=os.path.dirname(os.path.abspath(__file__));lib,wat=sys.argv[1:3];tris=sys.argv[3] if len(sys.argv)>3 else '34000'
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
d=open('src.glb','rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);b=d[28+n:]
def acc(i,c):a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];return np.frombuffer(b,{5126:'<f4',5125:'<u4'}[a['componentType']],a['count']*c,v.get('byteOffset',0)).reshape(-1,c)
at=j['meshes'][0]['primitives'][0];P,N,U,I=acc(at['attributes']['POSITION'],3),acc(at['attributes']['NORMAL'],3),acc(at['attributes']['TEXCOORD_0'],2),acc(at['indices'],1).reshape(-1,3)
def img(i):v=j['bufferViews'][j['images'][i]['bufferView']];return np.asarray(Image.open(io.BytesIO(b[v.get('byteOffset',0):][:v['byteLength']])).convert('RGB')).astype(float)
nrm,col=img(0),img(1);S=col.shape[0]
if os.path.exists('relief.png'):nrm=np.asarray(Image.open('relief.png').convert('RGB').resize((S,S))).astype(float)   # the wolf's, from look.py: the carved hair is already taken out
u,inv=np.unique(np.round(P,5),axis=0,return_inverse=True);F=inv.ravel()[I];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
u.astype('<f4').tofile('P.bin');F.astype('<u4').tofile('I.bin');subprocess.run(['node',here+'/remesh.cjs',lib,wat,'.',tris],check=True)
P2,U2,I2=np.fromfile('P2.bin','<f4').reshape(-1,3),np.fromfile('U2.bin','<f4').reshape(-1,2),np.fromfile('I2.bin','<u4').reshape(-1,3)
def smooth(P,I):   # normals shared by every copy of a point
    k,v=np.unique(np.round(P,5),axis=0,return_inverse=True);v=v.ravel();f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);o=np.zeros((len(k),3))
    for c in range(3):np.add.at(o,v[I[:,c]],f)
    return unit(o)[v]
def texels(P,U,I,N,S,pad):   # position, normal and tangent of every texel, all triangles at once by size
    pos=np.zeros((S,S,3),'f4');nor=pos.copy();tan=pos.copy();bit=pos.copy();hit=np.zeros((S,S),bool);q=U*S-.5
    e1,e2=P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]];a,c=(U[I[:,1]]-U[I[:,0]]).T;d_,g=(U[I[:,2]]-U[I[:,0]]).T;r=a*g-c*d_;r=np.where(abs(r)<1e-14,1e-14,r)[:,None]
    T=(e1*g[:,None]-e2*c[:,None])/r;B=(e2*a[:,None]-e1*d_[:,None])/r
    t=q[I];lo=np.maximum(np.floor(t.min(1)).astype(int)-1,0);hi=np.minimum(np.ceil(t.max(1)).astype(int)+2,S);size=(hi-lo).max(1);done=np.zeros(len(I),bool)
    for s in(4,6,8,12,16,24,32,48,64,128,256,512,1024):
        ids=np.flatnonzero((size<=s)&~done);done[ids]=True
        for k in range(0,len(ids),max(1,3000000//(s*s))):
            i=ids[k:k+max(1,3000000//(s*s))];gy,gx=np.mgrid[:s,:s];X=lo[i,0][:,None,None]+gx;Y=lo[i,1][:,None,None]+gy;A,Bq,C=[t[i,m][:,:,None,None] for m in range(3)]
            dd=(Bq[:,1]-C[:,1])*(A[:,0]-C[:,0])+(C[:,0]-Bq[:,0])*(A[:,1]-C[:,1]);dd=np.where(abs(dd)<1e-9,1e-9,dd);w0=((Bq[:,1]-C[:,1])*(X-C[:,0])+(C[:,0]-Bq[:,0])*(Y-C[:,1]))/dd;w1=((C[:,1]-A[:,1])*(X-C[:,0])+(A[:,0]-C[:,0])*(Y-C[:,1]))/dd;w2=1-w0-w1
            m=(np.minimum(np.minimum(w0,w1),w2)>-pad)&(X<S)&(Y<S);f=np.broadcast_to(i[:,None,None],m.shape)[m];w=np.stack([w0[m],w1[m],w2[m]],1)[:,:,None];y,x=Y[m],X[m]
            pos[y,x]=(P[I[f]]*w).sum(1);nor[y,x]=unit((N[I[f]]*w).sum(1));tan[y,x]=T[f];bit[y,x]=B[f];hit[y,x]=True
    return pos,nor,unit(tan),-unit(bit),hit   # in glTF, green in a relief map points up the picture
sp,sn,st,sb,sh=texels(P,U,I,N,S,.0);m=nrm/127.5-1;W=unit(st*m[...,:1]+sb*m[...,1:2]+sn*m[...,2:])   # Meshy's relief as directions in space 
N2=smooth(P2,I2);S2=2048;tp,tn,tt,tb,th=texels(P2,U2,I2,N2,S2,.02);print('source texels',sh.sum(),'new texels',th.sum())
tree=cKDTree(sp[sh]);q=tp[th];dist,ix=tree.query(q,k=8,workers=-1)
# of the nearest spots, take one that faces the same way: a thin sheet has another side close by
face=(sn[sh][ix]*tn[th][:,None]).sum(-1);best=np.argmin(dist+.05*np.clip(.5-face,0,2),1);ix=ix[np.arange(len(ix)),best];print('distance to the source, worst',dist[:,0].max().round(4))
C=np.zeros((S2,S2,3),'f4');C[th]=col[sh][ix];G=np.zeros((S2,S2,3),'f4');G[th]=W[sh][ix]
n_=tn[th];t_=unit(tt[th]-n_*(tt[th]*n_).sum(-1,keepdims=True));hand=np.sign((np.cross(n_,t_)*tb[th]).sum(-1,keepdims=True));b_=np.cross(n_,t_)*hand
loc=np.stack([(G[th]*t_).sum(-1),(G[th]*b_).sum(-1),np.maximum((G[th]*n_).sum(-1),.15)],-1);R=np.zeros((S2,S2,3),'f4');R[...,2]=1;R[th]=unit(loc)
extra={}
for k in('look','fuzz','gloss'):   # finished colours and fibres in Meshy's layout, if there are any (the crochet model)
    if os.path.exists(k+'.png'):
        im=np.asarray(Image.open(k+'.png').convert('RGB').resize((S,S),Image.LANCZOS));v=np.zeros((S2,S2,3),'u1');v[th]=im[sh][ix];extra[k]=v
np.savez('mesh.npz',**extra,P=P2,U=U2,I=I2,N=N2,pos=tp,nor=tn,hit=th,col=C.astype('u1'),rel=((R*.5+.5)*255).round().astype('u1'))
near=distance_transform_edt(~th,return_distances=False,return_indices=True);Image.fromarray(C[tuple(near)].astype('uint8')).save('col.png');Image.fromarray(((R*.5+.5)*255).astype('uint8')).save('rel.png')
