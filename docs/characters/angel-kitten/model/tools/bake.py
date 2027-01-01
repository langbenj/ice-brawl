# Prepare the kitten for shell fur: where fur grows (mask texture), how long and which way (_FUR attribute), and smoothed fur surfaces.
import io,sys
from scipy.spatial import cKDTree
from lib import *
from PIL import Image,ImageFilter
from scipy.ndimage import gaussian_filter,maximum_filter,distance_transform_edt
j,b,P,N,U,I=load('kitten.glb');u,inv,F,A=weld(P,I);S=1024
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def regions(p):
    x,y,z=np.abs(p[...,0]),p[...,1],p[...,2]
    wing=(z<-.1-np.maximum(0,y-.2)*.7)&(y<.45)&(y>-.2)&((x>.15)|(y>.2))&(y>-.16)&((y>-.05)|(z<-.2)|(x>.3));wing|=(x>.34)&(y<.37)&(y>.15)&(z<-.10)
    yc=.225-.12*z
    head=np.where(wing,0,ss(yc+.02,yc+.05,y))
    arm=np.where(wing|(z<-.16),0,ss(0,.03,.0+(x-.245)*.9-y)*ss(.245,.28,x)*ss(0,.03,y+.105+.83*(x-.28)))*ss(.115,.09,y)*~((z<-.02)&(y<-.12)&(x<.45))
    sk=np.where(z>.1,.33+.45*(-.12-y),9)
    leg=ss(-.655,-.625,y)*(y<-.33)*(x<.37)*(z<np.minimum(sk,.36))*(z>-.16)
    leg=leg*ss(-.33,-.42,y)
    tail=(x<.13)*(z<-.10)*(y<-.36)*(y>-.78)*(z>np.where(y>-.47,-.30,-9))*ss(-.36,-.42,y)
    return head,arm,leg,tail,wing*1.
def length(p):
    x,y,z=np.abs(p[...,0]),p[...,1],p[...,2];h,a,l,t,w=regions(p)
    L=.042
    muz=ss(1.5,.7,np.hypot(x/.19,(y-.345)/.125))*(z>.15);L=L*(1-.76*muz)
    ear=ss(.74,.84,y)*ss(.2,.28,x);L=L*(1-.4*ear)
    eye=np.hypot(x-.17,(y-.49)*1.05);L=np.where(z>.2,L*(.16+.84*ss(.065,.17,eye)),L)
    paw=ss(.5,.62,x)
    return np.maximum.reduce([h*L,a*(.040-.016*paw),l*.042,t*.06,w*.021])
# --- texture space: position of every texel
imgs=[Image.open(io.BytesIO(b[j['bufferViews'][i['bufferView']]['byteOffset']:][:j['bufferViews'][i['bufferView']]['byteLength']])) for i in j['images']]
T=np.asarray(imgs[1].convert('RGB').resize((S,S),Image.LANCZOS)).astype(float)
pos=np.zeros((S,S,3));hit=np.zeros((S,S),bool);q=U*S-.5
for t in I:
    a_,b_,c_=q[t];lo=np.maximum(np.floor(q[t].min(0)).astype(int)-1,0);hi=np.minimum(np.ceil(q[t].max(0)).astype(int)+2,S)
    if (hi<=lo).any():continue
    X,Y=np.meshgrid(np.arange(lo[0],hi[0]),np.arange(lo[1],hi[1]));d=(b_[1]-c_[1])*(a_[0]-c_[0])+(c_[0]-b_[0])*(a_[1]-c_[1])
    if abs(d)<1e-9:continue
    w0=((b_[1]-c_[1])*(X-c_[0])+(c_[0]-b_[0])*(Y-c_[1]))/d;w1=((c_[1]-a_[1])*(X-c_[0])+(a_[0]-c_[0])*(Y-c_[1]))/d;w2=1-w0-w1
    k=(w0>-.02)&(w1>-.02)&(w2>-.02)
    if k.any():pos[Y[k],X[k]]=w0[k][:,None]*P[t[0]]+w1[k][:,None]*P[t[1]]+w2[k][:,None]*P[t[2]];hit[Y[k],X[k]]=True
