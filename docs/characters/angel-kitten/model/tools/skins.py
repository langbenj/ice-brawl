# Breed skins: recolour the kitten's fur, eyes, nose and paw pads. Patterns live in 3D, so they run across texture seams.
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
import re
src=open('bake.py').read();ns={}
exec("import numpy as np\n"+re.search(r"ss=lambda.*?\n",src).group(0)+src[src.index("def regions"):src.index("def length")],ns);ss,regions=ns['ss'],ns['regions']
d=np.load('texels.npz');pos,T,big,B=d['pos'],d['T'],d['big'],d['B'];S=T.shape[0]
X,Y,Z=pos[...,0],pos[...,1],pos[...,2];ax=np.abs(X);h,a,l,t,w=regions(pos)
h,a,l,t=[(v>.0).astype(float) for v in(h,a,l,t)]
chest=((Z>.17)&(Y>np.where(ax<.05,.05+.56*ax,.078+.29*(ax-.05))+.011)&(Y<.19)&(ax<.158)&(h==0)&(T.mean(-1)>95)).astype(float)
area=np.maximum.reduce([h,a,l,t,chest])
def noise(p,seed=0):
    i=np.floor(p).astype(np.int64);f=p-i;f=f*f*(3-2*f);o=0
    def H(j):
        n=(j[...,0]*73856093)^(j[...,1]*19349663)^(j[...,2]*83492791)^(seed*2654435);n=(n^(n>>13))*1274126177;return((n^(n>>16))&65535)/65535.
    for c in range(8):
        k=np.array([c&1,c>>1&1,c>>2&1]);o=o+H(i+k)*np.prod(np.where(k,f,1-f),-1)
    return o
q=np.stack([ax,Y,Z],-1);warp=noise(q*9,1)-.5;fine=noise(pos*70,2)-.5;mid=noise(pos*24,3)-.5
def cells(f,seed):
    p=pos*f;i=np.floor(p).astype(np.int64);best=np.full(X.shape,9.);rg=np.random.default_rng(seed).random((31,31,31,3))
    for c in np.ndindex(3,3,3):
        j=i+np.array(c)-1;best=np.minimum(best,np.linalg.norm(j+.15+.7*rg[j[...,0]%31,j[...,1]%31,j[...,2]%31]-p,axis=-1))
    return best
C=lambda *v:np.array(v,float)
mix=lambda a,b,k:a*(1-k[...,None])+b*k[...,None]
band=lambda v,lo=.05,hi=.55:ss(lo,hi,np.sin(v)+.9*mid)
tail_s=(-.4-Y)+np.maximum(0,-.25-Z)
muz=ss(1.35,.75,np.hypot(ax/.17,(Y-.325)/.11))*(Z>.2)*h;brow=ss(.045,.0,np.abs(np.hypot(ax-.17,Y-.495)-.118))*(Z>.2)*h
stripes=np.zeros(X.shape)
top=h*ss(.57,.66,Y+.25*(Z<.1))*ss(.34,.26,ax);stripes=np.maximum(stripes,top*band(ax*58+warp*5-.9,.1,.6))
cheek=h*ss(.20,.27,ax)*ss(.64,.56,Y);stripes=np.maximum(stripes,cheek*band((Y-.45*Z+.25*ax)*62+warp*6,.15,.65))
stripes=np.maximum(stripes,a*band((ax*.75-Y*.6)*48+warp*4,.1,.6));stripes=np.maximum(stripes,l*band(Y*52+warp*4,.1,.6));stripes=np.maximum(stripes,t*band(tail_s*44+warp*2,-.1,.4))
stripes*=1-muz
eyeR=np.hypot(ax-.17,Y-.495);front=Z>.2
def solid(c):return np.broadcast_to(c,T.shape).copy()
def siamese():
    c=solid(C(238,224,200));p=ss(.33,.15,np.hypot(ax*1.0,(Y-.43)*1.05)+.10*warp)*(Z>.05)*h
    ear=h*ss(.20,.28,ax)*ss(.70,.80,Y);arm=a*ss(.40,.62,ax);leg=l*ss(-.44,-.62,Y)
    k=np.clip(np.maximum.reduce([p,ear,arm,leg,t])+.25*mid*(p>.05),0,1);return mix(c,C(70,49,40),k*.97)
def maine():
    c=mix(solid(C(176,130,86)),C(120,86,56),np.clip(.5+1.5*mid+.9*fine,0,1));c=mix(c,C(48,33,24),stripes*.93);c=mix(c,C(232,212,182),np.maximum(muz,brow*.7));c=mix(c,C(226,204,172),chest);return mix(c,C(60,42,30),t*ss(.38,.50,tail_s))
def bengal():
    c=mix(solid(C(226,160,88)),C(200,128,62),np.clip(.5+1.4*mid,0,1));r=cells(10.5,5)+.22*mid
    ring=ss(.20,.27,r)*ss(.50,.42,r)*ss(-.34,-.20,noise(pos*17,8)-.5);core=ss(.27,.18,r)
    body=np.maximum.reduce([a,l,h*ss(.16,-.02,Z),h*ss(.25,.31,ax)*ss(.66,.58,Y)]);small=ss(.36,.26,cells(17,9)+.15*mid)*h*(Z>.0)*ss(.22,.28,ax)
    c=mix(c,C(176,98,44),core*body);c=mix(c,C(52,32,20),np.maximum(ring*body,small*.0));c=mix(c,C(56,34,22),np.maximum(top*band(ax*58+warp*5-.9,.25,.7)*(Z>-.02),t*band(tail_s*44+warp*2,-.1,.4))*.95)
    c=mix(c,C(244,224,194),np.maximum(muz,brow*.8));c=mix(c,C(242,220,186),chest);return mix(c,C(40,26,18),t*ss(.42,.50,tail_s))
