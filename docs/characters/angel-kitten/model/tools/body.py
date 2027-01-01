# body only, for the rigging service: no fur data, earrings, whiskers or tufts
from lib import *
j,b,P,N,U,I=load('kitten-fur.glb');data=[b[v['byteOffset']:v['byteOffset']+v['byteLength']] for v in j['bufferViews']]
at=j['meshes'][0]['primitives'][0]['attributes'];fv=j['accessors'][at.pop('_FUR')]['bufferView'];j['accessors']=j['accessors'][:4]
j['bufferViews']=j['bufferViews'][:7];data=data[:7];j['meshes']=j['meshes'][:1];j['nodes']=j['nodes'][:1];j['scenes'][0]['nodes']=[0];j['materials']=j['materials'][:1]
save('kitten-body.glb',j,data)
