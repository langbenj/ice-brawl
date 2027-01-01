import json,struct,numpy as np
from scipy.sparse import coo_matrix
def load(f='src.glb'):
    d=open(f,'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);b=d[28+n:]
    g=lambda i,t,c:np.frombuffer(b,t,j['accessors'][i]['count']*c,j['bufferViews'][j['accessors'][i]['bufferView']]['byteOffset']).reshape(-1,c)
    return j,b,g(0,'<f4',3),g(1,'<f4',3),g(2,'<f4',2),g(3,'<u2',1).reshape(-1,3)
def weld(P,I):
    u,inv=np.unique(np.round(P,5),axis=0,return_inverse=True);inv=inv.ravel();F=inv[I]
    e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.vstack([e,e[:,::-1]])
    A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(u),)*2).tocsr();A.data[:]=1
    return u,inv,F,A
def save(f,j,data):
    bn=b''
    for v,d in zip(j['bufferViews'],data):bn+=b'\0'*(-len(bn)%4);v['byteOffset']=len(bn);v['byteLength']=len(d);bn+=d
    bn+=b'\0'*(-len(bn)%4);j['buffers'][0]['byteLength']=len(bn);js=json.dumps(j,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
    open(f,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(bn))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(bn),b'BIN\0')+bn)
def raster(t3,S,tol=.03):  # texel coords of a triangle and their barycentric weights
    a,b,c=t3;lo=np.maximum(np.floor(t3.min(0)).astype(int)-2,0);hi=np.minimum(np.ceil(t3.max(0)).astype(int)+3,S)
    X,Y=np.meshgrid(np.arange(lo[0],hi[0]),np.arange(lo[1],hi[1]));d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
    if abs(d)<1e-9:return X[:0,0],Y[:0,0],np.zeros((0,3))
    w0=((b[1]-c[1])*(X-c[0])+(c[0]-b[0])*(Y-c[1]))/d;w1=((c[1]-a[1])*(X-c[0])+(a[0]-c[0])*(Y-c[1]))/d;w=np.stack([w0,w1,1-w0-w1],-1);k=(w>-tol).all(-1);return X[k],Y[k],w[k]
