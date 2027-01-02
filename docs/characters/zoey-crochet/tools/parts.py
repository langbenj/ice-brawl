# Which part of crochet Zoey each point belongs to, as in zoey/tools/parts.py: nearly the same shape, with fatter arms and no loose lace
import numpy as np
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def along(p,a,b):   # distance to the line from a to b
    a,b=np.array(a,float),np.array(b,float);v=b-a;t=np.clip((p-a)@v/(v@v),0,1);return np.linalg.norm(p-a-t[:,None]*v,axis=1)
def parts(p,c):
    x,y,z=p.T;ax=np.abs(x);r,g,b=c.T.astype(float)/255;lum=.3*r+.59*g+.11*b
    orange=(r>g*1.35)&(g>b*1.25)&(r>.3);dark=(lum<.34)&(r>=b*.95);coat=orange|dark;white=(lum>.7)&(r-b<.05)
    wing=(z<.02-.27*ax)&(ax>np.interp(y,[.22,.25,.35,.45],[.09,.13,.195,.34]))&(y>.0)&(y<.62)
    head=(y>np.where(z<.05,.235,.25))&~wing
    tail=(z<-.02)&(y<-.33)&(ax<np.where(y<-.45,.26,.14))&(coat|(z<-.12))
    q=np.stack([ax,y,z],1);far=along(q,(.30,.11,.19),(.525,-.165,.35))
    arm=~head&~wing&~tail&(y<.24)&(ax>.235)&((far<.118)|(far<.17)&(coat|(white&(ax>.36))))
    under=(y<-.30)&(ax<.335)&(z>.0)&(z<.325)   # the thighs, whatever colour Meshy gave them: the skirt hangs well clear of them
    boot=(y<-.585)&~tail;leg=~tail&~arm&~head&~wing&((coat&(y<-.13))|(y<-.49)|boot|under)
    skirt=~(head|wing|tail|arm|leg)&(y<-.06);torso=~(head|wing|tail|arm|leg|skirt)
    return dict(head=head,wing=wing,tail=tail,arm=arm,leg=leg,boot=boot,skirt=skirt,torso=torso)
TAIL=np.array([[0,-.38,-.03],[.02,-.49,-.17],[.05,-.58,-.32],[.08,-.60,-.46]])
