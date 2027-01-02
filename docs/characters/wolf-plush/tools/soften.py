# soften.py <in.glb> <out.glb>: rounds the carved hair off the wolf's furry parts so he reads as stuffed; clothes, eyes, nose, teeth and skates keep their shape
import json,struct,io,sys,numpy as np
from PIL import Image
from scipy.sparse import coo_matrix,diags
from scipy.spatial import cKDTree
b=bytearray(open(sys.argv[1],'rb').read()); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=28+n
def acc(i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=B+v.get('byteOffset',0)+a.get('byteOffset',0); t={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']]; c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
    assert 'byteStride' not in v or v['byteStride']==c*4; return np.frombuffer(b,t,a['count']*c,o).reshape(-1,c),o
pr=j['meshes'][0]['primitives'][0]; A=pr['attributes']; P,po=acc(A['POSITION']); N,no=acc(A['NORMAL']); U,_=acc(A['TEXCOORD_0']); I,_=acc(pr['indices']); I=I.reshape(-1,3)
P0=P.copy().astype(float); mn,mx=P0.min(0),P0.max(0); off=np.array([(mn[0]+mx[0])/2,mn[1],(mn[2]+mx[2])/2]); Q=P0-off
im=j['images'][j['textures'][j['materials'][pr['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; v=j['bufferViews'][im['bufferView']]; o=B+v.get('byteOffset',0)
T=np.asarray(Image.open(io.BytesIO(bytes(b[o:o+v['byteLength']]))).convert('RGB').resize((512,512),Image.BOX))/255.; c=T[np.clip((U[:,1]%1*512).astype(int),0,511),np.clip((U[:,0]%1*512).astype(int),0,511)]
# one point per place, however many texture corners meet there
_,first,w=np.unique(np.round(Q/1e-5).astype(np.int64),axis=0,return_index=True,return_inverse=True); w=w.ravel(); m=len(first); X=Q[first]; cnt=np.bincount(w,minlength=m); C=np.stack([np.bincount(w,c[:,k],m)/cnt for k in range(3)],1)
lum=C@[.3,.59,.11]; x,y,z=abs(X[:,0]),X[:,1],X[:,2]
fur=(lum>.33)&(lum<.80)&(C[:,0]-C[:,2]<.075)&(C[:,0]>=C[:,2]-.005)&(y>.325)
hard=~fur; hard|=(z>.2)&(np.hypot((x-.14)/.085,(y-1.54)/.065)<1); hard|=(z>.44)&(np.hypot(x/.075,(y-1.42)/.065)<1)
d=cKDTree(X[hard]).query(X)[0]; k=np.clip((d-.006)/.035,0,1); k=k*k*(3-2*k)
k[(z>.2)&(y>1.26)&(y<1.45)&(x<.2)&(d<.03)]=0
E=np.concatenate([w[I[:,[0,1]]],w[I[:,[1,2]]],w[I[:,[2,0]]]]); E=E[E[:,0]!=E[:,1]]; G=coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(m,m)).tocsr(); G.data[:]=1; G=diags(1/np.maximum(np.asarray(G.sum(1)).ravel(),1))@G
Y=X.copy(); spike=np.clip((x-.28)/.05,0,1)*(y>1.28)*(y<1.66)+(z<-.38)*1.  # cheek tufts and tail tip are rounded further
def go(Y,it,kk):
    for _ in range(it):
        for s in(.6,-.52): Y=Y+(s*kk)[:,None]*(G@Y-Y)
    return Y
Y=go(Y,60,k)
for _ in range(45): Y=Y+(.5*k*spike)[:,None]*(G@Y-Y)
def normals(Y):
    F=w[I]; f=np.cross(Y[F[:,1]]-Y[F[:,0]],Y[F[:,2]]-Y[F[:,0]]); M=np.zeros_like(Y)
    for q in range(3): np.add.at(M,F[:,q],f)
    return M/np.maximum(np.linalg.norm(M,axis=1,keepdims=True),1e-12)
M=normals(Y); Y=Y+M*(.007*k)[:,None]; M=normals(Y)     # a little extra stuffing
print('points',m,'furry',fur.mean().round(3),'moved mean/max',np.linalg.norm(Y-X,axis=1)[k>.5].mean().round(4),np.linalg.norm(Y-X,axis=1).max().round(4))
R=(Y[w]+off).astype('<f4'); K=k[w][:,None]; H=N*(1-K)+M[w]*K; H=(H/np.maximum(np.linalg.norm(H,axis=1,keepdims=True),1e-9)).astype('<f4')
b[po:po+R.nbytes]=R.tobytes(); b[no:no+H.nbytes]=H.tobytes()
a=j['accessors'][A['POSITION']]; a['min'],a['max']=R.min(0).tolist(),R.max(0).tolist(); s=json.dumps(j,separators=(',',':')).encode(); s+=b' '*(-len(s)%4); rest=bytes(b[20+n:]); out=b'glTF'+struct.pack('<II',2,20+len(s)+len(rest))+struct.pack('<I',len(s))+b'JSON'+s+rest; open(sys.argv[2],'wb').write(out)
