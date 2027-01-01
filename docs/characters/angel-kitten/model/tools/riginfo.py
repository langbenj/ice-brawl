import json,struct,numpy as np
d=open('rig-meshy.glb','rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);b=d[28+n:]
CT={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];c=NC[a['type']];t=np.dtype(CT[a['componentType']]);o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride')or t.itemsize*c
    return np.ndarray((a['count'],c),t,b,o,(st,t.itemsize)).copy()
def local(x):
    if 'matrix' in x:return np.array(x['matrix']).reshape(4,4).T
    m=np.eye(4);q=x.get('rotation',[0,0,0,1]);X,Y,Z,W=q;R=np.array([[1-2*(Y*Y+Z*Z),2*(X*Y-Z*W),2*(X*Z+Y*W)],[2*(X*Y+Z*W),1-2*(X*X+Z*Z),2*(Y*Z-X*W)],[2*(X*Z-Y*W),2*(Y*Z+X*W),1-2*(X*X+Y*Y)]])
    m[:3,:3]=R*np.array(x.get('scale',[1,1,1]));m[:3,3]=x.get('translation',[0,0,0]);return m
N=j['nodes'];par={c:i for i,x in enumerate(N) for c in x.get('children',[])}
def world(i):
    m=local(N[i])
    while i in par:i=par[i];m=local(N[i])@m
    return m
if __name__=='__main__':
    sk=j['skins'][0];print('anims',len(j.get('animations',[])),'joints',len(sk['joints']))
    for i in sk['joints']:print(N[i]['name'],'<-',N[par[i]].get('name') if i in par else None,world(i)[:3,3].round(3))
    for x in j['meshes'][0]['primitives']:
        at=x['attributes'];print(at);P=acc(at['POSITION']);print('pos',len(P),P.min(0).round(3),P.max(0).round(3));Jn=acc(at['JOINTS_0']);W=acc(at['WEIGHTS_0']).astype(float)
        names=[N[i]['name'] for i in sk['joints']]
        s=np.zeros(len(names));np.add.at(s,Jn.ravel(),W.ravel());print(dict(zip(names,s.round().astype(int).tolist())))
    print([ (i,x.get('name'),x.get('scale'),x.get('mesh')) for i,x in enumerate(N) if 'mesh' in x or 'scale' in x][:8])
    ib=acc(sk['inverseBindMatrices'])[0].reshape(4,4).T;print('bind0',np.linalg.inv(ib).round(3).tolist())
