# add clean earrings and whiskers as their own small meshes
from lib import *
j,b,P,N,U,I=load('kitten-fur.glb');data=[b[v['byteOffset']:v['byteOffset']+v['byteLength']] for v in j['bufferViews']]
unit=lambda v:v/np.linalg.norm(v,axis=-1,keepdims=True)
def tube(C,R,k,closed):
    C=np.asarray(C,float);n=len(C);t=unit(np.roll(C,-1,0)-np.roll(C,1,0)) if closed else unit(np.gradient(C,axis=0))
    up=np.array([.13,.97,.2]);a=unit(np.cross(t,up));c=np.cross(t,a);A=np.linspace(0,2*np.pi,k,endpoint=False)
    nn=a[:,None]*np.cos(A)[None,:,None]+c[:,None]*np.sin(A)[None,:,None];p=C[:,None]+nn*np.reshape(R,(-1,1,1));f=[]
    for i in range(n if closed else n-1):
        for q in range(k):
            w,x=i*k+q,i*k+(q+1)%k;y,z=((i+1)%n)*k+q,((i+1)%n)*k+(q+1)%k;f+=[[w,y,x],[x,y,z]]
    return p.reshape(-1,3),nn.reshape(-1,3),np.array(f)
def join(L):
    o=0;p,n,f=[],[],[]
    for a,c,d in L:p.append(a);n.append(c);f.append(d+o);o+=len(a)
    return np.vstack(p).astype('<f4'),np.vstack(n).astype('<f4'),np.vstack(f).astype('<u2')
hoops=[]
for y,x in((.80,-.452),(.735,-.448),(.67,-.452)):
    A=np.linspace(0,2*np.pi,28,endpoint=False);r=.043
    hoops.append(tube(np.c_[x+r*np.cos(A),y+r*(.38*np.cos(A)+.30*np.sin(A)),.085+r*np.sin(A)],np.full(28,.0062),8,True))
wh=[];front=lambda x,y:P[(np.hypot(P[:,0]-x,P[:,1]-y)<.035)&(P[:,2]>.2)][:,2].max()
for s in(-1,1):
    for y,dy,l in((.395,.035,.27),(.375,-.03,.29),(.355,-.10,.25)):
        t=np.linspace(0,1,9);wh.append(tube(np.c_[s*(.10+l*t),y+dy*t-.05*t*t,front(s*.10,y)-.006+.03*np.sin(t*2.2)-.10*t*t],.0019*(1-.85*t),4,False))
def add(name,mesh,mat):
    p,n,f=mesh;at=[]
    for arr,ty,ct,tg in((p,'VEC3',5126,34962),(n,'VEC3',5126,34962),(f.reshape(-1),'SCALAR',5123,34963)):
        data.append(arr.tobytes());j['bufferViews'].append({'buffer':0,'target':tg});a={'bufferView':len(data)-1,'componentType':ct,'count':len(arr),'type':ty}
        if arr is p:a['min']=p.min(0).tolist();a['max']=p.max(0).tolist()
        j['accessors'].append(a);at.append(len(j['accessors'])-1)
    j['materials'].append({'name':name,'pbrMetallicRoughness':mat});j['meshes'].append({'name':name,'primitives':[{'attributes':{'POSITION':at[0],'NORMAL':at[1]},'indices':at[2],'material':len(j['materials'])-1}]})
    j['nodes'].append({'mesh':len(j['meshes'])-1,'name':name});j['scenes'][0]['nodes'].append(len(j['nodes'])-1)
add('Earrings',join(hoops),{'baseColorFactor':[.5,.52,.56,1],'metallicFactor':.6,'roughnessFactor':.25})
add('Whiskers',join(wh),{'baseColorFactor':[.95,.95,.95,1],'metallicFactor':0,'roughnessFactor':.6})
# lynx tufts for the ear tips (shown on the Maine Coon only)
rg=np.random.default_rng(4);tf=[]
for s in(-1,1):
    k=(P[:,0]*s>.3)&(P[:,1]>.85);tip=P[k][P[k][:,1].argmax()]
    for _ in range(46):
        o=rg.normal(0,1,3)*[.016,.006,.014];d=np.array([s*.35,1,-.12])+rg.normal(0,.16,3);t=np.linspace(0,1,6)[:,None];l=rg.uniform(.06,.125)
        tf.append(tube(tip+o-[0,.012,0]+d*t*l+np.array([s*.03,-.01,0])*t*t,.0028*(1-.93*t[:,0]),4,False))
add('EarTufts',join(tf),{'baseColorFactor':[.045,.028,.018,1],'metallicFactor':0,'roughnessFactor':1})
save('kitten-fur.glb',j,data);print('trims added')