def british():
    c=mix(solid(C(128,133,143)),C(104,109,120),np.clip(.5+1.1*mid,0,1));return mix(c,C(148,153,163),muz*.6)
def persian():
    c=mix(solid(C(232,146,76)),C(214,120,54),np.clip(.5+1.4*mid,0,1));c=mix(c,C(188,92,38),stripes*.55);return mix(c,C(250,218,176),np.maximum.reduce([muz,brow*.5,chest]))
wp=np.stack([noise(pos*9,11+i)-.5 for i in range(3)],-1);rough=.10*wp+.05*(mid*1.0)[...,None]+.03*fine[...,None]
def patch(c,r,soft=.05):return ss(r+soft,r-soft,np.linalg.norm(pos+rough-C(*c),axis=-1))
# calico: white with big orange and black patches
def calico():
    c=mix(solid(C(246,238,224)),C(232,222,206),np.clip(.4+1.2*mid,0,1));og=mix(solid(C(226,140,66)),C(200,108,44),np.clip(.5+1.6*mid,0,1));bk=mix(solid(C(40,34,34)),C(58,46,42),np.clip(.5+1.4*mid,0,1))
    free=1-muz;orange=np.maximum.reduce([h*free*patch((.30,.72,.10),.27),h*free*patch((-.36,.40,.12),.13),h*patch((-.27,.40,-.20),.20),a*patch((-.42,.0,.05),.13),l*(X>0)*patch((.17,-.50,.1),.13),t*ss(.02,.06,tail_s+.05*warp)])
    black=np.maximum.reduce([h*free*patch((-.31,.76,.08),.21),h*free*patch((.37,.38,.10),.10),h*patch((.12,.44,-.32),.25),a*patch((.50,-.06,.05),.12),l*(X<0)*patch((-.17,-.62,.1),.11),t*ss(.34,.40,tail_s+.05*warp)])
    return mix(mix(c,og,orange),bk,black)
# tortoiseshell: black and orange brindled together all over, one side of the face lighter than the other
def tortie():
    bk=mix(solid(C(46,34,30)),C(70,48,38),np.clip(.5+1.5*mid,0,1));og=mix(solid(C(216,124,54)),C(180,88,34),np.clip(.5+1.5*mid,0,1))
    v=noise(pos*C(7,5.5,7)+1.6*wp,21)+.55*(noise(pos*19,22)-.5)+.35*mid+.25*fine+.10*np.clip(X/.1,-1,1)*(Z>.1)*h
    c=mix(bk,og,ss(.50,.60,v));c=mix(c,C(238,182,120),ss(.70,.80,v)*.8);blaze=h*(Z>.2)*ss(.05,.02,np.abs(X-.015+.16*wp[...,1]+.03*mid))*ss(.50,.58,Y+.1*wp[...,2])*ss(.80,.70,Y);return mix(c,C(232,160,92),np.maximum(blaze,muz*ss(-.03,.05,X+.16*wp[...,0]+.03*mid)*.7))
SK={'calico':(calico,C(120,168,84),C(226,128,116),C(236,172,158)),'tortie':(tortie,C(226,142,36),C(96,62,56),C(150,98,88)),'siamese':(siamese,C(58,140,222),C(84,58,52),C(150,104,98)),'maine-coon':(maine,C(146,166,58),C(178,92,78),C(196,128,112)),'bengal':(bengal,C(84,176,104),C(186,92,76),C(206,138,116)),
'british-shorthair':(british,C(226,132,34),C(88,92,106),C(150,128,138)),'persian':(persian,C(212,120,28),C(206,104,92),C(232,164,142))}
lumT=T.mean(-1);hp=np.clip(lumT/np.maximum(gaussian_filter(lumT,9),20),.75,1.2);hp=1+(hp-1)*.55
r_,g_,b_=T[...,0],T[...,1],T[...,2]
iris=ss(8,40,b_-r_)*(eyeR<.10)*front                                   # eye colour
eye=ss(.073,.065,eyeR)*front;lid=ss(105,70,lumT)*(eyeR<.13)*front            # keep pupils and dark lids
nose=ss(1.15,.9,np.hypot(ax/.050,(Y-.417)/.031))*(Z>.36)*ss(25,45,r_-g_)
mouth=(ax<.1)*(Y>.30)*(Y<.40)*(Z>.3)*ss(26,46,r_-g_)*(1-nose)
inner=h*ss(34,54,r_-g_)*(Y>.6)*(ax>.2);pads=a*ss(34,54,r_-g_)*(ax>.4)
q2=big.shape[0]//S;UP=lambda v:np.asarray(Image.fromarray(v.astype('float32')).resize((S*q2,S*q2),Image.BILINEAR))
import sys
for n,(f,ec,nc,ic) in SK.items():
    if sys.argv[1:] and n not in sys.argv[1:]:continue   # python skins.py [names]
    c=f()*hp[...,None]*(1+.10*fine[...,None]);shade=(lumT/170)[...,None]
    c=mix(c,nc*np.clip(lumT/125,.5,1.35)[...,None],np.maximum(nose,mouth*.85));c=mix(c,ic*np.clip(lumT/155,.6,1.2)[...,None],np.maximum(inner,pads))
    c=mix(c,T,np.clip(np.maximum(eye,lid),0,1));c=mix(c,np.clip(ec*(b_/190)[...,None]*1.12,0,250),iris)
    k=UP(area)[...,None];o=np.stack([UP(c[...,i]) for i in range(3)],-1);hi=big.astype(float)
    Image.fromarray(np.clip(hi*(1-k)+o*k,0,255).astype('uint8')).save(f'skin-{n}.jpg',quality=86)
print('skins done')