ix=distance_transform_edt(~hit,return_distances=False,return_indices=True);pos=pos[ix[0],ix[1]]
hoop=lambda p:(p[...,0]<-.37)&(p[...,1]>.6)&(p[...,1]<.84)
# the pierced ear came out torn: rebuild that stretch from the other ear, mirrored
f3=u[F];sub=[f3.mean(1),f3[:,0],f3[:,1],f3[:,2]]
for r_ in np.random.default_rng(1).dirichlet((1,1,1),14):sub.append((f3*r_[None,:,None]).sum(1))
sub=np.vstack(sub);sub=sub[(sub[:,0]>.28)&(sub[:,1]>.5)];sub=sub*[-1,1,1];tree=cKDTree(sub)
pull=lambda p:ss(-.345,-.385,p[...,0])*ss(.56,.61,p[...,1])*ss(.89,.85,p[...,1])
def mend(p):
    k=pull(p);o=p.copy();m=k>0
    if m.any():o[m]=p[m]+(sub[tree.query(p[m])[1]]-p[m])*k[m][:,None]
    return o
R=hit&(pull(pos)>.3);far_=hit&(pos[...,0]>.28)&(pos[...,1]>.5);pos=np.where((pull(pos)>0)[...,None],mend(pos),pos)
T[R]=T[far_][cKDTree(pos[far_]).query(pos[R]*[-1,1,1])[1]]
big=np.array(imgs[1].convert('RGB'));q2=big.shape[0]//S;R2=R.repeat(q2,0).repeat(q2,1);big[R2]=T.repeat(q2,0).repeat(q2,1)[R2]
# take the blush off the cheeks: keep light and dark, swap the pink for the fur's own cream
def noblush(c,p):
    x,y,z=np.abs(p[...,0]),p[...,1],p[...,2];w=ss(12,18,c[...,0]-c[...,1])*(x>.115)*ss(.60,.54,y)*(y>.2)*(z>-.15)*(np.hypot(x-.17,y-.495)>.098)*(regions(p)[0]>.3)
    w=w[...,None];lum=c.mean(-1,keepdims=True);return c*(1-w)+w*np.clip(lum*1.09*np.array([1.075,1.005,.92]),0,250)
up=lambda a:np.asarray(a).repeat(q2,0).repeat(q2,1)
T=noblush(T,pos);big=noblush(big.astype(float),up(pos)).astype('uint8')
# painted shadow: a crease under the lip and around the chin, so it shows through the fur
xx,yy,zz=np.abs(pos[...,0]),pos[...,1],pos[...,2];e_=np.hypot(xx/.088,(yy-.258)/.050)
sh=np.exp(-(xx/.065)**2-((yy-.318)/.013)**2)*(zz>.2)*hit;li=np.exp(-(xx/.10)**2-((yy-.262)/.045)**2)*(zz>.1)*hit;dim=1-sh[...,None]*[.26,.33,.35]+li[...,None]*[.20,.19,.18];T=np.clip(T*dim,0,250)
dd=np.asarray(Image.fromarray(np.clip(dim*200,0,255).astype('uint8')).resize(big.shape[:2],Image.BILINEAR))/200.;big=np.clip(big*dd,0,250).astype('uint8')
def bare(p,c):   # eyes, nose, mouth, inner ears, paw pads, ear rings
    x,y,z=np.abs(p[...,0]),p[...,1],p[...,2];r,g,bl=c[...,0],c[...,1],c[...,2];lum=c.mean(-1)
    eye=(np.hypot(x-.17,(y-.495))<.066)&(z>.2)
    nose=(np.hypot(x/.047,(y-.417)/.028)<1)&(z>.36)
    blush=(x>.14)&(x<.42)&(y>.25)&(y<.53)&(z>0)
    pink=(r-g>48)&~blush;near=np.hypot(x-.17,y-.495)<.115;dark=(lum<82)|((bl>r+12)&near&(z>.2));mouth=(x<.1)&(y>.315)&(y<.39)&(z>.3)&((r-g>34)|(lum<135));grey=(bl>r-4)&(y>.6)&(p[...,0]<-.3)
    dark=dark&~((p[...,0]<-.3)&(y>.6));grey=grey&False
    return eye|nose|mouth|((pink|dark|grey)&((y>.25)|(y<.1)))
