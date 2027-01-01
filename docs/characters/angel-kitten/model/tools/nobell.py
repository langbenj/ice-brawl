# Take the bell and its strap off: flatten them into the chest and repaint what was behind, copying the cloth and trim beside them.
import io
from lib import *
from PIL import Image
from scipy.sparse import diags,identity
from scipy.sparse.linalg import spsolve
j,b,P,N,U,I=load('src.glb');u,inv,F,A=weld(P,I);x,y,z=u.T
line=.275+(.165-y)*.35
bell=((np.abs(x)<.062)&(y>.055)&(y<.166)&(z>line+.010))|((np.abs(x)<.03)&(y>.14)&(y<.215)&(z>.293))
n=len(u);print('bell verts',bell.sum())
deg=np.asarray(A.sum(1)).ravel();Lp=diags(deg)-A;m=diags(bell.astype(float));M=(m@Lp+identity(n)-m).tocsc()
V=np.c_[tuple(spsolve(M,np.where(bell,0,u[:,k])) for k in range(3))]
fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);G=np.zeros((n,3))
for k in range(3):np.add.at(G,F[:,k],fn)
G/=np.maximum(np.linalg.norm(G,axis=1,keepdims=True),1e-12)
near=bell|(np.asarray(A@bell.astype(float)).ravel()>0)
nP=np.where(bell[inv][:,None],V[inv],P).astype('<f4');nN=np.where(near[inv][:,None],G[inv],N).astype('<f4')
print('patch z',V[bell].min(0).round(3),V[bell].max(0).round(3))
data=[b[v['byteOffset']:v['byteOffset']+v['byteLength']] for v in j['bufferViews']]
op=lambda i:np.array(Image.open(io.BytesIO(data[j['images'][i]['bufferView']])).convert('RGB'))
ref=np.asarray(Image.open('front.png').convert('RGB'));nm,base,mr=op(0),op(1),op(2)
tri=[t for t,f in zip(I,F) if bell[f].any() or (np.abs(u[f][:,0]).max()<.045 and u[f][:,1].min()>.155 and u[f][:,1].max()<.215 and u[f][:,2].min()>.26)]
print('triangles repainted',len(tri))
Vn=V[F]
shade=[t for t,f,q in zip(I,F,Vn) if not bell[f].any() and q[:,2].min()>.25 and np.abs(q[:,0]).min()<.06 and q[:,1].max()>.04 and q[:,1].min()<.14]
trim=lambda X:np.where(X<.05,.05+.56*X,.078+.29*(X-.05))
def src(p):
    X,Y=np.abs(p[:,0]),p[:,1];sx=.056+.35*X;sx=np.where(X>.045,np.maximum(X,sx),sx);tt=trim(X);ts=trim(sx);k=np.clip((.145-Y)/.04,0,1)
    sy=Y+(ts-tt)*k;s=np.where(p[:,0]<0,-1,1)
    return ref[np.clip(((.32-sy)/.4*1000).astype(int),0,999),np.clip(((s*sx+.2)/.4*1000).astype(int),0,999)]
for t in tri:
    for img,kind in((base,0),(nm,1),(mr,2)):
        S=img.shape[0];X,Y,w=raster(U[t]*S-.5,S,.15)
        if len(X):img[Y,X]=src(w@nP[t]) if kind==0 else ([128,128,255] if kind==1 else [255,215,0])
for t in shade:
    S=base.shape[0];X,Y,w=raster(U[t]*S-.5,S,.1);q=w@nP[t];k=(np.abs(q[:,0])<.058)&(q[:,1]>trim(np.abs(q[:,0]))-.011)&(q[:,1]<.14)
    if k.any():base[Y[k],X[k]]=src(q[k])
for i,img,q in((0,nm,88),(1,base,90),(2,mr,85)):
    f=io.BytesIO();Image.fromarray(img).save(f,'JPEG',quality=q,subsampling=0);data[j['images'][i]['bufferView']]=f.getvalue()
data[0]=nP.tobytes();data[1]=nN.tobytes();save('kitten.glb',j,data)