B=gaussian_filter(maximum_filter((bare(pos,T)&hit).astype(float),3),2.2)
M=np.clip(length(pos)/.058,0,1)*np.clip(1-B*1.25,0,1)**1.5
Image.fromarray((M*255).astype('uint8')).save('fur-mask.png',optimize=True)
# --- vertex space (welded, so no cracks along texture seams)
n=len(u);deg=np.asarray(A.sum(1)).ravel();avg=lambda v:(A@v)/(deg[:,None] if v.ndim>1 else deg)
cw=np.zeros((n,3));C=T[np.clip((U[:,1]*S).astype(int),0,S-1),np.clip((U[:,0]*S).astype(int),0,S-1)];np.add.at(cw,inv,C);cw/=np.bincount(inv)[:,None]
bv=bare(u,cw).astype(float);L=length(u);h,a,l,t,w=regions(u)
ring=np.hypot(np.abs(u[:,0])-.17,u[:,1]-.495);eyes=np.where(u[:,2]>.2,ss(.15,.105,ring),0);nose_=(np.hypot(u[:,0]/.07,(u[:,1]-.415)/.05)<1)&(u[:,2]>.36)
W=np.maximum.reduce([h,a,l,t])*(1-np.maximum(bv*(u[:,1]<.25),np.maximum(eyes,nose_)))
muzzle=np.where(u[:,2]>.12,ss(1.25,.8,np.hypot(u[:,0]/.23,(u[:,1]-.335)/.14)),0);W=W*(1-.97*muzzle)
for _ in range(2):W=np.minimum(W,avg(W))
V=mend(u.astype(float))
for _ in range(28):
    V+=.55*W[:,None]*(avg(V)-V);V-=.565*W[:,None]*(avg(V)-V)
# the old whiskers are paper-thin slivers on the face: find them by their two sides facing away from each other, and lay them flat
from scipy.sparse import diags,identity
from scipy.sparse.linalg import spsolve
def normals(v):
    c=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]);g=np.zeros((n,3))
    for k in range(3):np.add.at(g,F[:,k],c)
    return c/np.maximum(np.linalg.norm(c,axis=1,keepdims=True),1e-12),g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-12)
fc,_=normals(u);mid=u[F].mean(1);face=(mid[:,2]>.2)&(mid[:,1]>.22)&(mid[:,1]<.42)&(np.abs(mid[:,0])>.10)&(np.abs(mid[:,0])<.40)
ids=np.where(face)[0];thin=np.zeros(n,bool)
for i_,nb in zip(ids,cKDTree(mid[ids]).query_ball_point(mid[ids],.022)):
    if (fc[ids[nb]]@fc[i_]<-.5).any():thin[F[i_]]=True
for _ in range(1):thin|=(A@thin.astype(float))>0
thin&=np.abs(u[:,0])>.088;print('whisker verts',thin.sum())
mk=diags(thin.astype(float));Mx=(mk@(diags(deg)-A)+identity(n)-mk).tocsc()
V=np.c_[tuple(spsolve(Mx,np.where(thin,0,V[:,k])) for k in range(3))]
# a soft round chin under the smile, slightly fuller whisker pads, and a rounder jaw
X_,Y_,Z_=V.T.copy();ax=np.abs(X_);fr=(h>.3)*ss(.05,.25,Z_);bump=lambda cx,cy,sx_,sy_:np.exp(-((ax-cx)/sx_)**2-((Y_-cy)/sy_)**2)*fr
chin=bump(0,.272,.085,.036);V[:,2]+=.040*chin-.012*bump(0,.318,.08,.014)+.010*bump(.06,.365,.05,.035);V[:,1]-=.016*bump(0,.235,.13,.05)
V[:,1]+=.048*ss(.012,.085,ax)*ss(.19,.11,ax)*np.exp(-((Y_-.345)/.055)**2)*fr   # corners of the mouth lift into a smile
V[:,0]-=np.sign(X_)*.026*h*ss(.14,.38,ax)*ss(.68,.46,Y_)   # slightly slimmer cheeks
jaw=(h>.3)*ss(.13,.36,ax)*ss(.36,.22,Y_)*ss(-.12,.05,Z_);V[:,1]+=.045*jaw;V[:,0]-=np.sign(X_)*.012*jaw
fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);G=np.zeros((n,3))
for k in range(3):np.add.at(G,F[:,k],fn)
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-9);G=unit(G);Gs=G.copy()
for _ in range(3):Gs=unit(Gs+W[:,None]*avg(Gs))
sx=np.sign(u[:,0]);o=np.zeros(n)
D=h[:,None]*(unit(u-np.array([0,.45,.46]))+np.array([0,-.45,-.25]))
ear=(ss(.72,.82,u[:,1])*ss(.2,.28,np.abs(u[:,0])))[:,None];D=D*(1-ear)+ear*np.c_[sx*.45,o+.8,o-.3]
D+=a[:,None]*np.c_[sx*.75,o-.6,o+.25]+l[:,None]*np.array([0,-1,0])+w[:,None]*np.c_[sx*.9,o-.25,o-.2]
tz=ss(-.2,-.38,u[:,2]);D+=(t*(l<.5))[:,None]*np.c_[o,-1+tz,-.35-tz*.65]
D=D-(D*Gs).sum(1,keepdims=True)*Gs
for _ in range(4):D=D*.4+.6*avg(D);D=D-(D*Gs).sum(1,keepdims=True)*Gs
D=unit(D);La=L.copy()
for _ in range(2):La=.5*La+.5*avg(La)
nP=V[inv].astype('<f4');wf=ss(0,.35,W)[inv][:,None];nN=unit(N*(1-wf)+Gs[inv]*wf).astype('<f4')
fur=np.c_[D*(La[:,None]>1e-5),La][inv].astype('<f4')
# normal map: flatten carved strands under the fur
keep=np.clip(1-M*3.2,0.05,1);wm=regions(pos)[4]>0;keep=np.where(wm,.35,keep)[...,None]
nm=np.asarray(imgs[0].convert('RGB').resize((S,S))).astype(float);nm=nm*keep+np.array([128,128,255])*(1-keep)
f=io.BytesIO();Image.fromarray(nm.astype('uint8')).save(f,'JPEG',quality=88,subsampling=0)
data=[b[v['byteOffset']:v['byteOffset']+v['byteLength']] for v in j['bufferViews']]
data[0]=nP.tobytes();data[1]=nN.tobytes();data[j['images'][0]['bufferView']]=f.getvalue()
j['accessors'][0]['min']=nP.min(0).tolist();j['accessors'][0]['max']=nP.max(0).tolist()
f=io.BytesIO();Image.fromarray(big).save(f,'JPEG',quality=90,subsampling=0);data[j['images'][1]['bufferView']]=f.getvalue()
data.append(fur.tobytes());j['bufferViews'].append({'buffer':0,'target':34962});j['accessors'].append({'bufferView':len(data)-1,'componentType':5126,'count':len(fur),'type':'VEC4'})
j['meshes'][0]['primitives'][0]['attributes']['_FUR']=len(j['accessors'])-1
bn=b''
for v,d in zip(j['bufferViews'],data):bn+=b'\0'*(-len(bn)%4);v['byteOffset']=len(bn);v['byteLength']=len(d);bn+=d
bn+=b'\0'*(-len(bn)%4);j['buffers'][0]['byteLength']=len(bn);js=json.dumps(j,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
open('kitten-fur.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(bn))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(bn),b'BIN\0')+bn)
print('ok moved max',np.abs(V-u).max().round(3),'furry verts',(La>.005).mean().round(2))
# debug copy coloured by mask: red=length, for the ortho views
im=np.zeros((S,S,3));im[...,0]=M*255;im[...,1]=T[...,1]*.55*(M<.02)+M*150;im[...,2]=(wm*120)
f=io.BytesIO();Image.fromarray(im.astype('uint8')).save(f,'JPEG',quality=90);data[j['images'][1]['bufferView']]=f.getvalue();bn=b''
for v,d in zip(j['bufferViews'],data):bn+=b'\0'*(-len(bn)%4);v['byteOffset']=len(bn);v['byteLength']=len(d);bn+=d
bn+=b'\0'*(-len(bn)%4);j['buffers'][0]['byteLength']=len(bn);js=json.dumps(j,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
open('dbg.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(bn))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(bn),b'BIN\0')+bn)

np.savez('texels.npz',pos=pos,hit=hit,T=T,big=big,B=B,M=M)
